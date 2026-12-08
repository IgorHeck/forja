# Template: specs/<capability>/spec.md (delta)

Written to `forja/changes/<name>/specs/<capability>/spec.md`, one file per capability listed in the proposal. It describes only the CHANGE to that capability; `arquivar` merges it into `forja/specs/<capability>/spec.md`. Keep the English keywords exactly (`## ADDED Requirements`, `### Requirement:`, `#### Scenario:`, `**WHEN**`, `**THEN**`, SHALL/MUST); write names and descriptions in the language of `forja/config.yaml`. Omit the delta sections that do not apply.

````markdown
# Delta: <capability>

## Purpose
<Só para capacidade NOVA: uma ou duas frases (50+ caracteres) sobre para que serve. Não escreva Purpose no delta de capacidade existente.>

## ADDED Requirements

### Requirement: <nome curto do comportamento>
O sistema SHALL <um comportamento observável, até 500 caracteres>.

#### Scenario: <caso nomeado>
- **WHEN** <gatilho ou situação>
- **THEN** <resultado observável>

## MODIFIED Requirements

### Requirement: <nome EXATO do requisito existente>
<BLOCO COMPLETO copiado de forja/specs/<capability>/spec.md e editado: texto e TODOS os cenários>

#### Scenario: <cenário existente, mantido ou ajustado>
- **GIVEN** <estado>
- **WHEN** <gatilho>
- **THEN** <resultado>

## REMOVED Requirements

### Requirement: <nome do requisito que sai>
**Reason**: <por que sai>
**Migration**: <o que quem usava deve fazer>

## RENAMED Requirements
- FROM: `### Requirement: <nome antigo>`
- TO: `### Requirement: <nome novo>`
````

Rules:
- Test of a requirement: could a tester who has never seen the code tell whether it holds? Observable behavior, inputs, outputs, error conditions, external constraints (security, privacy, reliability, compatibility). No class names, libraries, tables or step-by-step implementation.
- One behavior and one SHALL/MUST per requirement; at most 500 characters before the first scenario; examples and edge cases go into scenarios.
- Every requirement has at least one scenario with a trigger (`WHEN` or `GIVEN`) and an outcome (`THEN`); exactly four `#` before `Scenario:`; three `#` or bullets fail silently in the OpenSpec tool.
- MODIFIED: header text matches the existing requirement (whitespace aside); copy the entire block, then edit. New concerns without changing existing behavior are ADDED.
- If an operation would remove the last requirement of a capability, `retire_capabilities: true` must be set in `.forja.yaml`.

Example: a new clinic capability (full file).

````markdown
# Delta: agendamento-online

## Purpose
Permite que o paciente marque, confirme e cancele consultas sozinho, sem ligar para a recepção.

## ADDED Requirements

### Requirement: Horários livres
O sistema SHALL oferecer ao paciente apenas horários em que o profissional escolhido está livre.

#### Scenario: Horário ocupado não aparece
- **WHEN** o paciente abre a agenda de uma profissional que tem consulta às 10h
- **THEN** o horário das 10h não é oferecido

#### Scenario: Dois pacientes disputam o mesmo horário
- **GIVEN** dois pacientes com o mesmo horário aberto na tela
- **WHEN** ambos confirmam ao mesmo tempo
- **THEN** só o primeiro agendamento é aceito e o segundo vê "horário indisponível" com novas opções

### Requirement: Confirmação ao paciente
O sistema SHALL enviar a confirmação da consulta ao paciente em até 1 minuto após o agendamento.

#### Scenario: Confirmação por e-mail
- **WHEN** o paciente conclui o agendamento
- **THEN** recebe um e-mail com profissional, data, horário e endereço da clínica em até 1 minuto

### Requirement: Cancelamento pelo paciente
O sistema SHALL permitir que o paciente cancele uma consulta futura até o prazo definido pela clínica.

#### Scenario: Cancelamento dentro do prazo
- **GIVEN** uma consulta marcada para daqui a 3 dias
- **WHEN** o paciente cancela
- **THEN** o horário volta a ficar livre e o paciente recebe a confirmação do cancelamento

#### Scenario: Cancelamento fora do prazo
- **GIVEN** uma consulta marcada para daqui a 1 hora e prazo de 24 horas
- **WHEN** o paciente tenta cancelar
- **THEN** o cancelamento é recusado e a tela indica o telefone da clínica
````

Quality bar before marking a delta done:
- every capability in the proposal has a file and every file is listed in the proposal;
- every requirement has one behavior, SHALL/MUST, at most 500 characters and at least one scenario;
- scenarios name the case, use four `#`, have trigger and outcome, and include failure or edge cases;
- no framework, library, table, class or step-by-step implementation;
- MODIFIED blocks are whole; REMOVED has Reason and Migration; new capabilities have Purpose;
- numbers instead of adjectives; legal facts cited or marked open.
