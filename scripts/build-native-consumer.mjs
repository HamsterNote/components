import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { entries, imports, output as out, useEntries } from './verify-native-consumer.mjs';
const tool = createRequire(path.resolve('examples/native/package.json'));
const { getDefaultConfig } = tool('expo/metro-config');
const { consumer } = JSON.parse(
  readFileSync(path.join(out, 'react-native-consumer-result.json'), 'utf8'),
);
const nativeRequire = createRequire(path.join(consumer, 'package.json'));
const Metro = nativeRequire('metro');
writeFileSync(path.join(consumer, 'entries.js'), imports.join('\n') + '\n' + useEntries);
const results = [];
for (const platform of ['ios', 'android']) {
  const config = getDefaultConfig(consumer);
  config.maxWorkers = 2;
  config.watchFolders = [consumer];
  config.resolver.nodeModulesPaths = [path.join(consumer, 'node_modules')];
  // Keep worker and serializer paired with the consumer's Metro. SDK 57's Expo
  // worker emits packed maps that require its own Server installation hooks.
  config.transformerPath = nativeRequire.resolve('metro-transform-worker');
  config.serializer.customSerializer = undefined;
  config.serializer.getModulesRunBeforeMainModule = () => [];
  config.serializer.getPolyfills = () =>
    ['console', 'error-guard'].map((n) =>
      nativeRequire.resolve('@react-native/js-polyfills/' + n + '.js'),
    );
  const result = await Metro.runBuild(config, {
    entry: 'entries.js',
    platform,
    dev: false,
    minify: false,
    out: path.join(out, `consumer-${platform}.js`),
    sourceMap: true,
  });
  results.push({
    platform,
    codeBytes: result.code.length,
    entries,
    projectRoot: consumer,
    result: 'passed',
  });
}
writeFileSync(path.join(out, 'consumer-bundles.json'), JSON.stringify(results, null, 2));
console.log(`External native consumer: ${entries.length} entry iOS/Android builds passed`);
