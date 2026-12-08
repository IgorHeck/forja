> Versão para leitura humana. A skill em si é o arquivo em inglês `skills/dados-teste/SKILL.md`; este arquivo nunca é carregado pelo Claude.

---
name: dados-teste
description: Projeta e revisa dados de teste: factories e test data builders em vez de fixtures estáticas, dados falsos realistas com Faker (pt_BR: CPF/CNPJ com formato válido porém falsos, endereços e telefones brasileiros), seeds determinísticos, isolamento por teste (rollback de transação ou schema novo), scripts de seed para dev e demo, dados de caso-limite (acentos, nomes longos, fusos horários, 29 de fevereiro) e tratamento seguro de dados de produção sob a LGPD (anonimização, pseudonimização e seus limites). Use ao escrever factories, seeds ou dados de demo, ou ao auditar dados de teste. Não é para: escrever os testes ou estratégia de testes, homologação com o cliente (homologacao), modelagem de schema (modelar-banco).
license: MIT
metadata:
  department: qualidade
  argument-hint: "[review|plan] <factories | seeds | anonymization | area>"
  forja-version: "0.1.0"
---

# Dados de Teste

Este departamento é dono da origem dos dados de teste e de demonstração: como são construídos, como permanecem determinísticos e isolados e como se mantêm livres de dados pessoais reais. Resultado garantido: cada teste cria exatamente os dados de que precisa, os resultados são reproduzíveis, nenhum dado de pessoa real fica desprotegido em ambiente que não seja produção, e os ambientes de dev/demo podem ser reconstruídos com um comando.

## Quando usar
- Criar ou refatorar factories, builders, fixtures ou scripts de seed.
- Testes instáveis (flaky) por dados compartilhados, ordem, valores aleatórios ou relógio.
- Alguém quer "copiar a produção para a homologação" ou carregar registros reais de clientes numa demo.
- Montar um ambiente de demo ou treinamento com dados brasileiros verossímeis.
- Decidir como os dados são limpos entre os testes.

**Não é para:** estratégia de testes, pirâmide de testes, escrita de asserções (skills de teste deste departamento); execução de aceite com o cliente (`homologacao`); desenho de schema (`modelar-banco`); segredos e controle de acesso dos ambientes (`lgpd`, `segredos-config`).

## Modos
- **build** — produz factories/builders, configuração determinística do Faker, helpers de isolamento, scripts de seed (dev, demo) e, quando necessário, um pipeline de anonimização com uma política curta de dados.
- **review** — audita os dados de teste de um sistema existente; a saída segue o Review Report de `../diretor/references/contract.md`
- **plan** — como chefe de dados de teste de um projeto novo; a saída segue o Department Plan do mesmo contrato

## Princípios centrais
1. **Cada teste é dono dos seus dados.** Um teste que depende de linhas criadas em outro lugar quebra quando a ordem ou o conteúdo muda. Crie o mínimo, dentro do teste ou do seu setup.
2. **Padrões válidos, sobrescritas explícitas.** A factory devolve um objeto válido; o teste sobrescreve só os campos de que trata, e o leitor vê o que importa.
3. **Aleatório, mas repetível.** O realismo vem do Faker; a reprodutibilidade vem de uma seed impressa na falha.
4. **Falso é falso.** Dado sintético é o padrão. Dado real é exceção e exige anonimização ou pseudonimização, base legal e um responsável.
5. **Isolamento é barato quando nasce no projeto.** Rollback de transação ou schema novo por worker vence limpeza manual.
6. **Casos-limite também são dados.** Acentos, nomes longos, fusos estranhos e 29 de fevereiro são produzidos de propósito, não descobertos em produção.

## Fluxo (build)
1. Leia o Project Profile. Liste as entidades que os testes tocam, o banco, o runner de testes e se rodam em paralelo.
2. Escolha o padrão por entidade: **builder/factory** para tudo com mais de 3 campos ou relações; um **exemplo nomeado** pequeno (estilo object mother) só para dados de referência estáveis e muito compartilhados, como uma "clínica padrão".
3. Crie `tests/factories/` (ou `test/support/factories/`) com um arquivo por entidade. Cada um exporta `build()` (em memória) e `create()` (persistido).
4. Adicione um módulo de instância única do Faker (`tests/support/faker.ts`) com locale pt_BR e seed vinda de `TEST_SEED` (padrão: número fixo, para o CI ser estável).
5. Adicione helpers brasileiros: `cpf()`, `cnpj()`, `phone()`, `cep()` que produzam valores com formato e dígitos verificadores válidos (veja Regras).
6. Escolha a estratégia de isolamento (Regras, "Isolamento") e implemente uma vez no setup de testes, não em cada teste.
7. Escreva o catálogo de casos-limite (`tests/factories/edge-cases.ts`) e reutilize em testes unitários, de integração e e2e.
8. Escreva os scripts `seed:dev` e `seed:demo`; ambos idempotentes, ambos recusam rodar com `NODE_ENV=production` ou com host de banco fora de uma lista permitida.
9. Se pedirem dados de produção: pare, execute o checklist de anonimização (Regras, "Dados de produção"), mostre o plano e peça confirmação explícita antes de tocar em qualquer dado real.
10. Rode a suíte três vezes com valores diferentes de `TEST_SEED` e uma vez em ordem aleatória; tudo verde, senão corrija o vazamento.

## Regras

### Padrão: builders e factories em vez de fixtures estáticas
1. Prefira factories ou test data builders a arquivos de fixture estáticos. Um builder guarda um padrão seguro para cada campo, expõe sobrescritas fluentes e um método `build()`; assim os testes dizem só o que lhes importa e continuam funcionando quando campos são adicionados.
2. Use um object mother (classe com exemplos nomeados prontos) só para poucos casos de referência compartilhados; ele acopla muitos testes a um único conjunto de dados, então mudá-lo é caro. Prefira um mother que devolva um builder, para os testes ainda poderem ajustá-lo.
3. Nunca compartilhe fixtures mutáveis entre testes. Fixtures estáticas em JSON/SQL só são aceitáveis para dados de referência imutáveis (códigos de UF, listas CBO/CID, tabelas de municípios) carregados uma vez.
4. Mantenha `build()` sem I/O. `create()` persiste chamando o código real da aplicação ou o repositório sempre que possível, para as invariantes de negócio valerem; SQL direto só para setup de desempenho.
5. Torne as relações preguiçosas e explícitas: `appointmentFactory.create({ patient })`. Uma associação padrão cria um pai válido, nunca um global compartilhado.
6. Nomeie as factories pelo domínio (`aPatient()`, `aClinicWithTwoDoctors()`) e mantenha cada uma com menos de 30 linhas; componha, não copie.
7. Um objeto construído pela factory deve passar nos validadores de produção. Adicione um teste por factory afirmando que `build()` é válido; isso pega o desvio quando o schema muda.

### Faker e realismo
1. Use o locale pt_BR. Em Python, `Faker('pt_BR')` oferece `cpf()`, `cnpj()`, `cellphone_number()`, `postcode()` e `address()`. No faker-js use `fakerPT_BR` de `@faker-js/faker`, ou monte `new Faker({ locale: [pt_BR, en, base] })` para que métodos ausentes no pt_BR caiam num fallback em vez de lançar erro.
2. Não suponha que o faker-js tenha gerador de CPF/CNPJ; escreva um helper pequeno (abaixo) ou use um pacote mantido depois de conferir a lógica dos dígitos verificadores.
3. CPF: nove dígitos-base mais dois verificadores (módulo 11 com pesos 10..2 e depois 11..2; resto resultando em 10 vira 0). Rejeite as 11 sequências de dígitos repetidos. Um CPF com dígitos válidos pode pertencer a uma pessoa real, então nunca envie CPFs gerados a serviços reais de terceiros (pagamento, SMS, APIs governamentais).
4. CNPJ: desde 31 de julho de 2026 a Receita Federal emite CNPJs alfanuméricos (14 caracteres; os CNPJs existentes continuam válidos). Faça validadores e dados de teste aceitarem as formas numérica e alfanumérica e inclua ao menos uma amostra alfanumérica nos casos-limite. A regra exata do dígito verificador para letras deve vir do documento técnico da Receita Federal, não da memória.
5. E-mail: use sempre domínios reservados (`example.com`, `example.org` ou `.test`, conforme a RFC 2606) para que um teste nunca envie e-mail a uma pessoa real.
6. Telefones: gere com o provider pt_BR e mantenha no catálogo as variações do formato +55 (com e sem nono dígito, com e sem pontuação). Não há faixa "falsa" reservada de telefones no Brasil verificada; nunca ligue nem envie SMS para números gerados.
7. Endereços e CEP: valores com formato válido do Faker servem; não conte com que existam. Para testes de geocodificação use uma lista fixa, versionada, de endereços públicos reais (por exemplo, prefeituras), não gerados.
8. Datas: nunca chame `now()` numa factory. Injete um relógio ou passe um `refDate` fixo para os testes não mudarem de significado à meia-noite.
9. Evite geradores aleatórios "únicos" para colunas únicas. Derive os valores de um contador ou sequência (`user-${n}@example.com`), pois geradores aleatórios-únicos ficam lentos e ainda podem colidir.

```ts
// tests/support/faker.ts
import { Faker, pt_BR, en, base } from '@faker-js/faker';
export const SEED = Number(process.env.TEST_SEED ?? 20260101);
export const faker = new Faker({ locale: [pt_BR, en, base] });
faker.seed(SEED);
console.info(`TEST_SEED=${SEED}`); // reexecute uma falha com o mesmo valor

// tests/support/br.ts: CPF com dígitos verificadores válidos (falso, pode coincidir com um real)
export function cpf(rand: () => number = Math.random): string {
  const d = Array.from({ length: 9 }, () => Math.floor(rand() * 10));
  if (d.every((x) => x === d[0])) d[8] = (d[8] + 1) % 10;
  const dv = (xs: number[]) => {
    const s = xs.reduce((a, x, i) => a + x * (xs.length + 1 - i), 0);
    const r = (s * 10) % 11;
    return r === 10 ? 0 : r;
  };
  d.push(dv(d)); d.push(dv(d));
  return d.join('').replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}
```

### Determinismo
1. Faça o seed do Faker uma vez por processo de teste e imprima a seed. No faker-js: se existirem várias instâncias, compartilhe um randomizer e faça o seed uma vez, pois semear só uma instância prejudica a reprodutibilidade. Em Python: `Faker.seed(n)` para o gerador compartilhado, `seed_instance(n)` para uma instância.
2. Lembre que a ordem das chamadas muda os resultados: adicionar uma chamada `faker.person.firstName()` desloca tudo o que vem depois. Faça seed por arquivo de teste (`faker.seed(hash(testName))`) quando os testes não puderem influenciar uns aos outros.
3. Fixe a versão exata do Faker. A documentação do Python afirma que a saída com seed não é garantida idêntica entre versões de patch; por isso nunca afirme um valor literal gerado.
4. Congele ou injete tempo e fuso: rode os testes com `TZ=America/Sao_Paulo` e uma segunda passada com `TZ=UTC`; simule o relógio nos testes em vez de ler o relógio do sistema.
5. Um teste aleatório que falha deve ser reproduzível pelo log: imprima `TEST_SEED` e o nome do teste; o CI o envia na saída da falha.
6. Rode um job de CI com seed aleatória e os demais com seed fixa; o job aleatório encontra suposições ocultas sem desestabilizar o pipeline principal.

### Isolamento
1. Padrão para bancos relacionais: envolva cada teste numa transação e faça rollback no fim (o `TestCase` do Django funciona assim; Rails e outros têm equivalentes). Rápido, sem código de limpeza.
2. Use truncate-e-reseed (`TransactionTestCase` do Django) ou schema novo só para testes que precisam observar commits, usar várias conexões, `SELECT ... FOR UPDATE` ou exercitar workers em segundo plano.
3. Em runners paralelos dê a cada worker seu próprio banco ou schema (`app_test_${WORKER_ID}`); nunca compartilhe um banco entre workers.
4. Testes de integração Prisma/Node: rode um container Postgres descartável, aplique as migrations com `prisma migrate deploy`, faça seed em `beforeAll` e limpe em `afterAll` (ou trunque com SQL puro, na abordagem genérica). Nunca aponte testes para o banco de desenvolvimento.
5. Travas de segurança: o bootstrap de testes aborta quando `DATABASE_URL` não contém o nome do banco de teste ou aponta para host não local.
6. Estado externo (filas, caches, object storage, índices de busca) precisa do mesmo isolamento: prefixo por worker, limpeza no setup ou container efêmero.
7. Não dependa da ordem dos testes. Rode a suíte em ordem aleatória no CI ao menos toda noite.

### Seeds para dev e demo
1. Forneça `seed:dev` (amplo, aleatório, muitas linhas, para desenvolvedores) e `seed:demo` (pequeno, curado, história estável, para vendas e treinamento). São scripts diferentes.
2. Ambos são idempotentes (upsert por chave natural) ou começam com um reset explícito atrás de uma flag `--reset` que imprime o banco-alvo e espera confirmação.
3. Os dados de demo contam uma história verossímil com seeds fixas, nomes realistas e datas relativas a "hoje", para a demo nunca parecer velha; evite pessoas famosas, empresas e instituições reais.
4. Os seeds criam usuários com senhas descartáveis documentadas apenas em ambientes que não são produção, e o script se recusa a rodar contra produção.
5. Os seeds passam pelo mesmo código de domínio da aplicação, para as invariantes valerem; mudanças de schema devem quebrar o seed no CI, não na frente do cliente.
6. Mantenha os scripts de seed no repositório e rode-os no CI contra um banco novo para provar que ainda funcionam.

### Dados de caso-limite
1. Mantenha um catálogo e teste todo campo de texto com: acentos e cedilha (`João`, `Conceição`), caracteres combinantes (formas NFD vs NFC de `é`), apóstrofos e hífens (`D'Ávila`, `Silva-Souza`), nomes muito longos (ao menos 200 caracteres; confira limites de coluna e de layout), nomes de uma palavra só, emoji, texto da direita para a esquerda, espaços no início e no fim, caracteres especiais de SQL e HTML.
2. Especificidades brasileiras: nomes com preposições (`da`, `de`, `dos`), CPF com e sem máscara, CEP com e sem hífen, telefones com e sem nono dígito, CNPJ alfanumérico, códigos de UF, nomes de municípios com acento.
3. Tempo: datas em torno de mudanças de horário de verão (o Brasil extinguiu o horário de verão em 2019; mantenha um ano antigo para testar dados legados e um fuso estrangeiro para testar conversões), limites de meia-noite, `America/Sao_Paulo` vs `America/Manaus` vs UTC, dia bissexto (`2024-02-29`, `2028-02-29`), virada de ano, pessoa nascida em 29 de fevereiro, cálculo de idade no dia do aniversário.
4. Números e dinheiro: zero, negativo, arredondamento do tipo 0,1 + 0,2, valores com 3 ou mais casas decimais, o valor máximo da coluna.
5. Vazio e nulo: string vazia vs null vs ausente, listas vazias, um elemento, milhares de elementos.
6. Tamanhos: primeira página, última página, exatamente uma página, zero linhas, limite de paginação.

### Dados de produção e LGPD
1. Padrão: nunca copie dados de produção para dev, teste, homologação ou demo. Dados anonimizados ou sintéticos são a norma; dado pessoal real em homologação exige a mesma proteção e base legal da produção.
2. Conheça a distinção legal. Pela LGPD (Lei 13.709/2018), dado anonimizado em regra está fora da lei, salvo se o processo puder ser revertido com meios próprios do controlador ou com esforço razoável (art. 12); dado pseudonimizado (art. 13, § 4º) só pode ser religado à pessoa por informação adicional mantida separadamente, e continua sendo dado pessoal.
3. Trate o resultado de mascarar, aplicar hash ou tokenizar como **pseudonimizado**, portanto ainda dado pessoal, a menos que uma avaliação de risco documentada mostre que a reidentificação não é razoavelmente possível.
4. Técnicas, com limites (estudo preliminar da ANPD): supressão (remover colunas/linhas), generalização (faixas etárias, CEP truncado em 5 dígitos, mês em vez de dia), mascaramento, ruído em números, permutação (embaralhar uma coluna entre linhas; só para uso agregado), tokenização/hash com chave (substituição consistente que preserva os joins), substituição por valores sintéticos e k-anonimato (cada combinação de quase-identificadores compartilhada por ao menos k registros).
5. Hash simples de CPF ou e-mail é fraco: o espaço de entradas é pequeno e pode ser quebrado por força bruta; use HMAC com chave secreta guardada fora do conjunto de dados, ou substitua por valores gerados e mantenha o mapeamento, se houver, num armazenamento separado e protegido.
6. Quase-identificadores (CEP, data de nascimento, sexo, profissão, diagnóstico raro) podem reidentificar pessoas quando combinados. Verifique três riscos: isolar um registro, ligar registros, inferir um atributo.
7. Dado de saúde é dado sensível (LGPD art. 5º, II e art. 11). Para sistemas clínicos o padrão é dado totalmente sintético; não anonimize texto livre clínico só com regex, pois nomes aparecem dentro das anotações.
8. Rode a anonimização dentro do perímetro de produção e envie apenas o resultado; o dump nunca viaja bruto. Mostre o plano de transformação (tabela por coluna: técnica) ao usuário e obtenha confirmação explícita antes de executar qualquer coisa contra produção.
9. Preserve o que os testes precisam: integridade referencial, formatos (CPF com formato válido), distribuições e cardinalidades; mantenha substituição consistente entre tabelas.
10. Meça depois de transformar: amostre a saída, tente reidentificar, registre o risco aceitável e quem aprovou. Nenhuma técnica leva o risco a zero e a anonimização pode ser desfeita por dados novos no futuro, então reavalie periodicamente.
11. Nunca coloque dados de produção em fixtures versionadas no git, capturas de tela, relatórios de bug, prompts de IA ou conversas compartilhadas.

## Checklist de review
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Nenhum dado pessoal real no repositório (fixtures, seeds, dumps SQL, capturas) | grep por padrões de CPF, domínios de e-mail reais, dumps `*.sql`/`*.csv` no histórico do git | critical |
| 2 | Bancos fora de produção não contêm cópias de produção desprotegidas | perguntar o procedimento de refresh; inspecionar scripts de restore e jobs de CI | critical |
| 3 | Existe pipeline de anonimização documentado, e sua saída é tratada como pseudonimizada salvo avaliação | ler scripts e documento de política | high |
| 4 | Seeds e bootstrap de testes recusam rodar contra produção | ler a trava no seed/setup; executar com URL parecida com produção | critical |
| 5 | Cada teste cria seus próprios dados (sem depender de linhas compartilhadas) | rodar um teste isolado e em ordem aleatória | high |
| 6 | Existe mecanismo de isolamento (rollback, truncate, schema novo) e workers paralelos não compartilham banco | ler setup de testes e config do runner | high |
| 7 | Há factories/builders para as entidades centrais; fixtures estáticas só para dados de referência imutáveis | listar `tests/factories` e pastas de fixtures | medium |
| 8 | A saída das factories passa na validação de produção (um teste por factory) | buscar testes de validade das factories | medium |
| 9 | Faker com seed, seed impressa, versão fixada | ler setup do faker e o lockfile | medium |
| 10 | Nenhuma asserção em valores literais gerados pelo Faker | grep de asserções contra strings geradas | low |
| 11 | Testes não leem o relógio do sistema nem dependem do fuso local | grep `Date.now`/`new Date()` nos testes; rodar com `TZ=UTC` e `America/Sao_Paulo` | medium |
| 12 | E-mails nos dados de teste usam domínios reservados | grep por domínios reais em seeds e factories | high |
| 13 | Helpers de CPF/CNPJ geram dígitos válidos e tratam CNPJ alfanumérico | ler o helper e seus testes | medium |
| 14 | Catálogo de casos-limite cobre acentos, nomes longos, dia bissexto, fusos, vazio/nulo | ler o catálogo; conferir o uso nos testes | medium |
| 15 | `seed:dev` e `seed:demo` existem, são idempotentes e rodam no CI em banco novo | ler scripts do package e o CI | medium |
| 16 | Dados de demo são curados e as datas são relativas a hoje | rodar `seed:demo` e inspecionar datas | low |
| 17 | Senhas e tokens de teste são descartáveis e ausentes da config de produção | grep de senhas nos seeds; comparar com o cofre de segredos de produção | high |
| 18 | Estado externo (filas, cache, storage) isolado por execução de teste | ler setup; rodar dois workers em paralelo | medium |
| 19 | A política de dados diz quem pode usar dados de produção, com qual base legal e por quanto tempo | procurar documento de política ou ADR | high |
| 20 | O histórico de testes instáveis não mostra causas de dados (chave duplicada, ordem) | checar histórico do CI por falhas repetidas | medium |

## Plan: o que este departamento entrega
- **foundation:** política de dados de teste (sintético por padrão, regras para dados de produção); módulo Faker com seed; estratégia de isolamento no bootstrap de testes; trava contra rodar em bancos que não são de teste; domínios de e-mail reservados; factories das 3 a 5 entidades centrais.
- **mvp:** conjunto completo de factories com testes de validade; helpers brasileiros (CPF, CNPJ incl. alfanumérico, telefone, CEP); catálogo de casos-limite; `seed:dev` e `seed:demo` no CI; bancos seguros para paralelismo.
- **growth:** pipeline de anonimização com avaliação de risco documentada (se um conjunto derivado de produção for realmente necessário); job de CI com seed aleatória; gerador de dados sintéticos para testes de desempenho; reavaliação periódica.
- **Decisões que o usuário costuma tomar:** rollback de transação vs truncate como padrão (recomendo rollback); se algum dado derivado de produção é necessário (recomendo que não, só sintético); quem assina o risco da anonimização; tema dos dados de demo.
- **Dependências:** `modelar-banco` (schema e constraints usados pelas factories), `lgpd`, `segredos-config` (base legal da LGPD, revisão do encarregado), `homologacao` (contas e dados de UAT), skills de CI/CD (seed e isolamento nos pipelines), `diretor` (profile).

## Anti-padrões
- Um `fixtures.sql` gigante compartilhado por todos os testes: troque por builders e criação por teste.
- Testes que afirmam valores literais gerados pelo `faker`: afirme sobre valores passados explicitamente.
- Limpar com `DELETE FROM` em todo `afterEach`: use rollback ou truncate uma vez no setup.
- Dumps "anonimizados" que só aplicam hash ao CPF: use tokenização com chave ou substituição sintética e trate o resultado como pseudonimizado.
- Homologação atualizada toda noite a partir da produção "porque é mais rápido": construa o seed sintético.
- `new Date()` dentro de factories: injete um relógio.
- Nomes de empresas reais ou figuras públicas em demos: use nomes claramente inventados.
- Semear só uma de várias instâncias do Faker: compartilhe um randomizer.

## Handoffs
- `modelar-banco`: constraints e relações que as factories devem respeitar; migrations que exigem atualização dos seeds.
- `lgpd`, `segredos-config`: base legal, aval do encarregado e retenção para qualquer dado derivado de produção; segredos dos usuários de seed.
- `homologacao`: recebe as contas de UAT e o conjunto de dados de demo/UAT.
- Skills de CI/CD: rodar seeds, job de seed aleatória e provisionamento de bancos paralelos nos pipelines.
- `diretor`: recebe o Review Report ou o Department Plan.

## Fontes
- [Martin Fowler, Object Mother](https://martinfowler.com/bliki/ObjectMother.html) — o que é um object mother, o benefício de reuso e o custo de acoplamento.
- [Test Data Builders (referência do kata Mikado da Murex)](https://murex.github.io/mikado-testbuilders-kata/docs/references/Test_Data_Builders.html) — builder com padrões seguros, sobrescritas fluentes, `build()`.
- [Documentação do Faker (Python)](https://faker.readthedocs.io/en/master/) — `Faker.seed`, `seed_instance`, sem garantia entre patches.
- [Locale pt_BR do Faker](https://faker.readthedocs.io/en/master/locales/pt_BR.html) — `cpf`, `cnpj`, `cellphone_number`, `postcode`, `address`.
- [faker-js: Randomizer](https://fakerjs.dev/guide/randomizer) — seed de várias instâncias com randomizer compartilhado, efeito da ordem das chamadas.
- [faker-js: Localization](https://fakerjs.dev/guide/localization) — `fakerPT_BR`, lista de locales com fallback.
- [Ferramentas de teste do Django](https://docs.djangoproject.com/en/stable/topics/testing/tools/) — rollback por teste vs flush no `TransactionTestCase`.
- [Prisma: testes de integração](https://www.prisma.io/docs/orm/prisma-client/testing/integration-testing) — Postgres descartável em Docker, `migrate deploy`, seed e limpeza.
- [RFC 2606](https://www.rfc-editor.org/rfc/rfc2606) — domínios reservados para exemplo/teste.
- [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) — art. 5º (III, XI), 12 e 13, § 4º.
- [ANPD, Estudo Preliminar: anonimização e pseudonimização](https://www.gov.br/anpd/pt-br/assuntos/regulacao/agenda-regulatoria-1/cp-estudo-preliminar_anonimizacao_e_pseudon.pdf/@@display-file/file) — técnicas, riscos de reidentificação, processo baseado em risco.
- [Receita Federal: primeiro CNPJ alfanumérico](https://www.gov.br/receitafederal/pt-br/assuntos/noticias/2026/julho/receita-federal-gera-o-primeiro-cnpj-em-formato-alfanumerico) — início em 31 de julho de 2026, 14 caracteres, CNPJs existentes inalterados.
