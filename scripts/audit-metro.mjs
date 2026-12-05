import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { entries, manifest } from './verify-native-consumer.mjs';
const dir = path.resolve(process.argv[2] ?? 'artifacts/native');
const packagePath = `node_modules/${manifest.name}/`;
const rootsFor = (condition) =>
  entries.map((entry) => packagePath + manifest.exports[entry][condition].default.slice(2));
const results = [];
for (const platform of ['ios', 'android']) {
  const graph = JSON.parse(readFileSync(path.join(dir, `metro-${platform}.json`), 'utf8'));
  const map = new Map(graph.modules.map((m) => [m.path, m]));
  const prefix = packagePath + 'dist-native/';
  const roots = rootsFor('react-native');
  for (const root of roots)
    if (!map.has(root)) throw new Error(`Missing ${root} in ${platform} graph`);
  const reachable = new Set();
  const visit = (p) => {
    if (reachable.has(p)) return;
    reachable.add(p);
    for (const d of map.get(p)?.dependencies ?? []) visit(d);
  };
  roots.forEach(visit);
  const forbidden = [...reachable].filter((p) =>
    /(?:react-dom|react-native-web|@hamster-note\/components\/dist\/|@hamster-note\/components-native\/|\.css$|react-native-svg\/lib\/module\/web\/)/.test(
      p,
    ),
  );
  if (forbidden.length) throw new Error('Forbidden modules: ' + forbidden.join(', '));
  const owned = [...reachable].filter((p) => p.startsWith(prefix));
  // Inspect actual serialized package modules, not source repository files.
  const codeFindings = owned.flatMap((p) => {
    const code = readFileSync(path.join('examples/native', p), 'utf8');
    return /\b(?:document|window)\s*\.|createPortal|\.css['"]|react-dom|createElement\(\s*['"](?:div|svg|input|button)/.test(
      code,
    )
      ? [p]
      : [];
  });
  if (codeFindings.length)
    throw new Error('DOM renderer in packaged modules: ' + codeFindings.join(', '));
  results.push({
    platform,
    totalModules: map.size,
    roots,
    reachableCount: reachable.size,
    packageModules: owned,
    forbidden,
    codeFindings,
    boundary:
      'Library closure includes React/RN/SVG native runtime; host Expo tools and its winter globals are outside library roots. Native RN internals may name window/Event; those names do not denote a DOM renderer.',
  });
}
writeFileSync(path.join(dir, 'metro-audit.json'), JSON.stringify(results, null, 2));
console.log(
  results
    .map(
      (r) =>
        `${r.platform}: ${r.totalModules} host modules, ${r.reachableCount} library closure, ${entries.length} public entries, zero forbidden modules`,
    )
    .join('\n'),
);

{
  const webGraphPath = path.join(dir, 'metro-web.json');
  const web = JSON.parse(readFileSync(webGraphPath, 'utf8'));
  const paths = web.modules.map((m) => m.path);
  const roots = [...rootsFor('browser'), packagePath + manifest.exports['./styles.css'].slice(2)];
  for (const root of roots)
    if (!paths.includes(root)) throw new Error('Missing browser entry: ' + root);
  const forbidden = paths.filter((p) =>
    /@hamster-note\/(?:components\/dist-native|components-native)\//.test(p),
  );
  if (forbidden.length) throw new Error('Native-only browser modules: ' + forbidden.join(', '));
  writeFileSync(
    path.join(dir, 'metro-web-audit.json'),
    JSON.stringify({ platform: 'web', totalModules: paths.length, roots, forbidden }, null, 2),
  );
  console.log(
    `web: ${paths.length} modules, ${entries.length} browser entries plus CSS, zero native-only modules`,
  );
}
