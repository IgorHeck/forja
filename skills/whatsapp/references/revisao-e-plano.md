# WhatsApp (official Business Platform) — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Only the official API is used (no unofficial library) | Grep dependencies for session/QR-based WhatsApp libraries | critical |
| 2 | Consent recorded before any send | Read send path; query `contact_consents` | critical |
| 3 | Opt-out blocks all sends | Test STOP flow end to end | critical |
| 4 | Webhook signature validated on raw body | Read handler; send bad signature | critical |
| 5 | Verify-token handshake implemented | Run GET verification | high |
| 6 | Tokens and app secret in secret store | Grep repo and env | critical |
| 7 | Permanent system-user token, not temporary | Check token source | high |
| 8 | Templates cataloged with category and status | Read catalogue and API list | medium |
| 9 | Template status/category webhooks handled | Read handler | medium |
| 10 | 24-hour window tracked before free-form sends | Read send service | high |
| 11 | Webhook idempotent and async | Replay test | high |
| 12 | Status updates only move forward | Read status logic | medium |
| 13 | Failure codes mapped to actions, fallback exists | Read error handling | high |
| 14 | Message text has no sensitive health or card data | Read templates | high |
| 15 | Messaging limit and quality monitored | Find alert/dashboard | medium |
| 16 | Per-contact send cap | Read config | low |
| 17 | Users identified by BSUID where available | Read contact model | medium |
| 18 | Retention and deletion for messages | Read policy and jobs | medium |
| 19 | Rates and limits not hardcoded | Grep for values | low |
| 20 | Business verification done or planned | Ask owner | medium |

## Plan: what this department delivers
- **foundation:** use-case catalogue; route decision (direct vs BSP); Meta portfolio and verification started; consent model and text; secrets.
- **mvp:** templates approved; send service; webhook endpoint; reminder and confirmation loop; opt-out handling; e-mail fallback; basic dashboard.
- **growth:** quality and limit monitoring; SMS fallback; inbound conversation handling with human handoff; multi-clinic onboarding; analytics on confirmation rate.

Decisions the user must make: direct vs BSP (recommend direct Cloud API for the first release), who owns the number, reminder timing, SMS fallback budget, lawful basis and consent wording (with a lawyer). Dependencies: `pagamentos-brasil` (payment messages), a scheduler/jobs department, `seguranca-conformidade` (LGPD), `nota-fiscal` (invoice link).
