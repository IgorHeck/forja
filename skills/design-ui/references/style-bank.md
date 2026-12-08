# Style bank: ui-ux-pro-max integration (optional)

The `system` sub-command can use the searchable bank from the MIT-licensed project `nextlevelbuilder/ui-ux-pro-max-skill`: styles, product-type palettes with contrast-paired foregrounds, font pairings with Google Fonts links, UX guidelines, chart types and per-stack notes (CSV data plus a dependency-free Python search script). The data is about 3 MB, so it is NOT bundled in forja. Fetch it only if the user agrees, and treat results as suggestions that must be checked against the brief and against accessibility.

## Fetch
```bash
git clone --depth 1 https://github.com/nextlevelbuilder/ui-ux-pro-max-skill.git /tmp/uipro
# data and script live under src/ui-ux-pro-max/ (data/*.csv, scripts/search.py)
python /tmp/uipro/src/ui-ux-pro-max/scripts/search.py "healthcare clinic booking calm" --design-system
python /tmp/uipro/src/ui-ux-pro-max/scripts/search.py "form error summary" --domain ux
```
Use `python`, `python3` or `py -3` depending on the machine (Windows usually `python` or `py -3`). Alternatives from its README: a Claude Code plugin install or the `ui-ux-pro-max-cli` package; check the README before running any installer and ask the user first.

## How to use results
1. One dominant intent per query, two to five terms plus a constraint (product type, platform). Verify the returned domain and top row fit the product; retry once with a narrower query; if still off, say no verified match and mark the advice as general.
2. Prefer `--design-system` for a new product; `--domain ux|style|color|typography|chart|product` for a specific concern.
3. Do not write generated files into the project (`--persist`, `--output-dir`) without showing the target path and getting approval; never use `--force` to overwrite an existing master file without the user's explicit approval.
4. Reconcile with forja rules: the bank's "Healthcare App" and "Medical Clinic" rows suggest calm blue plus green and mention HIPAA; HIPAA is a US law and does not apply to a Brazilian clinic (LGPD does). Treat palette rows as starting points and recompute contrast.
5. Its ten priority categories (accessibility, touch and interaction, performance, style selection, layout and responsive, typography and colour, animation, forms and feedback, navigation, charts) agree with the order used by this skill: correctness and access first, taste later.

## Without the bank
Reason directly: pick the product type, audience, mode; choose two or three contrasting direction candidates in one sentence each; choose palette roles, a type pairing and a layout pattern; test the choice against the "would any product of this type look like this?" question; then record it in `DESIGN.md`.

## Attribution
Content summarised from the ui-ux-pro-max README and SKILL.md (MIT, Copyright 2024 Next Level Builder), read from `/home/claude/novos/nextlevelbuilder_ui-ux-pro-max-skill`.
