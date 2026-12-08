> Versão para leitura humana. A skill em si é o arquivo em inglês `skills/feature-flags/SKILL.md`; este arquivo não é carregado pelo Claude.

# Feature flags e rollout gradual

Este departamento permite que o time faça deploy de código ainda não liberado, exponha-o primeiro a poucos tenants e o desligue em segundos quando se comportar mal, sem deixar um cemitério de flags velhas. Garante que toda flag tenha tipo, responsável, padrão seguro, caminho "desligado" testado e data de remoção.

## Quando usar
- Entregar uma funcionalidade arriscada ou inacabada atrás de uma flag; liberar para clínicas selecionadas ou por percentual.
- Adicionar kill switch a uma integração, importação, pagamento ou job pesado.
- Liberar funcionalidades por plano (entitlement) ou grupo beta.
- Rodar um teste A/B.
- Auditar a proliferação de flags, escolher uma ferramenta ou decidir se uma tabela no banco basta.

**Não é para:** configurações de ambiente como URLs, segredos e portas (configuração em `segredos-config`); permissões de usuários por papel (`auth`); planos de cobrança e faturamento (`pagamentos-brasil`); leitura de resultados de experimentos e métricas (`analytics-produto`); estratégias de deploy em nível de infraestrutura como blue/green (`containers-ambientes`).

## Modos
- **build** — produz o modelo de flags ou a configuração do provedor, o wrapper de avaliação, testes dos dois caminhos, plano de rollout e tarefas de limpeza.
- **review** — audita as flags de um sistema existente; a saída segue o Review Report de `../diretor/references/contract.md`
- **plan** — como chefe de controle de releases num projeto novo; a saída segue o Department Plan do mesmo contrato

## Princípios centrais
1. **Deploy não é release.** Flags separam entregar código de expor comportamento, o que permite integrar mudanças pequenas na branch principal continuamente.
2. **Toda flag é dívida com prazo.** Cada uma acrescenta ramificações e custo de teste; a vida padrão é de dias ou semanas, não para sempre.
3. **Desligado significa o comportamento antigo.** O caminho desligado deve ser o legado comprovado, para que desligar seja sempre uma retirada segura.
4. **Decida na borda, mantenha o ponto de toggle fino.** Avalie onde o contexto da requisição existe e passe a decisão para dentro; não espalhe consultas de flag pela lógica central.
5. **Flags diferentes, tratamentos diferentes.** Uma flag de release, um kill switch e um entitlement têm vidas e dinâmicas distintas (Fowler/Hodgson); classifique antes de construir.
6. **O sistema de flags deve falhar com segurança.** Se o serviço de flags cair, a avaliação devolve o padrão definido no código, sem erros.

## Fluxo de trabalho (build)
1. **Classifique a flag** (regras 1-4) e escreva sua entrada: chave, tipo, responsável, finalidade, padrão, data de criação, data prevista de remoção, ticket de limpeza.
2. **Escolha o mecanismo** (regras 29-33): flag simples em banco/config, ou um provedor atrás do OpenFeature.
3. **Crie a flag desligada em todos os ambientes** e integre o código com os dois caminhos.
4. **Avalie no servidor** com um wrapper (`isEnabled(flagKey, { tenantId, userId })`) que tem padrão no código e timeout curto; repasse o resultado à UI (regras 14-18).
5. **Escreva testes dos dois caminhos** (regras 22-25).
6. **Libere em etapas** (regras 8-13): tenant interno, 1-2 clínicas piloto, 10 %, 50 %, 100 %, observando as métricas combinadas a cada passo.
7. **Torne permanente ou remova:** a 100 % e sem incidente durante o tempo de observação combinado, abra a mudança de limpeza (regras 19-21), apague a flag e o caminho morto, arquive o registro da flag.
8. **Registre o rollout** (quem mudou o quê, quando) para auditoria e revisão pós-incidente.

## Regras

### Tipos, nomes e responsáveis
1. Classifique toda flag como: **release** (esconde trabalho inacabado; dias a semanas), **experiment** (A/B; estável durante todo o teste), **ops** (kill switch ou degradação sob carga; pode ser longa) ou **permission** (entitlement por plano, grupo beta ou contrato; pode durar anos). Mantenha um campo `type`.
2. Não use flags para configuração estática (URLs, credenciais, portas, CORS); isso pertence à configuração. Flags de debug/tracing só enquanto se investiga.
3. Nomeie flags de forma única e descritiva, com área e finalidade, numa convenção só, como `release.agenda.waitlist-v2`, `ops.integration.tiss-export-enabled`, `perm.plan.pro.reports`. Use frases positivas para booleanos (`enabled`, não `disable_x`) e nunca reutilize uma chave aposentada.
4. Dê a cada flag um responsável (pessoa ou squad) e uma data de expiração na criação; flag sem os dois é rejeitada na revisão de código.
5. Mantenha o inventário de flags em um só lugar (a ferramenta, ou um `flags.md`/tabela) com tipo, responsável, criação, expiração, status e local no código.
6. Limite as flags de release ativas (por exemplo 10-15 por produto ao mesmo tempo) e bloqueie novas quando o limite for atingido até que as antigas sejam removidas.
7. Prefira poucas flags amplas: uma por funcionalidade, não uma por componente; dependências aninhadas entre flags são proibidas, a menos que documentadas.

### Padrões e rollout
8. Crie toda flag nova desligada por padrão; o padrão no código da chamada ao SDK também deve ser o estado seguro (desligado para funcionalidades, ligado para caminhos protegidos por kill switch).
9. Libere primeiro por tenant (lista de ids permitidos), depois por percentual; em software B2B/clínicas a clínica deve ver uma experiência consistente, então faça hash por `tenant_id`, não por `user_id` nem por valor aleatório a cada requisição.
10. Rollouts por percentual devem ser fixos e determinísticos: a mesma chave sempre recebe o mesmo resultado; mudar o percentual só adiciona ou remove a borda, não reembaralha todo mundo.
11. Defina critérios de parada antes de cada etapa (taxa de erro, latência, chamados de suporte, métrica central) e um tempo de observação (por exemplo 24 h a 10 %, 48 h a 50 %); só o responsável aumenta o percentual.
12. Não libere mudanças irreversíveis (migrações de dados, remoção de schema, notificações a pacientes, qualquer coisa que envie e-mail ou SMS) apenas por percentual: divida a migração (expandir, migrar, contrair) para que a flag controle leituras/comportamento enquanto os dados permanecem compatíveis com o caminho desligado.
13. Alterar em produção flags que afetam cobrança, comunicação com pacientes ou documentos legais exige confirmação explícita do responsável e registro de auditoria.

### Avaliação
14. Avalie flags no servidor; envie ao cliente apenas os valores resultantes, nunca as regras, chaves de API com escrita ou dados de segmentação de outros tenants.
15. Avalie uma vez por requisição e reutilize o resultado, para que uma mesma requisição nunca veja duas respostas diferentes.
16. Monte o contexto de avaliação com dados confiáveis do servidor (`tenantId`, `userId`, `plan`, `environment`); nunca com parâmetros de requisição que o cliente possa editar.
17. Entregue os valores de flag à UI por bootstrapping (props renderizadas no servidor ou payload inicial) para que a primeira renderização já esteja certa, em vez de um flash de carregamento.
18. Use timeout curto (por exemplo 100-200 ms) com últimos valores conhecidos em cache; se o provedor falhar, devolva o padrão do código e registre uma vez, nunca lance exceção.

### Ciclo de vida e remoção
19. Trate a remoção como parte da funcionalidade: crie o ticket de limpeza quando a flag for criada, com o mesmo responsável e a data de expiração.
20. Uma flag a 100 % para todos e sem segmentação cumpriu seu papel; remova a flag e o caminho perdedor em até 2 sprints (flags de release) ou logo após a decisão do experimento (experimentos).
21. Automatize: uma verificação no CI ou job agendado que falha ou alerta quando a flag passa da expiração (uma "bomba-relógio"), mais um relatório mensal de flags obsoletas (sem avaliação em 30 dias, ou em 100 %/0 % por mais de 30 dias). Arquive as flags removidas para manter trilha de auditoria.

### Teste dos dois caminhos
22. Teste o estado esperado de produção e o estado de fallback; não teste todas as combinações de flags. Ocasionalmente rode uma configuração com tudo ligado em staging.
23. Faça os testes sobrescreverem flags explicitamente (provedor em memória, fixture de teste), nunca dependendo do serviço de flags compartilhado.
24. Adicione um teste que prove que o caminho desligado é igual ao comportamento de hoje (snapshot, teste de contrato ou de caracterização) antes de construir a funcionalidade.
25. Teste o kill switch: desligá-lo em tempo de execução deve parar trabalho novo dentro do TTL do cache, e jobs em andamento devem terminar ou parar com segurança.

### Kill switches
26. Adicione um kill switch ops a toda dependência arriscada: integrações externas, importações/exportações em massa, envio de e-mail/SMS/WhatsApp, captura de pagamento, relatórios pesados, novas funcionalidades de IA.
27. Um kill switch deve mudar sem deploy e valer em cerca de 30-60 segundos; documente quem pode acioná-lo e coloque-o no runbook de incidentes.
28. Com o kill switch desligado, degrade com elegância: enfileire, mostre mensagem clara ou esconda o ponto de entrada, e nunca perca o que o usuário digitou.

### Ferramentas e quando uma flag em banco basta
29. Uma flag em banco basta quando há um só app, menos de cerca de 10 flags, apenas liga/desliga por tenant e nenhum experimento: uma tabela `feature_flags(key, type, enabled, owner, expires_at, created_at)` mais `tenant_feature_flags(tenant_id, key, enabled)`, com cache em memória de 30-60 s, log de auditoria das mudanças e uma tela de admin ou runbook em SQL.
30. Migre para uma ferramenta de flags quando precisar de rollouts por percentual, regras de segmentação, mudanças agendadas, vários serviços, experimentos ou pessoas não engenheiras alterando flags.
31. Programe contra a API de cliente do OpenFeature (padrão aberto e neutro de fornecedor, projeto em incubação na CNCF, com SDKs Node de servidor e web) para poder trocar de provedor; ela define API de avaliação, contexto de avaliação, providers e hooks. Mesmo assim, embrulhe-a num módulo `flags` fino seu.
32. Opções de ferramenta: Unleash (código aberto, auto-hospedável, boa documentação de ciclo de vida), GrowthBook (código aberto, experimentos com rollouts fixos por atributo), PostHog (flags mais analytics de produto, avaliação local no servidor), LaunchDarkly (SaaS comercial). Escolha por hospedagem e necessidades de LGPD, experimentos, custo por assento ou por requisição e disponibilidade de provider OpenFeature.
33. Hospede por conta própria ou escolha região UE/Brasil quando o contexto de avaliação incluir dado pessoal; prefira ids a e-mails no contexto.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Toda flag tem tipo, responsável e expiração | inspecionar o inventário ou as definições | medium |
| 2 | Existe inventário de flags que bate com o código | comparar chaves no código (`grep isEnabled`) com ferramenta/tabela | medium |
| 3 | Nenhuma flag expirada ainda no código | listar flags após a data de expiração | medium |
| 4 | Flags a 100 %/0 % por mais de 30 dias estão marcadas para remoção | relatório da ferramenta ou consulta | low |
| 5 | Flags novas começam desligadas e o padrão no código é o estado seguro | ler as chamadas de avaliação | high |
| 6 | Avaliação no servidor; nenhuma regra ou chave exposta ao navegador | inspecionar payloads de rede e o bundle atrás de chaves de SDK | high |
| 7 | Contexto montado com dados do servidor, não do cliente | ler o código que monta o contexto | high |
| 8 | Falha do provedor devolve o padrão sem lançar erro; timeout definido | ler o wrapper; simular provedor fora do ar | high |
| 9 | Rollout fixo e por tenant para comportamento B2B | inspecionar o atributo da regra | medium |
| 10 | Integrações/jobs arriscados têm kill switch | listar chamadas externas e jobs em massa versus flags | high |
| 11 | Kill switch funciona sem deploy e está no runbook | acionar em staging; ler o runbook | high |
| 12 | Testes cobrem os caminhos ligado e desligado | buscar sobrescritas de flag nos testes | medium |
| 13 | Mudanças de flag são auditadas (quem, o quê, quando) | log de auditoria da ferramenta ou tabela | medium |
| 14 | Mudanças em produção limitadas a pessoas autorizadas | checar papéis na ferramenta ou tela de admin | high |
| 15 | Mudanças irreversíveis não são controladas só por percentual | revisar o desenho da migração de dados | high |
| 16 | Configuração estática não é implementada como flag | varrer o inventário atrás de URLs, portas, segredos | low |
| 17 | Flags aninhadas/dependentes documentadas ou ausentes | grep de flags avaliadas dentro de código já sob flag | medium |
| 18 | Valores de flag no cliente vêm por bootstrapping sem flash | carregar a página, checar a primeira renderização | low |
| 19 | Ferramenta/provedor adequado à LGPD (sem dado pessoal no contexto, região de hospedagem) | inspecionar campos do contexto e a hospedagem | medium |
| 20 | Número de flags de release ativas abaixo do limite | contar | low |

## Plano: o que este departamento entrega
**Fundação**
- Política de flags (tipos, nomes, responsável, expiração, limite) no repositório; wrapper `flags` com padrões no código e contexto com tenant; implementação em banco por trás dele.
- Um kill switch para cada integração arriscada e entrada no runbook.

**MVP**
- Rollout por tenant (lista permitida) com log de auditoria e tela de admin; flags de entitlement por plano; testes dos dois caminhos no CI; verificação de expiração no CI.

**Crescimento**
- Migrar para Unleash, GrowthBook ou PostHog via OpenFeature quando forem necessários rollouts por percentual, experimentos ou controle por não engenheiros; relatório de flags obsoletas; pipeline de experimentos com `analytics-produto`.

**Decisões que o usuário normalmente precisa tomar:** flag em banco agora ou ferramenta agora (recomendado: flag em banco atrás de um wrapper até precisar de percentual ou experimentos); quem pode acionar flags em produção; unidade de rollout (tenant, recomendado); auto-hospedado ou SaaS.

**Dependências:** `auth` (quem altera flags), `pagamentos-brasil` (fonte da verdade dos entitlements por plano), `github` (verificação de expiração, matriz de testes), `observabilidade` (dashboards e alertas de rollout), `analytics-produto` (eventos de exposição), `lgpd` (dados do contexto).

## Antipadrões
- Flags como configuração permanente - mova para config ou torne o comportamento o padrão e apague a flag.
- Verificações de flag espalhadas pela lógica de negócio - decida na borda, injete a decisão.
- Flags só no cliente para segurança ou entitlement - imponha no servidor.
- Testar só o caminho ligado - mantenha o caminho legado testado até a remoção.
- Percentual aleatório por requisição numa clínica com vários usuários - faça hash por tenant.
- "Removemos depois" sem ticket - crie o ticket de limpeza junto com a flag.
- Reutilizar a chave de uma flag antiga para uma funcionalidade nova - o estado antigo pode reativá-la; use chave nova.
- Combinações de flags que só uma pessoa entende - simplifique ou una.

## Integrações com outras skills
- `analytics-produto` recebe: eventos de exposição com chave e variante da flag; devolve: métricas para os critérios de parada.
- `auth` recebe: a lista de quem pode alterar flags; flags de entitlement nunca substituem verificações de autorização.
- `github` recebe: verificação de expiração e jobs de teste dos dois caminhos.
- `observabilidade` recebe: marcadores de rollout nos dashboards e alertas por flag.
- `notas-cliente` recebe: a data em que a flag chega a 100 % para anunciar a funcionalidade.

## Fontes
- [Pete Hodgson - Feature Toggles (site de Martin Fowler)](https://martinfowler.com/articles/feature-toggles.html) - categorias de toggles, longevidade versus dinamismo, separação do ponto de toggle, teste dos dois caminhos, toggles como estoque, expiração e limites.
- [OpenFeature - Introdução e especificação](https://openfeature.dev/docs/reference/intro) - API neutra de fornecedor, contexto de avaliação, providers, hooks, eventos, status de incubação na CNCF.
- [OpenFeature - Specification](https://openfeature.dev/specification/) - estrutura das seções da especificação (API de avaliação, providers, contexto, hooks).
- [Unleash - Feature flag best practices](https://docs.getunleash.io/topics/feature-flags/feature-flag-best-practices) - nomes únicos, responsáveis e expiração, remoção e arquivamento, kill switches, avaliação no servidor.
- [PostHog - Feature flag best practices](https://posthog.com/docs/feature-flags/best-practices) - determinismo, avaliação local, bootstrapping, nomes, limpeza, gate flag.
- [GrowthBook - Feature rules](https://docs.growthbook.io/features/rules) - valores forçados, rollouts por percentual fixos por atributo, experimentos.
