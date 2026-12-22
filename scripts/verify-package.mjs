import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const expected = JSON.parse(readFileSync('package.json', 'utf8'));
const tarball = process.argv[2];
const list = execFileSync('tar', ['-tzf', tarball], { encoding: 'utf8' });
const files = new Set(list.trim().split('\n'));
const manifest = JSON.parse(
  execFileSync('tar', ['-xOf', tarball, 'package/package.json'], { encoding: 'utf8' }),
);
assert.equal(manifest.name, expected.name);
assert.equal(manifest.version, expected.version);
assert.deepEqual(manifest.exports, expected.exports);
const webOnlyEntry = './comment-sidebar';
const baseEntries = Object.keys(manifest.exports).filter((key) => key !== webOnlyEntry);
assert.equal(baseEntries.length, 17);
for (const [key, entry] of Object.entries(manifest.exports)) {
  if (key === './styles.css') {
    assert.equal(entry, './dist/hamster-note-components.css');
    assert.ok(files.has('package/' + entry.slice(2)), entry);
    continue;
  }
  assert.deepEqual(Object.keys(entry), ['browser', 'react-native', 'types', 'import']);
  const base = key === '.' ? 'index' : key.slice(2);
  for (const [condition, dir] of [
    ['browser', 'dist'],
    ['react-native', 'dist-native'],
  ]) {
    if (key === webOnlyEntry && condition === 'react-native') {
      assert.equal(entry[condition], null);
      continue;
    }
    const types = `./${dir}/${base}.d.ts`;
    const runtime = `./${dir}/${base}.js`;
    assert.deepEqual(entry[condition], { types, default: runtime });
    for (const target of [types, runtime])
      assert.ok(files.has('package/' + target.slice(2)), target);
  }
  assert.equal(entry.types, entry.browser.types);
  assert.equal(entry.import, entry.browser.default);
}
assert.ok([...files].every((file) => !file.startsWith('package/archive/')));
console.log(
  `${manifest.name}@${manifest.version}: package exports verified in ${tarball}`,
);
