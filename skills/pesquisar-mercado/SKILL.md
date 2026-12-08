---
name: pesquisar-mercado
description: "Researches the market before building: competitors, pricing, positioning, differentiation, jobs-to-be-done and honest TAM/SAM/SOM sizing, with every claim cited and marked as fact, estimate or assumption. Produces a market brief and a competitor matrix. Use when validating an idea, entering a segment, choosing a niche or pricing, or auditing whether an existing product's market claims are backed. Triggers: pesquisar mercado, análise de concorrentes, concorrência, tamanho de mercado, TAM SAM SOM, posicionamento, precificação de mercado, diferencial, market research, competitor analysis, competitive landscape, market sizing, positioning, pricing research. Not for: user interviews and journeys (jornadas-usuario), scope of the first release (definir-mvp), ordering the backlog (priorizar)."
license: MIT
metadata:
  department: produto
  argument-hint: "[review|plan] <market, product idea or segment>"
  forja-version: "0.2.0"
---

# Market research

This department answers "should we build this, for whom, and why would they pick us?" before any code exists. It guarantees a short market brief in which every number has a source and a method, every claim is labelled fact, estimate or assumption, and the differentiation is stated against named alternatives, including "do nothing" and spreadsheets.

## When to use
- Validating a product idea or a new feature area before committing build time.
- Choosing a niche, a pricing model or a positioning statement.
- Preparing the market section of a product brief (feeds `definir-mvp`).
- Auditing an existing product whose docs claim a market size or "no competitors".

**Not for:** talking to users and mapping their steps (`jornadas-usuario`); deciding what goes into version 1 (`definir-mvp`); ordering work (`priorizar`); legal or regulatory analysis (the `brasil` and `seguranca-conformidade` departments).

## Modes
- **build** — produces `docs/product/market-brief.md` (template below) plus a competitor matrix and a list of assumptions to validate.
- **review** — audits the market claims in an existing product's artifacts (docs/, README, pitch, roadmap, issues) and how the code reflects them; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of market research for a new project; output follows the Department Plan in the same contract

## Core principles
1. **Evidence has a grade.** Label every statement `FACT` (cited, dated), `ESTIMATE` (derived, method shown) or `ASSUMPTION` (needs a test). A brief that mixes them silently is worse than none.
2. **Bottom-up beats top-down.** "1% of a huge market" is not an argument; count reachable customers times realistic price.
3. **Competition is whatever the customer does today.** Spreadsheets, paper, WhatsApp and a generalist tool count as competitors.
4. **Research ends in a decision.** Each finding must change something: go/no-go, segment, price, or a feature to build or skip.
5. **Time-box it.** Default budget: 1 day for a first brief, 3 days for a funded decision. Stop when new sources only repeat old ones.

## Workflow (build)
1. **Frame the question.** Write one sentence: "Who has which problem, and what do they use now?" Result: a research question and a decision it will inform.
2. **Read the profile and existing docs** (`docs/`, README, pitch). Do not re-ask what the Project Profile already answers.
3. **List alternatives in three tiers:** direct (same job, same buyer), indirect (different product, same job), substitutes (spreadsheet, paper, in-house). Confirm with customer conversations when possible. Result: 5–10 named alternatives.
4. **Profile each alternative:** target customer, core features, pricing and plans, channels, claimed strengths, weaknesses seen in reviews, date checked. Take pricing from the vendor's public page; if hidden ("fale com vendas"), record `not public`, never guess.
5. **Capture jobs-to-be-done** for the target segment: situation, motivation, outcome, in solution-free wording ("keep the agenda full without double bookings"), plus the current workaround and what it costs.
6. **Size the market** (see Rules, sizing). Show the formula and both inputs and sources.
7. **Position:** write the positioning statement (for / who / our product is / unlike / because) and 2–3 differentiators that a competitor cannot copy in a month.
8. **List assumptions** ranked by risk and cost to test, each with the cheapest test (interview, landing page, price test).
9. **Write the brief**, with a one-paragraph recommendation at the top and the sources list at the bottom.

## Rules
### Evidence and sources
1. Cite every external fact with URL and access date; prefer primary sources (company pages, regulators, statistical offices such as IBGE, industry bodies, official filings) over blog summaries.
2. Never present a vendor's own marketing number (customers served, "market leader") as neutral fact; tag it `claimed by <vendor>`.
3. Check the methodology of any third-party market-size figure before reuse; if the method is hidden, tag it `ESTIMATE, method unknown` and do not use it as an input.
4. Record the date of every price and feature observation; pricing pages change, and entries older than 6 months are stale.
5. Never invent competitors, quotes, customers or statistics; if data is missing, write `unknown` and say how to get it.
6. Record contradictions between sources instead of picking silently.

### Competitor matrix
1. Use the same rows for every competitor: target customer, core jobs covered, 5–8 decisive features (yes / partial / no / unknown), price entry point and billing unit (per user, per professional, per unit), free tier or trial, integrations, channels, evidence links.
2. Choose features by what customers decide on, not by what is easy to compare; include one feature only you plan to do better.
3. Add a "weakness evidence" column with review quotes (short, attributed) or support-forum links.
4. Tier competitors by overlap in customer and job (Tier 1 closest). Analyse Tier 1 in depth and Tier 3 in one line.
5. Refresh the matrix at least once per quarter.

### Market sizing (TAM / SAM / SOM)
1. Define the three terms in the brief: TAM = total demand for the category; SAM = the part reachable with your product, geography and channel; SOM = what you can realistically win in a stated horizon (3 years default).
2. Always compute bottom-up as the primary figure: `reachable customers x adoption rate x annual price`. Example: practices in the target specialty and city list x share that will switch x yearly price.
3. Use top-down only as a sanity check; a top-down number alone is `ESTIMATE, weak`.
4. Show a low / base / high range, never a single figure; vary the least certain input (usually adoption and price).
5. State the unit (BRL per year, per account) and the year of the data.
6. Never claim SOM as a percentage of TAM without a path (channel, sales capacity, churn) to reach it.
7. For a niche product, say plainly if the market is small but sufficient (for example a profitable solo or small-team business); size to the decision, not to an investor slide.

### Positioning and pricing
1. Write the positioning statement in one sentence and test it against each Tier 1 competitor: if they could say the same, it is not a differentiator.
2. Prefer differentiation on a segment, a workflow or a regional constraint (for Brazil: TISS, NFS-e, WhatsApp, LGPD, PIX) over feature count.
3. Record competitor price anchors and propose 2–3 price hypotheses with the test for each; never fix the price from research alone.
4. Separate "who pays" from "who uses" (clinic owner vs doctor vs reception).

### Output hygiene
1. Keep the brief to 2–4 pages; put raw notes in an appendix or `docs/product/research/`.
2. Open with the recommendation (go / go narrower / no-go / need more evidence) and the three facts that drive it.
3. End with the assumptions table and next experiments.

### Interviews and primary evidence
1. Prefer 5–10 short conversations with real target users over more desk research once the desk work stops adding new information.
2. Ask about the last time the problem happened, what they did, what it cost and what they tried; do not ask whether they would buy.
3. Interview customers who switched between products, and those who stayed with a spreadsheet; they explain real decision criteria.
4. Store notes without personal identifiers beyond what the person agreed to, and say so in the brief.
5. Treat a stated intention to pay as weak evidence; a deposit, a pilot or a signed letter of intent is stronger.

### Brief template
```markdown
# Market brief: <product>  (date, author)
## Recommendation  (go | go narrower | no-go | need evidence) + 3 driving facts
## Question and decision this informs
## Customer and jobs  (segment, jobs, current workaround, evidence grade)
## Alternatives  (matrix: tier, target, features, price + date, source)
## Market size  (bottom-up formula, low/base/high, top-down check, sources)
## Positioning and differentiation  (statement, 2-3 differentiators, price hypotheses)
## Assumptions to validate  (assumption, risk, cheapest test, owner)
## Sources  (url, date accessed, grade)
```

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | A written market brief or equivalent exists | look in `docs/`, README, wiki for competitors and market sections | medium |
| 2 | Competitors are named, including substitutes (spreadsheet, paper) | read the competitor section; count named alternatives | medium |
| 3 | Claims such as "no competitors" or "market leader" are absent or proven | grep docs and pitch for these phrases | high |
| 4 | Every number has a source and date | scan for figures without a link | medium |
| 5 | Facts, estimates and assumptions are labelled | look for labels or an assumptions list | medium |
| 6 | Market size is bottom-up with a range | find the formula and inputs | medium |
| 7 | TAM is not used as the revenue forecast | check financial or pitch docs | high |
| 8 | Pricing of competitors is recorded with dates and within 6 months | read matrix dates | low |
| 9 | Differentiation is stated and not copyable in a month | read positioning; compare with Tier 1 | medium |
| 10 | The target segment and the payer are identified | read the customer section | high |
| 11 | Jobs and current workaround are recorded from evidence, not invented | check for interview notes or links | medium |
| 12 | Code and roadmap reflect the differentiator (features exist or are scheduled) | map each differentiator to a module, issue or roadmap item | high |
| 13 | A decision followed from the research (segment chosen, features cut, price set) | compare brief with MVP scope and pricing page | medium |
| 14 | The brief was refreshed in the last 6 months | file dates, git log of the doc | low |
| 15 | Regional constraints (LGPD, TISS, NFS-e, regulators) were checked against sources | search for them in the brief | high where regulated |

## Plan: what this department delivers
- **foundation:** research question, alternatives list, jobs for the primary segment, bottom-up sizing with range, assumptions table. Acceptance: a go / narrow / no-go decision is recorded.
- **mvp:** full competitor matrix (Tier 1 in depth), positioning statement, 2–3 price hypotheses with tests, first 5–10 customer conversations summarised.
- **growth:** quarterly matrix refresh, win/loss notes, price experiments results, segment expansion sizing.
- **Decisions the user must make:** primary segment (specialty and size), who pays, price model (per professional vs per clinic), time-box. Recommend the narrowest segment you can reach personally.
- **Dependencies:** receives constraints from the `brasil` and `seguranca-conformidade` departments; provides segment, jobs and risks to `definir-mvp`, `jornadas-usuario`, `priorizar`.

## Anti-patterns
- "1% of a US$ X billion market": replace with a bottom-up count of reachable customers.
- Copying a competitor's feature list as the plan: pick the decisive features and a differentiator instead.
- Declaring "no competitors": list substitutes and the status quo.
- Treating one review site ranking as market share: it measures reviews, not customers.
- Research without a decision: state the decision first.
- Undated prices and screenshots: always record the date.
- Reusing last year's brief without re-dating the prices.
- Quoting a market report without checking its method.

## Handoffs
- Receives real customer voice later from `feedback-clientes` to refresh the brief.
- Feeds `definir-mvp` with segment, jobs, risks and positioning.
- Feeds `jornadas-usuario` with persona hypotheses and workarounds.
- Feeds `priorizar` with differentiators and table-stakes features (Kano must-be).
- Receives legal and sector constraints from the `brasil` and `seguranca-conformidade` departments.

## Sources
- [Atlassian: Competitive analysis guide](https://www.atlassian.com/teams/marketing/guide/competitive-analysis) — steps, three-tier competitor list, what to compare, refresh each quarter, customer interviews and review sites as sources.
- [TechCrunch: How to calculate your startup's TAM, SAM and SOM](https://techcrunch.com/2022/03/09/how-to-calculate-your-startups-tam-sam-and-som/) — definitions, top-down vs bottom-up, pitfalls (inflated estimates, unverified figures).
- [Strategyn: Jobs to be Done](https://strategyn.com/jobs-to-be-done/) — solution-free job statements, job map, desired outcomes.
- [NN/g: Personas vs. Jobs-to-Be-Done](https://www.nngroup.com/articles/personas-jobs-be-done/) — how jobs and personas complement each other.
- [Atlassian: Product brief](https://www.atlassian.com/agile/product-management/product-brief) — evidence, assumptions and open questions in a brief.
