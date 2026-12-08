> Versão para leitura em português. A skill em si é o arquivo em inglês `skills/trilha-auditoria/SKILL.md` (e suas referências); este arquivo nunca é carregado pelo Claude.

---
name: trilha-auditoria
description: Projeta e revisa trilhas de auditoria (quem leu, criou, alterou ou excluiu registros sensíveis como prontuário, agendamentos, dados financeiros) - schema do evento com ator, tenant, data/hora, ação, registro, diff antes/depois, IP, user agent, motivo; armazenamento append-only e à prova de adulteração (hash encadeado, WORM), separação dos logs de aplicação, retenção (Lei 13.787/2018, CFM, Marco Civil), auditoria do acesso à própria trilha, consultas de investigação, escrita assíncrona e particionamento. Orientação de engenharia, não aconselhamento jurídico; advogado ou DPO deve validar a retenção.
license: MIT
metadata:
  department: seguranca-conformidade
  argument-hint: "[review|plan] <sistema, caminho do repositório ou conjunto de entidades>"
  forja-version: "0.1.0"
---

# Trilha de auditoria: quem fez o quê em qual registro, com prova

Este departamento garante que, para cada registro sensível, o sistema consiga responder "quem leu, criou, alterou ou excluiu, quando, de onde e por quê", que a resposta não possa ser reescrita em silêncio, e que a própria trilha seja protegida e retida pelo prazo correto. Num SaaS de saúde, é a evidência por trás da responsabilização da LGPD e das reclamações de pacientes sobre quem viu um prontuário.

> **Orientação de engenharia, não aconselhamento jurídico.** Prazos de retenção e o que um regulador ou juiz espera devem ser validados por advogado ou pelo DPO. Tudo marcado como **QUESTÃO EM ABERTO** não pôde ser confirmado em fonte oficial e está indefinido, não é regra.

## Quando usar
- Adicionar ou revisar o registro de acessos e alterações de prontuário, agendamentos, prescrições, registros financeiros, permissões de usuários, exportações.
- Responder "quem abriu o prontuário deste paciente?" ou investigar vazamento ou uso indevido interno.
- Projetar prova de adulteração, retenção e controle de acesso para a própria trilha.

**Não é para:** logs de debug, desempenho e erro (`observabilidade`); programa de privacidade e bases legais (`lgpd`); desenho de eventos de autenticação (`auth`, embora eventos de login sejam gravados nesta trilha).

## Modos
- **build** — produz o modelo de eventos, tabela(s), biblioteca/middleware de escrita, encadeamento de hash ou exportação WORM, controles de acesso, endpoints de consulta e jobs de retenção
- **review** — audita cobertura e integridade da trilha num sistema existente; saída segue o Review Report de `../diretor/references/contract.md`
- **plan** — como responsável por auditoria e rastreabilidade num projeto novo; saída segue o Department Plan do mesmo contrato

Sem modo informado, inferir. Ler o Project Profile antes; não perguntar o que ele já responde.

## Princípios centrais
1. **Auditoria não é logging.** Logs de aplicação são para engenheiros, são ruidosos e expiram rápido; a trilha de auditoria é um registro de negócio com schema, retenção e controle de acesso próprios.
2. **Registrar leituras de dados sensíveis, não só escritas.** A confidencialidade do paciente é quebrada olhando, não só editando.
3. **Append-only e à prova de adulteração.** Ninguém, nem admins nem o papel da aplicação, pode alterar ou apagar eventos; qualquer alteração deve ser detectável.
4. **A trilha não pode virar um segundo vazamento.** Ela contém dados pessoais; guardar referências e nomes de campos, não o conteúdo clínico completo, salvo se necessário.
5. **Gravada na mesma transação da mudança.** Se a mudança foi confirmada, o evento existe.
6. **Auditar os auditores.** Ler ou exportar a trilha é, em si, um evento auditado.

## Fluxo de trabalho (build)
1. **Delimitar as entidades.** Listar entidades sensíveis e as ações relevantes (`read`, `list`, `create`, `update`, `delete`, `export`, `print`, `share`, `login`, `permission_change`). Resultado: tabela entidade / ações / exige motivo? Alinhar ao inventário da `lgpd`.
2. **Definir o schema do evento** a partir das regras abaixo e do DDL em `references/schema-and-integrity.md`. Resultado: migration com tabela particionada e constraints.
3. **Capturar contexto** uma vez por requisição: ator, tenant, IP, user agent, id da requisição, motivo (de um header ou de um formulário "break-glass"). Resultado: middleware que expõe um `auditContext` à camada de dados.
4. **Gravar eventos.** Escritas: inserir na mesma transação do banco (ou outbox transacional). Leituras: enfileirar de forma assíncrona e gravar em lotes. Resultado: testes provando que mudança revertida não deixa evento e mudança confirmada sempre tem um.
5. **Tornar à prova de adulteração.** Revogar UPDATE/DELETE, adicionar trigger de proteção, encadear hashes por tenant, ancorar o último hash externamente de forma agendada. Resultado: um comando `verify` e um job diário que reporta o primeiro elo quebrado.
6. **Proteger o acesso.** Papel/schema separado para a trilha; permissão de leitura dedicada; toda leitura registrada. Resultado: testes de acesso negado.
7. **Retenção e arquivamento.** Particionar por mês; arquivar partições fechadas em armazenamento WORM; só descartar após a data de retenção e com confirmação. Resultado: tabela de retenção com referência legal por classe de entidade.
8. **Ferramentas de investigação.** Construir as consultas e relatórios (abaixo). Resultado: relatório de acessos por paciente e de atividade por usuário disponível ao papel de DPO com exportação também auditada.
9. **Testar e ensaiar.** Gerar eventos, simular adulteração, rodar verify. Resultado: exercício documentado.

## Regras

### O que registrar (schema do evento)
1. Sempre guardar: `id` (UUIDv7 ou ULID), `tenant_id`, `occurred_at` (UTC, relógio do servidor, `timestamptz`), `actor_type` (user, service, system, support), `actor_id`, `actor_role`, `on_behalf_of` (personificação ou acesso de suporte), `action`, `entity_type`, `entity_id`, `patient_id` (ou id do titular) quando aplicável, `outcome` (success, denied, error), `request_id`, `ip`, `user_agent`, `source` (web, api, job, import).
2. Em `update`: guardar `changed_fields` (nomes) e um `diff` antes/depois dos campos não sensíveis; para texto livre clínico, guardar um hash do antes e do depois e um ponteiro para a tabela de versões do registro em vez do texto. Assim a trilha continua útil sem copiar o prontuário para um segundo lugar.
3. Manter o conteúdo clínico versionado no modelo de domínio (uma nova linha de versão por edição); o evento de auditoria aponta para os ids de versão. Não sobrescrever registros clínicos.
4. Em `read`, guardar qual visão ou exportação (resumo, prontuário completo, id do anexo) e a contagem de registros em chamadas de lista/busca (não registrar cada linha de uma lista, a menos que a lista mostre conteúdo clínico).
5. Exigir um `reason` (texto livre ou código) para ações sensíveis: acesso break-glass fora da equipe assistencial, exportação, exclusão, acesso de suporte a um tenant, personificação. Rejeitar a ação se faltar.
6. Nunca guardar senhas, tokens, números completos de documento ou de cartão nos eventos; mascarar (`***.456.789-**`).
7. Usar hora do servidor; nunca confiar em timestamp do cliente. Manter relógios sincronizados por NTP e monitorar desvio.
8. Tratar o `schema_version` do evento como parte da linha, para que eventos antigos continuem legíveis após mudanças.

### Cobertura
1. Cobrir no mínimo: prontuário/anotações clínicas (todas as ações, inclusive leitura), agendamentos, prescrições e documentos emitidos, registros financeiros e pagamentos, cadastro de pacientes, alterações de usuários e permissões, eventos de autenticação (login, falha, mudança de MFA, redefinição de senha), exportações e downloads, exclusão e anonimização (DSR), configuração de integrações, sessões de suporte/personificação.
2. Registrar tentativas negadas (`outcome = denied`) em entidades sensíveis: negações repetidas indicam ataque ou uso indevido.
3. Instrumentar na camada de acesso a dados (repositório, extensão do ORM, trigger no banco para escritas) e não só nos controllers; um endpoint esquecido não pode escapar. Com Prisma, usar uma client extension em `$allOperations` para modelos marcados como sensíveis; com triggers do PostgreSQL, usá-los como rede de segurança para escritas feitas fora da aplicação.
4. Jobs em lote, importações e migrations gravam eventos com `actor_type = system` e o id do job.

### Armazenamento e integridade
1. Manter a trilha separada dos logs de aplicação e das tabelas da aplicação: schema ou banco próprio, papel próprio. O papel da aplicação recebe INSERT (e SELECT apenas o serviço de consulta); ninguém recebe UPDATE, DELETE ou TRUNCATE.
2. Adicionar um trigger que levanta erro em UPDATE e DELETE como defesa em profundidade; mudanças de DDL no schema de auditoria exigem papel privilegiado separado e aprovação.
3. Encadear hashes por tenant: `hash = SHA-256(prev_hash || canonical_json(evento))`, com colunas `prev_hash` e `hash`. JSON canônico significa chaves ordenadas, timestamps ISO em UTC, sem espaços desnecessários.
4. Serializar as escritas da cadeia por tenant com um único worker escritor ou um advisory lock por tenant; não encadear globalmente (vira gargalo).
5. Ancorar o último hash de cada cadeia de tenant ao menos diariamente fora do banco (object storage com Object Lock em modo compliance, entrada em livro assinado ou serviço externo de carimbo de tempo), para que um administrador do banco não consiga reescrever a história sem ser notado.
6. Enviar partições fechadas para armazenamento WORM (por exemplo, S3 Object Lock) criptografadas com chave separada da aplicação; testar a restauração anualmente.
7. Rodar `verify` diariamente: recalcular as cadeias, comparar com as âncoras, alertar no primeiro elo quebrado e em lacunas na sequência.
8. Criptografar o armazenamento em repouso e em trânsito; restringir o acesso de rede ao banco de auditoria.

### Acesso à trilha
1. Dar leitura apenas a papéis como DPO, segurança e administrador do tenant (somente o próprio tenant); engenheiros não têm acesso em produção por padrão.
2. Registrar toda leitura, busca e exportação da trilha com ator, filtro usado e motivo; o log do log fica na mesma cadeia.
3. Nunca permitir que o admin do tenant exclua ou edite eventos das próprias ações; tenants veem apenas o seu tenant.
4. Oferecer ao titular um relatório de acessos voltado ao paciente (quem acessou meu prontuário) somente depois que o advogado confirmar o escopo; pode revelar identidades de funcionários. É uma **QUESTÃO EM ABERTO** do produto, não um dever legal afirmado.

### Retenção
1. Definir a retenção por classe de entidade e manter a referência legal ao lado na tabela de retenção; nunca excluir antes da data e nunca excluir sem confirmação do usuário após uma simulação (dry-run).
2. Para eventos sobre prontuários, alinhar à retenção do prontuário: a Lei 13.787/2018, art. 6, permite o descarte dos registros após ao menos 20 anos do último registro e exige que a eliminação final seja registrada conforme a regulamentação (art. 6, §4). Manter o próprio evento de eliminação de forma permanente (o Parecer CFM 19/2026 trata o registro de eliminação como algo a guardar para rastreabilidade).
3. O Marco Civil da Internet, art. 15, exige que provedores de aplicações constituídos como empresa guardem os registros de acesso a aplicações por 6 meses; o art. 13 fixa 1 ano para registros de conexão pelo administrador de sistema autônomo. Tratar 6 meses como piso para eventos de acesso, não como a retenção clínica.
4. Recomendação padrão (padrão de projeto, não lei): 20 anos para eventos sobre registros clínicos, 5 anos para eventos financeiros (confirmar com o contador: prazos fiscais estão fora desta skill), 2 anos para eventos de autenticação. Marcar cada um como QUESTÃO EM ABERTO até o advogado assinar.
5. A Resolução CFM 1.821/2007, art. 7, fala em guarda permanente de registros arquivados eletronicamente; se isso prevalece sobre o mínimo de 20 anos da Lei 13.787/2018 é uma **QUESTÃO EM ABERTO**. Até haver resposta, não excluir eventos clínicos nem registros clínicos.
6. O manual de certificação CFM/SBIS (nível de segurança NGS2) é referenciado pela CFM 1.821/2007 para sistemas que substituem o papel; seus requisitos específicos de trilha de auditoria não foram lidos para esta skill. Se o produto mira essa certificação, ler antes os requisitos de auditoria do manual e acrescentá-los como verificações.

### Desempenho e operação
1. Gravar leituras de forma assíncrona: enviar a uma fila ou buffer em memória e descarregar a cada 1 s ou 500 eventos; aceitar perder no máximo o buffer em caso de queda apenas para leituras de baixa sensibilidade, e gravar leituras sensíveis (abrir prontuário completo, exportar) de forma síncrona.
2. Particionar por mês (`PARTITION BY RANGE (occurred_at)`), indexar `(tenant_id, entity_type, entity_id, occurred_at DESC)`, `(tenant_id, actor_id, occurred_at DESC)` e `(tenant_id, patient_id, occurred_at DESC)`; criar as próximas partições por job e alertar se faltar uma.
3. Não indexar por completo colunas jsonb de diff; consultar colunas estruturadas e buscar o diff sob demanda.
4. Monitorar atraso de ingestão, profundidade da fila, eventos descartados (deve ser 0 para escritas sensíveis), falhas de verify, criação de partições.
5. Nunca bloquear uma ação clínica porque a trilha está lenta em leituras de baixa sensibilidade; bloquear sim as escritas em entidades sensíveis se a inserção da auditoria falhar (fail closed).

### Investigações e relatórios
1. Fornecer estas consultas como endpoints ou relatórios salvos para o papel de DPO: histórico de acessos a um prontuário; todas as ações de um usuário em um período; todos os registros lidos por um usuário fora da equipe assistencial ou da agenda; exportações e downloads em um período; tentativas negadas por usuário; acessos fora do horário; acessos a registros de funcionários, VIPs ou parentes (lista de alerta); mudanças de permissão.
2. Todo relatório informa seu filtro, período e gerador, e é exportado com um hash para que o resultado possa ser provado depois.
3. Alertar sobre padrões: mais de N prontuários abertos por hora por um usuário (começar com 50/hora e ajustar), acesso a prontuário sem relação de atendimento, exportação em massa, acesso de suporte sem ticket.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Existe armazenamento de auditoria separado dos logs da app | Achar schema/tabela de auditoria; comparar com a config do logger | critical |
| 2 | Leituras de prontuário são registradas | Disparar uma leitura em teste; procurar o evento; grep na camada de repositório | critical |
| 3 | Criação, alteração e exclusão de entidades sensíveis são registradas | Rodar CRUD em cada modelo sensível, contar eventos | critical |
| 4 | Eventos têm ator, tenant, data/hora, ação, entidade, IP, user agent, id da requisição | Inspecionar schema e uma linha de exemplo | high |
| 5 | Eventos de update guardam diff ou ponteiros de versão; sem texto clínico duplicado | Inspecionar eventos de update | medium |
| 6 | Motivo capturado em break-glass, exportação, exclusão, personificação | Ler o caminho de código, tentar sem motivo | high |
| 7 | Papel da aplicação não consegue UPDATE/DELETE em linhas de auditoria | `\dp`, grants de papéis, tentar UPDATE com o papel da app | critical |
| 8 | Trigger ou política bloqueia update/delete | `\d+ audit_event` triggers | medium |
| 9 | Hash encadeado ou WORM presente e verificado | Job de verify, última execução bem-sucedida, local da âncora | high |
| 10 | Cabeça da cadeia ancorada fora do banco | Checar bucket com object lock ou carimbo de tempo externo | medium |
| 11 | Inserção da auditoria está na mesma transação/outbox da mudança | Ler código do serviço; teste de rollback | high |
| 12 | Falha na escrita da auditoria bloqueia escritas sensíveis | Simular queda do banco de auditoria | high |
| 13 | Acesso à trilha é restrito e também registrado | Papéis; ler o código do endpoint de consulta | high |
| 14 | Sem segredos, senhas ou documentos completos nos eventos | Amostrar eventos; grep na função de mascaramento | high |
| 15 | Existe tabela de retenção com referência legal; sem job de exclusão não revisado | Docs de retenção; cron/jobs | high |
| 16 | Particionamento e índices existem; partições futuras são criadas | `\d+`, job agendado, alerta | medium |
| 17 | Hora UTC do servidor e NTP | Default da coluna, config de infra | low |
| 18 | Relatórios de investigação disponíveis ao papel de DPO | Endpoints/relatórios existem e são testados | medium |
| 19 | Tentativas negadas e eventos de autenticação registrados | Testar login falho e acesso proibido | medium |
| 20 | Isolamento de tenant nas consultas de auditoria | Consultar como tenant A, procurar eventos do tenant B | critical |
| 21 | Backup/restauração da trilha testado | Registro de restauração ou runbook | medium |
| 22 | Eventos de eliminação/anonimização (DSR) são registrados permanentemente | Rodar uma exclusão de DSR em teste | high |

## Plano: o que este departamento entrega
- **foundation:** matriz entidade/ação, schema do evento e migration (particionada, grants append-only), middleware de contexto da requisição, biblioteca de escrita, regra "nenhum endpoint sensível sem auditoria", tabela de retenção com QUESTÕES EM ABERTO enviadas ao advogado.
- **mvp:** cobertura de prontuário, agendamentos, pacientes, pagamentos, permissões, autenticação, exportações; hash encadeado com verify diário; controle de acesso à trilha e auto-auditoria; relatórios de acesso por paciente e atividade por usuário para o DPO; testes de adulteração e rollback.
- **growth:** ancoragem externa e arquivamento WORM, alertas de anomalia, histórico de acessos voltado ao paciente (se aprovado), exportação para SIEM, mapeamento de certificação SBIS/CFM se buscada, exercício anual de restauração.

Decisões que o usuário costuma ter de tomar: registrar toda leitura ou apenas aberturas de prontuário completo (recomendado: registrar aberturas e exportações, contar chamadas de lista); síncrono vs assíncrono nas leituras (recomendado: síncrono na abertura de prontuário, assíncrono no resto); hash encadeado no PostgreSQL vs ledger gerenciado vs só object lock (recomendado: cadeia no PostgreSQL mais âncora diária no Object Lock); retenção por classe; se pacientes veem um histórico de acessos.
Dependências: `lgpd` (inventário, retenção, eventos de DSR), `modelar-banco` (tabelas clínicas versionadas, particionamento), `seguranca` (papéis, break-glass), `infra-como-codigo` (armazenamento WORM, backup), `documentos-legais` (a política de privacidade menciona o registro de acessos).

## Antipadrões
- Usar o logger da aplicação (`console.log`, Winston) como trilha de auditoria; usar armazenamento dedicado.
- Registrar só escritas; incluir leituras de entidades sensíveis.
- Flag `deleted_at` em linhas de auditoria ou tela de admin para "corrigir" eventos; correções são novos eventos que referenciam o antigo.
- Guardar JSON completo antes/depois do texto do prontuário no log; usar ponteiros de versão e hashes.
- Uma única cadeia global de hash com lock em cada inserção; cadeia por tenant com um único escritor.
- Deixar desenvolvedores consultarem livremente a auditoria de produção; usar acesso por papel e registrado.
- Retenção decidida no chute; manter a referência legal ou a QUESTÃO EM ABERTO.

## Handoffs
- `lgpd`: fornece inventário, retenção e DSR; recebe relatórios de acesso para requisições da ANPD ou de titulares e investigações de incidentes.
- `modelar-banco`: tabelas clínicas versionadas, estratégia de partição, chaves de tenant.
- `seguranca` / `auth`: papéis, personificação, fluxos break-glass.
- `infra-como-codigo`: bucket WORM, gestão de chaves, backup e alertas.
- `documentos-legais`: a política de privacidade informa que os acessos são registrados.

## Fontes
- [Lei 13.787/2018](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/L13787.htm) — art. 2 integridade/autenticidade/confidencialidade, art. 4 proteção contra acesso e alteração não autorizados, art. 6 guarda de ao menos 20 anos e registro da eliminação final.
- [Lei 12.965/2014 (Marco Civil da Internet)](https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/l12965.htm) — arts. 10, 13, 15 sobre guarda de registros (1 ano conexão, 6 meses acesso a aplicações).
- [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm) — art. 6, X responsabilização, art. 37 registro das operações, art. 40 padrões de registros, art. 46 segurança.
- [Resolução CFM 1.821/2007](https://sistemas.cfm.org.br/normas/arquivos/resolucoes/BR/2007/1821_2007.pdf) — arts. 2-5 e 7-8 sobre prontuários digitalizados, NGS2, assinatura digital, guarda; alterada pela Res. CFM 2.218/2018.
- [Parecer CFM 19/2026](https://portal.cfm.org.br/wp-content/uploads/2026/06/19_2026.pdf) — leitura do CFM sobre guarda de 20 anos, registro de eliminação e referência ao NGS2 (parecer, não resolução).

---

# Referência: schema do evento, integridade e consultas (`references/schema-and-integrity.md`)

Ler quando: for criar a tabela de auditoria, o encadeamento de hash, o escritor ou as consultas de investigação. Adaptar os nomes ao projeto; o que importa é a estrutura.

## 1. DDL

```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE SCHEMA IF NOT EXISTS audit;

CREATE TABLE audit.event (
  id             uuid        NOT NULL,                 -- UUIDv7/ULID gerado pela app
  tenant_id      uuid        NOT NULL,
  seq            bigint      NOT NULL,                 -- sequência por tenant, lacuna = alarme
  occurred_at    timestamptz NOT NULL DEFAULT now(),
  actor_type     text        NOT NULL CHECK (actor_type IN ('user','service','system','support')),
  actor_id       text        NOT NULL,
  actor_role     text,
  on_behalf_of   text,                                  -- personificação / acesso de suporte
  action         text        NOT NULL,                  -- read, create, update, delete, export, login, ...
  entity_type    text        NOT NULL,
  entity_id      text,
  patient_id     uuid,                                  -- titular dos dados, quando aplicável
  outcome        text        NOT NULL CHECK (outcome IN ('success','denied','error')),
  reason         text,
  changed_fields text[],
  diff           jsonb,                                 -- só antes/depois não sensível
  content_hashes jsonb,                                 -- hashes dos valores sensíveis antes/depois
  version_refs   jsonb,                                 -- ids das versões do registro
  request_id     text,
  ip             inet,
  user_agent     text,
  source         text        NOT NULL DEFAULT 'web',
  schema_version smallint    NOT NULL DEFAULT 1,
  prev_hash      bytea,
  hash           bytea       NOT NULL,
  PRIMARY KEY (tenant_id, occurred_at, id)
) PARTITION BY RANGE (occurred_at);

CREATE TABLE audit.event_2026_12 PARTITION OF audit.event
  FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');

CREATE INDEX ON audit.event (tenant_id, entity_type, entity_id, occurred_at DESC);
CREATE INDEX ON audit.event (tenant_id, actor_id, occurred_at DESC);
CREATE INDEX ON audit.event (tenant_id, patient_id, occurred_at DESC);
CREATE UNIQUE INDEX ON audit.event (tenant_id, seq, occurred_at);

-- Bloquear UPDATE/DELETE mesmo por engano de quem tem privilégio
CREATE FUNCTION audit.deny_mutation() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'audit.event is append-only';
END $$;
CREATE TRIGGER no_mutation BEFORE UPDATE OR DELETE ON audit.event
  FOR EACH ROW EXECUTE FUNCTION audit.deny_mutation();

REVOKE ALL ON audit.event FROM PUBLIC;
GRANT INSERT ON audit.event TO app_writer;   -- papel da aplicação
GRANT SELECT ON audit.event TO audit_reader; -- somente o papel do serviço de consulta
```
Notas: constraints únicas em tabelas particionadas precisam incluir a chave de partição (por isso `occurred_at`). Triggers de linha em tabela particionada são clonados para as partições nas versões atuais do PostgreSQL; verificar cada nova partição em um teste. Descartar ou desanexar uma partição é DDL: restringir a um papel separado e exigir aprovação.

## 2. Hash encadeado

Entrada canônica: JSON dos campos do evento (sem `hash`, `prev_hash`) com chaves ordenadas, timestamps em ISO 8601 UTC com microssegundos, sem espaços.

```ts
import { createHash } from "node:crypto";

export function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value && typeof value === "object") {
    const o = value as Record<string, unknown>;
    return `{${Object.keys(o).sort().map(k => `${JSON.stringify(k)}:${canonical(o[k])}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

export function chainHash(prevHash: Buffer | null, event: object): Buffer {
  return createHash("sha256")
    .update(prevHash ?? Buffer.alloc(32))
    .update(canonical(event))
    .digest();
}
```
Escritor: um worker por tenant (ou `pg_advisory_xact_lock(hashtext(tenant_id::text))` dentro da transação de inserção) lê o último `(seq, hash)`, calcula o próximo e insere. Verificação: iterar por `seq`, recalcular, comparar, e comparar o último hash com a âncora mais recente. Âncora: gravar `{tenant_id, seq, hash, at}` diariamente em bucket de object storage com Object Lock em modo compliance (retenção de ao menos a retenção da auditoria) ou em serviço externo de carimbo de tempo.

## 3. Contexto da requisição (esboço Node/TypeScript)
```ts
// AsyncLocalStorage carrega { tenantId, actorId, role, ip, userAgent, requestId, reason }
// Uma client extension do Prisma intercepta $allOperations dos modelos marcados como sensíveis,
// grava eventos de create/update/delete dentro da mesma transação,
// e enfileira eventos de leitura (síncrono na abertura do prontuário completo).
```
Marcar modelos por convenção de nome ou lista de config (`SENSITIVE_MODELS = ["ClinicalNote","Appointment","Payment"]`), para que modelos novos não sejam ignorados em silêncio; um teste falha quando um modelo com coluna `patientId` não está na lista nem explicitamente excluído.

## 4. Consultas de investigação
```sql
-- Quem acessou o paciente P nos últimos 90 dias
SELECT occurred_at, actor_id, actor_role, action, entity_type, reason, ip
FROM audit.event
WHERE tenant_id = $1 AND patient_id = $2 AND occurred_at > now() - interval '90 days'
ORDER BY occurred_at DESC;

-- Pacientes abertos pelo usuário U hoje, sem relação de atendimento
SELECT e.patient_id, count(*) AS opens
FROM audit.event e
WHERE e.tenant_id = $1 AND e.actor_id = $2 AND e.action = 'read'
  AND e.entity_type = 'ClinicalNote' AND e.occurred_at >= date_trunc('day', now())
  AND NOT EXISTS (SELECT 1 FROM appointment a
                  WHERE a.tenant_id = e.tenant_id AND a.patient_id = e.patient_id
                    AND a.professional_id = e.actor_id)
GROUP BY e.patient_id;

-- Detector de rajada: > 50 pacientes distintos por hora por um ator
SELECT actor_id, date_trunc('hour', occurred_at) AS h, count(DISTINCT patient_id) AS n
FROM audit.event
WHERE tenant_id = $1 AND action = 'read' AND occurred_at > now() - interval '1 day'
GROUP BY 1, 2 HAVING count(DISTINCT patient_id) > 50;
```

## 5. Modelo da tabela de retenção
| Classe de entidade | Retenção | Referência legal | Status |
| --- | --- | --- | --- |
| Eventos de registros clínicos | ao menos 20 anos do último registro do prontuário | Lei 13.787/2018 art. 6 (prontuário); retenção do evento é padrão de projeto | QUESTÃO EM ABERTO (redação do art. 7 da CFM 1.821/2007) |
| Eventos de eliminação final | permanente | Lei 13.787/2018 art. 6 §4; Parecer CFM 19/2026 | confirmar com o advogado |
| Logs técnicos de acesso a aplicação | ao menos 6 meses | Marco Civil art. 15 | vale para provedores de aplicações constituídos como empresa |
| Eventos financeiros | 5 anos (padrão) | regras fiscais/contábeis não pesquisadas aqui | QUESTÃO EM ABERTO |
| Eventos de autenticação | 2 anos (padrão) | nenhuma citada | padrão de projeto |
