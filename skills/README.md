# skills/ — os setores e as ferramentas

> 🇧🇷 Português · English below · [← README](../README.md)

Cada pasta é uma **skill**: um manual de "como fazer" um tipo de trabalho, que o Claude carrega quando o pedido combina com a descrição ou quando você chama `/forja:<nome>`. São 98.

```text
skills/<nome>/
  SKILL.md                  o que o Claude lê (inglês): quando usar, fluxo, regras, passagens
  references/*.md           detalhes lidos só quando preciso
    revisao-e-plano.md      checklist de revisão e entregas por fase (modos review e plan)
    fontes.md               de onde vêm as regras (para mantenedores)
```

A leitura em português de cada skill está em [`../pt-br/<nome>.md`](../pt-br/).

## Dois tipos

| Tipo | O que faz | Exemplos |
| --- | --- | --- |
| **Setor** (department) | trabalha (`build`), audita (`review`) e planeja (`plan`) a sua área; o `diretor` convoca | `modelar-banco`, `seguranca`, `java-spring`, `angular`, `testes-integracao` |
| **Ferramenta** (tool) | usada durante o trabalho, nunca convocada como setor | `verificar`, `revisar`, `regras`, `nivel`, `corrigir-build`, `sessao` |

## Economia de tokens

- A **descrição** (≤ 300 caracteres) fica no contexto em toda mensagem; o **corpo** só entra quando a skill é usada e fica até o fim da sessão. Por isso o corpo guarda só o necessário para o trabalho, e checklist, plano e fontes vão para `references/`.
- 🔒 **15 skills só por comando** (`disable-model-invocation: true`): a descrição nem entra no contexto. Chame com `/forja:<nome>`: `pesquisar-mercado`, `estimar`, `pagamentos-polar`, `feedback-clientes`, `notas-cliente`, `retrospectiva`, `regras`, `nivel`, `modelos`, `escrever-skill`, `criar-mcp`, `logo`, `video-lancamento`, `engenharia-reversa`, `saas-boilerplate`.

## Por onde começar

- `diretor`: a porta de entrada (`forja <pedido>`); o registro dele em [`diretor/references/registry.md`](diretor/references/registry.md) diz quando cada setor se aplica, qual modelo usa e qual agente revisa cada stack.
- `ajuda`: qual comando serve para a sua situação.
- Lista completa agrupada por área: [docs/catalogo.md](../docs/catalogo.md). Como escrever uma nova: [docs/autoria.md](../docs/autoria.md).

---

**English.** Each folder is a skill: a "how to" manual Claude loads when the request matches its description or when you call `/forja:<name>`. `SKILL.md` is what Claude reads; `references/` holds details read only when needed (`revisao-e-plano.md` for review/plan modes, `fontes.md` for sources). Departments work, review and plan their area and are summoned by the `diretor`; tools are used during work. Descriptions (≤ 300 characters) cost context on every message and bodies stay for the session once used, so bodies are lean; 15 rare skills are command-only and cost nothing until called. Catalog: [docs/catalogo.en.md](../docs/catalogo.en.md); authoring: [docs/AUTHORING.md](../docs/AUTHORING.md).
