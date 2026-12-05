import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assertLatestAdvances, releaseTarget } from './release-target.mjs';

const beta = { name: '@hamster-note/components', version: '0.4.0-beta.0' };
const stable = { ...beta, version: '0.4.0' };
const tag = 'v0.4.0';
const sha = 'a'.repeat(40);
const acceptance = {
  tag,
  sha,
  platforms: {
    web: { status: 'passed', evidence: 'https://example.com/web' },
    ios: { status: 'passed', evidence: 'https://example.com/ios' },
    android: { status: 'passed', evidence: 'https://example.com/android' },
  },
};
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
test('requires a manual dispatch and a matching stable acceptance record', () => {
  const options = { sha, acceptance };
  assert.throws(() => releaseTarget(tag, stable, 'push', options), /manual dispatch/);
  assert.throws(
    () => releaseTarget(tag, stable, 'workflow_dispatch', { sha }),
    /acceptance record/,
  );
  assert.equal(releaseTarget(tag, stable, 'workflow_dispatch', options).distTag, 'latest');
});

test('rejects an acceptance record for another tag or commit', () => {
  assert.throws(
    () =>
      releaseTarget(tag, stable, 'workflow_dispatch', {
        sha,
        acceptance: { ...acceptance, tag: 'v0.4.1' },
      }),
    /record tag does not match/,
  );
  assert.throws(
    () => releaseTarget(tag, stable, 'workflow_dispatch', { sha: 'b'.repeat(40), acceptance }),
    /record SHA does not match/,
  );
});

test('rejects a failed or missing platform result and a passed result without evidence', () => {
  const route = (platforms) =>
    releaseTarget(tag, stable, 'workflow_dispatch', {
      sha,
      acceptance: { ...acceptance, platforms },
    });
  assert.throws(() => route({ ...acceptance.platforms, ios: { status: 'failed' } }), /passed ios/);
  assert.throws(
    () => route({ web: acceptance.platforms.web, ios: acceptance.platforms.ios }),
    /passed android/,
  );
  assert.throws(
    () => route({ ...acceptance.platforms, web: { status: 'passed' } }),
    /evidence link for web/,
  );
});

test('rejects the older queued release after a newer release moves npm latest', () => {
  const older = '0.4.9';
  const newer = '0.4.10';
  const initialLatest = '0.4.8';
  assert.doesNotThrow(() => assertLatestAdvances(older, initialLatest));
  assert.doesNotThrow(() => assertLatestAdvances(newer, initialLatest));
  assert.throws(() => assertLatestAdvances(older, newer), /must be greater/);
  assert.throws(() => assertLatestAdvances(newer, newer), /must be greater/);
});
