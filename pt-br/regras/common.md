> Versão de leitura em português das regras `rules/common/*.md`. As regras instaladas (em inglês) são as que o Claude carrega; este texto nunca é carregado. Este conjunto não tem `paths:`: carrega em toda sessão, por isso é curto (~6 KB).

# Regras comuns (todas as linguagens)

## 1. Estilo de código (`coding-style.md`)
Sempre carregada. Regras de linguagem em `../<linguagem>/` refinam esta e vencem em caso de conflito.

- O menor código que resolve a necessidade de hoje (skill `enxuto`): nenhuma abstração antes de um segundo chamador real, nenhuma opção para um valor que nunca muda.
- Siga o repositório: nomes, organização, tratamento de erros e estilo de teste que já existem valem mais que gosto pessoal.
- Prefira dados imutáveis e funções puras onde for natural (idiomas de Java, Go e C# podem divergir).
- Funções com até ~50 linhas, aninhamento abaixo de 4 (retornos antecipados), arquivos com até ~400 linhas (máximo 800), organizados por funcionalidade; constantes nomeadas, nada de valores mágicos.
- Nunca engula erros; trate onde dá para fazer algo, senão propague com contexto; mensagens genéricas ao usuário, detalhes só nos logs do servidor; timeouts em chamadas de rede, arquivo e banco.
- Valide toda entrada externa na fronteira com um schema; nunca confie em ids de tenant ou usuário enviados pelo cliente.
- Nomes dizem o que as coisas são; comentários dizem o porquê, nunca o quê.
- Antes de "pronto": nenhuma saída de depuração, nenhum código comentado, nenhum TODO sem issue; formatador e linter passam sem afrouxar a config; rode `verificar` (`scripts/forja-check.mjs`) e relate a saída real.
- Responda direto: sem preâmbulo, sem repetir o pedido, tabelas em vez de parágrafos; código, comandos e erros sempre exatos. A profundidade segue o nível de gasto (`baixo` telegráfico, `alto` completo).

## 2. Testes (`testing.md`)
Sempre carregada. Skills: `tdd`, `testes-integracao`, `cobertura-testes`, `testar-webapp`, `dados-teste`.

- Toda mudança de comportamento vem com um teste que falha sem ela; toda correção de bug, com um teste de regressão que reproduziu o bug antes.
- Teste pelas interfaces públicas; simule só as fronteiras (rede, relógio, aleatoriedade, terceiros); banco real nos testes de integração (Testcontainers), não mocks do ORM.
- Cubra os caminhos infelizes do domínio: vazio, máximo, duplicados, permissão negada, dados de outro tenant, transições inválidas, fusos horários.
- Um comportamento por teste, com nome de comportamento; valores esperados de uma fonte independente; determinístico (relógio injetado, sem sleeps, sem dependência de ordem); factories só com os campos que importam, nunca dados reais de clientes ou pacientes.
- Muitos testes unitários rápidos, menos de integração, poucos e2e para jornadas críticas.
- Cobertura é sinal: gate de ~80% no código alterado; teste de mutação para dinheiro, permissões, tenants e dados de saúde. Nunca escreva testes sem asserção.
- Quando um teste falha, corrija o código, a menos que o teste esteja comprovadamente errado; teste instável é bug; nunca pule testes nem use `--no-verify` sem avisar o usuário.

## 3. Segurança (`security.md`)
Sempre carregada. Skills: `seguranca`, `auth`, `segredos-config`, `multi-tenant`, `lgpd`. Agente: `auditor-seguranca`.

- Nenhum segredo no código, em config versionada, logs, testes ou docs; leia do ambiente ou de um cofre e falhe na inicialização se faltar (os hooks `edit-guard` e `bash-guard` bloqueiam segredos de alta confiança).
- Só consultas parametrizadas (SQL, JPQL, shell, LDAP); saída codificada para o contexto; nada de HTML cru vindo de usuários sem sanitizador.
- Autorização no servidor para toda rota e registro: o registro tem de pertencer ao tenant/clínica/entidade de quem chama.
- Erros e logs nunca levam senhas, tokens, CPF, dados de saúde ou stack traces ao cliente.
- Padrões: Argon2id ou bcrypt ≥ 12; cookies `HttpOnly`/`Secure`/`SameSite`, troca de sessão no login, CSRF para autenticação por cookie; rate limit em login/redefinição/OTP; cabeçalhos de segurança; listas permitidas e limites de tamanho em uploads; lista de hosts permitidos para URLs vindas do usuário (SSRF); lockfiles e auditoria de dependências no CI.
- Uma vulnerabilidade encontrada para o trabalho de funcionalidade naquele caminho: avise o usuário com severidade e evidência; segredo vazado é rotacionado e depois removido (reescrever histórico só com confirmação).
- Dados pessoais de pessoas no Brasil estão sob a LGPD (Lei 13.709/2018); dado de saúde é sensível: colete o mínimo, restrinja por papel e tenant, registre o acesso (`lgpd`, `trilha-auditoria`). Orientação de engenharia, não aconselhamento jurídico.
- Piso de segurança: mudanças em autenticação, dinheiro, dados pessoais/de saúde, isolamento de tenant ou migrações de produção passam por revisão de segurança em qualquer nível de gasto.

## 4. Fluxo git (`git-workflow.md`)
Sempre carregada. Skills: `git-seguro`, `github`. Hooks: `git-guard`, `bash-guard`.

- Conventional Commits: `tipo(escopo): descrição` (`feat`, `fix`, `docs`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`; `!` para incompatível), assunto ≤ 72 caracteres, sem ponto final, corpo explica o porquê.
- Uma mudança lógica por commit, testes junto com o código; adicione por arquivo depois de ler o `git status`; nunca commite segredos, arquivos gerados ou com `--no-verify`.
- Trabalhe numa branch (`feat/…`, `fix/…`, `mudanca/<nome>`); PRs pequenos (≈ 400 linhas) com o quê, por quê, como foi testado, riscos; CI verde antes da revisão.
- Mostre o comando exato e espere um "sim" antes de `push --force` (prefira `--force-with-lease`), push na main, `reset --hard`, `clean -f`, `branch -D`, reescrever histórico já enviado, `stash drop`. `git reflog` recupera commits perdidos.

## 5. Revisão de código (`code-review.md`)
Sempre carregada. Skill: `revisar`; qual agente revisa cada stack está no registro do `diretor`.

- Revise depois de mudanças não triviais e antes do merge, inclusive código escrito pelo Claude ou por subagentes; segurança primeiro quando mudam autenticação, entrada, consultas, arquivos, chamadas externas, dinheiro ou dados pessoais.
- Ordem: correto → seguro → aguenta carga (N+1, listas sem limite, índices, timeouts) → testado → rápido → enxuto.
- Severidade: crítica (brecha de segurança, perda de dados, dinheiro errado — bloqueia), alta (corrigir antes do merge), média (agendar), baixa ("Nit:").
- Todo achado tem `arquivo:linha` e um caso concreto (entrada → resultado errado); sem caso, sem achado.
- Dimensione a revisão pelo nível de gasto: um revisor por padrão; revisores por stack em paralelo só no `alto`, acima de ~200 linhas alteradas ou em áreas sensíveis.

## 6. Fluxo de desenvolvimento (`development-workflow.md`)
Sempre carregada. A skill `diretor` (iniciada pelo hook `forja-router`) dimensiona e encaminha todo pedido.

```text
pedido → diretor (triagem, nível) → propor → aplicar (tdd) → revisar → verificar → arquivar → git-seguro
```
- Dimensione primeiro: um erro de digitação não é uma mudança, um bug é `diagnosticar` primeiro, uma funcionalidade é uma pasta de mudança (`forja/changes/<nome>/`).
- Pesquise antes de código novo (`pesquisar-antes`): helper existente, recurso do framework, biblioteca mantida; fatos de bibliotecas pela documentação oficial da versão em uso.
- Planeje antes de mexer em mais que alguns arquivos e pare para o "pode seguir" do usuário.
- Respeite o nível de gasto (`baixo`/`medio`/`alto`, skill `nivel`): o mínimo de skills e subagentes que faz o trabalho; Haiku para ler e rodar scripts, Sonnet para código e revisões, Opus só para arquitetura, segurança ou consolidação.
- Pare e pergunte antes de qualquer coisa que toque produção, dinheiro, documentos legais, dados pessoais ou exclusão; depois de três correções falhas, pare e passe para `diagnosticar`.
- Prefira `/clear` + nota de sessão (`sessao`) ao trocar de tarefa; compacte só nas fronteiras (`compacto`).

## 7. Performance (`performance.md`)
Sempre carregada. Skills: `performance`, `cache`, `testes-carga`. Agente: `otimizador-performance`.

- Meça antes e depois de qualquer otimização (profiler, log de consultas lentas, `EXPLAIN ANALYZE`, Lighthouse, teste de carga) e escreva os dois números no PR.
- Padrões: toda lista paginada (20–50, máximo rígido ~500); nada de N+1; indexe chaves estrangeiras e filtros frequentes; timeouts em chamadas externas (conexão 2–5 s, requisição 10–30 s), retries só quando idempotente, com backoff e jitter; trabalho longo em jobs; cache só do que foi medido, com chave por tenant e invalidação definida antes; front-end com rotas sob demanda e bundles pequenos.
