import { test } from 'node:test';
import assert from 'node:assert/strict';
import { releaseTarget } from './release-target.mjs';

const beta = { name: '@hamster-note/components', version: '0.4.0-beta.0' };
const stable = { ...beta, version: '0.4.0' };
test('beta only routes the main package to beta', () => {
  assert.deepEqual(releaseTarget('v0.4.0-beta.0', beta, 'push'), { ...beta, distTag: 'beta' });
});
test('rejects the old native tag', () => {
  assert.throws(() => releaseTarget('native-v0.1.0-beta.0', beta, 'push'), /Unsupported/);
});
test('rejects a mismatched manifest', () => {
  assert.throws(() => releaseTarget('v0.4.0-beta.1', beta, 'push'), /mismatch/);
  assert.throws(
    () => releaseTarget('v0.4.0-beta.0', { ...beta, private: true }, 'push'),
    /mismatch/,
  );
});
test('requires stable evidence on a manual dispatch', () => {
  const url = 'https://github.com/HamsterNote/components/issues/1';
  assert.throws(() => releaseTarget('v0.4.0', stable, 'push', url), /evidence/);
  assert.throws(() => releaseTarget('v0.4.0', stable, 'workflow_dispatch'), /evidence/);
  assert.equal(releaseTarget('v0.4.0', stable, 'workflow_dispatch', url).distTag, 'latest');
});
