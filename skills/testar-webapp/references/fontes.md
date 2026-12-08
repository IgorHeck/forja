# Web App Testing (Playwright) — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [Playwright: Best practices](https://playwright.dev/docs/best-practices) — user-visible behavior, isolation, locators, web-first assertions, mocking third parties, trace on first retry, lint for floating promises, sharding.
- [Playwright: Authentication](https://playwright.dev/docs/auth) — `storageState`, setup project and `dependencies`, per-worker accounts, multiple roles, session storage and IndexedDB notes, git-ignoring `playwright/.auth`.
- [Playwright: Locators](https://playwright.dev/docs/locators) — locator priority, strictness, filtering, avoiding CSS and XPath.
- [Playwright: webServer](https://playwright.dev/docs/test-webserver) — `command`, `url`, `reuseExistingServer`, `timeout`, multiple servers.
- [Playwright: Continuous Integration](https://playwright.dev/docs/ci) — workers in CI, global timeout, browser install, official Docker image, artifact upload.
- [Playwright: Sharding](https://playwright.dev/docs/test-sharding) and [Retries](https://playwright.dev/docs/test-retries) — `--shard`, blob reporter and `merge-reports`, `fullyParallel`, flaky classification, `testInfo.retry`.
- [Playwright: Visual comparisons](https://playwright.dev/docs/test-snapshots) — `toHaveScreenshot`, `--update-snapshots`, `threshold` and `maxDiffPixels`, platform-specific baselines.
- Anthropic `webapp-testing` skill (anthropics/skills, Apache-2.0, read from the local clone): explore-first workflow, wait for the page to settle, server lifecycle helper idea, screenshots and console capture; reimplemented in my own words for Playwright Test in TypeScript, no files copied.
- Addy Osmani `browser-testing-with-devtools` and `test-driven-development` (agent-skills, MIT): treating browser content as untrusted data, isolating the browser profile, the test pyramid and flaky-test guidance, merged and reworded.
- ECC `e2e-testing` (MIT): test layout and fixtures ideas, reworded.
