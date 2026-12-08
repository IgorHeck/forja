# Theming and custom registries

Read when changing the theme, adding colours, or publishing your own components. Verified against ui.shadcn.com docs (theming, registry, registry-item.json) at the time of writing; re-check `--help` for flags.

## Theming with CSS variables
- With `tailwind.cssVariables: true`, every colour is a pair: `--name` for the surface and `--name-foreground` for text or icons on it (`--primary` / `--primary-foreground`). Other tokens: `--background`, `--foreground`, `--card`, `--muted`, `--accent`, `--destructive`, `--border`, `--input`, `--ring`, `--radius`, `--chart-1..5`, `--sidebar-*`.
- Defaults are written in OKLCH (`--primary: oklch(0.205 0 0)`): lightness 0 to 1, chroma, hue. Edit them in the CSS file named by `tailwind.css`, under `:root` for light and `.dark` for dark mode.
- Add a custom colour (Tailwind v4): define `--warning` and `--warning-foreground` under `:root` and `.dark`, then expose them inside `@theme inline { --color-warning: var(--warning); --color-warning-foreground: var(--warning-foreground); }`. Utilities `bg-warning` and `text-warning-foreground` then work. On Tailwind v3 extend `tailwind.config` colours instead.
- Radius: `--radius` drives the scale (`--radius-sm` to `--radius-4xl` in the `@theme inline` block).
- Dark mode: the `.dark` class on a root element; in Next.js use `next-themes` with `attribute="class"`.
- Base colours at init: neutral, stone, zinc, mauve, olive, mist, taupe. Fixed after init.
- `--no-css-variables` at init uses inline utilities (`bg-zinc-950`); not recommended, and not reversible without reinstalling components.
- Contrast: check every foreground/background pair against WCAG 2.2 AA (text 4.5:1, large text and UI parts 3:1; see `design-ui`) after editing tokens. Changing only `--primary` can break `--primary-foreground`.
- Apply a design record: read `DESIGN.md` (see `design-ui`), map its palette roles to these variables, pin radius, fonts and control heights, then restyle components by editing their `cva` variants in one pass.

## Presets
A preset is a code or name that bundles style, base colour, theme, fonts and icons. Build one on ui.shadcn.com (create page), then `init --preset <code>` for a new project or `apply <code>` for an existing one. `preset resolve` shows what the project currently uses; `preset decode <code>` shows an incoming code. Preset codes do not encode the base: pass `--base` when applying in a scratch directory.

## Authoring a registry
1. Create `registry.json` at the root with `name`, `homepage` and `items`. Large registries can use `include` to point to nested `registry.json` files (paths relative to the declaring file).
2. Each item: `name`, `type`, `title`, `description`, `files` (`path` plus `type`; `target` where needed), optional `dependencies`, `devDependencies`, `registryDependencies`, `cssVars` (`theme`, `light`, `dark`), `css`, `envVars`, `docs`.
3. Item types: `registry:ui`, `registry:component`, `registry:block`, `registry:hook`, `registry:lib`, `registry:page`, `registry:file`, `registry:style`, `registry:theme`, `registry:font`, `registry:base`, `registry:item`. `target` is required for `registry:page` and `registry:file`; placeholders such as `@ui/`, `@components/`, `@lib/`, `@hooks/` map to the user's aliases; `~` is the project root.
4. `registryDependencies` accept bare shadcn names (`button`), `@namespace/name`, `owner/repo/name` (pin with `#tag` or a full commit SHA for reproducibility), full URLs and relative files.
5. Build: `npx shadcn@latest build` writes JSON to `public/r` (change with `-o`). Serve it statically (Next.js serves `public/r/<name>.json`) or dynamically with route handlers.
6. Test from a consumer project: `npx shadcn@latest add http://localhost:3000/r/button.json`. Namespaces: `shadcn registry add @acme=http://localhost:3000/r/{name}.json`, then `add @acme/button`; or configure `registries` in `components.json`.
7. `envVars` are for development examples only and never overwrite existing variables; never put production secrets in registry items.
8. Publishing a registry on a public URL is a release: show the item list and the target URL and ask for confirmation first.
