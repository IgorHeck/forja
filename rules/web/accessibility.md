---
paths:
  - "**/*.html"
  - "**/*.tsx"
  - "**/*.jsx"
  - "**/*.vue"
  - "**/*.component.html"
---
# Accessibility (WCAG 2.2 AA)

> Extends `../web/coding-style.md`. Skill: `design-ui` (reference `accessibility-wcag22.md`). Public-sector systems in Brazil are also expected to follow eMAG; aim for WCAG 2.2 AA.

- Everything works with the keyboard: logical tab order, visible focus (never `outline: none` without a replacement), no keyboard traps, `Esc` closes dialogs, focus moves into a dialog and returns to the trigger.
- Native elements before ARIA; when building custom widgets (combobox, tabs, menu, dialog) follow the WAI-ARIA Authoring Practices pattern and its keyboard model.
- Text contrast ≥ 4.5:1 (3:1 for large text and UI components); information never by color alone.
- Images: meaningful `alt`, empty `alt=""` for decoration; icons-only buttons have an accessible name (`aria-label`).
- Forms: every field labelled, required fields marked in text, errors linked with `aria-describedby` and announced (`aria-live="polite"` region or focus to the error summary).
- Dynamic updates (toasts, async results) announced through live regions; loading states have text, not only spinners.
- Respect zoom to 200% and reflow at 320 CSS px without horizontal scroll; `lang="pt-BR"` on the document.
- Test with axe (browser extension, `@axe-core/playwright`, `jest-axe`) plus a manual keyboard pass on critical flows.
