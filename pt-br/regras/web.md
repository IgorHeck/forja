> Versão de leitura em português das regras `rules/web/*.md`. As regras instaladas (em inglês) são as que o Claude carrega, só para HTML, CSS e componentes de interface; este texto nunca é carregado.

# Regras web (HTML, CSS, acessibilidade, performance)

## 1. HTML e CSS (`coding-style.md`) — estende `../common/coding-style.md`. Skills: `design-ui`, `shadcn`, `seo`, `mobile-pwa`.

- HTML semântico primeiro: `header`, `nav`, `main`, `section`, `article`, `footer`, `button` para ações, `a` para navegação, `label` ligado a todo campo, um `h1` por página e títulos em ordem.
- Use os tokens de design do projeto (CSS custom properties, tema do Tailwind, design system) para cores, espaçamentos, raios e tipografia; nada de valores avulsos fixos.
- Mobile primeiro: layouts com flexbox/grid, media queries `min-width` ou container queries; nada de larguras fixas que quebram em 360 px; áreas de toque de pelo menos 44×44 px (24×24 é o mínimo da WCAG 2.2).
- Evite `!important` e cadeias fundas de seletores; mantenha a especificidade baixa (BEM, CSS Modules, classes utilitárias — o que o projeto usar).
- Respeite `prefers-reduced-motion` e `prefers-color-scheme` quando a aplicação suportar temas.
- Formulários: atributos `type`/`inputmode`/`autocomplete` corretos (`email`, `tel`, `inputmode="numeric"` para CPF/CEP), rótulos visíveis (placeholder não é rótulo), erros ao lado do campo e anunciados.
- Formatos brasileiros: datas `dd/mm/aaaa`, moeda `R$ 1.234,56` via `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`, máscaras de telefone e CPF que não bloqueiam colar.

## 2. Acessibilidade — WCAG 2.2 AA (`accessibility.md`). Skill: `design-ui` (referência `accessibility-wcag22.md`). Sistemas do setor público no Brasil também devem seguir o eMAG; mire na WCAG 2.2 AA.

- Tudo funciona pelo teclado: ordem de tabulação lógica, foco visível (nunca `outline: none` sem substituto), nenhuma armadilha de teclado, `Esc` fecha diálogos, o foco entra no diálogo e volta para quem o abriu.
- Elementos nativos antes de ARIA; ao construir widgets próprios (combobox, abas, menu, diálogo), siga o padrão do WAI-ARIA Authoring Practices e o seu modelo de teclado.
- Contraste de texto ≥ 4,5:1 (3:1 para texto grande e componentes de interface); informação nunca só pela cor.
- Imagens: `alt` com significado, `alt=""` vazio para decoração; botões só com ícone têm nome acessível (`aria-label`).
- Formulários: todo campo rotulado, obrigatórios indicados em texto, erros ligados com `aria-describedby` e anunciados (região `aria-live="polite"` ou foco no resumo de erros).
- Atualizações dinâmicas (toasts, resultados assíncronos) anunciadas por regiões ao vivo; estados de carregamento têm texto, não só spinners.
- Respeite zoom de 200% e refluxo em 320 px CSS sem rolagem horizontal; `lang="pt-BR"` no documento.
- Teste com axe (extensão do navegador, `@axe-core/playwright`, `jest-axe`) mais uma passada manual pelo teclado nos fluxos críticos.

## 3. Performance web (`performance.md`) — estende `../common/performance.md`. Skills: `performance`, `seo`.

- Metas (Core Web Vitals, p75 dos usuários reais): LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1. Meça com Lighthouse/PageSpeed e dados de campo antes e depois de uma mudança.
- Envie menos JavaScript: divisão de código por rota, carregamento sob demanda de widgets pesados (gráficos, editores, mapas), imports que permitem tree-shaking (`import { x } from 'lib'`, não a biblioteca inteira), budgets aplicados no build (budgets do `angular.json`, analisador de bundle no Vite/Next).
- Imagens: formatos modernos (AVIF/WebP), `width`/`height` explícitos (sem deslocamento de layout), `loading="lazy"` abaixo da dobra, `fetchpriority="high"` na imagem do LCP, `srcset` responsivo.
- Fontes: `font-display: swap`, pré-carregue só a fonte crítica, faça subset quando possível.
- Dados: evite cascatas de requisições, faça cache das respostas da API com `Cache-Control`/ETags corretos, pagine ou virtualize listas longas.
- Thread principal: nenhuma tarefa longa acima de 50 ms em interações; debounce em campos de busca (~300 ms); mova cálculos pesados para um Web Worker.
