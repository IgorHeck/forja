> Versão para leitura humana. A skill em si é o arquivo em inglês `skills/notas-cliente/SKILL.md`; este arquivo não é carregado pelo Claude.

# Notas de versão para o cliente

Este departamento conta aos clientes, na linguagem deles, o que mudou e por que isso ajuda, sem vazar detalhes internos nem vulnerabilidades ainda não corrigidas. Garante um canal de "novidades" consistente, curto, fácil de ler, com o benefício em primeiro lugar, ligado ao conteúdo de ajuda e independente do changelog dos desenvolvedores.

## Quando usar
- Uma versão, uma melhoria relevante ou uma correção que os clientes perceberam.
- Montar o "O que há de novo" dentro do app, a página pública de novidades ou um resumo mensal por e-mail.
- Transformar o CHANGELOG técnico ou uma lista de PRs integrados em texto para o cliente.
- Revisar notas existentes quanto a jargão, benefícios ausentes e divulgações arriscadas.
- Planejar a comunicação de uma mudança incompatível, descontinuação ou mudança de preço.

**Não é para:** o changelog técnico, convenção de commits e versionamento (`github`, release-please); artigos de como fazer e documentação completa (`documentar`); tratamento de vulnerabilidades e avisos (`seguranca`); respostas individuais a solicitantes (`feedback-clientes`); lançamentos e campanhas de marketing.

## Modos
- **build** — produz o texto da nota de versão (PT-BR por padrão), a página ou entrada in-app, o resumo por e-mail e o checklist de links e materiais.
- **review** — audita a comunicação de releases de um sistema existente; a saída segue o Review Report de `../diretor/references/contract.md`
- **plan** — como chefe de comunicação de releases num projeto novo; a saída segue o Department Plan do mesmo contrato

## Princípios centrais
1. **Dois changelogs, dois públicos.** O arquivo CHANGELOG é para desenvolvedores e é gerado; as notas do cliente são escritas por uma pessoa para os usuários.
2. **Diga o que o usuário agora pode fazer, não o que mudamos.** "A recepção pode ver a lista de espera" vale mais que "Adicionado componente WaitlistView".
3. **Curto e fácil de passar o olho.** As pessoas leem na diagonal; uma frase por item, detalhes a um clique.
4. **Honesto e seguro.** Nunca prometa datas, nunca esconda uma mudança incompatível, nunca divulgue uma vulnerabilidade antes de a correção sair.
5. **Mostre, depois explique.** Um print ou GIF curto do novo fluxo substitui um parágrafo.

## Fluxo de trabalho (build)
1. **Reúna as entradas:** as propostas das mudanças arquivadas (`forja/changes/arquivo/*/proposal.md`, seções "Por quê" e "O que muda"), PRs integrados, a seção gerada do CHANGELOG, flags que chegaram a 100 %, itens de feedback vinculados e seus solicitantes.
2. **Filtre pelo impacto no cliente** (regras 1-5): mantenha só mudanças que o usuário percebe; descarte refatorações, dependências, ferramentas internas e qualquer coisa sensível para segurança.
3. **Agrupe e ordene** (regras 6-9) em Novidades, Melhorias, Correções (e Atenção para descontinuações e mudanças que exigem ação).
4. **Escreva cada item** (regras 10-18) com o benefício primeiro, no vocabulário do produto, em PT-BR.
5. **Adicione materiais** (regras 19-21): prints ou GIFs, links para artigos da central de ajuda.
6. **Faça a checagem de segurança** (regras 22-26) quanto a detalhes de segurança, dados pessoais, funcionalidades não lançadas e datas.
7. **Publique nos canais certos** (regras 27-33): in-app, página pública, resumo por e-mail, link na central de ajuda; avise os solicitantes vindos de `feedback-clientes`.
8. **Arquive e meça:** mantenha a página como registro; verifique taxas de abertura ou clique e chamados de suporte nas áreas alteradas.

## Regras

### O que entra
1. Inclua apenas mudanças que os usuários veem, usam ou que os afetam: novas capacidades, melhorias em fluxos existentes, correções de problemas que os clientes notaram, descontinuações, mudanças que exigem ação e mudanças de preço ou plano anunciadas pelo negócio.
2. Exclua refatorações, atualizações de dependências, mudanças de CI, mudanças só de teste e ferramentas internas; elas ficam apenas no CHANGELOG técnico.
3. Gere o CHANGELOG com o release-please a partir de Conventional Commits (`feat:`, `fix:`, `feat!:`), mas nunca o publique como notas do cliente; use-o como insumo para saber o que foi entregue.
4. Inclua um item de `Correções` só quando os clientes puderem perceber o problema; não liste todo bug pequeno.
5. Anuncie uma funcionalidade quando ela chegar a todos os usuários previstos, não quando for integrada; uma funcionalidade atrás de flag para poucas clínicas não recebe nota pública até o rollout ser amplo (ver `feature-flags`).

### Estrutura
6. Agrupe os itens sob títulos fixos, nesta ordem: **Novidades**, **Melhorias**, **Correções**; acrescente **Atenção** no topo quando o usuário precisar agir ou algo for removido. Em inglês: New, Improved, Fixed, Heads-up.
7. Dê a cada versão uma entrada com data (`12 de dezembro de 2026`), um título curto que nomeia a mudança principal e um link permanente; a mais nova primeiro. O número da versão é opcional e secundário para o cliente.
8. Ordene os itens dentro de um grupo por impacto no cliente, o mais importante primeiro; limite uma entrada a 3-5 itens em destaque e agrupe o resto numa lista curta de "Outras melhorias".
9. Cadência: publique quando algo que vale a pena dizer for entregue, ou semanal/quinzenalmente em lote; nunca deixe meses de silêncio no changelog.

### Como escrever cada item
10. Comece pelo benefício ou pela ação do usuário, depois o como: "Agora você pode reagendar uma consulta arrastando-a na agenda." e não "Implementado drag-and-drop".
11. Uma a duas frases por item; aponte para um artigo da central de ajuda ou vídeo para saber mais.
12. Use as palavras da interface do produto e o vocabulário dos próprios clientes (consulta, paciente, agenda, recepção), não nomes internos, números de ticket nem termos técnicos.
13. Escreva em português do Brasil por padrão, tratando por "você", em voz ativa, no presente para o que já está disponível ("Agora você pode...") e com verbos no infinitivo ou imperativo nas instruções. Mantenha um tom consistente, caloroso mas profissional; sem gírias, sem excesso de exclamações, no máximo um emoji ocasional se a marca já os usa.
14. Havendo público de língua inglesa, forneça uma versão separada em inglês em vez de misturar idiomas numa entrada.
15. Em correções, diga o sintoma que o cliente via e que foi resolvido ("Corrigimos o erro que impedia o envio do lembrete por WhatsApp para telefones com 9 dígitos"), sem causas internas e sem culpar ninguém.
16. Em mudanças incompatíveis ou remoções, diga o que muda, quem é afetado, a data e o que fazer, além de onde obter ajuda; avise com antecedência (por exemplo pelo menos 30 dias, quando prático).
17. Nunca prometa datas futuras nem funcionalidades não lançadas nas notas de versão; use uma comunicação de roadmap separada, se necessário.
18. Mantenha cada entrada abaixo de cerca de 150 palavras na visão in-app e abaixo de cerca de 400 palavras numa página completa de versão.

### Materiais e links
19. Adicione um print ou GIF/vídeo curto de 5-10 segundos para cada item de destaque; desfoque ou use dados de demonstração, nunca dados reais de pacientes ou clientes.
20. Forneça texto alternativo nas imagens e mantenha GIFs leves (abaixo de cerca de 2 MB) para a página carregar rápido; não dependa só de cor nas anotações.
21. Vincule cada item ao seu artigo na central de ajuda e adicione, na central de ajuda, um link "Novidades" que aponte para a página pública de notas.

### Segurança e divulgação
22. Nunca descreva uma vulnerabilidade, seu caminho de exploração ou endpoints afetados antes de a correção ser lançada e de os clientes terem tempo de atualizar; mantenha os detalhes privados até existir correção e então publique um aviso curto pelo processo de segurança.
23. Depois da correção, diga apenas o que o cliente precisa: que houve uma melhoria de segurança, se precisa agir e um link para o aviso, se existir. Não mencione sistemas internos, nomes de bibliotecas com versões, endpoints nem detalhes da técnica.
24. Não mencione clientes, pacientes ou funcionários individuais, nem prints com dados reais; peça permissão antes de citar um cliente.
25. Não inclua detalhes que ajudariam a abusar do produto (limites, contornos, flags internas).
26. Faça uma segunda pessoa (produto ou suporte) ler a nota antes de publicar; se a nota tocar segurança, privacidade, cobrança ou termos legais, o responsável dessa área deve aprovar antes.

### Canais
27. In-app: uma entrada "Novidades" (item de menu ou pequeno selo), texto curto, imagem e link para a nota completa; mostre estado de não lido, não um modal bloqueante, exceto para mudanças que exigem ação.
28. Página pública: uma página de changelog em URL estável (por exemplo `/novidades`), HTML rastreável com um título por versão; adicione feed RSS/Atom se for barato.
29. Resumo por e-mail: mensal ou por versão importante, com assunto que enuncia o benefício, 3-5 destaques com imagens e link para todas as mudanças; envie só a quem aceitou ou cuja relação com a conta permite, com link de descadastro (LGPD e política de e-mail do produto).
30. Central de ajuda: vincule as novas funcionalidades a artigos e atualize os prints dos artigos existentes; descontinue artigos antigos.
31. Suporte e sucesso do cliente recebem as notas antes da publicação para poder responder dúvidas.
32. Avise pessoalmente os solicitantes de `feedback-clientes` quando o pedido deles for entregue.
33. Meça: visualizações e cliques in-app, abertura/clique no e-mail, chamados de suporte sobre a área alterada por 14 dias; ajuste o formato quando ninguém lê.

### Rascunhos a partir de uma mudança (chamado pelo `arquivar`)
34. O `arquivar` entrega a proposta da mudança que está sendo arquivada. Rascunhe de um a três itens a partir de "Por quê" (o problema que o cliente tinha) e "O que muda" (o que ele consegue fazer agora), nos grupos da Regra 6, benefício primeiro, vocabulário do produto; descarte detalhes internos, detalhes técnicos de **BREAKING** (mantenha quem é afetado, a data e o que fazer) e qualquer coisa de "Fora do escopo" ou "Suposições" que não foi entregue.
35. O rascunho só é mostrado ao usuário; nada é salvo nem publicado até a aprovação, e ele não recebe data nem é anunciado antes de o rollout chegar ao público (Regra 5). Se a mudança está atrás de uma flag ou ainda não foi lançada, marque o rascunho "aguardando liberação" e guarde-o com as notas da mudança, não na página pública.
36. Uma mudança sem efeito visível ao cliente (refatoração, ferramentas, `skip_specs`) não gera rascunho; diga isso em uma linha. Mudanças ligadas à segurança seguem as Regras 22-26 e passam pela aprovação de `seguranca`.
37. Junte os rascunhos de várias mudanças arquivadas da mesma versão numa entrada só, conforme as Regras 7-8, quando a versão for escrita.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Existem notas do cliente separadas do CHANGELOG técnico | achar a página ou entradas; comparar com `CHANGELOG.md` | medium |
| 2 | As notas não são uma lista de commits gerada automaticamente | ler as 3 últimas entradas | medium |
| 3 | Entradas com benefício primeiro, 1-2 frases | ler 10 entradas | low |
| 4 | Sem jargão, ids de ticket, nomes internos | varrer o texto atrás de números de PR, nomes de classes e ferramentas | low |
| 5 | Itens agrupados em Novidades, Melhorias, Correções (Atenção quando necessário) | ler a estrutura | low |
| 6 | Cada versão tem data e link permanente | abrir a página | low |
| 7 | Mudanças incompatíveis anunciadas com ação e data | checar a última comunicação de mudança incompatível | high |
| 8 | Nenhuma vulnerabilidade não corrigida nem detalhe de exploração aparece | buscar termos de segurança nas notas; comparar datas com os avisos | critical |
| 9 | Sem dados reais de pacientes ou clientes em texto ou prints | inspecionar imagens e texto | critical |
| 10 | Sem promessas de datas ou de funcionalidades não lançadas | grep por "em breve", "próxima semana", "vai chegar" | medium |
| 11 | Prints/GIFs nos itens de destaque, com texto alternativo | abrir as entradas | low |
| 12 | Existe "Novidades" in-app e não é intrusivo | abrir o app | medium |
| 13 | A página pública é rastreável e tem URL estável | buscar a URL, checar HTML e links | low |
| 14 | A central de ajuda liga às novas funcionalidades e à página de notas | checar links | low |
| 15 | O resumo por e-mail respeita opt-in e tem descadastro | ler um e-mail enviado e o registro de consentimento | high |
| 16 | Uma segunda pessoa aprova antes de publicar | checar o processo ou template de PR | medium |
| 17 | Cadência regular (sem intervalo maior que 2 meses sem nota) | listar as datas | low |
| 18 | Solicitantes do feedback são avisados | comparar itens entregues com notificações | medium |
| 19 | Time de suporte informado antes da versão | checar o checklist de release | low |

## Plano: o que este departamento entrega
**Fundação**
- Modelo de nota de versão (PT-BR), os três grupos, guia de tom, checklist de segurança e a regra de que o CHANGELOG técnico continua separado (release-please).
- Decisão do primeiro canal (página pública).

**MVP**
- Página pública `/novidades`; link "Novidades" no app; checklist de release com revisor; briefing ao suporte antes de cada versão.

**Crescimento**
- Selo in-app com estado de não lido, resumo por e-mail com opt-in, versão em inglês, feed RSS, fluxo de prints com dados de demonstração, medição de leitura e redução de chamados, notificação automática aos solicitantes.

**Decisões que o usuário normalmente precisa tomar:** canais (recomendado página mais link in-app primeiro, e-mail depois); cadência; quem escreve e quem aprova (recomendado: produto escreve, suporte revisa); idiomas; se mostra números de versão (recomendado só datas).

**Dependências:** `github` (release-please para o changelog técnico, lista de insumos), `feature-flags` (data do rollout), `feedback-clientes` (lista de solicitantes), `seguranca` (processo de avisos e aprovação), `lgpd` (opt-in de e-mail), `documentar` (artigos da central de ajuda).

## Antipadrões
- Colar o CHANGELOG gerado para os clientes - escreva para os usuários a partir dele.
- "Correções de bugs e melhorias de desempenho" - diga o que melhorou quando o cliente pôde perceber.
- Listar todo commit - mostre as poucas coisas que importam.
- Anunciar antes de o rollout chegar ao público - espere a flag em 100 %.
- Descrever uma vulnerabilidade na nota - mantenha privada até corrigir, depois use o processo de aviso.
- Prints com dados reais de pacientes - use um tenant de demonstração.
- Palavreado técnico ("endpoint", "refactor") - use o vocabulário do produto.
- Prometer roadmap nas notas - mantenha as notas factuais sobre o que foi entregue.

## Integrações com outras skills
- `arquivar` fornece: a proposta da mudança arquivada (Por quê / O que muda); recebe: um rascunho para mostrar ao usuário, nunca publicado automaticamente.
- `github` fornece: o changelog técnico e a lista de versões; não recebe nada daqui, os dois ficam separados.
- `feature-flags` fornece: a data em que uma funcionalidade chegou a todos os usuários.
- `feedback-clientes` fornece: solicitantes a avisar; recebe: itens entregues.
- `seguranca` fornece: a redação aprovada para notas relacionadas a segurança e links de avisos.
- `analytics-produto` recebe: eventos de visualização e clique em "Novidades".
- `documentar` recebe: a lista de funcionalidades que precisam de artigos.

## Fontes
- [OpenSpec: concepts.md](https://github.com/Fission-AI/OpenSpec/blob/main/docs/concepts.md) (MIT, Fission AI; lido) — o artefato de proposta (por quê e o que muda) usado como fonte do rascunho; o passo de rascunho é próprio do forja.
- [ProductPlan - Release notes best practices](https://www.productplan.com/learn/release-notes-best-practices) - escrever para clientes, linguagem simples, agrupamento, notas de uma a duas frases, recursos visuais, vários canais.
- [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/) - changelogs são para humanos, entrada por versão, tipos de mudança agrupados, mais recente primeiro, datas.
- [googleapis/release-please](https://github.com/googleapis/release-please) - gera PRs de release e changelog a partir de Conventional Commits; incrementos de versão para correção, funcionalidade e mudança incompatível.
- [GitHub Docs - About repository security advisories](https://docs.github.com/en/code-security/security-advisories/working-with-repository-security-advisories/about-repository-security-advisories) - manter detalhes de vulnerabilidade privados até existir correção, depois publicar um aviso com a versão corrigida.
