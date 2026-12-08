# Update bot templates

Read when: creating or tuning the Dependabot or Renovate configuration. Verify option names against the official docs before committing; both tools evolve.

## Dependabot (`.github/dependabot.yml`)

```yaml
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
      day: "monday"
      time: "06:00"
      timezone: "America/Sao_Paulo"
    open-pull-requests-limit: 5
    cooldown:
      default-days: 3
      semver-major-days: 14
    groups:
      dev-minor-patch:
        dependency-type: "development"
        update-types: ["minor", "patch"]
      prod-minor-patch:
        dependency-type: "production"
        update-types: ["minor", "patch"]
    ignore:
      - dependency-name: "typescript"
        update-types: ["version-update:semver-major"]   # handled in a planned window
  - package-ecosystem: "github-actions"
    directory: "/"
    schedule:
      interval: "weekly"
  - package-ecosystem: "docker"
    directory: "/"
    schedule:
      interval: "weekly"
```

Notes: a dependency joins the first group it matches; majors are left ungrouped so each arrives alone; `ignore` entries need an owner and a review date in a comment.

## Renovate (`renovate.json`)

```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["config:recommended", "helpers:pinGitHubActionDigests"],
  "timezone": "America/Sao_Paulo",
  "schedule": ["* 0-5 * * 1"],
  "prConcurrentLimit": 5,
  "minimumReleaseAge": "3 days",
  "lockFileMaintenance": { "enabled": true },
  "packageRules": [
    {
      "matchDepTypes": ["devDependencies"],
      "matchUpdateTypes": ["minor", "patch"],
      "groupName": "dev dependencies (non-major)",
      "automerge": true
    },
    {
      "matchUpdateTypes": ["major"],
      "automerge": false,
      "labels": ["major-upgrade"]
    },
    {
      "matchCurrentVersion": "/^0\\./",
      "automerge": false
    }
  ]
}
```

Notes: schedule uses cron fields with `*` minutes and a window of several hours; `helpers:pinGitHubActionDigests` is part of `config:best-practices`, so it is listed explicitly here; automerge requires required status checks in branch protection; `lockFileMaintenance` runs on its own default schedule (before 4am on Monday) unless overridden.

## Upgrade PR template

```markdown
## Upgrade: <package> <from> -> <to>  (patch | minor | major)
- Release notes / migration guide read: <links>
- Breaking changes affecting us: <list or "none found">
- Codemod run: <command> (files changed: N)
- Verified: typecheck, lint, unit, integration, build, e2e smoke, staging for <time>
- Risk: low | medium | high   Rollback: revert this PR (lockfile included)
```
