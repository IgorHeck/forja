> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/api-design/SKILL.md`; este arquivo nunca é carregado pelo Claude.

# Design de API

Este departamento cuida da forma do contrato HTTP entre um backend e seus clientes: como os recursos são nomeados, como as falhas são informadas, como as listas são paginadas e como as mudanças são lançadas sem quebrar ninguém. O resultado garantido é uma API que se comporta do mesmo jeito em toda rota, é documentada por um contrato legível por máquina e pode evoluir sem surpreender os consumidores.

## Quando usar
- Criar um endpoint novo, uma API nova ou uma API pública/de parceiros.
- Revisar uma API existente quanto a consistência, segurança no nível da rota ou risco de quebra de compatibilidade.
- Escolher formato de erro, paginação, versionamento, idempotência ou política de rate limit.
- Escrever ou corrigir um documento OpenAPI.

**Não é para:** receber ou enviar webhooks e chamar APIs de terceiros (`integracoes-webhooks`); fluxos de upload (`upload-arquivos`); filas e tarefas agendadas (`jobs-filas`); esquema de banco (`modelar-banco`); modelagem de ameaças e desenho de autenticação em profundidade (departamentos de segurança).

## Modos
- **build** — desenha ou implementa endpoints, os helpers compartilhados de erro/paginação/validação e o documento OpenAPI, seguindo as regras abaixo.
- **review** — audita a superfície da API de um sistema existente (rotas, handlers, OpenAPI, middlewares); a saída segue o Review Report em `../diretor/references/contract.md`
- **plan** — como chefe de design de API de um projeto novo; a saída segue o Department Plan do mesmo contrato

Sem modo informado: código existente mais "verificar/auditar" é review; descrição de algo a construir mais "planejar" é plan; caso contrário, build. Leia o Project Profile primeiro e não pergunte o que ele já responde.

## Princípios centrais
1. **Uma convenção, em todo lugar.** Quem aprendeu um endpoint deve conseguir adivinhar o próximo. Consistência vale mais que esperteza local.
2. **O contrato vem primeiro.** O OpenAPI é a fonte da verdade; código e documentação são conferidos contra ele, e não o contrário.
3. **Validar na borda, autorizar por rota.** Nada chega à regra de negócio sem validação, e toda rota declara quem pode chamá-la.
4. **Falhas fazem parte da API.** Erros têm formato estável e legível por máquina; clientes nunca interpretam texto livre.
5. **Retentativas são inevitáveis.** Projete as escritas para que repetir uma requisição seja seguro.
6. **A mudança é aditiva.** Quebras exigem nova versão e uma janela de depreciação visível.

## Fluxo (build)
1. Leia o Project Profile e liste os recursos e ações do briefing. Resultado: tabela recurso / operações / responsável.
2. Nomeie os recursos e escolha os métodos (Regras: Recursos e métodos). Resultado: lista de rotas com método, caminho e código de sucesso.
3. Defina uma vez as peças compartilhadas: catálogo de tipos de erro problem-details, envelope de paginação, esquema de autenticação, middleware de idempotência, política de rate limit. Resultado: um módulo ou uma seção `components` do OpenAPI.
4. Escreva o OpenAPI das rotas, incluindo todas as respostas de erro e os requisitos de segurança. Resultado: a especificação passa em um linter (por exemplo, Spectral).
5. Implemente os handlers com validação de borda gerada a partir da especificação, ou conferida contra ela. Resultado: entrada inválida devolve problema 400/422, nunca 500.
6. Adicione testes de contrato: cada rota é chamada e a resposta é validada contra a especificação. Resultado: o CI falha quando código e especificação divergem.
7. Publique um changelog e, ao substituir algo, defina os cabeçalhos de depreciação. Resultado: caminho de migração documentado.

## Regras

### Recursos e métodos
1. Use substantivos no plural para coleções e aninhe no máximo um nível: `/patients/{id}/appointments`, nada mais profundo. Relações mais profundas ganham coleção própria no topo, com filtro.
2. Nunca ponha verbos em caminhos de CRUD (`/createOrder`). Para ações reais que não são CRUD, use um substantivo de subrecurso ou um sufixo de verbo, de forma consistente: `POST /invoices/{id}/cancellation` ou `POST /invoices/{id}:cancel`; escolha um estilo por API.
3. Use caminhos em kebab-case ou minúsculas, e uma única convenção de nomes nos campos JSON (camelCase ou snake_case) em toda a API.
4. `GET` e `HEAD` nunca alteram estado. `PUT` substitui e é idempotente. `PATCH` atualiza parcialmente (prefira JSON Merge Patch, `application/merge-patch+json`). `DELETE` é idempotente. `POST` cria ou dispara uma ação.
5. Nunca exponha tabelas do banco ou ids internos por hábito: mapeie para recursos da API. Use ids opacos (UUID/ULID) para tudo que o usuário vê, para que não possam ser enumerados.
6. Para trabalho com mais de cerca de 2 segundos, devolva `202 Accepted` com um cabeçalho `Location` apontando para um recurso de status; ao terminar, esse recurso aponta para o resultado criado.

### Códigos de status
7. Devolva `200` para leituras e atualizações com corpo, `201` com cabeçalho `Location` para criação, `204` para sucesso sem corpo, `202` para aceito mas não concluído.
8. Erros do cliente: `400` requisição malformada, `401` não autenticado, `403` autenticado mas sem permissão, `404` não encontrado (também para recursos cuja existência o chamador não deve saber), `409` conflito de estado, `412` pré-condição falhou (ETag), `415` content type não suportado, `422` bem formada mas semanticamente inválida, `429` limite de requisições. Erros do servidor: `500`, `502`, `503`, `504`. Escolha uma vez entre `400` e `422` e aplique em todo lugar.
9. Nunca devolva `200` com um erro dentro do corpo.

### Erros (RFC 9457)
10. Devolva erros como `application/problem+json` com os membros `type`, `title`, `status`, `detail`, `instance`. O valor de `status` deve ser igual ao status HTTP.
11. Dê a cada tipo de erro um URI `type` estável (por exemplo `https://api.example.com/problems/validation-error`) que leve a uma documentação, e mantenha `title` constante para esse tipo.
12. Coloque dados legíveis por máquina em membros de extensão, nunca em `detail`. Para validação, use um array `errors` com `{ "pointer": "/email", "detail": "..." }`, com um JSON Pointer para o campo inválido.
13. Adicione um membro de extensão `traceId` (ou id da requisição) e repita-o em um cabeçalho de resposta, para o suporte achar a linha de log.
14. Nunca vaze stack traces, SQL, caminhos de arquivo ou hostnames internos em nenhum membro. Registre-os apenas no servidor.
15. Clientes devem ignorar membros desconhecidos; portanto, evolua os tipos de erro adicionando membros, não renomeando.

### Paginação, filtros, ordenação
16. Use paginação por cursor (keyset) em toda coleção que pode crescer ou mudar: parâmetros `limit` e `cursor`, resposta `{ "items": [...], "nextCursor": "..." }`. Cursores são opacos, seguros para URL e atrelados aos mesmos filtros e ordenação; `nextCursor` só é ausente ou nulo na última página.
17. Paginação por offset (`limit` + `offset`) só é aceitável em listas pequenas, estáveis e administrativas, porque offsets profundos são lentos e as páginas se deslocam quando linhas são inseridas.
18. Defina um `limit` padrão (por exemplo 25) e um máximo rígido (por exemplo 100); acima do máximo, limite o valor ou devolva `400`, e documente qual dos dois.
19. Totais são opcionais e caros; ofereça-os só sob pedido (`?includeTotal=true`) e diga se são estimativas.
20. Ordene com uma lista de permissão documentada: `sort=-createdAt,name`. Sempre acrescente um desempate único (o id) para que as páginas sejam estáveis.
21. Filtre com parâmetros de consulta explícitos (`status=active&createdFrom=2026-01-01T00:00:00Z`). Use lista de permissão de campos filtráveis; nunca passe query strings cruas ao banco. Valide a seleção de campos (`fields=`) contra uma lista permitida.

### Idempotência
22. Aceite o cabeçalho de requisição `Idempotency-Key` em todo `POST` não idempotente (pagamentos, pedidos, qualquer coisa que cria ou cobra). As chaves são geradas pelo cliente, UUIDv4 ou strings aleatórias semelhantes, com até 255 caracteres, nunca dados pessoais.
23. Guarde a chave, a impressão digital da requisição (hash de método, caminho, corpo, chamador) e a resposta por pelo menos 24 horas. Repetição com mesma chave e mesma impressão devolve a resposta guardada; mesma chave com corpo diferente devolve `422`; repetição enquanto a primeira ainda roda devolve `409`.
24. Grave a chave e a escrita de negócio na mesma transação de banco, para que uma queda não deixe uma sem a outra.
25. Documente quais rotas exigem a chave; quando ela é exigida e falta, devolva `400` com um tipo de problema que aponte para a documentação.

### Validação e segurança
26. Valide toda requisição na borda com um esquema (Zod, JSON Schema, class-validator): tipos, formatos, tamanhos, enums, tamanho máximo do corpo (por exemplo 1 MB por padrão), e rejeite campos desconhecidos em escritas.
27. Autentique toda rota por padrão (negar por padrão); rotas públicas são uma lista de permissão explícita e curta, no código e no OpenAPI (`security: []`).
28. Autorize em dois níveis em toda rota: a função (o papel ou escopo pode chamar esta operação) e o objeto (o chamador pode tocar neste id específico, neste tenant). Falhas de autorização por objeto são a brecha de API mais comum (OWASP API1).
29. Nunca confie em ids do corpo ou do caminho para definir o tenant; derive o tenant do principal autenticado e adicione-o a toda consulta.
30. Não devolva mais propriedades do que o chamador pode ver; use DTOs de resposta explícitos e rejeite escrita em campos do servidor (`id`, `role`, `tenantId`, `createdAt`) para evitar mass assignment.
31. Aplique rate limit por principal e por IP, com limites mais rígidos em login, redefinição de senha e rotas caras de busca ou exportação. Devolva `429` com `Retry-After` e documente os limites; limite também o tamanho da requisição, o tamanho da página e o custo da consulta (OWASP API4).
32. Configure o CORS com uma lista explícita de origens, nunca `*` junto com credenciais; envie `Cache-Control: no-store` em respostas com dados pessoais.

### Datas, números, dinheiro
33. Envie timestamps em ISO 8601 / RFC 3339 em UTC com `Z` (`2026-03-01T14:30:00Z`); datas sem hora como `YYYY-MM-DD`; nunca envie hora local sem deslocamento. Armazene em UTC e converta na borda de exibição.
34. Envie dinheiro como inteiro na menor unidade da moeda mais o código da moeda (`{ "amount": 1990, "currency": "BRL" }`), ou como string decimal; nunca como float binário.
35. Envie como string os ids que excedem 2^53. Use `null` para vazio conhecido e omita para não aplicável, de forma consistente.
36. Use enums como strings minúsculas com valores documentados, e avise os clientes para tolerar valores novos.

### Versionamento, compatibilidade, depreciação
37. Escolha um esquema de versionamento e mantenha-o: prefixo no caminho (`/v1/`) é o mais simples e o mais amigável a cache; versões por cabeçalho ou por data funcionam se documentadas. Versione a API inteira, não rotas individuais.
38. São mudanças compatíveis: adicionar campo opcional na requisição, adicionar campo na resposta, adicionar endpoint, adicionar valor de enum (se os clientes foram avisados para tolerar). São quebras: remover ou renomear campo, mudar tipo, tornar obrigatório um campo opcional, endurecer a validação, mudar um código de status ou o significado de um valor.
39. Rode uma ferramenta de diff de OpenAPI (por exemplo `oasdiff breaking`) no CI entre a branch base e a mudança.
40. Para aposentar algo: anuncie, depois envie `Deprecation: @<segundos-unix>` (RFC 9745) e, quando a data final estiver definida, `Sunset: <HTTP-date>` (RFC 8594) com um cabeçalho `Link: <url>; rel="deprecation"` para o guia de migração. Mantenha pelo menos 6 meses em APIs públicas (menos em internas, combinado com os consumidores) e observe o uso antes de desligar.
41. Nunca remova uma versão enquanto houver tráfego autenticado nela; mostre antes os chamadores restantes (por client id) e obtenha confirmação antes de desligar uma versão.

### Contrato
42. Mantenha um documento OpenAPI 3.1 no repositório, com `operationId`, esquemas de requisição e resposta, todas as respostas de erro, `security`, exemplos e uma entrada em `servers` por ambiente.
43. Faça lint da especificação no CI e valide respostas reais contra ela em testes de contrato. Gere SDKs de cliente e documentação a partir dela, em vez de escrevê-los à mão.
44. Use `ETag` e `If-Match` em recursos editáveis de forma concorrente; devolva `412` ou `409` em vez de sobrescrever em silêncio.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Existe um documento OpenAPI atualizado | Procure `openapi.*`; compare as rotas do código com os caminhos da especificação | high |
| 2 | A especificação tem lint e testes de contrato no CI | Leia a configuração do CI atrás de Spectral/oasdiff/testes de contrato | medium |
| 3 | Toda rota autentica por padrão | Inspecione o guard/middleware global; liste rotas sem ele | critical |
| 4 | Autorização por objeto em rotas com id | Leia os handlers: posse/tenant é checada contra o principal? | critical |
| 5 | O tenant vem do token, não da requisição | grep por `tenantId` lido de body, query ou path | critical |
| 6 | Corpos validados por esquema, campos desconhecidos rejeitados | Leia os validadores; envie um corpo com campos extras | high |
| 7 | Campos do servidor não podem ser escritos (mass assignment) | Compare DTOs com modelos do ORM; tente escrever `role`/`id` | high |
| 8 | Erros usam RFC 9457, um único formato | Provoque 400/401/404/500; compare corpos e content type | medium |
| 9 | Sem stack trace ou SQL nas respostas de erro | Force um 500; leia o corpo | high |
| 10 | Códigos de status corretos (sem 200 com erro, 201 + Location) | grep nos handlers; execute requisições | medium |
| 11 | Listas paginadas com limite padrão e máximo | Chame uma lista sem parâmetros e com `limit=100000` | high |
| 12 | Cursor em coleções que crescem, ordenação estável | Leia a consulta: keyset com desempate vs offset profundo | medium |
| 13 | Campos de ordenação e filtro usam lista de permissão | Leia o construtor de consultas atrás de nomes de campo crus do cliente | high |
| 14 | POSTs tipo pagamento aceitam Idempotency-Key e reapresentam a resposta | Envie a mesma requisição duas vezes; envie a mesma chave com outro corpo | high |
| 15 | O registro de idempotência é gravado na mesma transação | Leia o handler/middleware | medium |
| 16 | Existe rate limit, mais rígido em auth e exportação | Leia a configuração do middleware/gateway; chame uma rota em laço | high |
| 17 | 429 inclui Retry-After; limites documentados | Provoque um limite; leia a documentação | low |
| 18 | CORS é uma lista explícita de origens | Leia a configuração de CORS | high |
| 19 | Datas em RFC 3339 UTC; dinheiro em inteiros na menor unidade | grep nos serializadores e em respostas de exemplo | medium |
| 20 | Um esquema de versionamento; quebras são detectadas | Leia rotas e CI atrás de oasdiff ou equivalente | medium |
| 21 | Rotas depreciadas enviam Deprecation/Sunset e têm data | Chame uma rota depreciada; leia os cabeçalhos | low |
| 22 | DTOs de resposta escondem campos internos (hashes, ids internos) | Leia os serializadores e uma resposta de exemplo | high |
| 23 | Nomes consistentes: substantivos no plural, um estilo, sem verbos | Liste todas as rotas | low |
| 24 | Tamanho máximo do corpo definido | Leia a configuração do servidor/proxy | medium |
| 25 | O id da requisição é devolvido e registrado | Leia uma resposta; leia a configuração do logger | low |

Os achados seguem a escala de severidade do contrato: critical, high, medium, low. Todo achado precisa de evidência (arquivo e linha, configuração ou um par requisição/resposta).

## Plano: o que este departamento entrega
- **foundation:** documento de convenções da API (nomes, casing, códigos de status, tipos de erro, paginação, datas, dinheiro); módulo de erros problem-details e catálogo de tipos; guard de autenticação com negar por padrão; abordagem de validação de borda; esqueleto OpenAPI com lint no CI; id de requisição; decisão de versionamento; limites de CORS e de tamanho de corpo.
- **mvp:** OpenAPI de toda rota lançada; testes de contrato; helper de paginação por cursor; middleware de Idempotency-Key nas rotas que movimentam dinheiro ou criam com efeito colateral; rate limit em rotas de autenticação e caras; testes de autorização por papel e por objeto.
- **growth:** gate de detecção de quebras (`oasdiff`); política e cabeçalhos de depreciação; SDKs gerados e portal público de documentação; chaves de API e cotas por cliente; análise de uso por rota.

Decisões que o usuário normalmente precisa tomar: esquema de versionamento (recomendado: prefixo `/v1` no caminho); formato de erro (recomendado: RFC 9457); cursor vs offset (recomendado: cursor); casing do JSON; se parceiros ou terceiros consumirão a API (muda janelas de depreciação e rate limits); síncrono vs `202` para operações lentas.

Depende de: `modelar-banco` (ids, colunas de tenant), departamentos de segurança (esquema de autenticação, isolamento de tenant), `jobs-filas` (operações 202, trabalho assíncrono), `integracoes-webhooks` (eventos de saída), observabilidade (ids de requisição, métricas por rota).

## Antipadrões
- Devolver `200 {"success": false}` — use o status correto e um corpo problem-details.
- Um formato de erro diferente por endpoint — um módulo de erros compartilhado.
- Paginação por offset em tabelas grandes — cursores keyset com desempate.
- Verbos e plurais inconsistentes nos caminhos — substantivos, plural, uma convenção.
- Checar só papéis, não a posse do objeto — adicione a checagem de objeto e de tenant em toda rota com id.
- Pegar `tenantId` do corpo da requisição — derive do token.
- `POST /payments` inseguro para retentativa — exija `Idempotency-Key`.
- Strings de hora local e dinheiro em float — UTC em RFC 3339 e inteiros na menor unidade.
- Remover um campo no lugar — adicione o campo novo, deprecie o antigo, defina uma data de Sunset.
- Documentação manual que se desatualiza — gere a partir do OpenAPI ou valide contra ele.

## Passagens de bastão
- `modelar-banco`: recebe a lista de recursos, a estratégia de ids e as necessidades de coluna de tenant; fornece os índices exigidos pelas ordenações keyset.
- `integracoes-webhooks`: compartilha o formato de erro, a abordagem de idempotência e a nomenclatura de eventos.
- `jobs-filas`: recebe as operações longas atrás de recursos de status `202`.
- `upload-arquivos`: compartilha os formatos de requisição/resposta das URLs pré-assinadas.
- Departamentos de segurança: recebem a matriz de autenticação rota a rota; fornecem o esquema de autenticação e os escopos.

## Fontes
- [RFC 9457 - Problem Details for HTTP APIs](https://www.rfc-editor.org/rfc/rfc9457.html) — media type de erro, membros, membros de extensão, nota de segurança sobre detalhes internos.
- [Microsoft Azure Architecture: RESTful web API design](https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design) — recursos em substantivos, semântica dos métodos, códigos de status por método, limites de limit/offset, opções de versionamento, padrão assíncrono 202.
- [Microsoft Azure REST API Guidelines](https://github.com/microsoft/api-guidelines/blob/vNext/azure/Guidelines.md) — datas RFC 3339, estrutura de erro, paginação com nextLink, requisições repetíveis com janela mínima de 5 minutos.
- [Google AIP-158 Pagination](https://google.aip.dev/158) — padrões e limitação do tamanho de página, tokens opacos, sinal de fim da coleção, orientação sobre expiração de token.
- [Stripe API: Idempotent requests](https://docs.stripe.com/api/idempotent_requests) — geração de chaves, 255 caracteres, remoção após 24 horas, comparação de parâmetros, respostas guardadas.
- [IETF draft: The Idempotency-Key HTTP Header Field](https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/) — comportamentos 400/409/422; ainda é um Internet-Draft, não uma RFC.
- [RFC 9745 - The Deprecation HTTP Response Header Field](https://www.rfc-editor.org/rfc/rfc9745.html) — formato de data, relação de link deprecation, relação com Sunset.
- [RFC 8594 - The Sunset HTTP Header Field](https://www.rfc-editor.org/rfc/rfc8594.html) — formato HTTP-date, relação de link sunset, semântica de dica.
- [RFC 6585 - Additional HTTP Status Codes](https://www.rfc-editor.org/rfc/rfc6585.html) — 429 e Retry-After.
- [OWASP API Security Top 10 (2023)](https://api-security.owasp.org/editions/2023/en/0x11-t10/) — BOLA, autenticação quebrada, autorização por propriedade, consumo irrestrito de recursos.
