# Como escrever componentes da forja

> 🇧🇷 Português · [🇺🇸 English](AUTHORING.md) · [← README](../README.md)

Este é o padrão da casa para skills, regras, agentes e hooks. Todo componente segue este padrão, para que o `diretor` consiga convocar qualquer skill como setor e o validador mantenha tudo conectado. Leia antes `skills/diretor/references/contract.md`: ele define os modos `build`, `review` e `plan` e os formatos exatos dos relatórios.

## Checklist para qualquer componente novo

1. Escreva o componente (seções abaixo).
2. Escreva a versão de leitura em português (`pt-br/<nome>.md` para skills, `pt-br/regras/<conjunto>.md` para regras).
3. Registre: skills em `skills/diretor/references/registry.md` (e na cópia em português, `pt-br/diretor.md`); agentes na tabela de agentes do registro; hooks em `hooks/hooks.metadata.json`.
4. Acrescente ao `docs/catalogo.md` **e** ao `docs/catalogo.en.md`.
5. Rode `npm run validate && npm test` até os dois ficarem verdes.
6. Acrescente uma linha ao `CHANGELOG.md` e ao `CHANGELOG.en.md`.

## Skills

### Arquivos por skill

```text
skills/<nome>/SKILL.md            # em inglês, o arquivo que o Claude carrega
skills/<nome>/references/*.md     # opcional: checklists longos, modelos, tabelas de provedores (carregados só quando precisa)
pt-br/<nome>.md                   # versão completa em português do SKILL.md + references, para a pessoa ler; nunca carregada pelo Claude
```

`<nome>` é um nome em português em kebab-case (por exemplo `modelar-banco`). Não renomeie skills existentes.

### Front matter

Só estas chaves, porque as skills também são usadas no app do Claude, que rejeita outras (schema: `schemas/skill.schema.json`):

```yaml
---
name: <nome>
description: "<o que faz + quando, em inglês, depois Triggers: 4–6 frases em PT/EN; ≤ 300 caracteres; acrescente Command-only. quando disable-model-invocation for true>"
license: MIT
disable-model-invocation: true   # só para skills de uso raro: a descrição sai do contexto
metadata:
  department: <um dos departamentos abaixo>
  role: tool            # só para ferramentas; departamentos omitem
  argument-hint: "[review|plan] <...>"
  forja-version: "<a versão do plugin>"
---
```

Departamentos: `produto`, `arquitetura-dados`, `backend-integracoes`, `frontend-design`, `stacks`, `qualidade`, `seguranca-conformidade`, `infra-operacao`, `brasil`, `crescimento-producao`, `processo`, `opcionais`.

A descrição decide quando o Claude carrega a skill **e é paga em toda mensagem**. Mantenha ≤ 300 caracteres: o que faz, quando, 4–6 frases de gatilho e "Not for: ..." só quando uma vizinha for fácil de confundir. Skills usadas só a pedido recebem `disable-model-invocation: true` e "Command-only." na descrição (o diretor lê o SKILL.md delas direto quando uma rota precisa).

### Orçamento de tokens
O corpo de uma skill usada fica na sessão, então o SKILL.md guarda só o que o trabalho de build precisa. Ponha as seções **Review checklist** e **Plan** em `references/revisao-e-plano.md` e a lista de **Sources** em `references/fontes.md`, deixando um ponteiro de uma linha. O validador aplica os orçamentos de `docs/custos.md` (descrição ≤ 320, corpo ≤ 24.000 caracteres, descrições visíveis ≤ 18.000 no total).

### Estrutura do corpo (nesta ordem)

```markdown
# <Título legível>

<Um parágrafo: pelo que este setor responde e o resultado que garante.>

## When to use
- <situações>
**Not for:** <o que pertence a outras skills, citando-as>

## Modes
- **build** — <o que produz>
- **review** — audita <área> num sistema existente; a saída segue o Review Report de `../diretor/references/contract.md`
- **plan** — como chefe de <área> num projeto novo; a saída segue o Department Plan do mesmo contrato

## Core principles
<3–6 princípios curtos que explicam o "porquê" das regras.>

## Workflow (build)
1. <passos em ordem, cada um com um resultado conferível>

## Rules
<Numeradas, agrupadas por subtema com ###. Cada regra é uma frase no imperativo e, quando precisar, uma linha de motivo ou exemplo. Concretas: nomes, limites, números, formatos, padrões.>

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |

## Plan: what this department delivers
<Entregas padrão por fase (fundação / mvp / crescimento), decisões que o usuário costuma tomar, dependências.>

## Anti-patterns
- <erros comuns, cada um com a alternativa melhor>

## Handoffs
- <outras skills e agentes da forja dos quais esta depende ou que ela alimenta, e o que passa entre eles>

## Sources
- [<título>](<url>) — <o que foi aproveitado>
```

Ferramentas (`role: tool`) podem dispensar Modes, Review checklist e Plan, mas mantêm When to use, Core principles, Workflow, Rules, Anti-patterns, Handoffs e Sources.

## Regras (`rules/<conjunto>/<tema>.md`)

- `rules/common/` **não tem front matter** (sempre carregada): mantenha cada arquivo curto; o validador avisa acima de ~24.000 caracteres no conjunto inteiro.
- Conjuntos de linguagem têm só o front matter `paths:` (schema: `schemas/rule.schema.json`) com globs dos arquivos onde a regra importa.
- Primeira linha depois do título: `> Extends \`../<conjunto>/<arquivo>.md\`. Skill: \`<skill>\`. Reviewer agent: \`<agente>\`.` — o validador confere que arquivos, skills e agentes existem.
- Conteúdo: tópicos no imperativo com padrões concretos, um motivo quando não for óbvio, nomes de ferramentas e comandos que existem. Exemplos longos ficam na skill, não na regra (regras custam contexto).
- Meta de até 100 linhas por arquivo. Temas por conjunto: `coding-style`, `patterns`, `testing`, `security` (mais `accessibility`/`performance` no `web`).
- Conjunto novo: acrescente em `ruleSetsFor()` de `scripts/lib/stack.mjs` (e na detecção, se precisar), em `docs/regras*.md` e nos catálogos, e escreva `pt-br/regras/<conjunto>.md`.

## Agentes (`agents/<nome>.md`)

- Front matter (schema: `schemas/agent.schema.json`): `name`, `description` (uma frase, ≤ 260 caracteres: quando usar e se edita), `tools`, `model` (`haiku` para ler, documentar e rodar scripts; `sonnet` para código e revisões; `opus` só para arquitetura, segurança e consolidação), `effort` (`low` no trabalho de Haiku, `medium` por padrão, `high` só no Opus) e `maxTurns` (teto de passos). `omitClaudeMd: true` opcional quando o CLAUDE.md do projeto não importa.
- Acrescente o arquivo à lista `agents` do `.claude-plugin/plugin.json`.
- Corpo: papel numa linha, o processo em passos numerados, o que nunca deve fazer e o formato da saída (em português para o usuário). Cite a skill que ele segue como "the `<skill>` skill" para o validador conferir.
- Agentes só de leitura não recebem `Write`/`Edit`. Agentes que escrevem dizem exatamente quais arquivos podem tocar.
- Acrescente à tabela de agentes do registro e aos dois catálogos.

## Hooks (`hooks/<id>.mjs`)

Veja [hooks.md](hooks.md#escrevendo-um-hook-novo). Resumo: use `hooks/lib/runtime.mjs`, declare o perfil mínimo em `hookEnabled("<id>", "<perfil>")`, ligue no `hooks.json` com `${CLAUDE_PLUGIN_ROOT}`, registre no `hooks.metadata.json`, teste com `runHook()`.

## Barra de qualidade

1. **Pesquise primeiro.** Use documentação oficial, órgãos de padronização, leis e reguladores, referências de engenharia conhecidas. Abra as páginas em que se apoia.
2. **Fatos do Brasil precisam ser exatos.** Leis (LGPD — Lei 13.709/2018, Lei 13.787/2018, Marco Civil), reguladores (ANPD, CFM, Receita Federal, Banco Central), prazos e tempos de guarda vêm de páginas oficiais e são citados. O que não puder ser confirmado vira questão em aberto.
3. **Parafraseie.** Nunca copie mais que uma frase curta de uma fonte. Credite a fonte em Sources e, para ideias inteiras de outros projetos, no `CREDITS.md`.
4. **Concreto vence genérico.** "Indexe toda coluna de chave estrangeira" vence "pense na performance".
5. **Atento à stack, não preso a ela.** Os exemplos usam as stacks prováveis do usuário (Java/Spring + Angular no setor público, TypeScript/Node + React/Next.js + PostgreSQL no SaaS), mas as regras precisam fazer sentido em outras.
6. **Segurança.** Tudo que muda produção, dinheiro, documentos legais ou apaga dados exige mostrar a mudança e ter confirmação explícita.
7. **Tamanho.** SKILL.md com 150–350 linhas (validador: aviso acima de 380, erro acima de 500); material longo vai para `references/`.
8. **Versão em português.** `pt-br/<nome>.md` é uma tradução completa e fiel (não um resumo), começando com uma linha dizendo que é a versão de leitura.
9. **Nada de ferramentas ou APIs inventadas.** Toda biblioteca, flag de CLI, configuração ou endpoint precisa existir.
10. **O usuário** é um desenvolvedor brasileiro (Igor) que implanta sistemas do setor público e planeja um SaaS para clínicas. Saúde e contexto brasileiro importam, mas os componentes continuam de uso geral.
