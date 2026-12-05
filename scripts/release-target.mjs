import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const stableVersion = /^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/;
const platforms = ['web', 'ios', 'android'];

export function assertLatestAdvances(candidate, latest) {
  if (!stableVersion.test(candidate) || !stableVersion.test(latest))
    throw new Error('Expected stable versions for the candidate and npm latest');
  const next = candidate.split('.').map(BigInt);
  const current = latest.split('.').map(BigInt);
  for (const [index, component] of next.entries()) {
    if (component > current[index]) return;
    if (component < current[index]) break;
  }
  throw new Error(`Stable version ${candidate} must be greater than npm latest ${latest}`);
}

export function releaseTarget(tag, manifest, event, { sha, acceptance } = {}) {
  const version =
    /^v((?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)(?:-beta\.(?:0|[1-9]\d*))?)$/.exec(tag)?.[1];
  if (!version) throw new Error('Unsupported release tag');
  if (
    manifest.name !== '@hamster-note/components' ||
    manifest.version !== version ||
    manifest.private
  )
    throw new Error('Tag / package identity / manifest version mismatch');
  const distTag = version.includes('-') ? 'beta' : 'latest';
  if (distTag === 'latest') {
    if (event !== 'workflow_dispatch') throw new Error('Stable release requires a manual dispatch');
    if (!acceptance) throw new Error('Stable release requires a three-platform acceptance record');
    if (acceptance.tag !== tag)
      throw new Error('Acceptance record tag does not match the release tag');
    if (!/^[a-f0-9]{40}$/.test(sha ?? '') || acceptance.sha !== sha)
      throw new Error('Acceptance record SHA does not match the checked-out release commit');
    for (const platform of platforms) {
      const result = acceptance.platforms?.[platform];
      if (result?.status !== 'passed')
        throw new Error(`Stable release requires passed ${platform} acceptance`);
      if (
        typeof result.evidence !== 'string' ||
        !URL.canParse(result.evidence) ||
        new URL(result.evidence).protocol !== 'https:'
      )
        throw new Error(`Stable release requires an HTTPS evidence link for ${platform}`);
    }
  }
  return { name: manifest.name, version, distTag };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [tag, manifestPath, sha, acceptancePath] = process.argv.slice(2);
  if (tag === '--assert-latest') {
    assertLatestAdvances(manifestPath, sha);
  } else {
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
    const acceptance = acceptancePath && JSON.parse(readFileSync(acceptancePath, 'utf8'));
    const result = releaseTarget(tag, manifest, process.env.GITHUB_EVENT_NAME, { sha, acceptance });
    console.log(JSON.stringify(result));
  }
}
