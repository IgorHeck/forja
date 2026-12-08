> Versão de leitura em português das regras `rules/common/*.md`. As regras instaladas (em inglês) são as que o Claude carrega; este texto nunca é carregado. Este conjunto não tem `paths:`: carrega em toda sessão.

# Regras comuns (todas as linguagens)

## 1. Estilo de código (`coding-style.md`)

Regras de linguagem em `../<linguagem>/` refinam esta; quando conflitam, a regra da linguagem vence (o específico vence o geral).

### Princípios
- Simples primeiro: o menor código que resolve o requisito de hoje (skill `enxuto`). Nenhuma abstração antes do segundo chamador real, nenhuma opção de config para um valor que nunca muda.
- Leia antes de escrever: siga os nomes, a organização, o tratamento de erros e o estilo de testes que já existem no repositório. Consistência com a base vale mais que gosto pessoal.
- Prefira dados imutáveis e funções puras onde a linguagem torna isso natural; altere só estado local ou claramente seu. Idiomas de Java, Go e C# podem sobrepor isto (veja as regras deles).
- Torne estados inválidos impossíveis de representar: tipos, enums e validação na construção, em vez de checagens espalhadas.

### Tamanho e forma (limites suaves; justifique exceções)
- Funções com até ~50 linhas, aninhamento abaixo de 4 níveis (use retornos antecipados).
- Arquivos de código com ~400 linhas típicas, 800 como teto; arquivos gerados, de teste e de terceiros estão isentos.
- Organize por funcionalidade ou domínio (`agenda/`, `faturamento/`), não só por tipo técnico.
- Nada de números ou textos mágicos: constantes nomeadas para limites, timeouts, status.

### Erros
- Nunca engula um erro: nada de `catch` vazio, nada de `catch` que devolve sucesso ou lista vazia em silêncio.
- Trate no nível que pode fazer algo a respeito; nos outros, propague com contexto (qual operação, qual id).
- Mensagens para o usuário são genéricas e úteis; detalhes (stack trace, SQL, caminhos internos) só nos logs do servidor.
- Chamadas de rede, arquivo e banco têm timeout.

### Entrada e fronteiras
- Valide toda entrada externa na fronteira (body HTTP, query, cabeçalhos, arquivos, mensagens, variáveis de ambiente) com um schema ou a validação do framework; não confie em nada que vem do cliente, inclusive ids de tenant ou usuário.
- Converta dados externos em tipos de domínio uma vez, na borda; o núcleo trabalha com tipos validados.

### Nomes e comentários
- Nomes dizem o que a coisa é ou faz; booleanos se leem como afirmações (`isActive`, `hasAccess`).
- Comentários explicam o *porquê* (uma restrição, uma decisão, um contorno com o link da issue), nunca repetem o código.
- Mantenha a linguagem de domínio do usuário (termos de negócio em português nos identificadores são aceitos quando a base já usa; não misture idiomas dentro de um módulo).

### Antes de dizer pronto
- Nenhuma saída de depuração (`console.log`, `System.out.println`, `print`, `var_dump`), nenhum código comentado, nenhum TODO sem referência a issue.
- Formatador e linter do projeto passam; nunca afrouxe a config deles para passar (o hook `edit-guard` pergunta antes disso).
- Rode a skill `verificar` (ou `node scripts/forja-check.mjs`) e relate a saída real dos comandos.

## 2. Testes (`testing.md`)

Skills: `tdd` (ciclo teste-primeiro), `testes-integracao`, `cobertura-testes`, `testar-webapp` (e2e), `testes-carga`, `dados-teste`.

### O que testar
- Toda mudança de comportamento vem com um teste que falha sem ela; toda correção de bug vem com um teste de regressão que reproduziu o bug primeiro.
- Teste comportamento pelas interfaces públicas (método do service, rota HTTP, componente renderizado), não funções privadas nem ordem de chamadas internas.
- Simule só nas fronteiras do sistema: rede, relógio, aleatoriedade, serviços de terceiros, provedores de e-mail/WhatsApp. Use código real para os seus módulos; use banco real em testes de integração (Testcontainers ou o banco de teste do projeto), não mocks do ORM.
- Cubra os caminhos infelizes que importam para o domínio: vazio, zero, máximo, duplicados, permissão negada, dados de outro tenant, transições de estado inválidas, bordas de fuso horário/horário de verão.

### Forma de um bom teste
- O nome diz o comportamento: `rejects booking that overlaps an existing one`, `deve_retornar_404_quando_paciente_nao_existe`.
- Preparar, agir, verificar; um comportamento por teste; valores esperados de uma fonte independente (literal ou exemplo calculado), nunca recalculados como o código faz.
- Determinístico: injete ou simule o relógio, fixe a semente da aleatoriedade, nada de sleeps (aguarde o evento ou faça polling com timeout), sem dependência de ordem, sem estado mutável compartilhado.
- Dados de teste montados por factories/builders só com os campos que importam; nunca dados reais de clientes ou pacientes.

### Pirâmide e velocidade
- Muitos testes unitários rápidos, menos de integração, poucos e2e para jornadas críticas (login, pagamento, agendamento, os fluxos que o cliente homologa).
- A suíte unitária roda em segundos e antes de todo commit; suítes lentas deixam de ser rodadas.

### Cobertura
- Cobertura é sinal, não meta. Gate padrão: 80% das linhas no código alterado e nas camadas de domínio/service; módulos críticos (dinheiro, autenticação, dados de saúde, isolamento de tenant) miram mais alto com cobertura de ramos. Nunca escreva testes sem asserção para subir o número.
- Teste de mutação (PIT, Stryker, mutmut) é a conferência honesta para módulos críticos (skill `cobertura-testes`).

### Quando um teste falha
- Corrija o código, não o teste, a menos que o teste esteja comprovadamente errado; diga qual e por quê.
- Teste instável é bug: coloque em quarentena com link de issue, nunca repita até ficar verde em silêncio.
- Nunca pule, `@Disabled`, `xit` ou `--no-verify` para ficar verde sem avisar o usuário.

## 3. Segurança (`security.md`)

Skills: `seguranca` (revisão e auditoria), `auth`, `segredos-config`, `multi-tenant`, `lgpd`. Agente: `auditor-seguranca`.

### Antes de todo commit
- Nenhum segredo no código, em config versionada, logs, testes ou docs: leia do ambiente ou de um cofre e falhe na inicialização se faltar um obrigatório. Os hooks `edit-guard` e `bash-guard` bloqueiam segredos de alta confiança.
- Toda entrada externa validada na fronteira; consultas parametrizadas (nada de concatenar texto em SQL, JPQL, shell, LDAP, HTML).
- Saída codificada para o contexto (HTML, atributo, URL, JSON); nada de HTML cru vindo do usuário sem sanitizador.
- Autorização checada no servidor para toda rota e todo registro: quem está chamando, e o registro pertence ao tenant/clínica/entidade dele? Nunca confie em ids ou papéis enviados pelo cliente.
- Erros e logs nunca incluem senhas, tokens, documentos completos (CPF), dados de saúde ou stack traces enviados ao cliente.

### Padrões
- Senhas: Argon2id (ou bcrypt com custo ≥ 12) por uma biblioteca confiável; nunca MD5/SHA-1/SHA-256 puro.
- Sessões: cookies `HttpOnly`, `Secure`, `SameSite=Lax` (ou `Strict`); troque o id da sessão no login; proteção CSRF para autenticação por cookie.
- Rate limit em login, redefinição de senha, OTP e todo endpoint caro ou sujeito a enumeração.
- Cabeçalhos de segurança em apps web (CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy`, proteção de frame).
- Uploads: lista de tipos permitidos, limite de tamanho, armazenamento fora da raiz web com nomes aleatórios, varredura quando o risco pedir.
- Chamadas para URLs vindas do usuário: lista de hosts permitidos (SSRF).
- Dependências: lockfile versionado, atualizações automáticas (Dependabot/Renovate), auditoria no CI (`npm audit`, OWASP Dependency-Check, `pip-audit`, `govulncheck`, `dotnet list package --vulnerable`).

### Quando um problema de segurança aparece
1. Pare o trabalho de funcionalidade naquele caminho e avise o usuário, com severidade e evidência.
2. Corrija os problemas críticos antes de continuar; passe auditorias profundas para a skill `seguranca` ou o agente `auditor-seguranca`.
3. Um segredo que chegou ao git ou a um log está comprometido: troque-o (rotacione) e depois remova (reescrever o histórico só com confirmação explícita, skill `git-seguro`).
4. Procure o mesmo padrão em outros pontos da base.

### Dados pessoais e sensíveis (Brasil)
- Dados pessoais de pessoas no Brasil estão sob a LGPD (Lei 13.709/2018); dado de saúde é dado pessoal sensível. Colete o mínimo, registre a base legal, restrinja o acesso por papel e tenant, registre o acesso a registros sensíveis (skills `lgpd`, `trilha-auditoria`). Isto é orientação de engenharia, não aconselhamento jurídico.

## 4. Fluxo git (`git-workflow.md`)

Skills: `git-seguro`, `github`, `resolver-feedback-pr`. Hooks: `git-guard`, `bash-guard`.

### Commits
- Conventional Commits: `<tipo>(<escopo>): <descrição>` — tipos `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`; `!` ou rodapé `BREAKING CHANGE:` para mudanças incompatíveis. Assunto ≤ 72 caracteres, no imperativo, sem ponto final. O corpo explica o porquê. Siga o idioma do projeto na descrição se ele já tiver convenção.
- Uma mudança lógica por commit; testes e o código que eles provam vão juntos.
- Adicione ao stage por arquivo ou trecho depois de ler o `git status`; nunca `git add -A` às cegas (pega `.env`, dumps, saída de build).
- Nunca faça commit com `--no-verify`, nunca commite segredos, nunca commite artefatos gerados que o repositório ignora.

### Branches e PRs
- Trabalhe numa branch, nunca direto na `main`/`master`: `feat/<nome-curto>`, `fix/<nome-curto>` ou `mudanca/<nome>` para uma mudança da forja.
- PRs pequenos (≈ 400 linhas alteradas ou menos); separe refatorações de mudanças de comportamento.
- Descrição do PR: o quê e por quê, como foi testado (comandos e resultados), riscos, rollback, link para a issue ou `forja/changes/<nome>/`.
- Antes de pedir revisão: CI verde, branch atualizada com o destino, conflitos resolvidos, autorrevisão do diff inteiro feita.

### Operações perigosas (sempre mostre o comando e espere um "sim")
- `push --force` (prefira `--force-with-lease`, e nunca em branches compartilhadas), `reset --hard`, `clean -f`, `branch -D`, `rebase` ou `commit --amend` de commits já enviados, `filter-repo`, `stash drop/clear`.
- Push direto na branch principal.
- Recuperação primeiro: `git reflog` encontra commits "perdidos".

## 5. Revisão de código (`code-review.md`)

Skill: `revisar`. Agentes: `revisor` (geral) e os revisores por linguagem abaixo.

### Quando
- Depois de escrever ou alterar código não trivial e antes do merge, inclusive código escrito pelo Claude ou por um subagente.
- Sempre, com a lente de segurança primeiro, quando a mudança toca autenticação, autorização, tratamento de entrada, consultas, arquivos, chamadas externas, criptografia, dinheiro ou dados pessoais/de saúde.

### Ordem de atenção
1. Correto (caminhos infelizes, concorrência, transações, idempotência).
2. Seguro (autorização por registro e tenant, injeção, segredos, exposição de dados).
3. Aguenta carga real (N+1, listas sem limite, índices faltando, timeouts).
4. Testado (asserções de comportamento, teste de regressão para correções).
5. Rápido, depois enxuto (sem enrolação, reaproveitando helpers existentes).

### Severidade (mesma escala do contrato do diretor)
| Nível | Significado | Ação |
| --- | --- | --- |
| crítica | brecha de segurança, perda de dados, dinheiro errado, sistema não roda | bloqueia o merge |
| alta | bug ou risco que vai causar incidente em breve | corrigir antes do merge |
| média | custo real de manutenção ou performance | agendar |
| baixa | estilo ou pequena melhoria ("Nit:") | opcional |

Todo achado precisa de evidência (`arquivo:linha`) e de um caso concreto (esta entrada → este resultado errado). Sem caso, sem achado.

### Quem revisa o quê (agentes)
| Código | Agente |
| --- | --- |
| Java / Kotlin, Spring Boot, Quarkus, JPA | `revisor-java` |
| TypeScript / JavaScript / Node | `revisor-typescript` |
| Angular | `revisor-angular` |
| React / Next.js | `revisor-react` |
| Vue / Nuxt | `revisor-vue` |
| Python (Django, FastAPI) | `revisor-python` |
| Go | `revisor-go` |
| C# / .NET | `revisor-csharp` |
| SQL, migrações, schema | `revisor-banco` |
| Testes de um PR | `analista-testes` |
| Erros engolidos, fallbacks ruins | `cacador-falhas-silenciosas` |
| Mudança sensível de segurança | `auditor-seguranca` |
| Qualquer outra coisa / visão geral | `revisor` |

Rode revisores independentes em paralelo; a sessão principal junta os achados e nunca edita código dentro de uma revisão.

## 6. Fluxo de desenvolvimento (`development-workflow.md`)

Diz qual peça da forja cuida de cada passo para que o trabalho fique conectado.

```text
pedido → diretor (triagem) → [pesquisar-antes] → propor (especificar → impacto → planejar)
       → aplicar (tdd por tarefa) → revisar → verificar → arquivar (specs + docs) → git-seguro / github
```
- Dimensione o trabalho primeiro: um erro de digitação não é uma mudança, um bug é `diagnosticar` primeiro, uma funcionalidade é uma pasta de mudança (`forja/changes/<nome>/`). A skill `diretor` faz essa triagem; o hook `forja-router` a inicia.
- Pesquise antes de escrever código novo (skill `pesquisar-antes`): helper existente no repositório, recurso do próprio framework, biblioteca mantida, só então escreva você. Confira fatos de bibliotecas na documentação oficial da versão em uso (agente `pesquisador-docs`).
- Planeje antes de mexer em mais de alguns arquivos: tarefas com uma verificação e uma skill dona cada (skill `planejar`, agente `planejador`). Pare depois do plano e espere o "pode seguir" do usuário.
- Implemente tarefa por tarefa, teste primeiro onde o comportamento muda (skill `tdd`, agente `testador`).
- Revise com olhos novos (skill `revisar`, agentes revisores por linguagem em `code-review.md`).
- Verifique com comandos reais antes de dizer pronto (skill `verificar`, agente `verificador`, script `scripts/forja-check.mjs`).
- Arquive: atualize specs, docs e notas de versão (skill `arquivar`).

### Delegando a agentes
- Use um subagente quando a tarefa for independente e a saída for um relatório: explorar uma base grande (`explorador`), revisar (`revisor-*`), verificar (`verificador`), caçar um bug (`cacador-falhas`), consertar um build quebrado (`resolvedor-build`), rodar e2e (`executor-e2e`).
- Rode agentes independentes em paralelo; dê a cada um os arquivos e a pergunta, não a conversa inteira.
- Agentes Opus (`mentor`, `arquiteto`, `auditor-seguranca`) custam mais: use-os para decisões caras de errar.

### Pare e pergunte
- Qualquer coisa que toque produção, dinheiro, documentos legais, dados pessoais ou apague dados: mostre a mudança exata e espere um "sim" explícito.
- Duas leituras plausíveis do pedido com um erro caro: uma pergunta com uma resposta recomendada.
- Três tentativas falhas da mesma correção: pare, anote o que foi tentado, passe para `diagnosticar`/`cacador-falhas`.

### Higiene de contexto
- Salve uma nota de sessão antes de parar (skill `sessao`); compacte nas fronteiras, nunca no meio de uma depuração (skill `compacto`, hooks `pre-compact` e `suggest-compact`).

## 7. Performance (`performance.md`)

Skills: `performance`, `cache`, `testes-carga`, `modelar-banco`. Agente: `otimizador-performance`.

### Meça primeiro
- Nenhuma otimização sem uma medição que mostre o problema (profiler, log de consultas lentas, `EXPLAIN ANALYZE`, Lighthouse, teste de carga) e uma segunda medição que mostre o ganho. Escreva os dois números no PR.
- Otimize o caminho quente que o usuário sente (latência p95, carregamento da página, duração do job), não o código que parece lento.

### Padrões que evitam a maioria dos incidentes
- Todo endpoint e consulta de lista é paginado ou limitado (página padrão de 20–50, máximo rígido de ~100–500).
- Nada de N+1: busque dados relacionados com joins, carregamento em lote ou consultas `IN`; cuidado com lazy loading do ORM dentro de laços.
- Indexe toda chave estrangeira e toda coluna usada em `WHERE`/`ORDER BY` frequentes; confira o plano de execução de consultas novas em tabelas grandes.
- Timeouts em toda chamada externa (conexão ~2–5 s, requisição ~10–30 s), retries só para operações idempotentes, com backoff exponencial e jitter.
- Trabalho longo (relatórios, importações, e-mails, integrações) vai para um job em segundo plano, não para a requisição (skill `jobs-filas`).
- Cache só do que foi medido como caro e pode ficar desatualizado com segurança; chaves de cache por tenant; defina a invalidação antes de criar o cache.
- Front-end: rotas carregadas sob demanda, bundles pequenos, evitar tempestades de re-renderização, imagens dimensionadas e comprimidas.

### O próprio Claude Code
- Escolha de modelo para agentes: Haiku para checklists e exploração, Sonnet para código e revisões, Opus para arquitetura, segurança e consolidação (skill `modelos`).
- Mantenha o contexto enxuto: regras com escopo por caminho só carregam para os arquivos correspondentes; compacte nas fronteiras; mande subagentes ler bases grandes.
