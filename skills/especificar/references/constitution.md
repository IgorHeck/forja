# Template: project principles in forja/config.yaml (the old constitution)

The non-negotiable principles of the project. They live in `forja/config.yaml`, not in a separate file: facts that every artifact needs go in `context`; enforceable rules go in `rules`, per artifact id (`proposal`, `specs`, `impact`, `design`, `tasks`). `mudanca iniciar` creates the file; `especificar` proposes the principles with the user and shows the draft before anything is written. Changing `config.yaml` later is a `mudanca` action. Every proposal, design and task list is checked against these rules; a violation is justified in writing in the artifact or the artifact changes.

````yaml
language: pt-BR
context: |
  Projeto: <nome>. Stack: <TypeScript, Next.js, PostgreSQL/Prisma...>.
  Princípios (inegociáveis):
  - <I. nome: regra com DEVE / NÃO DEVE e o motivo>
  Restrições: <LGPD no tratamento de dados de paciente, hospedagem, orçamento>
rules:
  proposal:
    - Toda mudança que toca dados de paciente cita a base legal ou marca como aberta.
  specs:
    - Requisitos descrevem comportamento observável; sem nomes de tecnologia.
    - Todo requisito tem pelo menos um cenário de erro ou de borda.
  design:
    - Toda tabela nova é isolada por clínica (clinic_id).
  tasks:
    - Cada grupo entrega seus próprios testes e documentação.
````

Guidance: 3 to 7 principles; each testable ("every table has `clinic_id`" beats "be secure"); `context` stays well under 50 KB; amend with the date and a note on which changes in flight need re-checking; never silently ignore a principle.
Examples that fit a clinic SaaS (propose, do not impose): every patient-data access is audited; money is stored in integer cents; new tables are tenant-scoped; tests accompany every behavior change.
