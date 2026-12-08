# Repository files and settings

Read when: running `configurar`, `issue`, `pr` or `auditar`. Everything here is shown to the user before it is written or applied. Commands use `gh` (GitHub CLI); without it, give the user the same steps for the web UI.

## 1. Settings with `gh` (show first, apply after confirmation)

```bash
# Merge methods and automatic head-branch deletion
gh repo edit --enable-squash-merge --squash-merge-commit-message pr-title-description --enable-merge-commit=false --enable-rebase-merge=false --delete-branch-on-merge
# Check the result
gh repo view --json squashMergeAllowed,mergeCommitAllowed,rebaseMergeAllowed,deleteBranchOnMerge
# Workflow token default to read-only
gh api -X PUT repos/{owner}/{repo}/actions/permissions/workflow -f default_workflow_permissions=read -F can_approve_pull_request_reviews=false
```

The flags above exist in `gh repo edit` (checked with `gh repo edit --help`); `pr-title-description` makes the PR title the commit subject and the PR body the commit body. Re-check with `--help` on the user's version.

## 2. Ruleset for `main` (public repo on free plan, or private on Pro/Team/Enterprise)

Create with `gh api -X POST repos/{owner}/{repo}/rulesets --input ruleset.json` after the user confirms the JSON. Field names are from the REST documentation "Create a repository ruleset".

```json
{
  "name": "protect-main",
  "target": "branch",
  "enforcement": "active",
  "bypass_actors": [],
  "conditions": { "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] } },
  "rules": [
    {
      "type": "pull_request",
      "parameters": {
        "dismiss_stale_reviews_on_push": true,
        "require_code_owner_review": false,
        "require_last_push_approval": false,
        "required_approving_review_count": 0,
        "required_review_thread_resolution": true
      }
    },
    {
      "type": "required_status_checks",
      "parameters": {
        "strict_required_status_checks_policy": true,
        "required_status_checks": [{ "context": "ci-ok" }, { "context": "validate" }]
      }
    },
    { "type": "required_linear_history" },
    { "type": "non_fast_forward" },
    { "type": "deletion" }
  ]
}
```

Notes: a solo maintainer cannot approve their own PR, so use `required_approving_review_count: 0` until a second person exists, then raise it to 1 and set `require_code_owner_review`. The check `context` values are the job names (the `validate` job of `pr-title.yml`, the `ci-ok` job); add them only after they have run once. If the plan has no rulesets, configure classic branch protection with the same intent.

## 3. Labels

```bash
gh label create "tipo:bug"       --color D73A4A --description "Algo não funciona como deveria"
gh label create "tipo:feature"   --color 0E8A16 --description "Funcionalidade nova"
gh label create "tipo:tarefa"    --color 1D76DB --description "Trabalho técnico ou operacional"
gh label create "tipo:docs"      --color 0075CA --description "Documentação"
gh label create "prio:alta"      --color B60205
gh label create "prio:media"     --color FBCA04
gh label create "prio:baixa"     --color C5DEF5
gh label create "area:agenda"    --color 5319E7   # one per product module
gh label create "status:bloqueado"     --color 000000
gh label create "status:precisa-info"  --color D4C5F9
```

## 4. Issue forms (`.github/ISSUE_TEMPLATE/`)

`config.yml`:

```yaml
blank_issues_enabled: false
contact_links:
  - name: Dúvida ou conversa
    url: https://github.com/<owner>/<repo>/discussions
    about: Perguntas gerais e ideias
  - name: Vulnerabilidade de segurança
    url: https://github.com/<owner>/<repo>/security/advisories/new
    about: Relate de forma privada, não abra issue pública
```

`bug.yml`:

```yaml
name: Bug
description: Algo não funciona como deveria
title: "fix: "
labels: ["tipo:bug"]
body:
  - type: textarea
    id: problema
    attributes:
      label: O que acontece
      description: Descreva o problema e o que era esperado. Não inclua dados reais de pacientes ou clientes.
    validations:
      required: true
  - type: textarea
    id: passos
    attributes:
      label: Passos para reproduzir
      placeholder: |
        1. Abrir ...
        2. Clicar em ...
        3. Ver o erro
    validations:
      required: true
  - type: textarea
    id: criterio
    attributes:
      label: Critério de aceite
      description: Frases verificáveis que provam que o bug foi resolvido.
    validations:
      required: true
  - type: dropdown
    id: prioridade
    attributes:
      label: Prioridade
      options: [Alta, Média, Baixa]
    validations:
      required: true
  - type: input
    id: area
    attributes:
      label: Área ou módulo
      placeholder: agenda, financeiro, prontuário...
  - type: textarea
    id: ambiente
    attributes:
      label: Ambiente
      description: Navegador, versão do sistema, produção ou homologação.
```

`feature.yml` (same pattern): title `"feat: "`, label `tipo:feature`; fields `problema` ("Qual problema ou objetivo?"), `proposta` ("Como deve funcionar?"), `criterio` (required), `fora-do-escopo` ("O que não entra?"), `prioridade` (dropdown), `area`.

`tarefa.yml` (same pattern): title `"chore: "`, label `tipo:tarefa`; fields `objetivo`, `criterio` (required), `fora-do-escopo`, `prioridade`, `area`.

## 5. Pull request template (`.github/pull_request_template.md`)

```markdown
<!-- Título do PR no padrão: tipo(escopo): descrição. Ex.: feat(agenda): permite reagendar pelo WhatsApp -->

## Mudança (forja)
<!-- Só quando o PR vem de uma mudança do forja. Apague a seção caso contrário. -->
Mudança: forja/changes/<nome>/
- Proposta: <link para proposal.md, 1 frase de "Por quê">
- Impacto: <resumo de 2 a 4 linhas das áreas impactadas e dos riscos de impact.md>
- Verificação: <saída ou resumo do `verificar` em modo mudança: tarefas N/N, 0 críticos>

## O quê
<!-- O que muda, em 1 a 3 frases. -->

## Por quê
<!-- O problema ou objetivo. Closes #123 -->

## Como testar
<!-- Passos para verificar. -->

## Evidência
<!-- Prints ou GIFs para mudanças de tela. -->

## Checklist
- [ ] Testes novos ou ajustados e passando
- [ ] Documentação atualizada no mesmo PR (docs/, README), ou será sincronizada por `arquivar` (mudança do forja)
- [ ] Sem segredos, tokens ou dados reais de pacientes
- [ ] Migração segue expandir/contrair (se houver)
- [ ] Sem mudança que quebra a API, ou marcada com `!` no título
```

## 6. CODEOWNERS (`.github/CODEOWNERS`)

```text
# Last matching pattern wins. Replace with real users or teams.
*                   @<owner>
/prisma/            @<owner>
/.github/           @<owner>
/docs/decisoes/     @<owner>
```

## 7. SECURITY.md

```markdown
# Política de segurança

## Como relatar uma vulnerabilidade
Não abra issue pública. Use o relato privado do GitHub (aba Security, "Report a vulnerability") ou escreva para <e-mail de segurança>.
Inclua: o que encontrou, passos para reproduzir e o impacto. Nunca inclua dados reais de pacientes.

## O que esperar
- Confirmação de recebimento em até <N> dias úteis.
- Avaliação e plano de correção em até <N> dias úteis.
- Aviso quando a correção for publicada.

## Versões com correção de segurança
<Somente a versão mais recente / lista de versões>
```

## 8. dependabot.yml

```yaml
version: 2
updates:
  - package-ecosystem: npm
    directory: /
    schedule:
      interval: weekly
    cooldown:
      default-days: 7
    groups:
      minor-and-patch:
        update-types: [minor, patch]
    commit-message:
      prefix: "chore(deps)"
  - package-ecosystem: github-actions
    directory: /
    schedule:
      interval: weekly
    groups:
      actions:
        update-types: [minor, patch]
    commit-message:
      prefix: "ci(deps)"
  - package-ecosystem: docker
    directory: /
    schedule:
      interval: weekly
    commit-message:
      prefix: "build(deps)"
```

Security updates for vulnerable packages bypass `cooldown`. Major bumps arrive as individual PRs for review. Adjust `directory` for monorepos (`directories` accepts a list).

## 9. CONTRIBUTING.md (short)

Ten lines: the path of a change (issue, branch name, Conventional Commit, PR with template, green checks, squash), the type list with an example, how to run tests locally, link to `docs/README.md`, link to SECURITY.md.

## 10. actionlint config (`.github/actionlint.yaml`)

Only needed for self-hosted runner labels or config variables. Do not create it when everything runs on GitHub-hosted runners.
