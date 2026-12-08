# Template: proposal.md

Written to `forja/changes/<name>/proposal.md`, in the language of `forja/config.yaml` (Portuguese by default). Keep the headings below. It answers why and what, never how; 1 to 2 pages. Delete comments; never leave `<!-- TODO` placeholders in a finished proposal (the status check treats them as "not done").

````markdown
# Proposta: <título>

## Por quê
<1 a 2 frases: o problema ou a oportunidade e por que agora. Quem sofre o problema e o que custa hoje.>

## O que muda
- <mudança específica, em palavras de negócio>
- **BREAKING** <mudança que quebra compatibilidade: quem é afetado e o que precisa fazer>

## Capacidades
### Novas
- `<capability>`: <o que cobre>   (vira `specs/<capability>/spec.md`)
### Modificadas
- `<capability existente>`: <qual requisito muda>   (caminho exato em `forja/specs/`; deixe vazio se nenhum requisito muda)

## Fora do escopo
- <exclusão explícita, para que ninguém a presuma>

## Suposições
- <padrão razoável escolhido sem perguntar; quem pode derrubá-lo>
- <pergunta em aberto, no máximo 3: dono e prazo para responder>
````

Rules:
- Capabilities are named for durable behavior (`agendamento-online`, `user-auth`), kebab-case, never for the work (`add-login-endpoint`). Use a path with a domain segment (`identidade/user-auth`) only if the project already organizes specs that way.
- Before filling "Capacidades", list `forja/specs/` and read the related specs in full; reuse the exact existing path instead of a near-duplicate.
- "Modificadas" only when requirements change; if behavior does not change, the change has no capability and sets `skip_specs: true` in `.forja.yaml` (pure refactor, tooling, docs).
- Every listed capability gets exactly one delta spec file; every delta file is listed.
- Rigor `leve`: shrink to 5 to 10 lines: why, what, impact in one line; no Capacidades section.
- Check each item against the `rules.proposal` entries in `forja/config.yaml`.

Example (clinic):

````markdown
# Proposta: Agendamento online pelo paciente

## Por quê
A recepção perde cerca de uma hora por dia marcando consultas por telefone e pacientes desistem fora do horário comercial. Queremos que o paciente marque sozinho.

## O que muda
- O paciente escolhe profissional e horário livre e recebe confirmação.
- **BREAKING** A agenda deixa de aceitar dois pacientes no mesmo horário; hoje isso é permitido pela recepção.

## Capacidades
### Novas
- `agendamento-online`: marcação, confirmação e cancelamento pelo paciente
### Modificadas
- `agenda-profissional`: o horário passa a ter um único paciente

## Fora do escopo
- Pagamento antecipado da consulta
- Aplicativo móvel nativo

## Suposições
- Janela de agendamento de 60 dias à frente.
- Aberta: prazo para cancelar (2 h, 24 h ou sem prazo), dono: Igor, antes de planejar.
````
