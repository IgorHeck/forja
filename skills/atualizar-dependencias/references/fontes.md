# Dependency Updates — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [Semantic Versioning 2.0.0](https://semver.org/) — meaning of MAJOR/MINOR/PATCH, `0.y.z`, pre-release precedence.
- [Node.js: previous releases](https://nodejs.org/en/about/previous-releases) — release phases, production on LTS only, annual cadence from Node.js 27.
- [nodejs/release schedule](https://github.com/nodejs/release#release-schedule) — LTS start, maintenance and end-of-life dates, 12 + 18 month phases.
- [npm audit](https://docs.npmjs.com/cli/v10/commands/npm-audit) — `--audit-level`, `--omit=dev`, `audit fix`, `--force`, `audit signatures`.
- [npm ci](https://docs.npmjs.com/cli/v10/commands/npm-ci) — frozen lockfile install behaviour.
- [npm outdated](https://docs.npmjs.com/cli/v10/commands/npm-outdated) — current, wanted, latest.
- [npm deprecate](https://docs.npmjs.com/cli/v10/commands/npm-deprecate) — deprecating versions and warnings at install.
- [Dependabot options reference](https://docs.github.com/en/code-security/dependabot/working-with-dependabot/dependabot-options-reference) — `groups`, `schedule`, `cooldown`, `open-pull-requests-limit`, `versioning-strategy`, `ignore`.
- [About Dependabot security updates](https://docs.github.com/en/code-security/dependabot/dependabot-security-updates/about-dependabot-security-updates) — alerts vs security vs version updates, auto-triage rules.
- [Renovate configuration options](https://docs.renovatebot.com/configuration-options/) — `schedule`, `timezone`, `groupName`, `matchUpdateTypes`, `minimumReleaseAge`, `prConcurrentLimit`, `lockFileMaintenance`, `automerge`, `rangeStrategy`.
- [Renovate preset configs](https://docs.renovatebot.com/presets-config/) — what `config:recommended` includes.
- [Renovate: dependency pinning](https://docs.renovatebot.com/dependency-pinning/) — pin apps, ranges for libraries, lockfile role.
- [OSV](https://google.github.io/osv.dev/) — database and API.
- [OSV-Scanner: scan source](https://google.github.io/osv-scanner/usage/scan-source/) — lockfile scanning, call analysis, ignores.
- [OSV-Scanner: license scanning](https://google.github.io/osv-scanner/usage/license-scanning/) — `--licenses` with an SPDX allowlist.
- [FIRST EPSS](https://www.first.org/epss/) — exploit prediction score.
- [Knip](https://knip.dev/) — unused dependencies, exports and files.
- [Next.js codemods](https://nextjs.org/docs/app/guides/upgrading/codemods) — `@next/codemod upgrade`, `--dry`, `--print`.
