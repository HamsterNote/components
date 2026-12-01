import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export function releaseTarget(tag, manifest, event, evidence = '') {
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
  if (
    distTag === 'latest' &&
    (event !== 'workflow_dispatch' || !/^https:\/\/[^\s/]+\/[^\s]+$/.test(evidence))
  )
    throw new Error(
      'Stable release requires a manual dispatch with three-platform acceptance evidence',
    );
  return { name: manifest.name, version, distTag };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [tag, manifestPath] = process.argv.slice(2);
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  const result = releaseTarget(
    tag,
    manifest,
    process.env.GITHUB_EVENT_NAME,
    process.env.ACCEPTANCE_URL,
  );
  console.log(JSON.stringify(result));
}
