> Esta é a versão de leitura em português. A skill em si é o arquivo em inglês `skills/backup-recuperacao/SKILL.md`; este arquivo nunca é carregado pelo Claude.

# Backup e Recuperação de Desastres

Este departamento garante que os dados e o serviço possam ser recuperados após um erro, uma falha, um ataque ou a perda da conta de nuvem, dentro de limites que o negócio combinou de antemão. Regra central: um backup que nunca foi restaurado não é um backup.

## Quando usar
- Configurar backups de banco de dados, armazenamento de objetos ou arquivos enviados.
- Definir RPO/RTO, um plano de recuperação de desastres ou um runbook de restauração.
- Verificar se os backups atuais realmente podem ser restaurados, e em quanto tempo.
- Proteger contra ransomware, exclusão acidental ou perda da conta de nuvem.
- Decidir a retenção, inclusive como pedidos de eliminação da LGPD interagem com backups.

**Não é para:** conduzir um incidente ativo ou falar com clientes (`incidentes`); montar a plataforma de alertas (`observabilidade`); desenho de esquema e migrações (`modelar-banco`); prazos legais de guarda de prontuários (skills do departamento `brasil`).

## Modos
- **build** — configura backups automáticos, PITR, cópias, imutabilidade, monitoramento, o runbook de restauração e o primeiro teste de restauração, e informa o RPO/RTO alcançado.
- **review** — audita backup e recuperação de um sistema existente; a saída segue o Review Report de `../diretor/references/contract.md`
- **plan** — como chefe de recuperação de um projeto novo; a saída segue o Department Plan do mesmo contrato

Sem modo explícito: infraestrutura existente + "verificar/auditar" é review; descrição de produto + "planejar" é plan; caso contrário, build. Leia o Project Profile primeiro.

## Princípios centrais
1. **RPO e RTO são decisões de negócio.** A engenharia mostra o custo de cada opção; o negócio escolhe. Todo o resto decorre disso.
2. **Não testado equivale a inexistente.** Só uma restauração bem-sucedida e cronometrada prova um backup, e prova o RTO.
3. **Backups precisam sobreviver ao que derruba a produção.** Credenciais diferentes, conta diferente, região diferente e pelo menos uma cópia que ninguém consiga apagar a partir da produção.
4. **Replicação não é backup.** Uma réplica copia uma exclusão errada ou uma corrupção em segundos; é preciso de versões e histórico ponto a ponto.
5. **Dados são mais que o banco.** Arquivos enviados, segredos, código de infraestrutura e configuração são necessários para reconstruir.

## Fluxo de trabalho (build)
1. Leia o Project Profile. Faça o inventário dos repositórios de dados: banco, armazenamento de objetos, filas com estado durável, segredos, configuração, DNS, repositórios. Classifique cada um (crítico / importante / reproduzível). Resultado: `docs/dr/inventory.md`.
2. Combine RPO e RTO por classe de dado com o negócio (ver Regras). Resultado: tabela aprovada em `docs/dr/objectives.md`.
3. Escolha a estratégia que atende (backup e restauração, pilot light, warm standby, ativo/ativo) e mostre a diferença de custo mensal. Resultado: decisão registrada.
4. Configure backups automáticos do banco com PITR, e versionamento e cópias do armazenamento de objetos. Resultado: existe um backup e o último instante restaurável é visível.
5. Adicione cópias em uma segunda conta e segunda região, criptografadas, com imutabilidade. Resultado: uma tentativa de exclusão a partir da conta de produção falha.
6. Adicione monitoramento de backup (sucesso, idade, tamanho, atraso do arquivamento de WAL). Resultado: um alerta dispara quando o backup mais novo é mais velho que 1,5 vez o intervalo.
7. Escreva o runbook de restauração e execute a primeira restauração completa em ambiente isolado, cronometrada. Resultado: RTO medido, dados verificados, runbook corrigido.
8. Agende testes recorrentes de restauração e um game day anual. Resultado: entradas no calendário e registro dos resultados.

## Regras

### Objetivos
1. Defina, para toda classe crítica de dado: RPO (perda máxima tolerável de dados, em tempo) e RTO (indisponibilidade máxima tolerável). Parta de uma pergunta de impacto: "quanto custa uma hora de consultas perdidas ou um dia fora do ar?"
2. Use um padrão inicial para um SaaS pequeno se o negócio ainda não souber responder: RPO de 15 minutos (ou menos) e RTO de 4 horas para o banco de produção; RPO de 24 horas e RTO de 24 horas para arquivos enviados e dados derivados. Marque como provisório e revise em até 3 meses.
3. Lembre que RPO/RTO menores custam mais e acrescentam complexidade; apresente pelo menos duas opções com custo.
4. Case a estratégia com os objetivos: backup e restauração é a mais barata e lenta (RPO dado pela frequência do backup, RTO pelo tempo de reconstrução); pilot light e warm standby encurtam o RTO; ativo/ativo se aproxima de zero mas custa mais. Um desenho de região única com backup e restauração é uma escolha legítima para um produto inicial se os números forem aceitos por escrito.

### Banco de dados
5. Ative backups automáticos mais recuperação ponto a ponto (PITR) no banco gerenciado (por exemplo RDS/Aurora, Cloud SQL, Supabase, Neon com PITR). Defina pelo menos 7 dias de PITR (35 dias onde houver, para corrupção não detectada).
6. Em PostgreSQL auto-gerenciado, use backup base mais arquivamento contínuo de WAL (`wal_level` replica ou superior, `archive_mode = on`, um `archive_command` que retorna sucesso só depois de o arquivo estar armazenado com segurança e que nunca sobrescreve; restaure com `restore_command` e `recovery_target_time` mais um arquivo `recovery.signal`). Use uma ferramenta como pgBackRest ou WAL-G em vez de scripts escritos à mão.
7. Não trate `pg_dump` como o backup de referência: é um dump lógico, não reproduz WAL e não faz PITR. Use-o como cópia extra e portátil (por exemplo semanal), além do resto.
8. Monitore o arquivamento de WAL: um archive_command falhando faz o `pg_wal` crescer até o disco encher e o banco parar. Alerte sobre atraso de arquivamento e disco livre.
9. Faça backup da configuração que não está no fluxo de dados (`postgresql.conf`, `pg_hba.conf`, roles, lista de extensões) no repositório de infraestrutura.
10. A restauração em PITR é por cluster: planeje restaurar em uma instância nova e depois copiar de volta as linhas necessárias, em vez de sobrescrever a produção.

### Arquivos, armazenamento de objetos, segredos e código
11. Ative versionamento nos buckets que guardam dados de usuários, com regra de lifecycle que expira versões antigas após um período definido (por exemplo 30-90 dias).
12. Copie os buckets para uma segunda região e segunda conta (replicação entre regiões/contas ou sincronização agendada). Replicação sozinha não basta; mantenha versões para que uma exclusão ou sobrescrita possa ser desfeita.
13. Mantenha infraestrutura como código, imagens de contêiner e configuração de CI no repositório e reconstruíveis; uma restauração não pode depender do notebook de alguém.
14. Faça backup do gerenciador de segredos ou dos meios de recriar os segredos, e registre a origem de cada um. Guarde as chaves de recuperação (chave de criptografia do backup, MFA da conta raiz) em dois locais lacrados e separados, nunca apenas dentro do sistema que protegem.
15. Exporte regularmente as zonas DNS e as configurações do registrador de domínio; perder o DNS pode acrescentar horas ao RTO.

### 3-2-1 e isolamento
16. Mantenha pelo menos 3 cópias dos dados críticos (produção mais 2 backups), em 2 tipos ou serviços de armazenamento diferentes, com 1 cópia fora do local; na nuvem, leia "fora do local" como outra região e outra conta com credenciais diferentes. Acrescente 1 cópia imutável/offline (variante 3-2-1-1) contra ransomware.
17. Criptografe todo backup em repouso e em trânsito; mantenha a chave em um KMS separado do armazenamento do backup e restrinja quem pode descriptografar. Teste a restauração com a chave vinda do local separado.
18. Não dê à conta de backup direitos permanentes de exclusão a partir da produção: as credenciais de produção podem escrever, não apagar nem encurtar a retenção.

### Ransomware e imutabilidade
19. Torne pelo menos uma cópia imutável: object lock em modo compliance ou governance com janela de retenção (mínimo de 7-30 dias), vault lock em serviço de backup, ou cópia offline. O modo governance pode ser contornado por usuários privilegiados, então proteja essas permissões com MFA e separação de funções; o modo compliance não pode ser encurtado, então teste as configurações antes em governance.
20. Exija MFA e um procedimento de emergência (break-glass) para a conta de backup; alerte sobre qualquer mudança em políticas de backup, retenção ou eventos de exclusão.
21. Após suspeita de comprometimento, restaure apenas de um ponto anterior à invasão e reconstrua os hosts a partir de imagens limpas; varra os dados restaurados antes de reconectar.
22. Nunca altere a retenção nem apague backups em produção sem mostrar a mudança e obter confirmação explícita do usuário.

### Testes e runbook
23. Teste restaurações com periodicidade: restauração-e-verificação automática do último backup do banco toda semana (restaurar em instância temporária, rodar contagens de linhas e uma consulta de fumaça, destruir); restauração completa documentada, incluindo a aplicação, mensal ou ao menos trimestral; um game day de todo o plano de DR pelo menos uma vez por ano e após qualquer mudança de arquitetura.
24. Meça e registre o tempo de restauração e a perda de dados em relação ao RPO/RTO. Se o valor medido exceder o objetivo, é um achado, não uma anotação.
25. Escreva o runbook de restauração de modo que alguém que não construiu o sistema consiga seguir: onde estão os backups, como obter credenciais, comandos exatos, como escolher o instante-alvo, como verificar, como fazer a virada, quem decide. Mantenha uma cópia fora do sistema que ele descreve.
26. Registre no runbook como restaurar para um instante logo antes de um deploy ruim ou de uma exclusão em massa, e quem confirma o instante-alvo.

### Monitoramento
27. Monitore cada job quanto a sucesso, idade do backup mais novo, tendência de tamanho (um backup que encolheu 50% é suspeito), duração e resultado do teste de restauração. Alerte se não houver backup bem-sucedido em 1,5 vez o intervalo da agenda.
28. Gere página somente quando o RPO estiver em risco (nenhum ponto restaurável dentro do RPO); abra um ticket para falhas isoladas que passaram em nova tentativa.

### Retenção e LGPD
29. Defina a retenção por classe de dado: por exemplo backups diários 35 dias, semanais 3 meses, mensais 12 meses e PITR 7-35 dias; retenção maior exige finalidade ou dever legal.
30. LGPD (Lei 13.709/2018): dados pessoais devem ser eliminados quando o tratamento termina, nos limites técnicos, salvo os casos de conservação do art. 16 (obrigação legal, pesquisa com anonimização e semelhantes). Documente que os dados eliminados permanecem nos backups apenas até estes expirarem, que os backups não são usados para nenhuma outra finalidade e que, em qualquer restauração, as eliminações executadas desde o backup são reaplicadas antes de o sistema voltar ao ar (mantenha um registro de eliminações para isso).
31. Questão em aberto: não foi encontrada orientação oficial da ANPD especificamente sobre pedidos de eliminação e backups; peça ao encarregado (DPO) ou à assessoria jurídica que confirmem a posição e a retenção máxima de backup a declarar no aviso de privacidade.
32. Prontuários clínicos e outros dados regulados podem ter prazos obrigatórios de guarda que prevalecem sobre a eliminação: obtenha-os das skills do departamento `brasil` e de fontes oficiais, nunca deste arquivo.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | RPO e RTO estão escritos e acordados com o negócio | Procurar `docs/dr` ou perguntar ao responsável | high |
| 2 | Existem backups automáticos do banco | Console do provedor/IaC; listar os últimos backups | critical |
| 3 | PITR ativo com pelo menos 7 dias de retenção | Console/IaC; checar o instante restaurável mais antigo | high |
| 4 | Postgres auto-gerenciado usa backup base + arquivo de WAL, com monitoramento do arquivamento | Ler `postgresql.conf` e config da ferramenta | high |
| 5 | Uma restauração já foi feita com sucesso, registrada e cronometrada | Pedir o registro ou executar uma agora em sandbox | critical se nunca feita |
| 6 | O tempo de restauração e a perda medidos atendem ao RPO/RTO | Comparar o registro com os objetivos | high |
| 7 | Testes de restauração rodam com agenda | Checar CI/cron e data do último resultado | high |
| 8 | Existe runbook de restauração acessível fora da produção | Abri-lo de um dispositivo limpo | high |
| 9 | Armazenamento de objetos tem versionamento e política de lifecycle | Config do bucket / IaC | high |
| 10 | Arquivos enviados são copiados para outra região e conta | Config de replicação ou sincronização | high |
| 11 | Pelo menos uma cópia está em outra conta e outra região | Checar cofre/conta de destino do backup | high |
| 12 | Pelo menos uma cópia é imutável ou offline | Config de object lock / vault lock; tentar apagar com o papel de produção | high (critical quando os dados de produção incluem saúde ou financeiro e nenhuma cópia está protegida) |
| 13 | Backups são criptografados com chave guardada separadamente | Config do KMS, política da chave | high |
| 14 | Credenciais de produção não conseguem apagar nem encurtar backups | Revisão de políticas IAM | high |
| 15 | Monitoramento de backup alerta idade, falha e atraso de WAL | Regras de alerta | high |
| 16 | Segredos, DNS e código de infraestrutura podem ser recuperados | Inventário e checagem do repositório | medium |
| 17 | Cronograma de retenção documentado por classe de dado | Docs / config de lifecycle | medium |
| 18 | Posição sobre LGPD vs backups documentada e reaplicação de eliminações após restauração planejada | Docs, registro de eliminações | medium |
| 19 | Mudanças em políticas de backup geram alerta e exigem MFA | Regras de alerta de CloudTrail/auditoria | medium |
| 20 | Um game day ou exercício de DR ocorreu nos últimos 12 meses | Pedir o relatório | medium |
| 21 | Backups não ficam apenas no mesmo host/disco/volume dos dados | Config de armazenamento | critical |

## Plano: o que este departamento entrega
- **foundation:** tabela de RPO/RTO; backups automáticos do banco gerenciado com PITR; versionamento de buckets; uma cópia de backup em segunda conta e região; criptografia; primeiro teste manual de restauração com cronometragem; alerta de backup com falha ou desatualizado.
- **mvp:** cópia imutável; runbook de restauração; restauração-e-verificação semanal automatizada; backup do material de recuperação de segredos, DNS e IaC; política de retenção e declaração LGPD.
- **growth:** warm standby ou pilot light em segunda região se o RTO exigir; game day anual; auditoria das ferramentas de backup; ferramenta de restauração por tenant (restaurar os dados de um cliente sem tocar nos outros).

Decisões que o usuário costuma tomar: RPO/RTO e o orçamento para eles; região única vs múltiplas regiões; qual cópia é imutável e por quanto tempo; quem guarda as chaves de recuperação; janelas de retenção com o jurídico.

Dependências: `modelar-banco` (restauração por tenant, exclusão lógica), `seguranca-conformidade` (chaves, IAM, LGPD), `observabilidade` (alertas de backup), `incidentes` (declarar e conduzir um desastre), skills `brasil` (guarda de prontuários).

## Anti-padrões
- "O provedor de nuvem faz o backup": leia o que é coberto, por quanto tempo e se sobrevive à perda da conta; adicione sua própria cópia.
- Réplica ou multi-AZ apresentada como backup: replica os erros. Adicione PITR e versões.
- Backups na mesma conta com as mesmas credenciais de admin: um comprometimento apaga tudo. Conta separada, sem direito de exclusão.
- Script de backup que sai com 0 mesmo com dump vazio: verifique o tamanho e rode um teste de restauração.
- Restaurar pela primeira vez durante o desastre: agende ensaios.
- Guardar a chave de criptografia do backup apenas no sistema que está sendo copiado: guarde-a separadamente.
- Apagar dados antigos "por causa da LGPD" mantendo backups para sempre: defina retenção e documente a expiração.

## Handoffs
- `observabilidade`: métricas e alertas dos jobs de backup alimentam suas rotas de alerta.
- `incidentes`: um desastre é um incidente; o runbook daqui é linkado dos seus playbooks.
- `seguranca-conformidade`: gestão de chaves, separação de IAM, base legal da LGPD para retenção.
- `modelar-banco`: exportação/restauração por tenant, exclusão lógica, registro de eliminações.
- `testes-carga`: sem relação, exceto que testes de restauração podem reutilizar o ambiente de staging.
- Veja `references/restore-runbook.md` (abaixo) para os modelos de runbook e de registro de teste.

## Fontes
- [AWS, Disaster recovery options in the cloud](https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html) — quatro estratégias de DR, backups e PITR, cópias entre regiões/contas, replicação vs corrupção, testes de restauração agendados.
- [Google Cloud, Disaster recovery planning guide](https://docs.cloud.google.com/architecture/dr-scenarios-planning-guide) — definições de RTO/RPO, definição a partir do impacto de negócio, testes de DR, recuperação auditável.
- [PostgreSQL, Continuous archiving and PITR](https://www.postgresql.org/docs/current/continuous-archiving.html) — backup base, arquivamento de WAL, `restore_command`, `recovery_target_time`, ressalvas, limites do `pg_dump`.
- [AWS, S3 Object Lock](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html) — WORM, modos governance vs compliance, legal hold, exige versionamento.
- [CISA, Back up business data](https://www.cisa.gov/back-business-data) — a regra 3-2-1, testes de recuperação agendados, criptografia.
- [CISA, #StopRansomware Guide](https://www.cisa.gov/stopransomware/ransomware-guide) — backups offline criptografados, teste de restauração, cautela com armazenamento imutável.
- [Lei 13.709/2018 (LGPD), arts. 15-16, 46](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) — término do tratamento, eliminação, exceções de conservação, medidas de segurança.

---

# Referência: modelos de runbook e de teste de restauração (`references/restore-runbook.md`)

Leia ao escrever o runbook de restauração ou registrar um teste de restauração.

## Runbook de restauração (banco + arquivos)
```markdown
# Runbook de restauração: <sistema>
**Responsável / quem decide:** <papel>   **Último teste:** <data>   **RTO medido:** <h>   **Perda de dados medida:** <min>
**Objetivos:** RPO <x>, RTO <y>

## 0. Decidir
- O que aconteceu e quando existiu o último estado bom? Instante-alvo (UTC): ______ confirmado por: ______
- Declare um incidente primeiro (ver `incidentes`). Congele deploys.

## 1. Acesso
- Conta de emergência (break-glass): <onde, quem pode abrir>. Conta/região do backup: <...>. Chave KMS: <...>.

## 2. Banco de dados
1. Restaure o backup/PITR em uma instância NOVA no instante-alvo (comando/caminho no console).
2. Verifique: contagem de linhas de <tabelas>, horário do registro mais novo, uma consulta de fumaça, versão da tabela de migrações.
3. Se a recuperação parcial bastar, copie as linhas necessárias para a produção em vez de fazer a virada.
4. Faça a virada: atualize a connection string/segredo, reinicie os serviços, acompanhe a taxa de erro.

## 3. Arquivos
1. Restaure as versões dos objetos no instante-alvo (comando de versionamento/lifecycle).
2. Verifique: abra uma amostra de 20 objetos; a contagem confere com o inventário.

## 4. Reconstrução
- Infraestrutura: aplicar o IaC de <repo/tag>. Segredos: <procedimento>. DNS: <local da exportação>.

## 5. Depois
- Reaplique as eliminações da LGPD executadas desde o backup (registro de eliminações: <onde>).
- Escreva o postmortem; atualize este runbook.
```

## Registro de teste de restauração
| Data | Tipo (automático/completo/game day) | Backup restaurado (horário) | Instante-alvo | Tempo de restauração | Perda de dados | Verificado por | Resultado | Correções abertas |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
