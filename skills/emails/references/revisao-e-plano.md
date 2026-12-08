# E-mail — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Sending domain verified; SPF has one record; DKIM passes; DMARC published | `dig TXT <domain>`, `dig TXT _dmarc.<domain>`; provider dashboard; send a test to a Gmail account and view "Show original" | high |
| 2 | DMARC policy progression is planned (none, quarantine, reject) and reports are read | Read DNS and the report mailbox owner | medium |
| 3 | Transactional and marketing use different subdomains/streams | Read provider domain list and `from` addresses in code | medium |
| 4 | API key only on the server, one per environment, not in the repo or client bundle | grep for `RESEND_API_KEY` and `re_`; inspect the client bundle | critical |
| 5 | Sending happens in a worker/queue, not in a request or transaction | Read call sites of `sendEmail` | high |
| 6 | Idempotency: key per business event, plus a unique database record | Read `sendEmail`; force a retry in a test | high |
| 7 | Retries only for 429/5xx with backoff and jitter; 4xx logged | Read retry policy | medium |
| 8 | Webhook verifies signature on the raw body | Read the endpoint; send an unsigned request locally | critical |
| 9 | Hard bounces and complaints suppress the address and are checked before every send | Read suppression table and send path | high |
| 10 | Every template has a plain-text version | Inspect sent message or render with `plainText: true` | medium |
| 11 | Templates use components, `pixelBasedPreset`, no flexbox/grid/media queries, PNG/JPG images with alt | Read templates; open preview | low |
| 12 | HTML size under about 102 KB | Render and check length | low |
| 13 | Marketing mail has a visible unsubscribe link and one-click headers (List-Unsubscribe, List-Unsubscribe-Post) | Inspect headers of a sent marketing message | high |
| 14 | Opt-out and consent are stored with timestamps and honored across all lists | Read the preferences table and sending filter | high |
| 15 | No clinical data in subject or body; links need login | Read each template's props and copy | critical |
| 16 | Tracking pixels and click tracking off for transactional messages | Read provider domain or message settings | medium |
| 17 | No user input in headers without CR/LF stripping; recipients validated | Read the send function | medium |
| 18 | Verification and reset links are signed, expiring and single use | Read the token generator (see `auth`) | high |
| 19 | `email_log` exists; failures and bounce rate alert someone | Read logging and alert config | medium |
| 20 | `Html` lang matches locale; dates and currency formatted for pt-BR | Read templates | low |
| 21 | Local and staging environments cannot send to real patients | Read provider config per environment (use a catch-all inbox or a sandbox domain) | high |

## Plan: what this department delivers
- **Foundation:** provider account and verified sending subdomain; SPF, DKIM, DMARC at `p=none`; template folder with a shared layout (header, footer, brand colors); `sendEmail` with queue and idempotency; `email_log` and `suppressions` tables; webhook endpoint with signature check; staging safety (catch-all).
- **MVP:** templates for verification, password reset, invitation, appointment confirmation, reminder and cancellation, receipt; plain text twins; preview and snapshot tests; bounce and complaint handling; alert on bounce rate; staff-facing notifications by e-mail where needed (see `notificacoes`).
- **Growth:** marketing stream on its own subdomain with unsubscribe, preference center and consent records; DMARC moved to `p=quarantine` then `p=reject`; Postmaster Tools monitoring; A/B tests of subject lines; localization beyond pt-BR; optional visual editor (`@react-email/editor`) for clinic-authored newsletters; provider failover if volume justifies it.
- **Decisions the user must make:** provider (recommendation: Resend, simple API and React Email support; alternatives with SMTP such as Amazon SES for cost at volume); sending subdomains and brand name; which reminders are on by default; whether any marketing e-mail exists at MVP (recommendation: no, transactional only); legal basis wording with a lawyer. Open question: Resend's current pricing, free-tier limits and API-key permission levels were not verified here; check the provider's pricing page before committing.
- **Dependencies:** `auth` (verification and reset triggers), `jobs-filas` (queue), `lgpd` (basis, consent, retention), `documentos-legais` (privacy notice text), `segredos-config` (API keys), `observabilidade` (alerts), `notificacoes` (multi-channel).
