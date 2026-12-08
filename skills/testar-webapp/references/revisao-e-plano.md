# Web App Testing (Playwright) — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Critical journeys covered: login per role, main care or money flow, permission and tenant boundaries | Compare spec list to the critical-journey list | high |
| 2 | Tests use role, label and text locators; few or no CSS/XPath or `nth()` | grep specs for `locator('.`, `xpath`, `nth(` | medium |
| 3 | Assertions are web-first and retrying; no `expect(await ...isVisible())` | grep specs | medium |
| 4 | No `waitForTimeout` or fixed sleeps | `grep -rn "waitForTimeout" e2e` | high |
| 5 | Each test creates and owns its data; no ordering dependence | Run with `--workers=4 --repeat-each=5` and in reverse order | high |
| 6 | Auth through setup project and `storageState`; one account per worker where state changes | Read config and fixtures | medium |
| 7 | `playwright/.auth` and report folders are git-ignored | `git check-ignore -v playwright/.auth/x.json` | high |
| 8 | No real credentials, real patient data or production URLs in tests or config | grep for URLs and secrets; read `.env.test` handling | critical |
| 9 | Third-party calls mocked (payments, e-mail, WhatsApp) | Read `page.route` usage and env config | high |
| 10 | The server is started and stopped by the config (`webServer`) and CI uses a fresh one | Read `playwright.config.ts` | medium |
| 11 | `forbidOnly` on in CI; retries limited; trace on first retry; global timeout set | Read config | medium |
| 12 | Flaky tests are tracked; quarantined tests have owner and deadline | Read the report history and `fixme` annotations | medium |
| 13 | Visual snapshots generated and compared in the same CI image; dynamic regions masked | Read snapshot config and workflow | medium |
| 14 | Accessibility scan on key pages | Read specs for axe usage | low |
| 15 | Unexpected console errors and 5xx fail the test | Read fixtures | low |
| 16 | CI uploads report and traces; secrets and auth files not uploaded; short retention | Read the workflow | high |
| 17 | Suite duration under budget; sharding configured with blob reports and merge job when large | Read workflow and last run times | medium |
| 18 | E2E runs against a dedicated, reset test database, never shared dev or production | Read compose/CI service setup | critical |
| 19 | Tests of roles verify denial as well as success (403/redirect), including cross-tenant URLs | Read the permission specs | high |
| 20 | Explore mode: reports include screenshots, console and network evidence with exact text | Read the last exploration report | low |

## Plan: what this department delivers
- **Foundation:** Playwright installed with `playwright.config.ts` (webServer, baseURL, trace on first retry, CI reporter); a test database and seed command; the setup project with `storageState` for each role; a first smoke test and a login test; `.gitignore` entries; the list of critical journeys agreed with the user.
- **MVP:** e2e for the main flows (register patient, book and cancel appointment, role permissions, cross-tenant denial, payment with a mocked provider, e-mail verification with a catcher); fixtures for data; GitHub Actions workflow with browser install, artifact upload and required status check once stable; flaky tracking.
- **Growth:** sharded CI with merged reports; visual snapshots for key screens in the Playwright Docker image; axe accessibility checks; mobile viewport project for the responsive flows; scheduled run against staging as a smoke check after deploys; performance budgets in e2e where useful (see `performance`).
- **Decisions the user must make:** which journeys are critical (recommendation: five to ten at MVP); which browsers (recommendation: Chromium in PRs, add WebKit nightly because iPhone users exist); whether e2e blocks merging (recommendation: yes after two stable weeks); whether visual tests are worth the baseline maintenance (recommendation: only for a handful of screens); staging environment availability.
- **Dependencies:** `dados-teste` (seed data), `containers-ambientes` (test database and services in CI), `auth` (roles and login), `tdd` (lower test layers), `homologacao` (staging), `emails` (message catcher), `lancar` (pre-release gate), `github` (workflow conventions).
