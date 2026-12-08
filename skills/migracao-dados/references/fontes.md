# Migração de Dados — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [PostgreSQL: COPY](https://www.postgresql.org/docs/current/sql-copy.html) — CSV format, ENCODING, HEADER, ON_ERROR, REJECT_LIMIT.
- [PostgreSQL: INSERT (ON CONFLICT)](https://www.postgresql.org/docs/current/sql-insert.html) — upsert semantics, unique index inference.
- [PostgreSQL: Character set support](https://www.postgresql.org/docs/current/multibyte.html) — LATIN1, WIN1252, UTF8 conversion and validation.
- [Receita Federal: CNPJ alfanumérico (perguntas e respostas)](https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/perguntas-e-respostas/cnpj/cnpj-alfanumerico.pdf) — format, July 2026 start, module 11 check digits.
- [Serpro: incidentes de segurança com dados pessoais](https://www.serpro.gov.br/menu/noticias/noticias-2025/incidentes-seguranca-dados-pessoais) — three business days to notify ANPD, operator duty (Resolução CD/ANPD 15/2024).
- [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/leis/l13709.htm) — principles of necessity and security, roles of controller and operator (text not opened in this research).
- [ANPD: guia de segurança para agentes de pequeno porte](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/anonimizado___guia_orientat-_seg_da_inf_p_atpp.pdf) — referenced for security practice; contents not opened.
