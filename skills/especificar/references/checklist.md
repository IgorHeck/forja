# Template: checklists/<topic>.md

A checklist here tests the quality of the **requirements and scenarios** (are they complete, clear, consistent, measurable, testable?), not whether the code works. It is the "unit test of the spec". Reviewer-owned: `[x]` means the quality criterion is satisfied, not that code is done. Save it as `forja/changes/<name>/checklists/<topic>.md` when the area is risky (privacy, payments, accessibility, tenants, public API); `impacto` and `verificar` may read it.

````markdown
# Checklist de <tema>: <nome da mudança>

**Objetivo**: <o que esta lista cobre, por exemplo requisitos de segurança, acessibilidade, retenção de dados>
**Criada em**: <AAAA-MM-DD>   **Mudança**: forja/changes/<name>/

## Completude
- [ ] CHK001 Há requisito para cada papel de usuário citado na proposta? [proposal]
- [ ] CHK002 Estados de erro e de vazio estão especificados em cenários? [Lacuna]

## Clareza
- [ ] CHK003 Todo adjetivo ("rápido", "seguro") virou número ou regra? [Ambiguidade]
- [ ] CHK004 Cada requisito tem um único comportamento e um único SHALL/MUST? [Requirement]

## Consistência
- [ ] CHK005 Dois requisitos concordam sobre quem pode cancelar a consulta? [Conflito]
- [ ] CHK006 Os deltas MODIFIED trazem o bloco inteiro e batem com forja/specs? [Delta]

## Testabilidade dos cenários
- [ ] CHK007 Cada cenário tem gatilho (WHEN/GIVEN) e resultado observável (THEN)? [Scenario]
- [ ] CHK008 Cada cenário poderia virar um teste automatizado sem conhecer a implementação? [Scenario]

## Cobertura
- [ ] CHK009 Edições concorrentes, repetição de pedido e falha parcial têm cenário? [Borda]
- [ ] CHK010 Existe cenário para o caso que mais incomodaria se quebrasse? [Risco]

## Não funcionais e conformidade
- [ ] CHK011 Desempenho, disponibilidade e privacidade têm número ou regra? [NFR]
- [ ] CHK012 Prazos de retenção e base legal estão citados de fonte oficial ou marcados como abertos? [Legal]

## Notas
- Marque `[x]` só depois de a revisão confirmar o critério; deixe itens abertos ligados à pergunta de esclarecimento.
````

Good items ask "Is X specified?" ("Os prazos de retenção de dados do paciente estão definidos?"). Bad items test the implementation ("O botão funciona?"). Typical topics for a clinic SaaS: privacy and LGPD, security, accessibility, performance, integrations, data lifecycle, tenant isolation.
