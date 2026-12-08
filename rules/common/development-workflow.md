# Development workflow (all languages)

Forja rule, always loaded. It says which forja piece handles each step so the work stays connected.

## The flow
```text
pedido → diretor (triagem) → [pesquisar-antes] → propor (especificar → impacto → planejar)
       → aplicar (tdd por tarefa) → revisar → verificar → arquivar (specs + docs) → git-seguro / github
```
- Size the work first: a typo is not a change, a bug is `diagnosticar` first, a feature is a change folder (`forja/changes/<name>/`). The `diretor` skill does this triage; the `forja-router` hook starts it.
- Research before writing new code (skill `pesquisar-antes`): existing helper in the repo, the framework's own feature, a maintained library, then write it yourself. Check library facts in official docs for the version in use (agent `pesquisador-docs`).
- Plan before touching more than a few files: tasks with a verification and an owner skill each (skill `planejar`, agent `planejador`). Stop after the plan and wait for the user's go.
- Implement task by task, test first where behaviour changes (skill `tdd`, agent `testador`).
- Review with fresh eyes (skill `revisar`, language reviewer agents in `code-review.md`).
- Verify with real commands before saying done (skill `verificar`, agent `verificador`, script `scripts/forja-check.mjs`).
- Archive: update specs, docs and release notes (skill `arquivar`).

## Delegating to agents
- Use a subagent when the task is independent and its output is a report: exploring a large codebase (`explorador`), reviewing (`revisor-*`), verifying (`verificador`), hunting a bug (`cacador-falhas`), fixing a broken build (`resolvedor-build`), running e2e (`executor-e2e`).
- Run independent agents in parallel; give each the files and the question, not the whole conversation.
- Opus agents (`mentor`, `arquiteto`, `auditor-seguranca`) cost more: use them for decisions that are expensive to get wrong.

## Stop and ask
- Anything that touches production, money, legal documents, personal data or deletes data: show the exact change and wait for an explicit yes.
- Two plausible readings of the request with a costly wrong guess: one question with a recommended answer.
- Three failed attempts at the same fix: stop, write down what was tried, hand to `diagnosticar`/`cacador-falhas`.

## Context hygiene
- Save a session note before stopping (skill `sessao`); compact at boundaries, never mid-debug (skill `compacto`, hooks `pre-compact` and `suggest-compact`).
