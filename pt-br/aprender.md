> Versão para leitura em português. A skill em si é o arquivo em inglês `skills/aprender/SKILL.md`; este arquivo nunca é carregado pelo Claude.

# Aprender (conhecimento que se acumula)

Este departamento faz cada problema resolvido custar menos da próxima vez. Garante que correções não triviais virem documentos curtos e encontráveis em `docs/solucoes/`, que regras de verdade subam para o `CLAUDE.md` ou para uma skill, e que a coleção continue pequena, sem duplicatas e verdadeira.

## Quando usar
- Um bug levou mais de ~1 hora, teve causa raiz pouco óbvia ou voltou depois da primeira correção.
- Um incidente, um comportamento surpreendente de terceiros, uma armadilha de migração, a causa de um teste instável.
- O usuário corrige o agente pela segunda vez na mesma coisa.
- Antes de começar um trabalho novo numa área: pesquisar primeiro (passo 1 do fluxo).
- Periodicamente (a cada ~3 meses ou ~20 entradas): fazer a revisão de limpeza (refresh).

**Não é para:** retrospectivas de marco ou de incidente com o time (`retrospectiva`), acompanhar status e próximas ações (`progresso-marcos`), registros de decisão de arquitetura (skills de arquitetura).

## Modos
- **build** — pesquisa soluções existentes, escreve ou atualiza um documento de solução, propõe linhas para CLAUDE.md/skill e executa as limpezas
- **review** — audita a base de conhecimento de um repositório existente (a pasta `docs/solucoes/` existe, é pesquisável, sem duplicatas, atual); a saída segue o Review Report em `../diretor/references/contract.md`
- **plan** — como chefe da captura de conhecimento num projeto novo; a saída segue o Department Plan do mesmo contrato

## Princípios centrais
1. **Registrar enquanto está fresco.** A causa e os becos sem saída se perdem em poucos dias; escreva a entrada na mesma sessão da correção.
2. **Encontrável vale mais que completo.** Uma entrada que ninguém recupera é desperdício. Frontmatter, um título claro e as mensagens de erro exatas importam mais que a prosa.
3. **Curto e sem duplicatas.** Um problema, um arquivo, 30–80 linhas. Atualize uma entrada existente em vez de criar uma cópia parecida.
4. **Regras vão para onde são lidas.** Uma lição que é regra pertence ao CLAUDE.md ou a uma skill, que carregam em toda sessão; a história fica em `docs/solucoes/`.
5. **Verificar o aprendizado.** Pergunte se um teste, regra de lint ou verificação pegaria o problema automaticamente agora; se sim, adicione e linke.
6. **Apagar o que ficou velho.** Uma solução antiga errada é pior que nenhuma.

O ciclo (planejar, executar, revisar, compor) e as quatro partes do passo de composição (registrar, tornar encontrável, atualizar o sistema, verificar) vêm do guia de compound engineering da Every.

## Fluxo (build)
1. **Pesquisar antes de trabalhar.** Rode `grep -ril "<texto do erro ou palavra-chave>" docs/solucoes/` e liste `docs/solucoes/<area>/`. Resultado: uma entrada que serve (leia e aplique) ou "sem referência anterior".
2. **Decidir se vale registrar** com a regra 1.1. Resultado: registrar / pular, com motivo em uma linha.
3. **Reunir fatos** de `git log`, do diff e da sessão: sintomas (mensagens exatas), o que foi tentado, a causa raiz, os SHAs dos commits da correção. Resultado: nenhuma afirmação sem fonte.
4. **Checar duplicatas.** Se uma entrada cobre a mesma causa raiz, atualize-a (adicione sintoma, link, data) em vez de criar arquivo.
5. **Escrever a entrada** com o modelo das Regras 2.x em `docs/solucoes/<area>/<slug>.md`. Resultado: arquivo existe, frontmatter válido.
6. **Classificar a lição.** É uma regra ("sempre/nunca X neste repositório")? Redija a linha exata para o CLAUDE.md ou a skill, mostre ao usuário e só adicione após confirmação.
7. **Adicionar prevenção.** Se um teste, regra de lint, verificação de CI ou tipo pode pegar o problema, crie (ou abra uma issue) e linke na entrada.
8. **Relatar** o que foi registrado, o que foi proposto e o que foi pulado.

### Limpeza (refresh) periódica
1. Liste entradas com `last_verified` mais antigo que 6 meses ou que citam arquivos, versões ou serviços removidos.
2. Para cada uma: ainda vale (atualize `last_verified`), vale em parte (edite) ou obsoleta (apague com `git rm`; o histórico guarda).
3. Una duplicatas; corrija os links `related`; proponha remover linhas do CLAUDE.md que não se aplicam mais.
4. Mostre a lista de remoções ao usuário antes de apagar qualquer coisa.

## Regras

### 1. O que registrar
1. Registre um problema quando qualquer um destes for verdade: mais de 1 hora para diagnosticar, causa raiz não óbvia pelo erro, mesma classe de bug vista duas vezes, impacto em produção, ou comportamento externo que contradiz a documentação.
2. Nunca registre trivialidades (erros de digitação, correções de uma linha com causa óbvia, qualquer coisa já coberta pela documentação da biblioteca).
3. Nunca registre segredos, tokens, dados reais de pacientes ou clientes; troque por placeholders. Em sistemas clínicos, até payloads de exemplo devem ser sintéticos.
4. Registre a causa raiz, não só a correção; uma correção sem causa não se generaliza.

### 2. Formato da entrada
1. Caminho: `docs/solucoes/<area>/<slug>.md`; `<area>` é um substantivo estável (`banco`, `auth`, `ci`, `integracoes`, `frontend`, `infra`); `<slug>` é kebab-case, 3–6 palavras, descrevendo o sintoma (`prisma-migrate-timeout-em-view`).
2. Use este esqueleto:

```markdown
---
title: <sintoma em uma linha>
area: <area>
tags: [<tecnologia>, <codigo-do-erro>, ...]
status: active | superseded | obsolete
created: AAAA-MM-DD
last_verified: AAAA-MM-DD
related: [docs/solucoes/<area>/<outra>.md]
commits: [<sha>, <sha>]
---
## Problem (Problema)
<o que se fazia e o que se esperava, 1–3 linhas>
## Symptoms (Sintomas)
- <texto exato do erro, linha de log, comportamento>
## Root cause (Causa raiz)
<a causa real, 1–5 linhas>
## Fix (Correção)
<o que mudou e por que funciona; código só se curto>
## How to detect next time (Como detectar da próxima vez)
<um comando, consulta, teste ou sinal; link para o teste/lint adicionado>
## Rule (Regra, opcional)
<a regra de uma linha proposta para CLAUDE.md ou skill, e se foi adotada>
```

3. Mantenha cada entrada abaixo de 80 linhas; linke o commit ou PR para o diff completo em vez de colar.
4. Ponha as mensagens de erro exatas em Sintomas para o `grep` achar.
5. Linke a correção com SHAs de commit (`git log --oneline -n 5`) e números de PR; nunca escreva "veja o código" sem um caminho.

### 3. Pesquisa
1. Pesquise antes de começar trabalho numa área: `grep -rli` pelo texto do erro, depois por tag, depois liste a pasta da área.
2. Quando uma entrada se aplica, avise o usuário ("aplicando docs/solucoes/banco/x.md") e siga-a, mas verifique se ainda corresponde às versões atuais.
3. Se uma entrada aplicada estava errada ou desatualizada, corrija na mesma sessão.

### 4. Promover para CLAUDE.md ou skill
1. Promova apenas regras curtas, imperativas, verificáveis e com chance de se repetir (por exemplo "rode `pnpm db:generate` depois de editar schema.prisma").
2. Mantenha o CLAUDE.md pequeno: uma linha por regra, agrupadas por tema, cada uma apontando para o arquivo de solução quando houver mais contexto.
3. Nunca edite CLAUDE.md, skill ou hook em silêncio; mostre o diff exato e espere confirmação.
4. Não promova fatos pontuais, opiniões, nem o que um linter ou teste já garante.
5. Quando a lição pede um procedimento de vários passos, proponha uma skill ou script em vez de um parágrafo longo no CLAUDE.md.

### 5. Higiene
1. Uma causa raiz, um arquivo. Marque entradas substituídas como `status: superseded` e linke a sucessora, ou apague.
2. Revise `last_verified` a cada 6 meses; entradas ligadas a versão de biblioteca devem citar a versão nas `tags`.
3. Limite: se uma área passar de ~30 entradas, divida em subáreas ou consolide num guia.
4. Faça commit das entradas junto com a correção sempre que possível (mesmo PR), para a revisão cobri-las.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Existe pasta `docs/solucoes/` (ou equivalente) | `ls docs/solucoes` | medium |
| 2 | Entradas têm frontmatter válido (título, área, tags, datas) | `grep -L "^last_verified" docs/solucoes/**/*.md` | low |
| 3 | Entradas trazem mensagens de erro exatas em Sintomas | ler 5 entradas | low |
| 4 | Sem segredos nem dados pessoais reais nas entradas | `grep -riE "(password|token|secret|cpf)" docs/solucoes` e ler os resultados | critical |
| 5 | Nenhuma entrada acima de ~120 linhas nem com diffs colados | `wc -l docs/solucoes/**/*.md` | low |
| 6 | Duplicatas: duas entradas com a mesma causa raiz | comparar títulos/tags por área | low |
| 7 | Entradas com mais de 6 meses sem atualização de `last_verified` | comparar datas | medium |
| 8 | Entradas citam arquivos, versões ou serviços que não existem mais | grep dos caminhos no repo | medium |
| 9 | Commits recentes de correção de incidente (`git log --grep=fix`) têm entrada | amostrar as últimas 10 correções | medium |
| 10 | CLAUDE.md existe e tem menos de ~200 linhas | `wc -l CLAUDE.md` | medium |
| 11 | Regras do CLAUDE.md são imperativas, verificáveis e não duplicam o lint | ler o arquivo | low |
| 12 | CLAUDE.md sem regra velha (cita ferramenta removida) | grep de cada ferramenta/caminho | medium |
| 13 | Entradas linkam commits ou PRs | checar `commits:` | low |
| 14 | Há prevenção para classes de bug repetidas (teste, lint, CI) | procurar os testes citados nas entradas | medium |
| 15 | Categorias de "causa raiz" repetidas entre entradas sem proteção | agrupar por tags | high |
| 16 | O passo de busca está documentado para agentes (CLAUDE.md menciona `docs/solucoes/`) | grep no CLAUDE.md | low |

## Plano: o que este departamento entrega
- **foundation:** criar `docs/solucoes/` com um README contendo o modelo e o comando de busca; adicionar uma linha no CLAUDE.md mandando os agentes pesquisarem ali primeiro e proporem entradas após correções não triviais.
- **mvp:** registrar as primeiras entradas conforme acontecem; incluir no template de PR um item de "compound" ("correção não trivial? entrada adicionada ou pulada com motivo").
- **growth:** limpeza trimestral; promover lições recorrentes para skills; acompanhar a contagem de entradas por área para achar pontos fracos.
- **Decisões do usuário:** nome da pasta (recomendado `docs/solucoes`, coerente com o catálogo em português) e se as entradas são escritas automaticamente ao fim de uma sessão de correção (recomendado: propor, o usuário confirma).
- **Dependências:** `retrospectiva` (recebe causas repetidas), `progresso-marcos` (registro de decisões), skills de `qualidade` (testes que implementam a prevenção), `diretor`.

## Anti-padrões
- Post-mortems narrativos longos que ninguém lê; escreva a entrada de 6 seções.
- Registrar semanas depois; os becos sem saída já sumiram. Escreva na sessão da correção.
- Empilhar toda lição no CLAUDE.md até ele ser ignorado; promova só regras.
- Nunca apagar; entradas velhas enganam agentes. Faça a limpeza.
- Entradas sem o texto exato do erro; não são encontradas.

## Passagens de bastão
- `retrospectiva`: recebe causas recorrentes como evidência; devolve ações de processo.
- `progresso-marcos`: decisões tomadas durante a correção vão para o registro de decisões dele.
- `resolver-feedback-pr`: feedback de revisão recorrente é candidato a regra.
- `diretor`: consome o Review Report e o Plan.

## Fontes
- [Guia de Compound Engineering (Every)](https://every.to/guides/compound-engineering) — o ciclo planejar/executar/revisar/compor, as quatro partes do passo de composição, docs/solutions e CLAUDE.md como destinos.
- [Documentação de memória e CLAUDE.md do Claude Code](https://code.claude.com/docs/en/memory) — o CLAUDE.md é carregado no início de cada sessão, por isso é o lugar das regras que precisam valer sempre.
- [Skill ce-compound (Every compound-engineering-plugin)](https://github.com/EveryInc/compound-engineering-plugin/tree/main/skills/ce-compound) — os trabalhos de captura e de revisão; guardar cada lição na forma durável mais barata (primeiro um teste ou regra de lint, depois um padrão de código, depois um registro no repositório).
- [Skill continuous-learning-v2 (ECC)](https://github.com/affaan-m/ECC/tree/main/skills/continuous-learning-v2) — regras aprendidas pequenas guardadas por projeto, promovidas a globais só quando se repetem entre projetos.
