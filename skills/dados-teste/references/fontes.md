# Test Data — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [Martin Fowler, Object Mother](https://martinfowler.com/bliki/ObjectMother.html) — what an object mother is, its reuse benefit and the coupling cost.
- [Test Data Builders (Murex Mikado kata reference)](https://murex.github.io/mikado-testbuilders-kata/docs/references/Test_Data_Builders.html) — builder with safe defaults, fluent overrides, `build()`.
- [Faker (Python) docs](https://faker.readthedocs.io/en/master/) — `Faker.seed`, `seed_instance`, no cross-patch guarantee.
- [Faker pt_BR locale](https://faker.readthedocs.io/en/master/locales/pt_BR.html) — `cpf`, `cnpj`, `cellphone_number`, `postcode`, `address`.
- [faker-js: Randomizer](https://fakerjs.dev/guide/randomizer) — seeding several instances with a shared randomizer, call-order effect.
- [faker-js: Localization](https://fakerjs.dev/guide/localization) — `fakerPT_BR`, locale fallback list.
- [Django testing tools](https://docs.djangoproject.com/en/stable/topics/testing/tools/) — rollback per test vs flush for `TransactionTestCase`.
- [Prisma: integration testing](https://www.prisma.io/docs/orm/prisma-client/testing/integration-testing) — disposable Docker Postgres, `migrate deploy`, seed and cleanup.
- [RFC 2606](https://www.rfc-editor.org/rfc/rfc2606) — reserved example/test domains.
- [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) — art. 5 (III, XI), 12 and 13 par. 4.
- [ANPD, Estudo Preliminar: anonimização e pseudonimização](https://www.gov.br/anpd/pt-br/assuntos/regulacao/agenda-regulatoria-1/cp-estudo-preliminar_anonimizacao_e_pseudon.pdf/@@display-file/file) — techniques, re-identification risks, risk-based process.
- [Receita Federal: first alphanumeric CNPJ](https://www.gov.br/receitafederal/pt-br/assuntos/noticias/2026/julho/receita-federal-gera-o-primeiro-cnpj-em-formato-alfanumerico) — 31 July 2026 start, 14 characters, existing CNPJs unchanged.
