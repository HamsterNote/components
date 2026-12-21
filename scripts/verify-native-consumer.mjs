import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';

const read = (file) => JSON.parse(readFileSync(file, 'utf8'));
export const manifest = read('package.json');
export const output = path.resolve('artifacts/native');
const componentEntries = Object.keys(manifest.exports).filter((key) => key !== './styles.css');
export const entries = componentEntries.filter((key) => manifest.exports[key]['react-native']);

function consumerImports(keys) {
  const specifiers = keys.map((key) => manifest.name + key.slice(1));
  const imports = specifiers.map((name, index) => `import * as Entry${index} from '${name}';`);
  const useEntries = `console.log(${keys.map((_, i) => `Object.keys(Entry${i})`).join(', ')});`;
  return { specifiers, imports, useEntries };
}

export const { imports, useEntries } = consumerImports(entries);

export function verifyConsumer(platform) {
  const native = platform === 'react-native';
  const keys = native ? entries : componentEntries;
  const { specifiers, imports, useEntries } = consumerImports(keys);
  const versions = native ? read('examples/native/package.json') : manifest;
  const peers = native ? ['react', 'react-native', 'react-native-svg'] : ['react', 'react-dom'];
  const tarball = path.join(output, `hamster-note-components-${manifest.version}.tgz`);
  const consumer = mkdtempSync(path.join(tmpdir(), `ham443-${platform}-`));
  const write = (file, content) => writeFileSync(path.join(consumer, file), content);
  const save = (name, content) => writeFileSync(path.join(output, `${platform}-${name}`), content);
  mkdirSync(output, { recursive: true });
  write(
    'package.json',
    JSON.stringify(
      {
        name: `ham443-${platform}-consumer`,
        private: true,
        type: 'module',
        dependencies: {
          [manifest.name]: `file:${tarball}`,
          ...Object.fromEntries(
            peers.map((name) => [
              name,
              (native ? versions.dependencies : versions.devDependencies)[name],
            ]),
          ),
        },
        devDependencies: {
          '@types/react': versions.devDependencies['@types/react'],
          ...(!native && { '@types/react-dom': versions.devDependencies['@types/react-dom'] }),
        },
      },
      null,
      2,
    ),
  );
  const run = (command, args) =>
    execFileSync(command, args, {
      cwd: consumer,
      encoding: 'utf8',
      maxBuffer: 20_000_000,
      stdio: ['ignore', 'pipe', 'inherit'],
    });
  save('install.log', run('npm', ['install', '--ignore-scripts', '--no-audit']));
  save('install-tree.json', run('npm', ['ls', '--all', '--json']));
  const lock = read(path.join(consumer, 'package-lock.json'));
  const forbidden = native
    ? ['react-dom', 'react-native-web']
    : ['react-native', 'react-native-svg'];
  forbidden.push('@hamster-note/components-native');
  assert.deepEqual(
    Object.keys(lock.packages).filter((key) =>
      forbidden.some(
        (name) => key.endsWith('/node_modules/' + name) || key === 'node_modules/' + name,
      ),
    ),
    [],
  );

  const props = native
    ? 'const props: ButtonProps = { children: "ok", onPress() {} }; const field: TextFieldProps = { label: "Title", onChangeText(_text: string) {} };'
    : 'const props: ButtonProps = { children: "ok", onClick() {} }; const field: TextFieldProps = { label: "Title", onChange() {} };';
  if (!native) write('css.d.ts', "declare module '*.css';");
  write(
    'entries.ts',
    [
      ...imports,
      useEntries,
      `import type { ButtonProps } from '${manifest.name}/button';`,
      `import type { TextFieldProps } from '${manifest.name}/text-field';`,
      props,
      ...(!native ? [`import '${manifest.name}/styles.css';`] : []),
    ].join('\n'),
  );
  write(
    'tsconfig.json',
    JSON.stringify({
      compilerOptions: {
        strict: true,
        noEmit: true,
        skipLibCheck: true,
        module: 'ESNext',
        moduleResolution: 'Bundler',
        target: 'ES2022',
        customConditions: [platform],
        lib: native ? ['ES2022'] : ['ES2022', 'DOM'],
        types: native ? ['react', 'react-native'] : ['react', 'react-dom'],
      },
      include: native ? ['entries.ts'] : ['entries.ts', 'css.d.ts'],
    }),
  );
  const configPath = path.join(consumer, 'tsconfig.json');
  const config = ts.getParsedCommandLineOfConfigFile(
    configPath,
    {},
    {
      ...ts.sys,
      onUnRecoverableConfigFileDiagnostic: (diagnostic) => {
        throw Error(diagnostic.messageText);
      },
    },
  );
  save(
    'typecheck.log',
    run(process.execPath, [path.resolve('node_modules/typescript/bin/tsc'), '-p', configPath]),
  );
  write(
    'resolve.mjs',
    `console.log(JSON.stringify(${JSON.stringify(specifiers)}.map((entry) => import.meta.resolve(entry))));`,
  );
  const runtime = JSON.parse(run(process.execPath, [`--conditions=${platform}`, 'resolve.mjs']));
  const resolutions = specifiers.map((specifier, index) => {
    const target = manifest.exports[keys[index]][platform];
    const base = path.join(consumer, 'node_modules', manifest.name);
    const types = ts.resolveModuleName(
      specifier,
      path.join(consumer, 'entries.ts'),
      config.options,
      ts.sys,
    ).resolvedModule?.resolvedFileName;
    assert.equal(types, path.join(base, target.types), specifier);
    assert.equal(runtime[index], pathToFileURL(path.join(base, target.default)).href, specifier);
    return { specifier, types, runtime: runtime[index] };
  });
  if (!native) {
    write(
      'index.html',
      '<html><body><script type="module" src="/entries.ts"></script></body></html>',
    );
    save(
      'vite-build.log',
      run(process.execPath, [path.resolve('node_modules/vite/bin/vite.js'), 'build']),
    );
  }
  save('consumer-result.json', JSON.stringify({ consumer, tarball, resolutions }, null, 2));
  console.log(
    `${platform}: isolated install, ${keys.length} runtime and declaration targets, platform props, zero forbidden packages`,
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  verifyConsumer('react-native');
}
