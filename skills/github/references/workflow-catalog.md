# CI workflow catalog

Read when: running `ci <type>` or building the foundation of a repository. Templates are starting points for a Node/TypeScript + PostgreSQL + Prisma + Docker project with pnpm; adapt names, paths and versions.

Conventions used in every template:
- `<SHA>` means: resolve the full 40-character commit SHA of the action's tag at generation time (`gh api repos/<owner>/<repo>/commits/<tag> --jq .sha`), put it in place and keep the version as a trailing comment (`# v4.1.0`). Never invent a SHA. Dependabot (ecosystem `github-actions`) keeps them current.
- `permissions: {}` at the top; each job lists what it needs.
- Every job has `timeout-minutes`. PR workflows have `concurrency` with cancel-in-progress.
- Required-check job names stay stable. The aggregate `ci-ok` job is the one required check.
- Untrusted values go through `env:`, never straight into `run:`.

| File | Runs on | Needs plan or secret |
| --- | --- | --- |
| `ci.yml` (quality, unit, build, migration-check, ci-ok) | PR, push to main | none |
| `e2e.yml` | PR to main | none |
| `docker-scan.yml` | PR touching Docker files, push to main | none |
| `dependency-review.yml` | PR touching manifests | public repo, or Advanced Security on private |
| `secret-scan.yml` | PR, push, daily | license key for gitleaks-action on organization repos |
| `pr-title.yml` | PR opened/edited | none |
| `actions-security.yml` | PR touching `.github/` | none |
| `codeql.yml` | PR, main, weekly | private repo needs code security enabled (confirm) |
| `release.yml` | push to main | GitHub App token or PAT recommended |
| `preview.yml` | PR | hosting-specific secret |
| `scheduled.yml` | weekly cron | none |
| `docs-links.yml` | PR touching `docs/` | none |

## ci.yml: lint and types, unit, build, migration check, aggregate

```yaml
name: CI
on:
  pull_request:
  push:
    branches: [main]
permissions: {}
concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}

jobs:
  quality:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@<SHA> # vX
        with:
          persist-credentials: false
      - uses: pnpm/action-setup@<SHA> # vX
      - uses: actions/setup-node@<SHA> # vX
        with:
          node-version-file: .nvmrc
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm lint
      - run: pnpm typecheck

  unit:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@<SHA> # vX
        with:
          persist-credentials: false
      - uses: pnpm/action-setup@<SHA> # vX
      - uses: actions/setup-node@<SHA> # vX
        with:
          node-version-file: .nvmrc
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm test

  build:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@<SHA> # vX
        with:
          persist-credentials: false
      - uses: pnpm/action-setup@<SHA> # vX
      - uses: actions/setup-node@<SHA> # vX
        with:
          node-version-file: .nvmrc
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm build

  migration-check:
    # Fails when schema.prisma changed without a migration, and applies all migrations to an empty database.
    runs-on: ubuntu-latest
    timeout-minutes: 10
    permissions:
      contents: read
    services:
      postgres:
        image: postgres:17
        env:
          POSTGRES_PASSWORD: postgres
        ports: ["5432:5432"]
        options: >-
          --health-cmd "pg_isready -U postgres" --health-interval 5s
          --health-timeout 5s --health-retries 10
    env:
      DATABASE_URL: postgresql://postgres:postgres@localhost:5432/ci
    steps:
      - uses: actions/checkout@<SHA> # vX
        with:
          persist-credentials: false
      - uses: pnpm/action-setup@<SHA> # vX
      - uses: actions/setup-node@<SHA> # vX
        with:
          node-version-file: .nvmrc
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm prisma migrate deploy
      # Exit code 2 = the migrated database differs from schema.prisma (a migration is missing). Prisma 7+ flags.
      - run: pnpm prisma migrate diff --exit-code --from-config-datasource --to-schema prisma/schema.prisma

  ci-ok:
    # The single required status check.
    if: always()
    needs: [quality, unit, build, migration-check]
    runs-on: ubuntu-latest
    timeout-minutes: 2
    permissions: {}
    steps:
      - name: All required jobs succeeded
        env:
          RESULTS: ${{ join(needs.*.result, ',') }}
        run: |
          echo "results: $RESULTS"
          case ",$RESULTS," in *,failure,*|*,cancelled,*|*,skipped,*) exit 1 ;; esac
```

Notes: `--from-config-datasource` and `--to-schema` are the Prisma 7+ flags (the CLI reference says `--from-url` and `--from-schema-datasource` were removed in v7); on an older Prisma use the flags from that version's CLI reference. Pin the Postgres image to the production major version.

## e2e.yml: Playwright on critical flows

```yaml
name: E2E
on:
  pull_request:
    branches: [main]
permissions: {}
concurrency:
  group: e2e-${{ github.ref }}
  cancel-in-progress: true
jobs:
  e2e:
    runs-on: ubuntu-latest
    timeout-minutes: 25
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@<SHA> # vX
        with:
          persist-credentials: false
      - uses: pnpm/action-setup@<SHA> # vX
      - uses: actions/setup-node@<SHA> # vX
        with:
          node-version-file: .nvmrc
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm exec playwright install --with-deps chromium
      - run: pnpm test:e2e
      - uses: actions/upload-artifact@<SHA> # vX
        if: failure()
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 7
```

Keep it to the critical flows (login, core record create/read, payment in test mode). Add `e2e` to `ci-ok` `needs` once stable.

## docker-scan.yml: build and scan the image

```yaml
name: Docker scan
on:
  pull_request:
    paths: ["Dockerfile", ".dockerignore", "package.json", "pnpm-lock.yaml"]
  push:
    branches: [main]
permissions: {}
jobs:
  scan:
    runs-on: ubuntu-latest
    timeout-minutes: 20
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@<SHA> # vX
        with:
          persist-credentials: false
      - run: docker build -t app:${{ github.sha }} .
      - uses: aquasecurity/trivy-action@<SHA> # vX
        with:
          image-ref: app:${{ github.sha }}
          format: table
          exit-code: "1"
          ignore-unfixed: true
          vuln-type: os,library
          severity: CRITICAL,HIGH
```

Use `.trivyignore` with a reason and expiry date for accepted findings. Run as non-root in the Dockerfile and keep secrets out of image layers (`containers-ambientes`).

## dependency-review.yml

```yaml
name: Dependency review
on:
  pull_request:
    paths: ["package.json", "pnpm-lock.yaml", "Dockerfile"]
permissions: {}
jobs:
  review:
    runs-on: ubuntu-latest
    timeout-minutes: 5
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@<SHA> # vX
        with:
          persist-credentials: false
      - uses: actions/dependency-review-action@<SHA> # vX
        with:
          fail-on-severity: high
          # allow-licenses: MIT, Apache-2.0, BSD-2-Clause, BSD-3-Clause, ISC   (decide with the user; mutually exclusive with deny-licenses)
```

Private repositories need GitHub Advanced Security for this action. Add `pull-requests: write` plus `comment-summary-in-pr: on-failure` only if a PR comment is wanted.

## secret-scan.yml

```yaml
name: Secret scan
on:
  pull_request:
  push:
    branches: [main]
  schedule:
    - cron: "17 4 * * *"
permissions: {}
jobs:
  gitleaks:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    permissions:
      contents: read
      pull-requests: read
    steps:
      - uses: actions/checkout@<SHA> # vX
        with:
          fetch-depth: 0
          persist-credentials: false
      - uses: gitleaks/gitleaks-action@<SHA> # vX
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          GITLEAKS_LICENSE: ${{ secrets.GITLEAKS_LICENSE }} # needed only for organization repos
          GITLEAKS_ENABLE_COMMENTS: "false"
```

This complements, not replaces, GitHub secret scanning with push protection. A leaked secret is rotated first, removed from history second (`segredos-config`).

## pr-title.yml: Conventional Commits check

```yaml
name: PR title
on:
  pull_request:
    types: [opened, edited, reopened, synchronize]
permissions: {}
jobs:
  validate:
    runs-on: ubuntu-latest
    timeout-minutes: 3
    permissions:
      pull-requests: read
    steps:
      - uses: amannn/action-semantic-pull-request@<SHA> # vX
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
        with:
          types: |
            feat
            fix
            docs
            refactor
            perf
            test
            build
            ci
            chore
            revert
          subjectPattern: ^(?![A-Z]).+$
          subjectPatternError: The subject "{subject}" must not start with an uppercase letter.
```

It uses `pull_request`, not `pull_request_target`, because it only reads the title. Fork PRs get a read-only token, which is enough for this check; confirm on first run. Some repositories use `pull_request_target` for this action to post comments; that trigger needs care (no checkout of PR code).

## actions-security.yml: actionlint and zizmor

```yaml
name: Actions security
on:
  pull_request:
    paths: [".github/workflows/**", ".github/actions/**", ".github/zizmor.yml"]
  push:
    branches: [main]
    paths: [".github/workflows/**", ".github/actions/**", ".github/zizmor.yml"]
permissions: {}
jobs:
  actionlint:
    runs-on: ubuntu-latest
    timeout-minutes: 5
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@<SHA> # vX
        with:
          persist-credentials: false
      - name: Run actionlint
        run: |
          bash <(curl -fsSL https://raw.githubusercontent.com/rhysd/actionlint/<TAG>/scripts/download-actionlint.bash) <VERSION>
          ./actionlint -color
        # Prefer a pinned release binary with a checksum, or a pinned container image, over piping a script. Decide with the user.
  zizmor:
    if: github.event_name == 'push' || !github.event.pull_request.head.repo.fork
    runs-on: ubuntu-latest
    timeout-minutes: 10
    permissions:
      contents: read
      actions: read
      security-events: write
    steps:
      - uses: actions/checkout@<SHA> # vX
        with:
          persist-credentials: false
      - uses: zizmorcore/zizmor-action@<SHA> # vX
```

`security-events: write` lets zizmor upload SARIF to code scanning (requires code scanning availability on the plan). Without it, run zizmor with the CLI and fail on findings. Both tools are static, so no secrets are needed.

## codeql.yml

```yaml
name: CodeQL
on:
  pull_request:
    branches: [main]
  push:
    branches: [main]
  schedule:
    - cron: "31 5 * * 1"
permissions: {}
jobs:
  analyze:
    runs-on: ubuntu-latest
    timeout-minutes: 30
    permissions:
      contents: read
      security-events: write
    strategy:
      fail-fast: false
      matrix:
        language: [javascript-typescript, actions]
    steps:
      - uses: actions/checkout@<SHA> # vX
        with:
          persist-credentials: false
      - uses: github/codeql-action/init@<SHA> # vX
        with:
          languages: ${{ matrix.language }}
          build-mode: none
      - uses: github/codeql-action/analyze@<SHA> # vX
        with:
          category: /language:${{ matrix.language }}
```

The schedule only runs from the default branch. On private repositories confirm that code scanning is available on the plan.

## release.yml: release-please

```yaml
name: Release
on:
  push:
    branches: [main]
permissions: {}
jobs:
  release-please:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    permissions:
      contents: write
      pull-requests: write
      issues: write
    outputs:
      release_created: ${{ steps.rp.outputs.release_created }}
      tag_name: ${{ steps.rp.outputs.tag_name }}
    steps:
      - id: rp
        uses: googleapis/release-please-action@<SHA> # v4
        with:
          # A GitHub App token or fine-grained PAT here lets required checks run on the release PR.
          token: ${{ secrets.RELEASE_PLEASE_TOKEN }}
          config-file: release-please-config.json
          manifest-file: .release-please-manifest.json
```

`release-please-config.json`:

```json
{
  "$schema": "https://raw.githubusercontent.com/googleapis/release-please/main/schemas/config.json",
  "packages": {
    ".": {
      "release-type": "node",
      "changelog-sections": [
        { "type": "feat", "section": "Features" },
        { "type": "fix", "section": "Bug Fixes" },
        { "type": "perf", "section": "Performance" },
        { "type": "docs", "section": "Documentation" },
        { "type": "chore", "section": "Chores", "hidden": true }
      ]
    }
  }
}
```

`.release-please-manifest.json`: `{ ".": "0.1.0" }` (the current version). A deploy job can `needs: release-please` and run `if: needs.release-please.outputs.release_created == 'true'` against a protected `production` environment (see `lancar`).

## preview.yml: preview deploy per PR (template, host-specific)

```yaml
name: Preview
on:
  pull_request:
    types: [opened, synchronize, reopened, closed]
permissions: {}
concurrency:
  group: preview-${{ github.event.pull_request.number }}
  cancel-in-progress: true
jobs:
  deploy:
    if: github.event.action != 'closed' && github.event.pull_request.head.repo.full_name == github.repository
    runs-on: ubuntu-latest
    timeout-minutes: 15
    environment: preview
    permissions:
      contents: read
      pull-requests: write
    steps:
      - uses: actions/checkout@<SHA> # vX
        with:
          persist-credentials: false
      # Replace with the host's deploy step (Vercel, Fly, Cloud Run...). Use the preview database and test credentials only.
      - run: echo "deploy preview for PR $PR_NUMBER"
        env:
          PR_NUMBER: ${{ github.event.pull_request.number }}
```

Only for PRs from the same repository (forks get no secrets). Previews use sandbox keys and a seeded test database with no real patient data. A `closed` job should tear the preview down.

## scheduled.yml: weekly maintenance

```yaml
name: Scheduled maintenance
on:
  schedule:
    - cron: "43 6 * * 1"
  workflow_dispatch:
permissions: {}
jobs:
  audit:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@<SHA> # vX
        with:
          persist-credentials: false
      - uses: pnpm/action-setup@<SHA> # vX
      - uses: actions/setup-node@<SHA> # vX
        with:
          node-version-file: .nvmrc
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm audit --audit-level high
  stale:
    runs-on: ubuntu-latest
    timeout-minutes: 5
    permissions:
      issues: write
      pull-requests: write
    steps:
      - uses: actions/stale@<SHA> # vX
        with:
          days-before-stale: 60
          days-before-close: 14
          exempt-issue-labels: "prio:alta,status:bloqueado"
```

The stale job is optional. Scheduled workflows run only from the default branch and GitHub may pause them on inactive repositories.

## docs-links.yml: link check and Markdown format (pairs with `documentar`)

```yaml
name: Docs
on:
  pull_request:
    paths: ["docs/**", "README.md", "**/*.md"]
permissions: {}
concurrency:
  group: docs-${{ github.ref }}
  cancel-in-progress: true
jobs:
  links:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@<SHA> # vX
        with:
          persist-credentials: false
      - uses: lycheeverse/lychee-action@<SHA> # v2
        with:
          args: --no-progress --root-dir "$(pwd)" --cache --max-cache-age 1d './docs/**/*.md' './README.md'
          fail: true
```

Add a `.lycheeignore` for localhost and private URLs. Run a Markdown linter (for example markdownlint-cli2) as a second step if the user wants format checks; confirm the tool before adding it.
