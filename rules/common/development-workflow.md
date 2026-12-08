# Development workflow (all languages)

Always loaded. The `diretor` skill (started by the `forja-router` hook) sizes and routes every request.

```text
pedido → diretor (triagem, nível) → propor → aplicar (tdd) → revisar → verificar → arquivar → git-seguro
```
- Size first: a typo is not a change, a bug is `diagnosticar` first, a feature is a change folder (`forja/changes/<name>/`).
- Research before new code (`pesquisar-antes`): existing helper, framework feature, maintained library; library facts from official docs of the version in use.
- Plan before touching more than a few files, then stop for the user's go.
- Respect the spending level (`baixo`/`medio`/`alto`, skill `nivel`): fewest skills and subagents that do the job; Haiku for reading and running scripts, Sonnet for code and reviews, Opus only for architecture, security or consolidation.
- Stop and ask before anything touching production, money, legal documents, personal data or deletion; after three failed fixes, stop and hand to `diagnosticar`.
- Prefer `/clear` plus a session note (`sessao`) when switching tasks; compact only at boundaries (`compacto`).
