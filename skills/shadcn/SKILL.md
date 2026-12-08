---
name: shadcn
description: "Use, compose and fix shadcn/ui components with the project's own CLI (npx shadcn@latest): reading components.json, init and presets, add with --dry-run/--diff, searching registries, semantic theme tokens in CSS variables, forms with Field/FieldGroup, dialogs, icons, base differences (Radix vs Base UI), and writing a custom registry (registry.json, shadcn build). Applies whenever a project has a components.json or imports from components/ui. Triggers: shadcn, shadcn/ui, components.json, npx shadcn add, componente shadcn, registry shadcn, tema shadcn, preset, formulário shadcn, Dialog Sheet shadcn. Not for: visual direction and design critique (design-ui), React performance (react-boas-praticas)."
license: MIT
metadata:
  department: frontend-design
  role: tool
  argument-hint: "<component, block or task, e.g. 'add a data table'>"
  forja-version: "0.2.0"
---

# shadcn/ui

A tool skill for working inside a project that uses shadcn/ui: components are copied into the repository as source code through a CLI, then owned and edited by the project. The rules below are adapted from the official `shadcn` skill in the shadcn-ui/ui repository (MIT) and checked against the public docs at ui.shadcn.com.

## When to use
- Adding, updating, searching, theming or fixing shadcn components, blocks and presets.
- Building screens (forms, dialogs, tables, sidebars, empty states) from shadcn parts.
- Authoring a registry to share your own components across projects.

**Not for:** deciding how the product should look, critiquing screens or writing the design record (`design-ui`); server/client splitting and bundle work (`react-boas-praticas`); the Radix to Base UI migration of a whole project (an upstream `migrate-radix-to-base` skill exists in the shadcn repo; not included here, see Handoffs).

## Core principles
1. The CLI is the source of truth. Never copy component code from memory or from raw GitHub files; run the CLI (`add`, `docs`, `view`, `--diff`) so versions, aliases and CSS match the project.
2. Look for an existing component before writing markup. A settings page is Tabs + Card + form fields; a dashboard is Sidebar + Card + Chart + Table.
3. Style through tokens, not literals. Colours come from semantic CSS variables (`bg-primary`, `text-muted-foreground`), so a theme change is one edit.
4. The components are your code: edit them deliberately (variants via `cva`), but preview upstream changes with `--dry-run` and `--diff` instead of overwriting.
5. Verify the project's real configuration first (`info`), because APIs differ by base (Radix, Base UI), Tailwind version and framework.

## Workflow
1. **Context:** from the project root run `npx shadcn@latest info --json` (use `pnpm dlx shadcn@latest` or `bunx --bun shadcn@latest` when the project uses pnpm or bun). Read: framework, `aliases`, `isRSC`, Tailwind version and CSS file, `base`, `iconLibrary`, installed components. No `components.json` means shadcn is not initialised: ask before running `init`.
2. **List what exists:** check installed components in the `ui` alias folder before adding; do not re-add or import missing ones.
3. **Find:** `npx shadcn@latest search @shadcn -q "sidebar"` (add `-t ui` or similar if the installed CLI supports the type filter; check `--help`). Never assume a registry for blocks: if the user did not name one (`@shadcn`, `@acme`, `owner/repo`), ask.
4. **Docs and examples:** `npx shadcn@latest docs button dialog` prints documentation and example URLs for the project's base; fetch them before writing code.
5. **Preview then add:** `npx shadcn@latest add button --dry-run`, then `--diff <file>` or `--view <file>`; then `add`. Third-party registry code is source you will run: read it (`--view`) before installing.
6. **Review what was added:** read the files, fix imports to the project's aliases, swap icons to the project's `iconLibrary`, and check the rules below.
7. **Verify:** typecheck, run the dev server, look at the screen in light and dark, keyboard-tab through it.

## Commands (verified on ui.shadcn.com/docs/cli)
```bash
npx shadcn@latest init [-t next|vite|start|react-router|laravel|astro] [-b base|radix|aria] [-p <preset>] [-n <name>] [--monorepo|--no-monorepo] [-d] [-f]
npx shadcn@latest apply <preset> [--only theme,font]   # apply a preset to an existing project
npx shadcn@latest preset decode|resolve|url|open <code>
npx shadcn@latest add <names|@ns/name|owner/repo/item|url> [-y] [-o] [-a] [-p <path>] [--dry-run] [--diff [file]] [--view [file]]
npx shadcn@latest search [registries] -q <text> [-l <n>] [-o <n>]    # alias: list
npx shadcn@latest view <items>
npx shadcn@latest docs <components> [-b <base>] [--json]
npx shadcn@latest info [--json]
npx shadcn@latest build [-o public/r]                  # build a registry
npx shadcn@latest migrate [--list] -f <from> -t <to>   # migrations documented: cn, icons, base-color, radix, rtl
npx shadcn@latest eject
```
Only use flags that appear in `--help` of the installed version. Preset codes are opaque: decode them with `preset decode`, never by hand.

## components.json
Fields documented by shadcn: `$schema` (`https://ui.shadcn.com/schema.json`); `style`, `tailwind.baseColor` and `tailwind.cssVariables` are fixed at init (changing them means reinstalling components); `tailwind.config` stays blank on Tailwind v4; `tailwind.css` is the global stylesheet to edit; `tailwind.prefix`; `rsc` (adds `"use client"` to client components); `tsx`; `aliases` (`components`, `ui`, `utils`, `lib`, `hooks`); `iconLibrary`; `registries` (namespaced, with URL templates containing `{name}`, optional headers and `${ENV_VAR}` expansion). See `references/registry-and-theming.md` for theming and registry authoring.

## Rules

### Styling
1. Use semantic tokens (`bg-background`, `bg-primary text-primary-foreground`, `text-muted-foreground`, `border`), never raw palette colours (`bg-blue-500`) or manual `dark:` colour overrides.
2. Use `className` for layout and spacing only (margins, width, position); do not override a component's colours or typography per use. Add a variant to the component instead.
3. Use `flex` with `gap-*` (`flex flex-col gap-4`), not `space-x-*` or `space-y-*`; `size-10` when width equals height; `truncate` for the ellipsis shorthand.
4. Combine conditional classes with `cn()`, not template-literal ternaries.
5. Do not set `z-index` on Dialog, Sheet, Popover and similar overlays; they manage stacking.
6. For status colours use a Badge variant or a semantic token (`text-destructive`); if a success token is missing, add a CSS variable to the theme and expose it (see reference), do not hard-code `text-green-600`.

### Forms
7. Lay out forms with `FieldGroup` and `Field` (`FieldLabel`, `FieldDescription`, `FieldError`); group related checkboxes or radios in `FieldSet` with `FieldLegend`.
8. Express invalid state with `data-invalid` on the `Field` and `aria-invalid` on the control; disabled with `data-disabled` on `Field` and `disabled` on the control.
9. Buttons or icons inside an input use `InputGroup` with `InputGroupAddon` and `InputGroupInput`/`InputGroupTextarea`.
10. Option sets of two to seven choices use `ToggleGroup`, not a loop of buttons with hand-made active state. Pair forms with `react-hook-form` or server-action validation per the project's choice; always validate on the server too.

### Composition
11. Items live inside their group (`SelectItem` in `SelectGroup`, `DropdownMenuItem` in `DropdownMenuGroup`, `CommandItem` in `CommandGroup`); `TabsTrigger` inside `TabsList`.
12. `Dialog`, `Sheet` and `Drawer` always need a title (`DialogTitle` etc.); hide it visually with `sr-only` if the design has none. Confirmations of destructive actions use `AlertDialog`.
13. Use the full Card anatomy (`CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`); `Avatar` always has `AvatarFallback`.
14. Use the existing parts instead of custom markup: `Alert` for callouts, `Empty` for empty states, `Separator` for dividers, `Skeleton` for loading, `Badge` for chips. Buttons have no loading prop: compose a `Spinner`, set `disabled`.
15. Custom triggers: Radix bases use `asChild`; Base UI bases use `render={<Button />}`. Check `base` from `info`; never mix them, and do not wrap a trigger in an extra element.
16. Toasts follow the project's base (for example `sonner` on Radix projects); check the docs for your base.

### Icons
17. Icons inside `Button` use `data-icon="inline-start"` or `"inline-end"` and no size classes; pass icon components as values (`icon={CheckIcon}`), and import from the project's `iconLibrary`, not always `lucide-react`.

### Safety and project hygiene
18. Never run `add --overwrite`, `apply` or `init --force` without showing what changes (`--dry-run`, `--diff`) and getting the user's confirmation; these replace files that may hold local edits.
19. Switching presets: ask whether to overwrite everything, apply only theme and font (`apply <code> --only theme,font`), or keep components (`init --preset <code> --force --no-reinstall`, then merge per component with `--diff`). Run preset commands inside the project; `apply` needs an existing `components.json`.
20. Install non-shadcn dependencies with the project's package manager (from `info`), never a different one.
21. Registries run code in your project: use only registries the user named, read `--view` output first, and never put secrets in a public registry; private registries take headers from environment variables (`${VAR}`), kept out of git.
22. Components with state or events need `"use client"` when `isRSC` is true; keep pages as Server Components and import the client leaf.
23. Edit the existing global CSS file named in `tailwind.css`; never create a second theme file.

## Anti-patterns
- Pasting component code from a blog or from memory; run `add` or `view` instead.
- `bg-blue-500`, `text-gray-600` in feature code; map to a token.
- Raw `div` + `space-y-4` forms; use `FieldGroup`.
- A hand-built modal with `fixed inset-0`; use `Dialog` or `Sheet`.
- Fixing styling per use with long `className` strings; change the variant once.
- Running `shadcn add --all` into a mature project "to be safe" (bundle and review burden).
- Overwriting customised components during an update; use `--diff` and merge.

## Handoffs
- To `design-ui`: token values and component states to define in `DESIGN.md`; map its tokens onto the CSS variables listed in `references/registry-and-theming.md`.
- To `react-boas-praticas`: which shadcn parts are client components and how to keep pages on the server.
- To `logo`: brand colours to turn into theme variables.
- To `testar-webapp`: forms and dialogs that need keyboard and flow tests.
- The upstream `migrate-radix-to-base` skill (shadcn-ui/ui `skills/migrate-radix-to-base`) covers migrating a project from Radix to Base UI; not bundled, fetch from the repository when that migration is planned.

## Sources
- [shadcn/ui CLI docs](https://ui.shadcn.com/docs/cli) — command list and flags (init, add, apply, preset, search, view, docs, info, build, migrate, eject); fetched.
- [components.json docs](https://ui.shadcn.com/docs/components-json) — fields, immutable options, Tailwind v4 blank config, registries; fetched.
- [Theming docs](https://ui.shadcn.com/docs/theming) — CSS variable convention, OKLCH, `@theme inline`, dark mode, base colours; fetched.
- [Registry getting started](https://ui.shadcn.com/docs/registry/getting-started) and [registry-item.json](https://ui.shadcn.com/docs/registry/registry-item-json) — `registry.json`, item types, `build`, targets, `cssVars`, dependencies; fetched.
- [Next.js installation](https://ui.shadcn.com/docs/installation/next) — `init -t next`, adding components; fetched.
- [Field component docs](https://ui.shadcn.com/docs/components/radix/field) — Field family and `data-invalid`/`aria-invalid`; fetched.
- [shadcn-ui/ui skills/shadcn](https://github.com/shadcn-ui/ui/tree/main/skills/shadcn) (MIT, local clone `/home/claude/repos/shadcn-ui_ui`) — the styling, forms, composition and icon rules, adapted. Open question: the local skill mentions a `ui-sdk` base and `--only` preset parts; `ui-sdk` is not in the public CLI docs page that was fetched (bases listed there: base, radix, aria), so it is not recommended here.
