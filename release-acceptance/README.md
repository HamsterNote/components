# Stable Release Acceptance

After testing the tagged commit, merge its acceptance record into the repository's default branch as `release-acceptance/v<version>.json`. Review the evidence for all three platforms against that commit before merging the record. Use the full commit SHA reported by `git rev-parse 'v<version>^{commit}'`.

```json
{
  "tag": "v0.4.0",
  "sha": "0123456789abcdef0123456789abcdef01234567",
  "platforms": {
    "web": { "status": "passed", "evidence": "https://example.com/web-report" },
    "ios": { "status": "passed", "evidence": "https://example.com/ios-report" },
    "android": { "status": "passed", "evidence": "https://example.com/android-report" }
  }
}
```

Dispatch **Publish to npm** with that tag after the record has merged. The job reads the record from the default branch and matches it against the commit checked out for the release. An absent record, a tag or SHA mismatch, or a platform without a passing result and evidence link stops the release.
