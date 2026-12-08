# Feature flags and gradual rollout — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [Pete Hodgson - Feature Toggles (Martin Fowler's site)](https://martinfowler.com/articles/feature-toggles.html) - toggle categories, longevity vs dynamism, toggle point separation, testing both paths, treating toggles as inventory, expiry and caps.
- [OpenFeature - Introduction and specification](https://openfeature.dev/docs/reference/intro) - vendor-neutral API, evaluation context, providers, hooks, events, CNCF incubating status.
- [OpenFeature - Specification](https://openfeature.dev/specification/) - structure of the spec sections (evaluation API, providers, context, hooks).
- [Unleash - Feature flag best practices](https://docs.getunleash.io/topics/feature-flags/feature-flag-best-practices) - unique names, owners and expiry, removal and archive, kill switches, server-side evaluation.
- [PostHog - Feature flag best practices](https://posthog.com/docs/feature-flags/best-practices) - determinism, local evaluation, bootstrapping, naming, cleanup, gate flag.
- [GrowthBook - Feature rules](https://docs.growthbook.io/features/rules) - forced values, percentage rollouts sticky by attribute, experiments.
