# Account setup and route (direct vs BSP)

Read when: starting the account, choosing a route, or onboarding a new clinic.

## Setup checklist
1. Meta Business portfolio owned by the company (not a personal profile of an employee).
2. Business verification started with company documents consistent with the CNPJ.
3. Meta developer app with the WhatsApp product added (confirm app type in the current get-started guide); app secret stored in the secret manager.
4. WhatsApp Business Account (called Messaging account in the docs) connected to the app.
5. Phone number and an approved display name. Whether a number already used in the WhatsApp app can be migrated: check Meta's current docs (not confirmed in this research).
6. System user with permanent token and permissions `business_management`, `whatsapp_business_messaging`, `whatsapp_business_management`.
7. Webhook URL (HTTPS), verify token and subscription to fields.
8. Billing setup on the Meta account (check Meta's current requirements).
9. Test with the provided test number before using the real one.

## Direct Cloud API vs BSP
| Criterion | Direct Cloud API | BSP / partner |
| --- | --- | --- |
| Control and data | Full | Depends on contract |
| Effort | You build webhooks, templates, monitoring | Some pieces ready (inbox, flows) |
| Cost | Meta rates | Meta rates plus provider fee (check provider page) |
| Multi-clinic onboarding | You build embedded flows (Tech Provider path) | Often supported |
| Risk | Your team handles policy and quality | Shared; check lock-in and number portability |

Questions for any BSP: markup over Meta rates, who owns the WABA and number, data export, template API access, webhooks to your system, support language, exit process.

## Sources
- https://developers.facebook.com/documentation/business-messaging/whatsapp/get-started
- https://developers.facebook.com/documentation/business-messaging/whatsapp/messaging-limits
