# Customer-facing release notes — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Customer notes exist and are separate from the technical CHANGELOG | find the page or entries; compare with `CHANGELOG.md` | medium |
| 2 | Notes are not an auto-generated commit list | read the last 3 entries | medium |
| 3 | Entries are benefit-first, 1-2 sentences | read 10 entries | low |
| 4 | No jargon, ticket ids, internal names | scan text for PR numbers, class names, tool names | low |
| 5 | Items grouped into New, Improved, Fixed (Heads-up when needed) | read the structure | low |
| 6 | Each release has a date and a permalink | open the page | low |
| 7 | Breaking changes announced with action and date | check last breaking change communication | high |
| 8 | No unfixed vulnerability or exploit detail appears | search notes for security words; compare dates with advisories | critical |
| 9 | No real patient or customer data in text or screenshots | inspect images and text | critical |
| 10 | No promises of dates or unreleased features | grep for "em breve", "próxima semana", "vai chegar" | medium |
| 11 | Screenshots/GIFs for headline items, with alt text | open entries | low |
| 12 | In-app "what's new" exists and is not intrusive | open the app | medium |
| 13 | Public page is crawlable and at a stable URL | fetch the URL, check HTML and links | low |
| 14 | Help center links to new features and to the notes page | check links | low |
| 15 | E-mail digest respects opt-in and has unsubscribe | read a sent e-mail and the consent log | high |
| 16 | A second reviewer approves before publishing | check the process or PR template | medium |
| 17 | Cadence is regular (no gap over 2 months without a note) | list dates | low |
| 18 | Requesters from feedback are notified | compare shipped items with notifications | medium |
| 19 | Support team informed before release | check the release checklist | low |

## Plan: what this department delivers
**Foundation**
- Release-note template (PT-BR), the three groups, tone guide, safety checklist, and the rule that technical CHANGELOG stays separate (release-please).
- Decision of the first channel (public page).

**MVP**
- Public `/novidades` page; in-app "what's new" link; release checklist with reviewer; support briefing before each release.

**Growth**
- In-app badge with unread state, e-mail digest with opt-in, English version, RSS feed, screenshots workflow with demo data, measurement of reading and ticket reduction, automatic notification to requesters.

**Decisions the user usually has to make:** channels (recommend page plus in-app link first, e-mail later); cadence; who writes and who approves (recommend product writes, support reviews); languages; whether to show version numbers (recommend dates only).

**Dependencies:** `github` (release-please for the technical changelog, input list), `feature-flags` (rollout date), `feedback-clientes` (requester list), `seguranca` (advisory process and approval), `lgpd` (e-mail opt-in), `documentar` (help-center articles).
