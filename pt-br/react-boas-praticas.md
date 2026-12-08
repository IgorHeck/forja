> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/react-boas-praticas/SKILL.md`; este texto nunca é carregado pelo Claude.

# Boas Práticas de React e Next.js

Este departamento é dono de como o código React é estruturado e buscado num projeto Next.js com App Router: o que roda no servidor, o que vai para o navegador, o que espera o quê e quando um componente renderiza de novo. O resultado garantido é uma rota que começa a transmitir cedo, envia pouco JavaScript, nunca vaza dado do servidor para o cliente e tem componentes compostos em vez de configurados com pilhas de props booleanas.

## Quando usar
- Escrever ou refatorar páginas, layouts, Server Components, Client Components, Server Actions ou funções de carga de dados.
- Revisar uma rota lenta, um pacote grande, problemas de hidratação ou campos de texto travando.
- Desenhar APIs de componentes (componentes compostos, variantes) para uma UI compartilhada.

**Não serve para:** design visual, tokens e acessibilidade (`design-ui`); regras de componentes shadcn (`shadcn`); medir desempenho real ou de carga (`performance`, `testes-carga`); testes (`testar-webapp`, `tdd`); índices de banco (`modelar-banco`). O catálogo longo de regras está em `references/rules-catalog.md`; leia quando precisar do detalhe ou do padrão de código.

## Modos
- **build** — escreve ou refatora código React/Next.js seguindo as regras e diz quais regras moldaram o resultado
- **review** — audita uma rota, árvore de componentes ou repositório contra estas regras; a saída segue o Review Report de `../diretor/references/contract.md`
- **plan** — como chefe de arquitetura de front-end de um projeto novo; a saída segue o Department Plan do mesmo contrato

## Princípios centrais
1. Corrija por ordem de impacto: cascatas primeiro, depois tamanho do pacote, depois custo no servidor, depois re-renders, depois microotimizações. Corrigir re-render é esforço perdido enquanto a rota espera três requisições em sequência.
2. Servidor por padrão, cliente por exceção. Um Server Component não adiciona JavaScript de componente ao navegador; marque `"use client"` só na menor folha interativa.
3. Comece o trabalho cedo, espere tarde. Inicie requisições independentes ao mesmo tempo e resolva-as onde o dado é usado.
4. Meça antes de memoizar. Faça o profile ou veja o React Compiler primeiro; memoização manual é para pontos quentes comprovados.
5. Tudo que cruza a fronteira servidor/cliente é público. Props, argumentos de Server Actions e retornos são serializados e visíveis; trate como uma API.

## Fluxo de trabalho (build)
1. Leia o Project Profile e o `package.json`: versões de Next.js e React (regras sobre `use`, `Activity`, `after`, `proxy.ts` dependem delas), Tailwind/lib de UI, React Compiler ligado ou não (`next.config`), camada de dados (Prisma, fetch).
2. Para cada rota, desenhe as dependências de dados: o que precisa de quê. Independentes carregam em paralelo; dependentes são encadeados dentro de boundaries Suspense separados.
3. Decida a divisão servidor/cliente: liste cada parte interativa; todo o resto continua Server Component.
4. Escreva o acesso a dados numa camada só de servidor (`import 'server-only'`) que devolve DTOs mínimos; envolva leituras repetidas em `React.cache`.
5. Adicione UI de carregamento: `loading.tsx` para a rota inteira e `<Suspense>` perto do dado lento.
6. Confira o impacto no pacote de cada dependência nova (imports diretos, carregamento sob demanda para UI pesada ou rara).
7. Revise pontos quentes de re-render só onde o profile ou um atraso óbvio de digitação os mostrar.
8. Verifique: tamanhos na saída do `next build`, o painel Network (sem cadeias sequenciais) e o React DevTools Profiler na interação em questão.

## Regras
As regras numeradas abaixo são o contrato; `references/rules-catalog.md` traz a lista completa com trechos incorretos/corretos.

### Busca de dados e cascatas (impacto: crítico)
1. Nunca use `await` em requisições independentes uma depois da outra num Server Component; inicie-as juntas (`const a = getA(); const b = getB(); await Promise.all([a, b])`). Use `Promise.allSettled` quando uma falha não deve quebrar o resto.
2. Busque onde o dado é usado, não num pai que repassa só para evitar duplicatas: chamadas `fetch` idênticas na mesma renderização são memoizadas, e para chamadas de ORM envolva a função em `React.cache`.
3. Coloque `<Suspense fallback={...}>` em volta do componente mais lento em vez de dar await na página, para a estrutura chegar primeiro. Adicione `loading.tsx` para navegação. Não deixe leituras sem cache ou dependentes da requisição (`cookies()`, `headers()`) num layout sem boundary Suspense próprio, porque o layout passa a bloquear a navegação.
4. Quando uma requisição depende de dado anterior, encadeie-a dentro de um componente filho sob seu próprio Suspense; mantenha a primeira rápida ou em cache.
5. Faça preload quando souber que precisará do dado depois de uma etapa bloqueante: chame o carregador (deduplicado) sem `await` antes do trabalho bloqueante.
6. Verifique condições síncronas baratas antes de aguardar as remotas; mova o `await` para o ramo que o usa.
7. Em Route Handlers e Server Actions, inicie promises cedo e espere tarde; nunca busque dentro de laços um a um (agrupe com `Promise.all` ou uma consulta única com `IN`).
8. Em Client Components prefira uma biblioteca com deduplicação (SWR ou TanStack Query) a `useEffect + fetch`, ou passe uma promise do servidor e leia com `use()` sob Suspense.

### Server Components e a fronteira (impacto: alto)
9. Mantenha páginas, layouts e partes pesadas em dados como Server Components. Adicione `"use client"` só em arquivos que precisam de estado, efeitos, handlers de evento ou APIs do navegador; os imports e filhos renderizados diretamente por esse arquivo entram no pacote do cliente.
10. Passe Server Components para Client Components via `children`/props (slots) em vez de importá-los no arquivo cliente.
11. Passe aos Client Components só os campos que eles exibem, nunca linhas inteiras do banco nem objetos de usuário. Prefira DTOs de uma camada de acesso a dados.
12. Marque módulos só de servidor com `import 'server-only'` para que um import no cliente quebre o build; só variáveis `NEXT_PUBLIC_` chegam ao navegador.
13. Envolva widgets de terceiros só de cliente num pequeno arquivo `"use client"` seu; renderize providers de contexto o mais fundo possível na árvore e aceitando `children`.
14. Trate toda Server Action como um endpoint POST público: valide a entrada (Zod ou similar), reverifique autenticação e autorização (posse do recurso, não só "logado") dentro da action e devolva só o que a UI precisa. Verificação na página não protege a action.
15. Use `after()` (`next/server`) para trabalho que não bloqueia, como log ou analytics depois da resposta; é "melhor esforço", então envio de e-mail ou pagamento pertence a uma fila de jobs (`jobs-filas`).
16. Nunca mantenha estado mutável por requisição no escopo de módulo no servidor (é compartilhado entre requisições). Mantenha dados da requisição no escopo da função, em `React.cache` ou nas APIs de requisição.
17. Não dispare mutações nem grave cookies durante a renderização; use Server Actions ou Route Handlers.

### Tamanho do pacote (impacto: crítico)
18. Importe do arquivo ou subcaminho do pacote que você usa; evite barrel files e entradas que importam tudo. Para bibliotecas de ícones e utilitários com listas enormes de exports, adicione-as a `experimental.optimizePackageImports` (o Next.js já cobre `lucide-react`, `date-fns`, `recharts` e outros por padrão; confira a lista na documentação, a opção está marcada como experimental).
19. Carregue sob demanda (`next/dynamic`) Client Components pesados que não aparecem na primeira pintura (modais, gráficos, editores, mapas), e bibliotecas raramente usadas com `import()` na interação. Não faça lazy load de componentes pequenos ou sempre visíveis: cada um adiciona uma requisição.
20. `ssr: false` só é permitido em Client Components (não em Server Components) e serve para módulos que leem `window` ou `document` ao serem importados.
21. Carregue analytics, widgets de chat e logs depois da hidratação, nunca no caminho crítico; use as estratégias de `next/script` (`afterInteractive`, `lazyOnload`).
22. Faça preload do código na intenção (hover ou foco no gatilho) para UI que o usuário provavelmente abrirá em seguida.
23. Rode o analisador de pacote (`@next/bundle-analyzer`, ou o analisador embutido da sua versão do Next.js, se houver) antes e depois de adicionar uma dependência; defina um orçamento na revisão, por exemplo nenhuma dependência nova acima de 30 kB gzip sem motivo.

### Re-renders e estado (impacto: médio)
24. Derive valores durante a renderização; não espelhe props ou estado em estado extra sincronizado com `useEffect`. Reinicie estado com `key` em vez de efeito.
25. Coloque a lógica de interação em handlers de evento, não em efeitos que observam estado.
26. Mantenha o estado o mais baixo possível e divida contexto pela frequência de atualização, para que um valor que muda rápido não re-renderize consumidores não relacionados; assine booleanos derivados, não objetos brutos.
27. Use a forma funcional de `setState` quando o novo valor depende do antigo, e inicializador preguiçoso (`useState(() => caro())`) para valores iniciais custosos.
28. Use `startTransition` / `useDeferredValue` para atualizações não urgentes (filtrar listas grandes) e a digitação continuar responsiva.
29. Use refs para valores transitórios que não devem disparar renderização (posição de rolagem, timers, última posição do ponteiro).
30. Nunca defina um componente dentro de outro componente; ele remonta a cada renderização e perde o estado.
31. Memoização: com React Compiler ativo (estável; Next.js 15.3.1 ou superior), não adicione `useMemo`, `useCallback` ou `memo` por padrão; sem ele, adicione só onde o profiler mostrar custo, e mantenha dependências de efeito primitivas ou estáveis.
32. Use ternário (`cond ? <X/> : null`) em vez de `cond && <X/>` quando `cond` puder ser `0` ou string vazia.

### Renderização e detalhes de JavaScript (impacto: baixo a médio)
33. Virtualize ou use `content-visibility: auto` em listas longas; tire JSX estático e constantes de dentro dos componentes.
34. Evite piscada de hidratação em dados só de cliente (tema, idioma) com um pequeno script inline ou leitura de cookie no servidor, não com um efeito que muda a UI depois da pintura.
35. Monte um `Map`/`Set` para consultas repetidas, junte passadas encadeadas de `filter().map()` em caminhos quentes, use `toSorted()` em vez de mutar arrays ordenados e tire a criação de `RegExp` de dentro de laços. Faça isso só em código que realmente roda muito.
36. Use listeners passivos para scroll e toque, e deduplique listeners globais.

### Composição de componentes (impacto: alto para bibliotecas)
37. Não adicione uma prop booleana por variação (`isCompact`, `showFooter`, `withIcon`); exponha variantes explícitas ou componha partes (`Card`, `Card.Header`, `Card.Body`) que compartilham estado por contexto.
38. Prefira `children` a props do tipo `renderHeader`; faça do provider o único lugar que sabe como o estado é guardado e dê aos consumidores uma interface pequena (`state`, `actions`).
39. Em código React 19 use `ref` como prop em vez de `forwardRef`, e `use(Context)` onde simplificar; confira antes a versão do React do projeto.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Sem awaits sequenciais de requisições independentes em páginas, layouts ou actions | Ler as cadeias de `await` em `app/**`; o painel Network mostra requisições escalonadas | alta |
| 2 | Dado lento fica atrás de `<Suspense>` ou `loading.tsx`; layouts não bloqueiam em leituras sem cache | Grep de `cookies()`/`headers()`/fetches em `layout.tsx` | alta |
| 3 | `"use client"` está nas folhas, não em páginas ou layouts | Grep de `"use client"` em `page.tsx`, `layout.tsx`; listar arquivos cliente por tamanho | alta |
| 4 | Props de Client Components levam campos mínimos, sem linhas do banco nem segredos | Ler os tipos de props dos arquivos cliente que recebem dado do servidor | crítica se campos sensíveis, senão média |
| 5 | Código só de servidor importa `server-only`; nenhum segredo em `NEXT_PUBLIC_` | Grep de `server-only`, `NEXT_PUBLIC_` | crítica |
| 6 | Toda Server Action valida entrada e reverifica autorização dentro | Ler cada arquivo `"use server"` | crítica |
| 7 | Sem fetch em laços nem consultas por item em listas (N+1) | Ler os carregadores; logs de consulta | alta |
| 8 | Leituras repetidas na mesma requisição são deduplicadas (`React.cache` ou fetch memoizado) | Grep de chamadas duplicadas do mesmo carregador numa rota | média |
| 9 | Sem barrel files nem imports de biblioteca inteira para pacotes grandes | Grep de `from 'lodash'`, re-exports `index`; analisador de pacote | média |
| 10 | UI pesada fora da primeira pintura é carregada sob demanda; a pequena não | Grep de `next/dynamic`, tamanhos de chunk das rotas no `next build` | média |
| 11 | Scripts de terceiros carregam depois da hidratação | Grep de `<script`, estratégia de `next/script` | média |
| 12 | Sem estado derivado sincronizado com `useEffect` | Grep de `useEffect` chamando `setState` a partir de props | média |
| 13 | Sem componentes definidos dentro de componentes | Ler os arquivos de componentes | média |
| 14 | A memoização combina com a configuração do React Compiler e é justificada | Ver `reactCompiler` no config do Next; grep de `useMemo`/`memo` | baixa |
| 15 | Providers de contexto ficam baixos na árvore e divididos pela taxa de mudança | Ler providers nos layouts | baixa |
| 16 | Componentes com 3 ou mais props booleanas de variação foram refatorados | Grep de tipos de props com `is*`/`show*`/`with*` | baixa |
| 17 | `ssr: false` só dentro de Client Components | Grep de `ssr: false` | média |
| 18 | Sem estado mutável de requisição no escopo de módulo no servidor | Ler `let`/`Map` no escopo de módulo em arquivos de servidor | alta |
| 19 | Sem mutações nem escrita de cookie durante a renderização | Ler páginas e layouts | média |
| 20 | Saída do build revisada: JS de primeiro carregamento por rota dentro do orçamento | Tabela do `next build`; analisador | média |

## Plano: o que este departamento entrega
- **foundation:** convenções de layout do App Router (`app/`, `components/`, `data/` para a camada de dados só de servidor), a regra servidor/cliente escrita nas notas de contribuição do repositório, `server-only` e um padrão de DTO, regras de lint (`eslint-config-next`, plugin `react-hooks`, lint do React Compiler se usado), `loading.tsx` base e error boundaries.
- **mvp:** streaming com Suspense nas rotas lentas, analisador de pacote no CI com orçamento de primeiro carregamento, carregamento sob demanda para gráficos, editores e modais, uma escolha validada de busca no cliente (SWR ou TanStack Query) para painéis ao vivo.
- **growth:** profiling das interações mais pesadas, estratégia de cache (veja a documentação de caching do Next.js da sua versão), limpeza de composição da biblioteca de componentes compartilhada, orçamentos de desempenho aplicados na revisão.

Decisões que o usuário normalmente precisa tomar: React Compiler ligado ou não (recomendo ligado para código novo quando o lint passar); SWR ou TanStack Query para dados no cliente; camada de acesso a dados ou chamadas diretas ao ORM nos componentes (recomendo camada só de servidor para um sistema de clínica com dados de pacientes); quão rígido é o orçamento de pacote. Depende de `design-ui` (componentes e estados de carregamento), `shadcn` (primitivos de UI), `seguranca` (autorização nas actions), `performance` (medição), `auth`.

## Anti-padrões
- `"use client"` no topo do `page.tsx` "para funcionar"; extraia a folha interativa.
- `useEffect(() => { fetch(...) }, [])` para dado que o servidor poderia renderizar; busque no servidor ou use uma biblioteca com deduplicação.
- Passar um objeto `patient` inteiro para um Client Component que mostra só o nome; passe `{ name }`.
- `useMemo` e `useCallback` em todo lugar com dependências erradas; remova ou confie no compilador.
- Um único contexto global com tudo; divida ou deixe o estado perto de quem usa.
- Re-exports `index.ts` (barrel) de um conjunto grande de ícones importado num layout.
- Server Action protegida só por esconder o botão.
- Aguardar autenticação, depois permissões, depois dados em fila quando dois deles são independentes.

## Handoffs
- Para `design-ui`: estados de carregamento, vazio e erro de cada boundary Suspense; desenho de skeletons.
- Para `shadcn`: quais primitivos são client components e como se compõem em páginas de servidor.
- Para `performance`: rotas e interações a medir com Lighthouse ou traces; esta skill dá as correções no nível do código.
- Para `seguranca` e `auth`: revisão de autorização de Server Actions e da camada de dados.
- Para `testar-webapp`: fluxos críticos a cobrir depois de uma refatoração.
- De `modelar-banco` e `api-design`: formatos de consulta e DTOs que a camada de dados expõe.

## Fontes
- [Next.js docs: Fetching data](https://nextjs.org/docs/app/getting-started/fetching-data) — busca paralela e sequencial, streaming com Suspense e `loading.js`, `React.cache`, preload, `use()` com promises.
- [Next.js docs: Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components) — fronteira `"use client"` e impacto no pacote, props mínimas, slots com children, providers, `server-only`.
- [Next.js docs: Lazy loading](https://nextjs.org/docs/app/guides/lazy-loading) — `next/dynamic`, restrições de `ssr: false`, carregar na interação, preload na intenção.
- [Next.js docs: Data security](https://nextjs.org/docs/app/guides/data-security) — camada de acesso a dados, DTOs, authn/authz em Server Actions, valores de retorno, lista de auditoria.
- [Next.js docs: after](https://nextjs.org/docs/app/api-reference/functions/after) — trabalho sem bloqueio, durabilidade de melhor esforço, estável desde a v15.1.0.
- [Next.js docs: optimizePackageImports](https://nextjs.org/docs/app/api-reference/config/next-config-js/optimizePackageImports) — opção marcada como experimental, lista padrão de pacotes otimizados.
- [React docs: React Compiler introduction](https://react.dev/learn/react-compiler/introduction) — memoização automática, status estável, orientação sobre memoização manual, Next.js 15.3.1 ou superior.
- [vercel-labs/agent-skills react-best-practices e composition-patterns](https://github.com/vercel-labs/agent-skills) — só como ideia, sem arquivo de licença no clone local (`/home/claude/novos/vercel-labs_agent-skills`); a lista de categorias e os temas das regras serviram de checklist de ideias, todo o texto foi escrito com palavras próprias e os fatos vêm da documentação do Next.js e do React acima.

---

# Referência: `references/rules-catalog.md` (catálogo de regras com código incorreto e correto)

Leia quando precisar do formato de código por trás de uma regra numerada de `SKILL.md`. Todos os trechos são originais, escritos para o App Router do Next.js (TypeScript). Os fatos vêm da documentação do Next.js e do React listada nas Fontes; a lista de temas foi inspirada no repositório público de agent-skills da Vercel (só ideia, sem licença).

## 1. Cascatas

### Requisições independentes em paralelo (regra 1)
```tsx
// Incorreto: a segunda requisição espera a primeira
const patient = await getPatient(id)
const visits = await getVisits(id)

// Correto: as duas começam agora
const patientP = getPatient(id)
const visitsP = getVisits(id)
const [patient, visits] = await Promise.all([patientP, visitsP])
```
Se uma falha não deve descartar a outra, use `Promise.allSettled`.

### Transmitir a parte lenta (regra 3)
```tsx
// Incorreto: a página inteira espera o relatório
export default async function Page() {
  const report = await getReport()
  return <><Header /><Report data={report} /></>
}

// Correto: o Header chega primeiro, o relatório preenche seu espaço
export default function Page() {
  return (
    <>
      <Header />
      <Suspense fallback={<ReportSkeleton />}>
        <Report />   {/* Server Component async que dá await em getReport() lá dentro */}
      </Suspense>
    </>
  )
}
```

### Dependência encadeada em boundary próprio (regra 4)
```tsx
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const patient = await getPatient(id)          // primeiro, rápido, cacheável
  return (
    <>
      <h1>{patient.name}</h1>
      <Suspense fallback={<Skeleton />}>
        <Appointments patientId={patient.id} /> {/* busca depois de ter o id */}
      </Suspense>
    </>
  )
}
```

### Preload (regra 5)
```tsx
export const preload = (id: string) => { void getItem(id) }   // getItem deduplicado por memoização do fetch ou React.cache
// página: preload(id); const ok = await checkAvailable(id); return ok ? <Item id={id} /> : null
```

### Checagem barata primeiro, await no ramo (regra 6)
```tsx
// Incorreto
const flag = await getFlag('new-agenda')
if (!user.isStaff) return <Old />
// Correto
if (!user.isStaff) return <Old />
const flag = await getFlag('new-agenda')
```

### Sem fetch em laço (regra 7)
```ts
// Incorreto: N consultas
for (const id of ids) rows.push(await db.patient.findUnique({ where: { id } }))
// Correto: uma consulta
const rows = await db.patient.findMany({ where: { id: { in: ids } } })
```

### Promise para um Client Component (regra 8)
Servidor: `const posts = getPosts()` (sem `await`), renderize `<Suspense><Posts posts={posts} /></Suspense>`. Cliente: `'use client'` e `const all = use(posts)`.

## 2. Fronteira servidor e cliente

### Folha cliente estreita (regra 9)
Mantenha o layout como Server Component; extraia `SearchBox` (`'use client'`) e renderize dentro. Só o `SearchBox` e o que ele importa vão para o navegador.

### Slots por children (regra 10)
```tsx
// modal.tsx
'use client'
export function Modal({ children }: { children: React.ReactNode }) { /* estado de aberto/fechado */ }
// page.tsx (servidor)
<Modal><PatientSummary id={id} /></Modal>   // PatientSummary continua Server Component
```

### Props mínimas (regra 11)
```tsx
// Incorreto: a linha toda, com campos que a UI nunca mostra
<ProfileCard user={userRow} />
// Correto
<ProfileCard name={user.name} avatarUrl={user.avatarUrl} />
```

### Camada de dados só de servidor (regras 12, 14)
```ts
// data/patients.ts
import 'server-only'
import { cache } from 'react'
export const getPatientDTO = cache(async (id: string) => {
  const session = await requireSession()           // authn
  const p = await db.patient.findFirst({ where: { id, clinicId: session.clinicId } }) // authz por escopo
  if (!p) return null
  return { id: p.id, name: p.name }                // DTO, sem CPF a menos que necessário
})
```

### Server Action (regra 14)
```ts
'use server'
import { z } from 'zod'
const Input = z.object({ id: z.string().uuid() })
export async function archivePatient(raw: unknown) {
  const { id } = Input.parse(raw)
  const session = await requireSession()
  await assertCan(session, 'patient:archive', id)   // posse/papel, não só "logado"
  await archive(id)
  return { ok: true }                               // não a linha bruta
}
```

### after() (regra 15)
Chame `after(() => log(...))` dentro de uma Server Function ou Route Handler; leia `cookies()` e `headers()` dentro do callback só nesses dois lugares, mas leia antes da chamada em Server Components. Só melhor esforço.

## 3. Pacote

### Imports diretos (regra 18)
```ts
// Incorreto: puxa um barrel com centenas de módulos
import { Calendar } from '@/components'
// Correto
import { Calendar } from '@/components/calendar'
```
Para um pacote com lista grande de exports, adicione-o a `experimental.optimizePackageImports` no `next.config.ts` e confira o tamanho do build.

### Carregamento sob demanda (regras 19, 20, 22)
```tsx
'use client'
const Chart = dynamic(() => import('./chart'), { loading: () => <ChartSkeleton /> })
const load = () => import('./reply-box')
const ReplyBox = dynamic(load)
// <button onMouseEnter={load} onFocus={load} onClick={() => startTransition(() => setOpen(true))}>
```

### Scripts de terceiros (regra 21)
Use `<Script src="..." strategy="afterInteractive" />` (ou `lazyOnload` para widgets de chat) de `next/script`; nunca um `<script>` bloqueante no head para analytics.

## 4. Re-renders

### Derive, não sincronize (regra 24)
```tsx
// Incorreto
const [full, setFull] = useState('')
useEffect(() => setFull(first + ' ' + last), [first, last])
// Correto
const full = first + ' ' + last
```
Reinicie um formulário quando o registro mudar com `<Form key={record.id} />`.

### Handler de evento, não efeito (regra 25)
Envie, navegue ou registre log dentro do handler `onClick` ou `onSubmit` em vez de marcar uma flag e reagir a ela num `useEffect`.

### Atualização funcional e inicialização preguiçosa (regra 27)
`setCount(c => c + 1)`; `useState(() => parseBigJson(raw))`.

### Transição para trabalho não urgente (regra 28)
`const deferred = useDeferredValue(query)` e filtre a lista grande com `deferred`; ou `startTransition(() => setFilter(v))` enquanto o estado do campo atualiza na hora.

### Componentes definidos dentro de componentes (regra 30)
```tsx
// Incorreto: Row é um tipo novo a cada renderização, então remonta
function Table() { const Row = () => <tr/>; return <Row/> }
// Correto: defina Row no nível do módulo e passe props
```

### Renderização condicional (regra 32)
`{items.length ? <List/> : null}` ou `{items.length > 0 && <List/>}`, nunca `{items.length && <List/>}` (renderiza `0`).

## 5. Composição

### Variantes em vez de booleanos (regra 37)
```tsx
// Incorreto
<Panel isCompact showFooter withIcon isDestructive />
// Correto
<DestructivePanel>
  <Panel.Header icon={<Trash />}>Remove</Panel.Header>
  <Panel.Body>...</Panel.Body>
  <Panel.Footer>...</Panel.Footer>
</DestructivePanel>
```

### O provider é dono da forma do estado (regra 38)
Defina um valor de contexto `{ state, actions, meta }`. O provider decide se o estado vem de `useState`, de um cache no servidor ou de uma store; os consumidores só leem a interface, então a implementação é trocável.

## 6. Medição
- `next build` imprime a tabela de rotas com o JS de primeiro carregamento: registre por release.
- React DevTools Profiler: grave a interação exata, procure componentes que renderizam de novo com props inalteradas.
- Chrome DevTools Performance e Network: confirme que a cadeia de requisições é paralela; Lighthouse para checagens parecidas com campo (veja `performance`).
