---
name: notas-cliente
description: "Customer-facing release notes and what's new. Command-only. Triggers: /forja:notas-cliente, notas de versão, novidades, changelog para cliente."
license: MIT
disable-model-invocation: true
metadata:
  department: crescimento-producao
  argument-hint: "[review|plan] <release, PR list or changelog>"
  forja-version: "0.3.0"
---

# Customer-facing release notes

This department tells customers, in their language, what changed and why it helps them, without leaking internals or unfixed vulnerabilities. It guarantees a consistent "what's new" channel that is short, scannable, benefit-first, linked to help content, and independent from the developer changelog.

## When to use
- A release, a notable improvement or a fixed bug that customers noticed.
- Setting up the in-app "what's new", the public changelog page or a monthly e-mail digest.
- Turning the technical CHANGELOG or a list of merged PRs into customer text.
- Reviewing existing notes for jargon, missing benefits, risky disclosures.
- Planning communication for a breaking change, deprecation or price change.

**Not for:** the technical changelog, commit conventions and versioning (`github`, release-please); how-to articles and full documentation (`documentar`); vulnerability handling and advisories (`seguranca`); individual replies to requesters (`feedback-clientes`); marketing launches and campaigns.

## Modes
- **build** — produces the release note text (PT-BR by default), the page or in-app entry, the e-mail digest, and the checklist of links and assets.
- **review** — audits release communication in an existing system; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of release communication for a new project; output follows the Department Plan in the same contract

## Core principles
1. **Two changelogs, two audiences.** The CHANGELOG file is for developers and is generated; customer notes are written by a human for users.
2. **Say what the user can now do, not what we changed.** "Receptionists can see the waiting list" beats "Added WaitlistView component".
3. **Short and scannable.** People skim; one sentence per item, details one click away.
4. **Honest and safe.** Never promise dates, never hide a breaking change, never disclose a vulnerability before the fix is out.
5. **Show, then tell.** A screenshot or short GIF of the new flow replaces a paragraph.

## Workflow (build)
1. **Collect inputs:** the proposals of archived changes (`forja/changes/arquivo/*/proposal.md`, section "Por quê" and "O que muda"), merged PRs, the generated CHANGELOG section, flag rollouts reaching 100 %, linked feedback items and their requesters.
2. **Filter for customer impact** (rules 1-5): keep only changes a user can notice; drop refactors, dependencies, internal tooling and anything security-sensitive.
3. **Group and order** (rules 6-9) under New, Improved, Fixed (and Heads-up for deprecations and changes needing action).
4. **Write each entry** (rules 10-18) benefit first, in the product's own vocabulary, in PT-BR.
5. **Add assets** (rules 19-21): screenshots or GIFs, links to help-center articles.
6. **Run the safety check** (rules 22-26) for security details, personal data, unreleased features and dates.
7. **Publish to the right channels** (rules 27-33): in-app, public page, e-mail digest, help-center link; notify the requesters from `feedback-clientes`.
8. **Archive and measure:** keep the page as the record; check open or click rates and support tickets for the changed areas.

## Rules

### What goes in
1. Include only changes users can see, use or are affected by: new capabilities, improvements to existing flows, fixes of problems customers noticed, deprecations, changes that need action, and price or plan changes announced by the business.
2. Exclude refactors, dependency bumps, CI changes, test-only changes and internal tooling; they live only in the technical CHANGELOG.
3. Generate the CHANGELOG with release-please from Conventional Commits (`feat:`, `fix:`, `feat!:`), but never publish it as customer notes; use it as input to know what shipped.
4. Include a `Fixed` item only when customers could notice the problem; do not list every minor bug.
5. Announce a feature when it reaches all intended users, not when it merges; a feature behind a flag for a few clinics gets no public note until rollout is broad (see `feature-flags`).

### Structure
6. Group entries under fixed headings, in this order: **New**, **Improved**, **Fixed**; add **Heads-up** at the top when users must act or something is removed. In Portuguese: Novidades, Melhorias, Correções, Atenção.
7. Give each release an entry with a date (`12 de dezembro de 2026`), a short title that names the headline change, and a permalink; newest first. A version number is optional and secondary for customers.
8. Order items within a group by customer impact, with the most important first; limit a single entry to 3-5 highlighted items and fold the rest into a short "Other improvements" list.
9. Release cadence: publish when something worth saying ships, or weekly/biweekly in a batch; never leave months of silence in the changelog.

### Writing each item
10. Start with the benefit or the user action, then the how: "Agora você pode reagendar uma consulta arrastando-a na agenda." not "Implementado drag-and-drop".
11. One to two sentences per item; link to a help-center article or video for more.
12. Use the words in the product's interface and the customers' own vocabulary (consulta, paciente, agenda, recepção), not internal names, ticket numbers, or technical terms.
13. Write in Brazilian Portuguese by default, with "você" address, active voice, present tense for what is available now ("Agora você pode..."), and verbs in the infinitive or imperative for instructions. Keep a consistent warm but professional tone; no slang, no excess exclamation marks, at most an occasional emoji if the brand already uses them.
14. Where the English audience exists, provide a separate English version rather than mixing languages in one entry.
15. For fixes, state the symptom customers saw and that it is solved ("Corrigimos o erro que impedia o envio do lembrete por WhatsApp para telefones com 9 dígitos"), without internal causes and without blame.
16. For breaking changes or removals, say what changes, who is affected, the date, and what to do, plus where to get help; give notice before the change (for example at least 30 days when practical).
17. Never promise future dates or unreleased features in release notes; use a separate roadmap communication if needed.
18. Keep a note under about 150 words per entry for the in-app view and under about 400 words for a full release page.

### Assets and links
19. Add a screenshot or a 5-10 second GIF/short video for each headline item; blur or use demo data, never real patient or customer data.
20. Provide alt text for images and keep GIFs light (under about 2 MB) so the page loads fast; do not rely on colour alone in annotations.
21. Link each item to its help-center article, and add a "What's new" link inside the help center that points to the public notes page.

### Safety and disclosure
22. Never describe a vulnerability, its exploit path or affected endpoints before the fix is released and customers have had time to update; keep details private until a fix exists, then publish a short advisory through the security process.
23. After the fix, say only what customers need: that a security improvement was made, whether they must act, and a link to the advisory if one exists. Do not mention internal systems, library names with versions, endpoints or technique details.
24. Do not mention individual customers, patients or employees, or screenshots with real data; ask permission before quoting a customer.
25. Do not include details that would help abuse the product (limits, bypasses, internal flags).
26. Have a second person (product or support) read the note before publishing; if the note touches security, privacy, billing or legal terms, the owner of that area must approve first.

### Channels
27. In-app: a "What's new" entry (menu item or small badge), short text, image, and a link to the full note; show unread state, not a blocking modal, except for changes that need action.
28. Public page: a changelog page at a stable URL (for example `/novidades`), crawlable HTML with a title per release; add an RSS/Atom feed if cheap.
29. E-mail digest: monthly or per major release, a subject line that states the benefit, 3-5 highlights with images, and a link to all changes; send only to users who opted in or whose account relationship allows it, with an unsubscribe link (LGPD and the product's e-mail policy).
30. Help center: link new features to articles and update screenshots in existing articles; deprecate old articles.
31. Support and success teams receive the notes before publication so they can answer questions.
32. Notify requesters from `feedback-clientes` personally when their request ships.
33. Measure: in-app views and clicks, e-mail open/click, support tickets about the changed area for 14 days; adjust format when nobody reads.

### Drafts from a change (called by `arquivar`)
34. `arquivar` hands over the proposal of the change being archived. Draft one to three items from "Por quê" (the problem the customer had) and "O que muda" (what they can do now), in the groups of Rule 6, benefit first, product vocabulary; drop internals, **BREAKING** details that are technical (keep who is affected, the date and what to do), and anything in "Fora do escopo" or "Suposições" that was not delivered.
35. The draft is only shown to the user; nothing is saved or published until approved, and it is not dated or announced before the rollout reaches the audience (Rule 5). If the change is behind a flag or not yet released, mark the draft "aguardando liberação" and keep it with the change notes, not in the public page.
36. A change with no customer-visible effect (refactor, tooling, `skip_specs`) gets no draft; say so in one line. Security-related changes follow Rules 22-26 and go through the `seguranca` approval.
37. Join drafts of several archived changes of the same release into one entry per Rules 7-8 when the release is written.

## Review and plan modes
In **review** or **plan** mode, read `references/revisao-e-plano.md` (checklist with severities and the deliverables per phase). Do not load it for build work.

## Anti-patterns
- Pasting the generated CHANGELOG to customers - write for users from it.
- "Bug fixes and performance improvements" - name what improved when customers could notice.
- Listing every commit - show the few things that matter.
- Announcing before the rollout reaches the audience - wait for the flag at 100 %.
- Describing a vulnerability in the note - keep private until fixed, then use the advisory process.
- Screenshots with real patient data - use a demo tenant.
- Technical wording ("endpoint", "refactor") - use product vocabulary.
- Promising a roadmap in notes - keep notes factual about what shipped.

## Handoffs
- `github` provides: the technical changelog and release list; receives: nothing from here, the two stay separate.
- `arquivar` provides: the proposal of the archived change (Por quê / O que muda); receives: a draft to show the user, never published automatically.
- `feature-flags` provides: the date a feature reached all users.
- `feedback-clientes` provides: requesters to notify; receives: shipped items.
- `seguranca` provides: the approved wording for security-related notes and advisory links.
- `analytics-produto` receives: events for "what's new" views and clicks.
- `documentar` receives: the list of features needing articles.

## Sources
Listed in `references/fontes.md` (for maintainers).
