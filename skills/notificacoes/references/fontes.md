# Notifications — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [Apprise (caronc/apprise, BSD 2-Clause)](https://github.com/caronc/apprise) — URL-per-service model, tags with OR and AND logic, priority prefixes and per-call retry on tags, YAML configuration with `template:` placeholders and `APPRISE_TEMPLATE_<NAME>`, Python API (`notify`, tags, attachments), exit status 4 and `--dry-run`, template-security notes; read from the README and `apprise/apprise.py` in the local clone, written in my own words.
- [Apprise API (caronc/apprise-api)](https://github.com/caronc/apprise-api) — `POST /notify` and `POST /notify/{KEY}`, JSON fields (`body`, `title`, `type`, `format`, `tag`, `template`), port 8000, `/config` volume, `APPRISE_AUTH_REQUIRED`, `APPRISE_ALLOW_TEMPLATES`, `STRICT_MODE`, hardened deployment advice. Read from the GitHub page; the first 100,000 characters only, so some environment variables may be missing here.
- [Apprise documentation site](https://appriseit.com/getting-started/) — referenced by the README for service URL formats (not opened individually; look up each service there).
- [LGPD, Lei 13.709/2018](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm) — art. 8 par. 5 and art. 18 item IX on revoking consent; relevant to per-channel opt-out.
- Patterns (outbox, idempotency keys, retry with jitter, dead-letter queue): general engineering practice, not taken from a single source.
