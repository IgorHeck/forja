> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/lancar/SKILL.md`; este texto nunca é carregado pelo Claude.

# Lançamento e Prontidão para Deploy

Este departamento é dono do intervalo entre "mesclado" e "rodando com segurança para usuários reais". O resultado garantido: toda versão tem um plano escrito (ordem dos passos, gatilho de rollback, testes de fumaça, quem é avisado do quê e quando), e nada toca a produção até o usuário ver esse plano e dizer sim.

## Quando usar
- Antes do primeiro lançamento em produção de um produto, ou de qualquer versão com risco (mudança de schema, autenticação, cobrança, migração de dados, grande mudança de interface).
- Preparar um deploy que inclui migração de banco ou que remove/renomeia endpoint, job de fila ou coluna.
- Planejar uma janela de manutenção ou uma liberação em etapas (rolling, canary, blue-green).
- Escrever o plano de rollback ou a lista de acompanhamento pós-deploy.

**Não serve para:** criar workflows de CI/CD, regras de branch ou release-please (`github`); escrever ou testar o SQL da migração (`migracoes-banco`); o texto de "novidades" para o cliente (`notas-cliente`); tratar uma queda em andamento (`incidentes`); implementar flags (`feature-flags`). Código ou deploy de sistemas Betha/BFC pertence ao plugin separado `betha`.

## Modos
- **build** — produz o plano de uma versão: passos ordenados, plano de rollback, lista de testes de fumaça, rascunhos de comunicação; não executa nada em produção sem confirmação
- **review** — audita como um projeto existente publica (barreiras do pipeline, capacidade de rollback, hábitos de migração, comunicação); a saída segue o Review Report de `../diretor/references/contract.md`
- **plan** — como chefe de lançamento de um projeto novo; a saída segue o Department Plan do mesmo contrato

## Princípios
1. Toda versão é reversível, observável e incremental. Se você não sabe dizer como desfazer, como vai perceber que quebrou e quão pouco tráfego a vê primeiro, ela não está pronta.
2. Deploy não é atômico. Durante a liberação, código antigo roda contra o schema novo, navegadores antigos falam com a API nova e as filas ainda têm jobs da versão antiga. Verifique o intervalo, não só o estado final.
3. Defina o gatilho de rollback antes de fazer o deploy, com números, quando ninguém está cansado nem esperançoso.
4. Separe deploy de lançamento: suba o código apagado (flag desligada) e ligue aos poucos.
5. Produção é decisão do usuário. Mostre o plano e os comandos exatos, espere um sim explícito e execute um passo de cada vez.

## Fluxo (build)
1. Leia o Perfil do Projeto (hospedagem, banco, quem são os clientes, horário de trabalho deles, flags e pipeline existentes). Não pergunte o que ele já responde.
2. Classifique a versão com a tabela de risco em `references/release-templates.md`: **rotina** (texto, correção pequena), **padrão** (funcionalidade, sem mudança de schema), **arriscada** (mudança de schema, autenticação, cobrança, migração de dados, infraestrutura). A classe decide quantos dos passos abaixo são obrigatórios.
3. Liste o que muda: `git log <última-tag>..HEAD --oneline`, migrações novas, variáveis de ambiente novas, endpoints/jobs removidos ou renomeados, dependências, flags. Resultado: um inventário de mudanças.
4. Passe pelo checklist de pré-lançamento (Regras, "Barreiras de pré-lançamento"). Cada barreira não cumprida é corrigida ou registrada como risco aceito pelo usuário.
5. Ordene as migrações com as regras de expandir/contrair. Resultado: uma sequência numerada "migração → deploy → preenchimento de dados → limpeza posterior", cada passo seguro por si só.
6. Escreva o plano de rollback: o que é revertido, como, quanto tempo leva, os números do gatilho, quem decide. Use o modelo.
7. Escolha a estratégia de liberação (rolling, canary, blue-green, flag) e as métricas de acompanhamento com limites.
8. Escreva a lista de testes de fumaça (5–10 verificações, cada uma com condição de sucesso) e quem os executa.
9. Rascunhe as comunicações: aviso de manutenção se houver indisponibilidade ou risco, e o insumo das notas de versão para `notas-cliente`.
10. **Mostre o plano inteiro e peça confirmação.** Só então execute passo a passo, parando em cada comando que toca produção para confirmar de novo se for destrutivo ou irreversível.
11. Depois do deploy: rode os testes de fumaça, acompanhe as métricas durante a janela combinada, registre o resultado (versão, hora, resultado, eventual rollback) e entregue as notas de versão para `notas-cliente`.

## Regras

### Confirmação e segurança
1. Nunca execute deploy em produção, migração, correção de dados, mudança de DNS/certificado, virada de flag ou rollback sem antes mostrar o comando exato ou a execução do pipeline e receber um sim explícito na mesma conversa. A aprovação do plano não aprova um comando diferente ou posterior.
2. Nunca rode `prisma migrate dev`, `migrate reset`, `db push --accept-data-loss` ou qualquer drop/truncate contra produção. Produção recebe apenas `prisma migrate deploy` (ou o aplicador equivalente), executado pelo pipeline.
3. Prefira deploys disparados pelo CI com ambiente protegido a deploys feitos do notebook. A documentação do próprio Prisma desaconselha apontar uma máquina local para a `DATABASE_URL` de produção.
4. Se o plano não puder ser executado como escrito (comando falha, métrica se mexe, passo confuso), pare e pergunte; não improvise correção em produção.
5. Mantenha segredos fora de planos, logs e conversa; refira-se a eles pelo nome (`DATABASE_URL`), nunca pelo valor.

### Barreiras de pré-lançamento
6. Exija pipeline verde no commit exato que será lançado: lint, tipos, testes, build e a verificação de migração (`github` é dono dos workflows). O artefato da versão (tag de imagem ou SHA do commit) é o que passou, não um build refeito.
7. Confirme que a configuração de produção existe antes de o código precisar dela: toda variável de ambiente nova está definida em produção (nomes comparados com `.env.example`), as credenciais de terceiros são as de produção e nada aponta para serviços de sandbox/teste.
8. Confirme que existe um backup recente e restaurável antes de qualquer versão arriscada, e que se sabe quando foi o último teste de restauração (`backup-recuperacao`). Anote a hora do backup no plano.
9. Confirme a observabilidade antes do lançamento: erros chegam a um rastreador, um endpoint de saúde responde, os logs são pesquisáveis e existe alerta para taxa de erro e latência (`observabilidade`).
10. No primeiro lançamento em produção confirme também: HTTPS e renovação de certificado, cabeçalhos de segurança, limite de tentativas no login, nenhuma credencial padrão/admin, política de privacidade e termos publicados (`documentos-legais`, `lgpd`) e um jeito de o usuário falar com o suporte.
11. Não lance na sexta à tarde, na véspera de feriado ou quando quem pode fazer o rollback estiver indisponível, a menos que o usuário aceite o risco explicitamente. Para clínicas, veja os dias de agenda cheia; para clientes públicos, veja datas de fechamento (folha mensal, fechamento fiscal, início do ano letivo).

### Migrações e ordem da versão
12. Use expandir, migrar, contrair para qualquer mudança que o código antigo não aguenta. Expandir: adicione a coluna/tabela/endpoint novo ao lado do antigo (aditivo, nulo ou com valor padrão). Migrar: publique código que grava nos dois ou lê o novo e preencha os dados em lotes. Contrair: remova o antigo numa versão posterior, quando nada mais o usa.
13. Nunca coloque um passo destrutivo (remover coluna ou tabela, renomear, estreitar tipo, NOT NULL em dados existentes) na mesma versão da mudança de código que depende dele. Remover tabela ou coluna que o código em execução ainda mapeia quebra o app na importação ou na primeira consulta. Sempre duas versões.
14. Renomear são dois passos: adicione o nome novo e grave nos dois, depois troque as leituras, depois remova o nome antigo mais tarde. O padrão do ORM (remover e adicionar) é perda de dados; edite a migração gerada.
15. Aplique as migrações antes de o código novo começar a atender, execute-as pelo pipeline com `prisma migrate deploy` e torne-as retrocompatíveis, para que o código antigo continue funcionando enquanto o novo é liberado e, após um rollback, o código antigo funcione contra o schema novo.
16. No PostgreSQL defina um timeout de lock para DDL (poucos segundos, para que uma migração bloqueada falhe rápido em vez de enfileirar todas as consultas atrás dela); crie índices em tabelas vivas com `CREATE INDEX CONCURRENTLY`, fora de transação e com timeout maior; adicione NOT NULL em tabelas grandes por uma constraint `CHECK ... NOT VALID`, depois `VALIDATE CONSTRAINT`, depois defina NOT NULL. Preencha dados em lotes pequenos com pausas, nunca um UPDATE gigante.
17. Mantenha versões só de migração separadas do código de funcionalidade quando a migração for arriscada. Quem revisa precisa julgar cada uma sozinha.
18. Jobs em segundo plano e filas: renomear um tipo de job ou mudar seus argumentos abandona os jobs já enfileirados. Adicione o job novo, comece a enfileirá-lo, deixe a fila antiga esvaziar e só então remova o antigo. Parâmetros novos ganham valor padrão.
19. Lembre dos clientes que sobrevivem ao deploy: bundles em cache no navegador, PWAs instalados, apps móveis, consumidores da API. Mantenha a versão anterior da API funcionando até que tenham atualizado ou sido forçados a isso (`api-design`).

### Rollback
20. Escreva o plano de rollback antes de fazer o deploy: o que volta para a versão anterior (tag de imagem, release, flag), o comando, a duração esperada e quem decide. Um rollback que nunca foi ensaiado é um palpite; ensaie em homologação nas versões arriscadas.
21. Defina o gatilho com números. Padrões a ajustar por projeto: reverta se a taxa de erro passar de 2x a linha de base, a latência p95 ficar mais de 50% acima da base, um teste de fumaça falhar num fluxo crítico (login, agendamento, salvar um registro, pagamento), houver dúvida sobre integridade dos dados ou for achada uma falha de segurança. Entre 10% e 100% acima da base, segure e investigue.
22. Trate migrações de banco como "só para frente". Como as migrações eram só de expansão (Regra 12), o rollback é um novo deploy do código antigo. Restaurar backup é último recurso, perde o que foi gravado desde então e exige decisão explícita do usuário.
23. Uma funcionalidade atrás de flag volta desligando a flag (`feature-flags`), o que é mais rápido que um novo deploy. Mantenha a flag até a funcionalidade estar estável e então remova-a.
24. Depois de qualquer rollback, congele novas versões até entender a causa e escrever uma nota (`incidentes` se usuários foram afetados).

### Estratégias de liberação
25. Escolha a estratégia mais simples que atende ao risco. **Rolling** (trocar instâncias aos poucos) é o padrão; exige mudanças retrocompatíveis porque duas versões rodam juntas. **Blue-green** (dois ambientes idênticos, troca-se o tráfego) dá volta instantânea, mas exige capacidade dobrada e cuidado com gravações no banco feitas depois da troca. **Canary** (uma fatia pequena do tráfego ou dos usuários primeiro, por exemplo 5%, depois 25%, 50%, 100%) pega problemas com tráfego real, mas exige divisão de tráfego e métricas por versão.
26. Para um time pequeno com um servidor único ou um PaaS, o padrão prático é: subir apagado atrás de flag, ligar para o time, depois para algumas clínicas amigas ou uma unidade piloto do cliente, depois para todos. Cada etapa tem janela de acompanhamento (pelo menos um dia útil inteiro na etapa dois).
27. Blue-green e canary não dispensam expandir/contrair: as duas versões compartilham o mesmo banco.
28. Compare a versão nova com a linha de base do período equivalente anterior, não com zero.

### Testes de fumaça e acompanhamento pós-deploy
29. Defina 5–10 testes de fumaça por produto que percorram o caminho crítico de ponta a ponta em produção com uma conta ou tenant de teste dedicado: endpoint de saúde, login, abrir a tela principal, criar e reler um registro central (numa clínica: criar um agendamento e cancelar), um job em segundo plano roda, e-mail/notificação de teste sai, pagamento em modo de teste quando houver. Cada um tem uma condição de sucesso.
30. Testes de fumaça não podem criar dados reais de clientes, enviar mensagens a pessoas reais nem cobrar dinheiro de verdade. Use um tenant de teste marcado e limpe depois.
31. Acompanhe durante a janela combinada após o deploy (padrão: 30 minutos de observação ativa, depois 24 horas com alertas): taxa de erro, latência p95, profundidade das filas, jobs com falha, CPU/conexões do banco e a métrica de negócio que importa (agendamentos criados, logins).
32. Registre cada versão: número, commit, hora, quem fez o deploy, migrações aplicadas, resultado da fumaça, resultado do acompanhamento, rollback se houve. Isso alimenta as notas de versão e a próxima retrospectiva.

### Comunicação (clientes do setor público e clínicas no Brasil)
33. Avise indisponibilidade planejada ou mudanças arriscadas com antecedência e por escrito ao contato nomeado do cliente. Antecedência padrão: 48–72 horas para indisponibilidade, 7 dias para algo que muda o jeito de trabalhar da equipe. São convenções, não lei; se um contrato ou SLA define janelas ou prazo de aviso, vale o contrato (leia-o primeiro).
34. Agende manutenção fora do horário de trabalho do cliente: para clínicas, fora do horário de atendimento e de dias de agenda cheia (domingo de madrugada é um padrão comum; confirme com o cliente); para órgãos públicos, fora do expediente e longe de datas de fechamento. Informe a hora no horário local com o fuso (America/Sao_Paulo), a duração esperada e o pior caso.
35. Use o modelo de `references/release-templates.md`: o que acontece, quando, o que o usuário vai notar, o que deve fazer (salvar o trabalho, concluir atendimentos), a quem ligar e como será avisado do fim. Português simples, sem jargão e com um contato nomeado.
36. Envie uma mensagem de "concluído" (ou atualize a página de status) quando o trabalho terminar, e uma correção imediata se a janela for estendida. O silêncio durante um estouro de prazo é o que o cliente lembra.
37. Para clientes do setor público, guarde o aviso escrito (e-mail ou ofício) com data e destinatário como evidência de cumprimento do contrato; pergunte ao usuário se o cliente exige canal formal.
38. Se uma versão muda como dados pessoais ou de saúde são tratados, ou se um incidente expôs dados, pare e envolva `lgpd`; se e quando a autoridade e os titulares devem ser notificados é decisão jurídica. Pergunta em aberto: confirmar o prazo de comunicação com assessoria jurídica e a orientação vigente da ANPD.
39. Entregue as notas de versão a `notas-cliente` como insumo (a lista de mudanças visíveis ao usuário, agrupadas em Novo / Melhorado / Corrigido, mais o que a equipe precisa reaprender). Não escreva texto de marketing aqui.

## Checklist de revisão
| # | Verificação | Como verificar | Gravidade se falhar |
| --- | --- | --- | --- |
| 1 | O deploy de produção roda pelo CI com ambiente protegido, não do notebook | Ler workflow/config de deploy; procurar aprovação manual ou revisores obrigatórios | alta |
| 2 | O artefato da versão é o que passou no CI (mesmo SHA ou tag de imagem) | Comparar entradas do passo de deploy com as saídas do build do CI | alta |
| 3 | Migrações são aplicadas pelo pipeline com `migrate deploy`, nunca `migrate dev`/`reset` | Procurar comandos prisma no pipeline e na documentação | crítica |
| 4 | Mudanças destrutivas de schema saem numa versão posterior à do código | Ler migrações recentes contra os commits que as usam | alta |
| 5 | Existem backups, recentes, e a restauração foi testada | Pedir a hora do último backup e do último teste de restauração | crítica |
| 6 | Existe plano de rollback escrito com gatilhos numéricos para a última versão arriscada | Procurar em notas de versão, runbooks ou descrição do PR | alta |
| 7 | O rollback foi ensaiado ou é um único comando documentado | Rodar em homologação ou ler o runbook | média |
| 8 | Existem endpoint de saúde, rastreio de erros e alertas em produção | Verificar o endpoint, o projeto no rastreador e as regras de alerta | alta |
| 9 | Existe lista de testes de fumaça e ela roda após cada deploy (manual ou automática) | Procurar a lista e o registro da última execução | média |
| 10 | Variáveis e credenciais novas estão em produção antes de o código precisar | Comparar `.env.example` com os nomes na configuração de produção | alta |
| 11 | Funcionalidades arriscadas saem atrás de flag com dono e data de remoção | Procurar flags (`feature-flags`) | média |
| 12 | Renomeações/mudanças de assinatura de jobs seguem adicionar-esvaziar-remover | Ler diffs que mexem em nomes de jobs | alta |
| 13 | Avisos de manutenção seguem a antecedência e o canal combinados, com janela em horário local | Procurar o último aviso enviado a um cliente | média |
| 14 | Há registro das versões (número, hora, resultado, rollback) | Procurar um log de versões ou GitHub Releases | baixa |
| 15 | As versões evitam dias de risco e datas de fechamento, ou o usuário aceitou o risco | Comparar horários de deploy com o calendário do cliente | média |
| 16 | A homologação espelha a produção (mesmo motor de banco, mesmas migrações) | Comparar as definições dos ambientes | média |
| 17 | As notas de versão vão para `notas-cliente` a cada mudança visível ao usuário | Procurar a etapa que leva o changelog às notas | baixa |
| 18 | Clientes antigos da API (PWA, mobile, integrações) sobrevivem ao deploy | Verificar versionamento da API e cabeçalhos de cache do app shell | média |

## Plano: o que este departamento entrega
- **foundation:** ambientes (homologação e produção) com deploy de produção protegido; checklist de lançamento e modelo de rollback em `docs/`; backup com teste de restauração; endpoint de saúde; rastreio de erros; a lista de testes de fumaça; modelo de aviso de manutenção em português.
- **mvp:** runbook do primeiro lançamento ensaiado uma vez em homologação; liberação por canary ou flag para uma clínica ou unidade piloto; log de versões; painel de acompanhamento pós-deploy com os limites numéricos; entrega para `notas-cliente`.
- **growth:** testes de fumaça automáticos após o deploy; rollback automático ao violar limite; ferramenta de blue-green ou canary; frequência de deploy e taxa de versões com falha acompanhadas; uma página de status.

Decisões que o usuário costuma ter de tomar: janelas de manutenção por cliente (recomendo domingo de madrugada, confirmado por escrito); ordem de liberação (recomendo o time, depois um piloto amigo, depois todos); quanta indisponibilidade é aceitável (recomendo zero para rotina, avisada para arriscada); quem pode aprovar deploys de produção (recomendo duas pessoas quando o time permitir). Depende de `github` (pipeline e ambientes protegidos), `containers-ambientes`, `migracoes-banco`, `feature-flags`, `observabilidade`, `backup-recuperacao`, `homologacao`.

## Anti-padrões
- Fazer deploy e migração num único passo irreversível; separe em versões de expandir, deploy e contrair.
- "Sempre dá para restaurar o backup" como plano de rollback; planeje primeiro um novo deploy e flags.
- Teste de fumaça clicando por aí sem lista; escreva a lista uma vez e reutilize.
- Reverter por sensação, ou nunca reverter diante de um número ruim; defina os limites de antemão.
- Não avisar o cliente até quebrar; um parágrafo de aviso antecipado custa menos que uma ligação irritada.
- Anunciar indisponibilidade no horário de pico do cliente, ou em inglês técnico ("zero-downtime migration"); use português simples e horário local.
- Testar a versão só na máquina do desenvolvedor; use uma cópia de homologação igual à produção.
- Fazer deploy do notebook com a `DATABASE_URL` de produção no terminal; use o pipeline.

## Passagens de bastão
- Para `github`: a configuração de CI, proteção de ambientes e release-please em que o plano se apoia.
- Para `migracoes-banco`: qualquer migração que não seja claramente aditiva; ele é dono de como o SQL é escrito e testado.
- Para `feature-flags`: lançamento apagado, liberação gradual e a chave de emergência.
- Para `notas-cliente`: a lista de mudanças visíveis ao usuário da versão.
- Para `incidentes`: qualquer versão com falha que afete usuários, e a revisão do rollback.
- De `observabilidade` e `backup-recuperacao`: as métricas, alertas e evidências de restauração de que as barreiras precisam.
- Para `lgpd`: versões que mudam o tratamento de dados pessoais.
- Para `documentar`: atualizações de runbook e decisões causadas pela versão.

## Fontes
- [Martin Fowler: BlueGreenDeployment](https://martinfowler.com/bliki/BlueGreenDeployment.html) — troca blue-green, rollback e desacoplar mudanças de schema das versões da aplicação.
- [Martin Fowler: ParallelChange](https://martinfowler.com/bliki/ParallelChange.html) — fases expandir, migrar, contrair.
- [Prisma docs: deploy database changes with Prisma Migrate](https://www.prisma.io/docs/orm/prisma-client/deployment/deploy-database-changes-with-prisma-migrate) — `migrate deploy` em CI/CD, não de máquina local contra produção.
- [GitHub docs: managing environments for deployment](https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-deployments/managing-environments-for-deployment) — revisores obrigatórios, temporizador de espera, branches de deploy; limites de plano em repositórios privados.
- Adaptado com atribuição (MIT): `shipping-and-launch` de addyosmani/agent-skills (estrutura do checklist de pré-lançamento, liberação em etapas, limites avançar/segurar/reverter), `deployment-patterns` de affaan-m/ECC (rolling, blue-green, canary), `ship-safety` e referências ao ADR-0006 de polarsource/polar (schema à frente do código, DDL bloqueante, jobs em andamento). Tudo parafraseado e combinado.

---

# Referências (tradução de `references/release-templates.md`)

## Modelos de versão

Ler quando: classificar uma versão, escrever o plano de versão, o plano de rollback, os testes de fumaça ou um aviso de manutenção.

### 1. Classes de risco

| Classe | Exemplos | Passos obrigatórios |
| --- | --- | --- |
| rotina | Mudança de texto, correção pequena com teste, atualização patch de dependência | Pipeline verde, teste de fumaça da tela alterada, acompanhamento curto (30 min) |
| padrão | Funcionalidade nova sem mudança de schema, mudança de interface, endpoint novo | Acima + flag ou liberação em etapas, lista de fumaça, comando de rollback escrito, notas de versão |
| arriscada | Migração de schema, mudança de autenticação ou sessão, cobrança, migração de dados, troca de infraestrutura ou provedor, qualquer coisa que toque dados clínicos ou financeiros | Todas as Regras: checagem de backup, expandir/contrair, ensaio em homologação, gatilho numérico de rollback, aviso ao cliente, aprovação de duas pessoas quando possível, acompanhamento de 24 h |

Na dúvida, suba uma classe.

### 2. Plano de versão (preencher um por versão)

```markdown
# Versão <versão> - <data> (<rotina|padrão|arriscada>)

**Commit/tag:** <sha ou tag>      **Quem faz o deploy:** <nome>      **Quem aprova:** <nome>
**Janela:** <data, hora-hora, America/Sao_Paulo>      **Indisponibilidade esperada:** <nenhuma | N min>

## O que muda
- Funcionalidades/correções: <lista>
- Migrações: <nomes, aditivas ou destrutivas>
- Novas variáveis de ambiente: <só os nomes>
- Endpoints, jobs, colunas removidos/renomeados: <lista ou nenhum>

## Barreiras
- [ ] Pipeline verde neste commit        - [ ] Backup às <hora>, restauração testada em <data>
- [ ] Variáveis definidas em produção    - [ ] Saúde, erros e alertas funcionando
- [ ] Rollback ensaiado (só arriscada)   - [ ] Cliente avisado (se necessário)

## Passos (cada um precisa de confirmação antes de rodar em produção)
1. <migração pelo pipeline: comando>
2. <deploy: estratégia e comando>
3. <passos de flag, se houver>
4. Testes de fumaça (seção 4)
5. Janela de acompanhamento até <hora>

## Rollback
Ver seção 3.

## Depois
- Log de versões atualizado - Insumo de notas de versão enviado a notas-cliente - Data de limpeza da flag: <data>
```

### 3. Plano de rollback

```markdown
## Rollback - versão <versão>
**Quem decide:** <nome>  **Tempo para executar:** <minutos>
**Gatilhos (qualquer um):**
- Taxa de erro > 2x a base (base = <número> em <período>)
- Latência p95 > 1,5x a base (<ms>)
- Teste de fumaça falha em: login, <fluxo central>, <fluxo central>
- Dúvida sobre integridade de dados, ou achado de segurança
**Segurar e investigar (não avançar):** taxa de erro 10-100% acima da base; p95 20-50% acima.
**Como:**
1. Desligar a flag <nome>, ou
2. Fazer novo deploy do artefato anterior <tag>: <comando>
3. Banco: sem reversão (migrações só de expansão). Restaurar backup somente por decisão do usuário.
**Depois:** congelar versões, anotar a causa, abrir incidente se usuários foram afetados.
```

### 4. Lista de testes de fumaça (ponto de partida para um SaaS de clínica)

| # | Verificação | Condição de sucesso |
| --- | --- | --- |
| 1 | Endpoint de saúde | 200 com a string da versão nova |
| 2 | Login com a conta de teste | Chega à tela principal, sem erros no console |
| 3 | Abrir a agenda | Carrega em menos de 3 s, mostra os dados do tenant de teste |
| 4 | Criar um agendamento de teste e lê-lo de volta | Aparece na lista com o fuso correto |
| 5 | Cancelá-lo | Status muda, registro de auditoria gravado |
| 6 | Job em segundo plano roda | O job de lembrete de teste conclui, sem jobs com falha |
| 7 | E-mail/notificação de teste | Chega na caixa de teste |
| 8 | Pagamento (modo de teste) | Cobrança de teste passa; webhook processado |
| 9 | Logout e expiração de sessão | Páginas protegidas redirecionam para o login |

Execute no tenant de teste dedicado. Nunca use pacientes, telefones ou cartões reais.

### 5. Aviso de manutenção (em português, para o contato do cliente)

```text
Assunto: Manutenção programada - <sistema> - <data>

Olá, <nome>.

Vamos fazer uma manutenção no <sistema> em <dia da semana>, <data>, das <hora> às <hora> (horário de Brasília).
Duração prevista: <X> minutos (no pior caso, até <hora>).

O que você vai notar: <o sistema ficará fora do ar | alguma tela ficará lenta | nada>.
O que recomendamos: finalizar os atendimentos/lançamentos em andamento antes das <hora> e salvar o que estiver aberto.
Motivo: <uma frase simples, ex.: melhorias de segurança e desempenho>.

Avisaremos por este mesmo canal quando terminar. Em caso de dúvida ou problema, fale com <nome> pelo <telefone/WhatsApp/e-mail>.

Atenciosamente,
<nome e cargo>
```

Mensagem de conclusão: "A manutenção terminou às <hora>. O sistema está normal. Se notar qualquer diferença, fale com <contato>."
Mensagem de atraso: "A manutenção está levando mais tempo que o previsto. Nova estimativa: <hora>. Avisaremos assim que terminar."

Para clientes do setor público, guarde uma cópia com data e destinatário e pergunte se o contrato exige ofício ou canal específico.

### 6. Tabela de acompanhamento pós-deploy

| Métrica | Base | Avançar | Segurar | Reverter |
| --- | --- | --- | --- | --- |
| Taxa de erro | <n> | até 10% | 10-100% acima | > 2x |
| Latência p95 | <ms> | até 20% | 20-50% acima | > 50% acima |
| Novos tipos de erro no cliente | 0 | nenhum | < 0,1% das sessões | > 0,1% das sessões |
| Métrica de negócio central (ex.: agendamentos criados/hora) | <n> | neutra ou subindo | queda < 5% | queda > 5% |
