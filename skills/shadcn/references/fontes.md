# shadcn/ui — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [shadcn/ui CLI docs](https://ui.shadcn.com/docs/cli) — command list and flags (init, add, apply, preset, search, view, docs, info, build, migrate, eject); fetched.
- [components.json docs](https://ui.shadcn.com/docs/components-json) — fields, immutable options, Tailwind v4 blank config, registries; fetched.
- [Theming docs](https://ui.shadcn.com/docs/theming) — CSS variable convention, OKLCH, `@theme inline`, dark mode, base colours; fetched.
- [Registry getting started](https://ui.shadcn.com/docs/registry/getting-started) and [registry-item.json](https://ui.shadcn.com/docs/registry/registry-item-json) — `registry.json`, item types, `build`, targets, `cssVars`, dependencies; fetched.
- [Next.js installation](https://ui.shadcn.com/docs/installation/next) — `init -t next`, adding components; fetched.
- [Field component docs](https://ui.shadcn.com/docs/components/radix/field) — Field family and `data-invalid`/`aria-invalid`; fetched.
- [shadcn-ui/ui skills/shadcn](https://github.com/shadcn-ui/ui/tree/main/skills/shadcn) (MIT, local clone `/home/claude/repos/shadcn-ui_ui`) — the styling, forms, composition and icon rules, adapted. Open question: the local skill mentions a `ui-sdk` base and `--only` preset parts; `ui-sdk` is not in the public CLI docs page that was fetched (bases listed there: base, radix, aria), so it is not recommended here.
