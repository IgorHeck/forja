> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/logo/SKILL.md`; este texto nunca é carregado pelo Claude.
>
> Aviso: os arquivos de `references/` (14 documentos, cerca de 2.000 linhas), `scripts/` e `templates/` são cópias não modificadas do projeto upstream `logo-design-skill` (MIT, kaankiziltug) e continuam em inglês; aqui está traduzida a SKILL.md completa e, no fim, um mapa em português do que cada referência contém.

# Design de Logo e Marca

Skill de ferramenta para fazer um logo que funciona em 16 px e numa parede, em uma cor, por anos: uma ideia clara, construída como SVG limpo, provada com testes, entregue como arquivos mais um guia de uso de uma página. O processo, as referências e os scripts são adaptados do `logo-design-skill` (MIT, kaankiziltug); veja Fontes e o arquivo `NOTICE`.

## Quando usar
- Um logo novo, logotipo, monograma, símbolo, favicon ou ícone de app (por exemplo a marca do SaaS de clínicas).
- Crítica, comparação ou atualização de uma marca existente.
- Exportar variantes (preto, branco, mono, quadrada, conjunto de favicon, ícones web) a partir de um SVG existente.
- Um guia curto de marca (área de respiro, tamanho mínimo, códigos de cor, usos incorretos).

**Não serve para:** telas, componentes, design tokens (`design-ui`); vídeos de lançamento ou animação (`video-lancamento`); registro de marca ou liberação jurídica (precisa de busca profissional, veja as Regras).

## Princípios centrais
1. Um logo identifica; não explica. Uma ideia só, dizível em uma frase.
2. Simples, mas próprio: reduza até a ideia ficar clara e mantenha um detalhe distintivo.
3. Relevante, não literal: não desenhe o produto (um dente para dentista); evite clichês da categoria, a menos que ganhem uma forma realmente nova. Para uma marca de saúde isso significa sem cruzes, estetoscópios ou corações por padrão.
4. Prove, não afirme: renderize o SVG, olhe, rode a auditoria e os testes de tamanho; nunca diga que um teste passou se ele não foi rodado.
5. Mostre os conceitos antes de montar o kit: o kit é a maior parte do trabalho e só faz sentido para uma direção aprovada.

## Fluxo de trabalho
1. **Escolha o modo.** Design (novo), Critique (`references/critique.md`), Redesign (`references/redesign.md`), System (`references/identity-system.md`), Assets (só o script de exportação).
2. **Briefing** (`references/discovery-brief.md`): grafia exata do nome, o que faz, público, 3 a 5 adjetivos da marca, concorrentes, restrições, quem decide. Se o usuário der pouco, faça no máximo cinco perguntas numa mensagem ou declare suposições e siga.
3. **Pesquise a categoria** e liste seus clichês. A biblioteca upstream só ajuda se for baixada (seção "Biblioteca de referência opcional"); senão use `references/mark-types.md` e o conhecimento do setor.
4. **Conceitos:** escreva de 8 a 12 conceitos de uma frase em pelo menos dois tipos de marca (`references/mark-types.md`), pontue (clareza da ideia, distinção, simplicidade, relevância, força em tamanho pequeno) e construa só os três melhores e mais diferentes entre si.
5. **Construa em SVG, primeiro em preto** (`references/svg-construction.md`): `viewBox="0 0 256 256"` para símbolos, poucos pontos de âncora, ângulos exatos, traço e raios consistentes, sem texto vivo em arquivo final, sem raster, sem filtros. Salve cada iteração (`concept-a-v1.svg`, `-v2.svg`).
6. **Teste e refine, pelo menos dois ciclos** (`references/testing-checklist.md`, `references/visual-techniques.md`):
   ```bash
   python scripts/render_png.py concept-a.svg --out-dir renders --size 512
   python scripts/svg_audit.py concept-a.svg concept-b.svg concept-c.svg
   python scripts/preview_sheet.py concept-a.svg concept-b.svg concept-c.svg -o preview.html
   ```
   Abra os renders e olhe de verdade. No Windows use `python` ou `py -3`, não o atalho da Store `python3`.
7. **Checkpoint: pare e mostre.** Monte a visão geral com `concept_sheet.py` (primeiro em tons de cinza), mostre com uma linha por conceito e uma recomendação, ofereça o kit completo e espere a resposta.
8. **Kit, só depois da aprovação:** refine a geometria e um corte para tamanho pequeno; cor (`references/color.md`); tipografia e lockups (`references/typography.md`); prancha de apresentação (`presentation_board.py` com `templates/presentation-spec.example.json`); exportações (`export_variants.py`, `--web-icons` para favicon.ico, conjunto PNG, webmanifest); guia a partir de `templates/brand-guidelines-template.md`; checklist final em `references/process.md` seção 7.

## Scripts (todos em `scripts/*.py`, Python 3 sem dependências)
| Script | Uso |
| --- | --- |
| `concept_sheet.py` | Imagem única com visão geral dos conceitos (marca, lockup, 64/32/16 px, notas, recomendação) para o checkpoint |
| `svg_audit.py` | Confere texto vivo, rasters, filtros, número de cores, gradientes, traços, ângulos quase certos, detalhes minúsculos, centralização |
| `preview_sheet.py` | Folha de teste em HTML: escada de tamanhos, teste de pixel, fundos, uma cor, desfoque, espelho/rotação, contextos de favicon e ícone de app |
| `presentation_board.py` | Prancha para o cliente com mockups do setor a partir de uma especificação JSON; `--png-dir` exporta os slides; `--list-mockups` |
| `render_png.py` | SVG para PNG em tamanhos exatos, favicon.ico; `--which` lista os renderizadores disponíveis |
| `export_variants.py` | SVGs preto, branco, mono, quadrado, favicon e ícone de app; `--png`; `--web-icons`; `--favicon-source` |
| `search_library.py`, `build_catalog.py`, `svglib.py` | Busca na biblioteca (precisa da biblioteca opcional), reconstrução do catálogo (só mantenedores), funções compartilhadas |

Rode os scripts pelo caminho completo da pasta desta skill (por exemplo `python <pasta-da-skill>/scripts/svg_audit.py logo.svg`).

## Biblioteca de referência opcional (não incluída)
O projeto upstream traz cerca de 1.400 logos SVG classificados (cerca de 14 MB) usados para estudar como as marcas são construídas. São marcas registradas de seus donos e de propósito não foram copiadas para o forja. Para usá-las, baixe para dentro da pasta desta skill (precisa de git):
```bash
git clone --depth 1 --filter=blob:none --sparse https://github.com/kaankiziltug/logo-design-skill.git /tmp/logo-lib
git -C /tmp/logo-lib sparse-checkout set skills/logo-design/assets/library
cp -r /tmp/logo-lib/skills/logo-design/assets/library/. <pasta-da-skill>/assets/library/
```
Depois, `search_library.py --technique negative-space --exemplary` e `--summary` funcionam. Pergunte ao usuário antes de clonar. Sem a biblioteca os scripts funcionam, exceto a busca na biblioteca e as referências do "teste de prateleira"; o `stats.json` (pequeno, incluído) basta para o `svg_audit.py`. Veja `references/library-guide.md` e `references/TRADEMARKS.md`.

## Regras
1. Responda no idioma do usuário; mantenha identificadores e nomes de arquivo em inglês.
2. Sempre faça o checkpoint (passo 7), a menos que o usuário tenha dito para não consultar; se o usuário não puder responder, pare ali e descreva o kit.
3. Nunca copie, trace nem modifique levemente um logo da biblioteca ou de terceiros; se um conceito se parecer com um, mude-o.
4. SVGs finais contêm só caminhos: sem `<text>`, sem raster embutido, sem filtros ou máscaras. Exploração com `<text>` deve ser sinalizada.
5. Limite a cor a 1 ou 2 mais neutros; as versões de uma cor e invertida precisam funcionar; dê HEX, RGB, CMYK e uma sugestão Pantone marcada como aproximada.
6. Teste de tamanhos: a ideia precisa sobreviver a 16 px (favicon) e a 24 px (cabeçalho); forneça um corte simplificado para tamanho pequeno quando não sobreviver.
7. Fontes usadas num lockup precisam permitir uso em logo; diga qual fonte foi presumida e entregue as letras como contornos. Prefira fontes de licença aberta (SIL OFL) quando o usuário não tem licença de fonte.
8. Diga claramente que a liberação de marca não é garantida. Antes de o usuário adotar o nome ou a marca num negócio, sugira uma busca no INPI (Brasil) e uma busca reversa de imagem. Não afirme que é registrável.
9. Gravar arquivos no repositório do usuário (favicon, `public/`, `app/icon.*`) ou sobrescrever um logo existente: mostre a lista de arquivos antes e pergunte. As exportações vão para uma pasta nova por padrão (por exemplo `brand/`).
10. Para Next.js: coloque `favicon.ico` só no nível superior de `app/`, e `icon.(ico|jpg|png|svg)` ou `apple-icon.(jpg|png)` dentro de `app/`; o Next.js adiciona as tags `<link>` sozinho; mantenha o trecho de `<head>` de `export_variants.py --web-icons` para outras stacks.
11. Marcas de saúde: evite clichês médicos por padrão, mantenha alto contraste (a marca pode ficar sobre UI colorida) e confira o significado das cores com o público; não sugira acreditação nem selos regulatórios.
12. Mantenha `NOTICE` e `references/LICENSE-logo-design-skill.txt` em qualquer redistribuição dos arquivos copiados.

## Anti-padrões
- Literalidade de clip-art ou clichês da categoria sem reviravolta; empurre a metáfora ou abandone.
- Iniciais genéricas numa fonte de prateleira sem modificação; construa letras próprias ou um corte próprio.
- Mais de três cores, ou gradientes e sombras salvando uma forma fraca; volte ao preto e branco.
- Detalhes mais finos que cerca de 1/48 da marca, linhas de fio, vãos que fecham em tamanho pequeno.
- Ângulos quase certos, curvas irregulares por excesso de âncoras, pesos de traço desiguais; use ângulos exatos e menos âncoras.
- Montar o kit completo antes de o usuário escolher uma direção.
- Afirmar que testes foram feitos sem renderizar nem rodar os scripts.
- Tratar a biblioteca como modelo.

## Handoffs
- Para `design-ui`: paleta final e escolhas de fonte para alimentar o `DESIGN.md` e os tokens; arquivos de ícone e favicon para a casca do app.
- Para `video-lancamento`: SVGs mestres e códigos de cor para aberturas e cartões finais.
- Para `shadcn`: cores da marca para mapear nas variáveis do tema.
- De `definir-mvp` ou do briefing do produto: nome, público e tom para o briefing do logo.

## Fontes
- [logo-design-skill (kaankiziltug), MIT](https://github.com/kaankiziltug/logo-design-skill) — fluxo, referências, scripts e templates, lidos do clone local `/home/claude/repos/kaankiziltug_logo-design-skill` (SKILL.md, references/, scripts/, LICENSE, TRADEMARKS.md).
- [LICENSE upstream (MIT)](https://github.com/kaankiziltug/logo-design-skill/blob/main/LICENSE) — copiada sem alteração em `references/LICENSE-logo-design-skill.txt`.
- [Aviso de marcas do upstream](https://github.com/kaankiziltug/logo-design-skill/blob/main/TRADEMARKS.md) — por que a biblioteca de logos é baixada pelo usuário e não redistribuída.
- [Next.js docs: arquivos de metadados favicon, icon e apple-icon](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/app-icons) — nomes, tipos e locais aceitos para `favicon`, `icon`, `apple-icon` (consultada).
- [INPI](https://www.gov.br/inpi/pt-br) — órgão brasileiro de marcas, para a sugestão de busca de anterioridade (página não consultada; a sugestão é um conselho geral, não uma afirmação jurídica).

---

# Mapa em português das referências upstream (`references/`, em inglês)

Os arquivos abaixo são cópias do upstream; leia o original em inglês quando precisar do detalhe.

| Arquivo | O que contém |
| --- | --- |
| `principles.md` | Os doze princípios do design de logo e o raciocínio por trás deles; use para justificar decisões e resolver debates |
| `discovery-brief.md` | Perguntas de descoberta, modelo de briefing, mapa de palavras (nome, oferta, adjetivos, promessa) |
| `mark-types.md` | Tipos de marca (wordmark, monograma, letterform, pictórica, abstrata, emblema, mascote, combinada), prós e contras e guia de decisão (seção 12) |
| `visual-techniques.md` | Geometria, grades, equilíbrio, correções ópticas, espaço negativo, gradientes, paradoxos |
| `color.md` | Estratégia de paleta, harmonia, reprodução (HEX, RGB, CMYK, Pantone), acessibilidade |
| `typography.md` | Estudo de tipos, letras personalizadas, espaçamento, lockups, licenciamento de fontes |
| `process.md` | Processo etapa por etapa, exploração, desenvolvimento vetorial, checklist final (seção 7) |
| `svg-construction.md` | Como escrever SVGs de logo limpos, receitas e o que evitar |
| `testing-checklist.md` | Tudo a testar antes de apresentar ou entregar |
| `presentation-delivery.md` | Apresentação, feedback, comitês, entregáveis, relação de trabalho |
| `identity-system.md` | Kit de partes, submarcas, identidades dinâmicas, padrões, movimento, guias, implantação |
| `redesign.md` | Atualização versus rebranding, auditoria de valor da marca, técnicas de atualização |
| `critique.md` | Crítica estruturada de logo com pontuação e correções |
| `library-guide.md` | O que há na biblioteca de 1.400+ logos, métricas e exemplos por técnica |
| `LICENSE-logo-design-skill.txt`, `TRADEMARKS.md` | Licença MIT do upstream e aviso de que os logos da biblioteca são marcas registradas de seus donos |
