# Rules catalog: patterns with incorrect and correct code

Read when you need the code shape behind a numbered rule in `../SKILL.md`. All snippets are original, written for the Next.js App Router (TypeScript). Facts come from the Next.js and React documentation listed in Sources of `SKILL.md`; the topic list was inspired by Vercel's public agent-skills repository (idea only, no licence).

## 1. Waterfalls

### Parallel independent requests (rule 1)
```tsx
// Incorrect: second request waits for the first
const patient = await getPatient(id)
const visits = await getVisits(id)

// Correct: both start now
const patientP = getPatient(id)
const visitsP = getVisits(id)
const [patient, visits] = await Promise.all([patientP, visitsP])
```
If one failure must not discard the other, use `Promise.allSettled`.

### Stream the slow part (rule 3)
```tsx
// Incorrect: the whole page waits for the report
export default async function Page() {
  const report = await getReport()
  return <><Header /><Report data={report} /></>
}

// Correct: Header streams first, the report fills its slot
export default function Page() {
  return (
    <>
      <Header />
      <Suspense fallback={<ReportSkeleton />}>
        <Report />   {/* async Server Component that awaits getReport() inside */}
      </Suspense>
    </>
  )
}
```

### Chained dependency in its own boundary (rule 4)
```tsx
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const patient = await getPatient(id)          // first, fast, cacheable
  return (
    <>
      <h1>{patient.name}</h1>
      <Suspense fallback={<Skeleton />}>
        <Appointments patientId={patient.id} /> {/* fetches after it has the id */}
      </Suspense>
    </>
  )
}
```

### Preload (rule 5)
```tsx
export const preload = (id: string) => { void getItem(id) }   // getItem deduplicated by fetch memoization or React.cache
// page: preload(id); const ok = await checkAvailable(id); return ok ? <Item id={id} /> : null
```

### Cheap check first, await in the branch (rule 6)
```tsx
// Incorrect
const flag = await getFlag('new-agenda')
if (!user.isStaff) return <Old />
// Correct
if (!user.isStaff) return <Old />
const flag = await getFlag('new-agenda')
```

### No fetch in a loop (rule 7)
```ts
// Incorrect: N queries
for (const id of ids) rows.push(await db.patient.findUnique({ where: { id } }))
// Correct: one query
const rows = await db.patient.findMany({ where: { id: { in: ids } } })
```

### Promise to a Client Component (rule 8)
Server: `const posts = getPosts()` (no `await`), render `<Suspense><Posts posts={posts} /></Suspense>`. Client: `'use client'` and `const all = use(posts)`.

## 2. Server and client boundary

### Narrow client leaf (rule 9)
Keep the layout a Server Component; extract `SearchBox` (`'use client'`) and render it inside. Only `SearchBox` and what it imports are sent to the browser.

### Slots through children (rule 10)
```tsx
// modal.tsx
'use client'
export function Modal({ children }: { children: React.ReactNode }) { /* state for open/close */ }
// page.tsx (server)
<Modal><PatientSummary id={id} /></Modal>   // PatientSummary stays a Server Component
```

### Minimal props (rule 11)
```tsx
// Incorrect: the whole row, including fields the UI never shows
<ProfileCard user={userRow} />
// Correct
<ProfileCard name={user.name} avatarUrl={user.avatarUrl} />
```

### Server-only data layer (rules 12, 14)
```ts
// data/patients.ts
import 'server-only'
import { cache } from 'react'
export const getPatientDTO = cache(async (id: string) => {
  const session = await requireSession()           // authn
  const p = await db.patient.findFirst({ where: { id, clinicId: session.clinicId } }) // authz by scope
  if (!p) return null
  return { id: p.id, name: p.name }                // DTO, no CPF unless needed
})
```

### Server Action (rule 14)
```ts
'use server'
import { z } from 'zod'
const Input = z.object({ id: z.string().uuid() })
export async function archivePatient(raw: unknown) {
  const { id } = Input.parse(raw)
  const session = await requireSession()
  await assertCan(session, 'patient:archive', id)   // ownership/role, not only "logged in"
  await archive(id)
  return { ok: true }                               // not the raw row
}
```

### after() (rule 15)
Call `after(() => log(...))` inside a Server Function or Route Handler; read `cookies()` and `headers()` inside the callback only in those two places, but read them before the call in Server Components. Best-effort only.

## 3. Bundle

### Direct imports (rule 18)
```ts
// Incorrect: pulls a barrel with hundreds of modules
import { Calendar } from '@/components'
// Correct
import { Calendar } from '@/components/calendar'
```
For a package with a large export list, add it to `experimental.optimizePackageImports` in `next.config.ts` and check the build size.

### Lazy loading (rules 19, 20, 22)
```tsx
'use client'
const Chart = dynamic(() => import('./chart'), { loading: () => <ChartSkeleton /> })
const load = () => import('./reply-box')
const ReplyBox = dynamic(load)
// <button onMouseEnter={load} onFocus={load} onClick={() => startTransition(() => setOpen(true))}>
```

### Third-party scripts (rule 21)
Use `<Script src="..." strategy="afterInteractive" />` (or `lazyOnload` for chat widgets) from `next/script`; never a blocking `<script>` in the head for analytics.

## 4. Re-renders

### Derive, do not sync (rule 24)
```tsx
// Incorrect
const [full, setFull] = useState('')
useEffect(() => setFull(first + ' ' + last), [first, last])
// Correct
const full = first + ' ' + last
```
Reset a form when the record changes with `<Form key={record.id} />`.

### Event handler, not effect (rule 25)
Submit, navigate or log inside the `onClick` or `onSubmit` handler instead of setting a flag and reacting to it in `useEffect`.

### Functional update and lazy init (rule 27)
`setCount(c => c + 1)`; `useState(() => parseBigJson(raw))`.

### Transition for non-urgent work (rule 28)
`const deferred = useDeferredValue(query)` and filter the big list with `deferred`; or `startTransition(() => setFilter(v))` while the input state updates immediately.

### Components defined inside components (rule 30)
```tsx
// Incorrect: Row is a new type every render, so it remounts
function Table() { const Row = () => <tr/>; return <Row/> }
// Correct: define Row at module level and pass props
```

### Conditional rendering (rule 32)
`{items.length ? <List/> : null}` or `{items.length > 0 && <List/>}`, never `{items.length && <List/>}` (renders `0`).

## 5. Composition

### Variants instead of booleans (rule 37)
```tsx
// Incorrect
<Panel isCompact showFooter withIcon isDestructive />
// Correct
<DestructivePanel>
  <Panel.Header icon={<Trash />}>Remove</Panel.Header>
  <Panel.Body>...</Panel.Body>
  <Panel.Footer>...</Panel.Footer>
</DestructivePanel>
```

### Provider owns the state shape (rule 38)
Define a context value `{ state, actions, meta }`. The provider decides whether state comes from `useState`, a server cache or a store; consumers only read the interface, so the implementation is swappable.

## 6. Measuring
- `next build` prints the route table with first-load JS: record it per release.
- React DevTools Profiler: record the exact interaction, look for components that re-render with unchanged props.
- Chrome DevTools Performance and Network: confirm the request chain is parallel; Lighthouse for field-like checks (see `performance`).
