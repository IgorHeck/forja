# Routes and providers (capabilities only)

Read when: deciding between a provider and a direct integration.

| Aspect | API provider | Direct (Sefin Nacional API) |
| --- | --- | --- |
| Municipal differences | Hidden by the provider (verify your city) | None for national emitter cities; municipal systems are separate |
| Signing | Provider signs (Focus NFe says it handles digital signature) | You sign the DPS XML and events with the certificate |
| Effort | Low: JSON in, status out | High: XML, signature, layouts, events, updates |
| Control and cost | Provider price (check page) | Your engineering time |
| Risk | Lock-in, provider availability | Layout changes, municipal parameters |
| Recommended for | Small SaaS, clinics, few cities | Large volume or special needs |

| Provider | Confirmed in official docs |
| --- | --- |
| Focus NFe | JSON API; signs and talks to authorities; per-issuance reference; webhooks recommended over polling; NFSe and NFSe Nacional endpoints (issue, query, cancel, resend); company management |
| NFE.io | NFS-e including national; asynchronous processing via HTTP 202; webhooks; certificate handling; cancellation; sandbox |
| PlugNotas (TecnoSpeed) | Emission, certificate registration, webhooks, consult, cancel, sandbox, NFSe Nacional |
| eNotas | Not verified (docs could not be opened) |

Ask every provider in writing: is my municipality supported, national standard status, cancellation/substitution, webhook retries, XML/PDF retention, exit/export of data, SLA.

## Sources
- https://doc.focusnfe.com.br/reference/introducao
- https://nfe.io/docs/
- https://docs.plugnotas.com.br/
- https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/documentacao-atual/manual-contribuintes-emissor-publico-api-sistema-nacional-nfs-e-v1-2-out2025.pdf/@@download/file
