> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/seguranca/SKILL.md`; este texto nunca é carregado pelo Claude.

# Segurança de Aplicações

Este departamento cuida da pergunta "uma parte de menor confiança consegue cruzar uma fronteira que não deveria?". O resultado garantido: toda entrada não confiável é validada e codificada em cada fronteira, toda requisição é autenticada e autorizada no servidor para o recurso exato, segredos e dependências são controlados, e toda afirmação de segurança em um relatório vem com evidência, não com palpite.

## Quando usar
- Escrever ou endurecer código que lida com entrada de usuário, sessões, arquivos, URLs, consultas, webhooks ou segredos.
- Revisar um pull request, um módulo ou um repositório inteiro atrás de vulnerabilidades (com severidade).
- Planejar a segurança de um produto novo (modelo de ameaças, controles básicos, ordem do trabalho).
- Responder dúvidas de segurança ("isso é seguro?", "como guardo isso?").

**Não serve para:** o que a LGPD exige do negócio (`lgpd`); desenhar logs de auditoria (`trilha-auditoria`); implementar login, sessões e 2FA (`auth`); onde e como segredos são guardados e rotacionados (`segredos-config`); modelo de dados por inquilino (`multi-tenant`); detalhes do pipeline de upload (`upload-arquivos`). Esta skill confere se essas coisas estão feitas com segurança e passa a construção adiante.

## Modos
- **build** — escreve código ou configuração que segue as Regras abaixo (validação, headers, limites de taxa, consultas seguras) e explica a invariante que cada uma garante
- **review** — audita um sistema, arquivo ou diff existente só quanto à segurança; a saída segue o Relatório de Revisão em `../diretor/references/contract.md`, com as regras de evidência abaixo
- **plan** — como chefe de segurança de um projeto novo; a saída segue o Plano de Departamento do mesmo contrato
- **audit** (extra, variante de review) — a auditoria completa em 6 fases do Fluxo (audit); só quando o usuário pede explicitamente uma auditoria de segurança "completa", "full" ou "ponta a ponta", ou um pentest. Se não estiver claro se ele quer uma revisão rápida ou a auditoria completa, faça uma pergunta antes de criar qualquer arquivo.

## Princípios centrais
1. **Um achado é uma fronteira cruzada, não uma boa prática ausente.** Nomeie o ator de menor confiança, o que ele pode enviar, o controle que deveria barrar, o recurso afetado e o resultado observável. Se não der, é nota de endurecimento, não achado.
2. **Imponha no servidor, no último ponto de decisão confiável.** O navegador, a interface e chamadores "internos" não são controles. A autorização mora ao lado do acesso aos dados.
3. **Seguro por padrão vale mais que seguro por lembrança.** Prefira padrões do framework, consultas parametrizadas, listas de permissão e um helper compartilhado a cuidado rota por rota.
4. **Evidência antes de suposição.** Proxy, WAF, CDN, IdP e política de nuvem são controles reais, mas se não aparecem no repositório não assuma que existem nem que não existem: marque o fato como "precisa de validação" com a checagem exata que um responsável pode fazer.
5. **Somente leitura e local.** Revisões leem código. Nunca teste contra produção, serviços de terceiros ou dados reais de pacientes; use contas fictícias e fixtures locais.
6. **Calibre a severidade pelo impacto demonstrado.** Se você não consegue dizer o dano concreto, a severidade é menor do que parece.

## Fluxo de trabalho (build)
1. Leia o Perfil do Projeto (stack, multi-inquilino, sensibilidade dos dados, hospedagem). Resultado: a lista de fronteiras que existem (navegador para API, API para banco, API para terceiros, webhooks de entrada, jobs, uploads, admin).
2. Para cada fronteira escreva uma linha: quem pode enviar o quê, o que precisa ser verdade antes de confiarmos. Resultado: uma tabela curta de fronteiras de confiança (pode ser um bloco de comentário no PR).
3. Escolha os grupos de regras abaixo que se aplicam e implemente com helpers compartilhados (uma camada de validação, uma função de autorização, um wrapper de cliente HTTP para chamadas de saída).
4. Adicione um teste por invariante: requisição sem sessão é rejeitada; o usuário A não lê o registro do inquilino B; o corpo grande demais é rejeitado; o campo desconhecido é descartado.
5. Rode os scans de dependência e de segredos (Regras 36-41) e corrija ou documente os resultados.
6. Resuma: invariantes adicionadas, testes adicionados, o que ficou como fato a ser observado por um responsável.

## Fluxo de trabalho (audit)
Use só quando houver pedido explícito de auditoria completa. Mantenha a leitura do código como base e somente leitura.
1. **Preparação.** Confirme o caminho do alvo, o commit e se a árvore está suja. Escolha a pasta de saída fora do repositório (por exemplo `~/forja-audits/<repo>/run-<N>`); dentro do repo só se o usuário escolher e estiver no `.gitignore`. Mostre o plano e peça confirmação antes de criar arquivos.
2. **Reconhecimento.** Mapeie atores, superfícies de entrada, fronteiras de confiança, repositórios de dados e cópias derivadas (cache, busca, exportações, logs, backups) e fatos de implantação que o código não prova. Leia `references/reconnaissance.md`.
3. **Caça por área.** Divida por superfície (controle de acesso, injeção, autenticação e sessões, arquivos e URLs, lógica de negócio, isolamento de dados, lado do cliente, nuvem e CI, disponibilidade). Carregue só os arquivos de referência que combinam com a stack. Leia `references/hunting.md`.
4. **Validação independente.** Cada candidato é reconferido por um leitor novo (um subagente separado, quando houver) que tenta refutá-lo pelo código. Veredictos: `confirmed`, `needs_validation` (o fato exato que falta mais uma checagem segura) ou `rejected`. Leia `references/validation-and-reporting.md`.
5. **Relatório.** Escreva `REPORT.md` (resumo, tabela de confirmados com severidade, tabela de "precisa de validação" sem severidade, notas de endurecimento, cobertura e o que não foi coberto) e `findings.json` na pasta de saída. Uma execução limpa pode ter zero achados confirmados; diga isso e declare os limites de cobertura.
6. **Declare a cobertura com honestidade.** Uma auditoria rápida ou restrita é parcial; nunca sugira que "o resto está bom".

## Regras

### Fronteiras de confiança e entrada
1. Valide toda entrada externa no servidor com um schema (por exemplo Zod) na borda: tipo, tamanho, faixa, formato, valores permitidos. Rejeite em caso de falha; não "conserte" em silêncio.
2. Use listas de permissão (campos conhecidos, valores de enum conhecidos) e descarte ou rejeite campos desconhecidos. Nunca espalhe o corpo da requisição numa escrita no banco (mass assignment): escolha os campos explicitamente.
3. Limite tamanhos em todo lugar: corpo JSON (padrão 100 KB, a menos que uma rota precise de mais), tamanho de arquivo, tamanho de array, `limit` de paginação (máx. 100), tamanho de string, profundidade de aninhamento.
4. Valide depois de decodificar e normalizar (Unicode, percent-encoding, caixa) e use o valor normalizado daí em diante. Valide e use o mesmo valor.
5. Trate dados do seu próprio banco, fila ou cache como não confiáveis quando foram escritos por usuários: entrada armazenada é a fonte da injeção de segunda ordem.

### Injeção e codificação de saída (OWASP A05)
6. Use consultas parametrizadas ou parâmetros vinculados do ORM em toda consulta. No Prisma, `$queryRaw` com template tagged é seguro; `$queryRawUnsafe` e concatenação de strings não são. Nunca monte SQL com nomes de campo, chaves de ordenação ou nomes de tabela vindos da entrada: mapeie a partir de uma lista de permissão.
7. Nunca passe entrada do usuário a um shell. Use `execFile`/`spawn` com array de argumentos e sem shell; prefira uma biblioteca a um subprocesso.
8. Codifique a saída para o seu contexto. O React escapa texto por padrão; trate `dangerouslySetInnerHTML`, `innerHTML`, `href`/`src` com URLs do usuário (`javascript:`) e renderizadores de Markdown ou HTML como pontos de risco que exigem um sanitizador (por exemplo DOMPurify) ou uma lista de esquemas permitidos (`http`, `https`, `mailto`).
9. Nunca use `eval`, `new Function`, `vm` ou motor de template com templates controlados pelo usuário. Nunca desserialize dados não confiáveis em objetos com comportamento.
10. Proteja contra poluição de protótipo: rejeite as chaves `__proto__`, `constructor` e `prototype` em merges profundos e setters por caminho; use `Object.create(null)` ou `Map` para dados com chaves do usuário.

### Controle de acesso e isolamento entre inquilinos (OWASP A01)
11. Negar por padrão. Toda rota exige sessão autenticada, a menos que esteja explicitamente listada como pública; imponha isso em um middleware só, não em cada handler.
12. Autorize em toda requisição para o recurso específico: "este usuário pode fazer esta ação neste registro?". Autenticar não é autorizar. Verifique na camada de serviço, ao lado da consulta.
13. Delimite toda consulta por inquilino e dono a partir da sessão, nunca do corpo ou da URL. No PostgreSQL multi-inquilino considere row-level security como segunda camada (veja `multi-tenant`).
14. Olhe todas as portas para o mesmo estado: listar, contar, exportar, em lote, importar, job em segundo plano, admin, rota legada, alias GraphQL ou tRPC. A política efetiva é a da porta mais fraca.
15. Use ids imprevisíveis (UUID) em referências externas, mas nunca os trate como autorização. Devolva 404 (não 403) quando revelar a existência vazaria dados.
16. Nunca confie em papel, preço, id de inquilino, `userId` ou `isAdmin` enviados pelo cliente. Derive-os no servidor.
17. Exija reautenticação ou sessão recente para ações sensíveis (trocar e-mail, trocar senha, excluir conta, exportar dados, mudar papel).

### Segredos e configuração (OWASP A02, A04)
18. Mantenha segredos fora do repositório, dos bundles do cliente, de logs, URLs, mensagens de erro e imagens de contêiner. Só variáveis explicitamente expostas ao navegador (por exemplo `NEXT_PUBLIC_*`) são públicas; nunca ponha segredo nelas.
19. Versione `.env.example` só com nomes; ignore `.env*` no `.gitignore` e no `.dockerignore`. Rode um scanner de segredos (gitleaks ou trufflehog) no CI e como hook de pré-commit.
20. Se um segredo já foi commitado, trate-o como vazado: rotacione primeiro, depois limpe o histórico. A correção é a rotação; apagar o commit não é.
21. Falhe fechado quando faltar configuração: o app deve se recusar a iniciar se um segredo obrigatório não existir; nunca caia numa chave padrão ou modo "dev".
22. Compare segredos e tokens em tempo constante (`crypto.timingSafeEqual`) e gere-os com CSPRNG (`crypto.randomBytes`, `crypto.randomUUID`), nunca `Math.random`.
23. Use TLS em todo lugar, inclusive para o banco e serviços internos quando cruzam uma rede. Não desative a verificação de certificado (`NODE_TLS_REJECT_UNAUTHORIZED=0`).

### Headers HTTP, CORS e CSRF (OWASP A02)
24. Envie no mínimo: `Strict-Transport-Security: max-age=31536000; includeSubDomains` (só adicione `preload` se tiver certeza), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Content-Security-Policy` (comece em modo report-only, depois imponha; evite `unsafe-inline` em scripts, prefira nonces), `frame-ancestors 'none'` (ou uma lista de permissão) em vez de depender de `X-Frame-Options`, e uma `Permissions-Policy` restritiva. No Next.js defina no `next.config` (headers) ou no middleware; remova `X-Powered-By`.
25. Envie `Cache-Control: no-store` em respostas com dados pessoais ou de saúde e em respostas autenticadas da API, para que caches compartilhados não as guardem.
26. CORS: liste origens exatas; nunca reflita o header `Origin` às cegas; nunca combine `Access-Control-Allow-Credentials: true` com origem ampla ou refletida. Não use CORS como autorização.
27. Em mutações autenticadas por cookie exija defesa contra CSRF: `SameSite=Lax` ou `Strict` mais checagem de Origin ou token nas requisições que mudam estado; nunca mude estado em GET.
28. Flags de cookie de sessão: `HttpOnly`, `Secure`, `SameSite=Lax` (ou `Strict`), `Path` estreito, sem `Domain` a menos que subdomínios realmente compartilhem a sessão; prefira o prefixo `__Host-`. Detalhes em `auth`.
29. Destinos de redirecionamento (`next`, `returnTo`, `redirect`) devem ser caminhos relativos ou estar numa lista de hosts permitidos; rejeite `//host`, barras invertidas e outros esquemas.

### Limite de taxa e disponibilidade
30. Limite a taxa pela chave certa: login por conta e IP, redefinição de senha e OTP por conta, formulários públicos por IP, endpoints caros por usuário ou inquilino. Devolva 429 com `Retry-After`.
31. Use um armazenamento compartilhado (Redis, banco) para que os limites valham entre instâncias; contadores em memória zeram a cada deploy e por instância.
32. Confie em `X-Forwarded-For` só vindo dos seus próprios proxies; senão o cliente escolhe o próprio IP e contorna o limite. Configure o proxy para sobrescrever o header.
33. Limite o trabalho antes da autenticação: tamanho do corpo, timeouts, complexidade de regex, razão de descompressão, profundidade GraphQL, número de itens por requisição. Defina timeout em toda chamada de saída (padrão 10 s) e um limite de tentativas.
34. Consumidores de fila e jobs: limite as tentativas, use fila de mensagens mortas (DLQ), torne os handlers idempotentes, isole mensagens venenosas.
35. Webhooks de entrada: verifique a assinatura do provedor sobre o corpo bruto, confira a janela de tempo do timestamp, deduplique pelo id do evento (veja `integracoes-webhooks`).

### Dependências e cadeia de suprimentos (OWASP A03)
36. Versione o lockfile e instale com `npm ci`/`pnpm install --frozen-lockfile` no CI. Revise dependências novas: mantenedor, downloads, scripts de instalação, licença.
37. Rode `npm audit` (ou `pnpm audit`) e uma ferramenta de SCA no CI; falhe o build em problemas altos e críticos com caminho alcançável; acompanhe o resto. Ative Dependabot ou Renovate (veja `atualizar-dependencias`).
38. Fixe GitHub Actions por SHA completo do commit, deixe `permissions:` somente leitura por padrão, nunca rode código não confiável de pull request com segredos (`pull_request_target` com checkout do head do PR é o erro clássico) e nunca interpole texto de `github.event.*` direto num passo de shell.
39. Fixe imagens base de contêiner por digest, rode como não-root, copie só o necessário (`.dockerignore`) e escaneie as imagens.
40. Verifique artefatos de release do mesmo modo como foram construídos: promova o mesmo digest imutável que foi testado.
41. Desative ou revise scripts de instalação do npm para pacotes desconhecidos (`--ignore-scripts` quando possível).

### URLs, arquivos e requisições de saída
42. SSRF: quando o servidor busca uma URL fornecida pelo usuário (URL de webhook, avatar, importação), permita só `https`, resolva o DNS e bloqueie faixas privadas, loopback, link-local e de metadados (`10/8`, `172.16/12`, `192.168/16`, `127/8`, `169.254/16`, `::1`, `fc00::/7`), reverifique após cada redirecionamento ou desative redirecionamentos, e fixe o IP resolvido na conexão.
43. Arquivos: nunca monte caminhos a partir da entrada; resolva e confira que o resultado fica dentro do diretório base; guarde uploads fora da raiz web com nomes gerados; valide o tipo pelo conteúdo, não pela extensão; defina limites de tamanho; sirva com `Content-Disposition` e `nosniff` (detalhes em `upload-arquivos`).
44. Arquivos compactados: rejeite entradas cujo caminho resolvido sai do diretório de destino (zip slip) e limite o tamanho total descompactado e o número de entradas.

### Erros, logs e exposição de dados (OWASP A09, A10)
45. Devolva erros genéricos ao cliente e registre o detalhe com um id de requisição. Nunca devolva stack traces, SQL, caminhos de arquivo nem se uma conta existe (mesma mensagem e tempo parecido para "usuário desconhecido" e "senha errada").
46. Trate condições excepcionais explicitamente: todo `catch` ou se recupera com segurança ou falha fechado; nunca caia em "permitido" por causa de um erro; use timeouts e transações para que uma falha parcial não deixe um estado aplicado pela metade.
47. Nunca registre senhas, tokens, ids de sessão, números completos de cartão, conteúdo de dados de saúde nem corpos completos de requisições de rotas sensíveis; redija por nome de campo no logger.
48. Registre eventos de segurança (login com sucesso e falha, permissão negada, mudança de papel, exportação de dados, mudança de segredo ou configuração) com ator, alvo, hora e resultado, e alerte em rajadas (veja `trilha-auditoria`, `observabilidade`).
49. As respostas da API devolvem só os campos que o chamador pode ver (DTOs explícitos); nunca serialize uma linha do banco diretamente.

### Criptografia
50. Não invente criptografia. Use bibliotecas bem revisadas e padrões modernos: AES-256-GCM ou ChaCha20-Poly1305 para cifrar (nonce aleatório único por mensagem), SHA-256 ou melhor para hash, Argon2id para senhas (veja `auth`), Ed25519 ou ECDSA P-256 para assinaturas.
51. Cifre campos sensíveis em repouso só com chaves gerenciadas fora do banco (KMS ou segredo de ambiente) e inclua a versão da chave no texto cifrado para a rotação funcionar.
52. JWT: fixe o algoritmo no servidor, verifique assinatura, `exp`, `iss` e `aud`, nunca aceite `alg: none` e não use JWT como armazenamento de sessão que você não consegue revogar.

### Modo review e relatórios
53. Todo achado precisa de evidência: arquivo e linha, ou a saída do comando, ou a ausência comprovada. Sem evidência, sem achado.
54. Classifique cada candidato como `confirmed` (rastro completo no código e prova local limitada, ou leitura inequívoca do código), `needs_validation` (o fato decisivo está fora do repositório: nomeie-o e dê uma checagem segura) ou `rejected`. Só os confirmados recebem severidade.
55. Âncoras de severidade: **critical** execução de código sem autenticação, acesso total ao repositório de dados ou tomada de contas arbitrárias; **high** bypass de autenticação, leitura ou escrita entre inquilinos, XSS armazenado que afeta outros usuários, execução de código autenticada; **medium** violação real de fronteira com alcance limitado ou pré-condições incomuns; **low** divulgação de informação não secreta ou efeitos que exigem muito esforço. Header ausente, limite de taxa ausente e dependência desatualizada são low ou endurecimento, a menos que se mostre um caminho explorável.
56. Não reporte como vulnerabilidade o autoimpacto (usuário atacando a própria conta), o comportamento previsto de um papel privilegiado, nem uma CVE em dependência cujo código vulnerável não é alcançável; registre como notas de endurecimento.
57. Para cada achado confirmado dê a invariante que deve valer e a menor mudança no código que a impõe no último ponto de decisão confiável, mais um teste de regressão.
58. Nunca rode payloads de exploração contra produção, sistemas compartilhados ou de terceiros, nem contra dados reais de pacientes. Só fixtures locais, inquilinos fictícios e segredos fictícios. Qualquer passo que mude o estado da produção precisa de confirmação explícita do usuário antes.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Toda rota não pública exige autenticação em um único lugar | Ler middleware/config de rotas; requisição sem sessão devolve 401 | critical |
| 2 | Autorização por recurso em toda leitura e escrita (sem IDOR) | Em cada handler, achar a checagem de dono/inquilino ao lado da consulta | critical |
| 3 | Consultas delimitadas por inquilino vindo da sessão, não da entrada | grep de consultas sem o filtro de inquilino; testar com dois inquilinos fictícios | critical |
| 4 | Nenhum SQL montado por concatenação; sem `$queryRawUnsafe` com entrada | `grep -rn "queryRawUnsafe\|\\$executeRawUnsafe"`; ler cada ocorrência | critical |
| 5 | Sem shell, `eval` ou `new Function` com entrada | grep `exec(`, `child_process`, `eval(`, `Function(` | critical |
| 6 | Entrada validada por schema em todo ponto de entrada, campos desconhecidos rejeitados | Ler handlers; enviar campos extras e corpos enormes num teste | high |
| 7 | Sem mass assignment (corpo espalhado na escrita do banco) | grep `...req.body`, `data: body` | high |
| 8 | Pontos de saída seguros (`dangerouslySetInnerHTML`, `innerHTML`, href do usuário) | grep e rastrear a origem de cada valor | high |
| 9 | Sem segredos no repo, histórico, bundles ou logs | Rodar gitleaks/trufflehog; inspecionar env do bundle do cliente | critical |
| 10 | App falha fechado quando falta um segredo | Iniciar sem a variável; procurar chaves padrão | high |
| 11 | Headers de segurança presentes (HSTS, nosniff, CSP, frame-ancestors, Referrer-Policy) | `curl -sI` no app em produção ou local | medium |
| 12 | Lista de CORS exata; sem origem refletida com credenciais | Ler a config de CORS; enviar Origin estranho localmente | high |
| 13 | Defesa de CSRF em mutações autenticadas por cookie | Conferir SameSite e checagens de Origin/token; sem mudança de estado em GET | high |
| 14 | Limites de taxa em login, redefinição, OTP, cadastro e rotas caras; fonte correta do IP do cliente | Ler a config do limitador e a confiança no proxy | high |
| 15 | Open redirects bloqueados | Testar `next=//evil.test` no login/logout localmente | medium |
| 16 | Controles de SSRF em buscas do servidor a URLs de usuário | Ler o wrapper HTTP: esquema, faixas de IP, redirecionamentos | high |
| 17 | Manuseio de caminhos e extração de arquivos confinados a um diretório base | Ler código de upload/importação; testar nomes com `../` localmente | high |
| 18 | Erros genéricos ao cliente; sem stack traces; sem enumeração de contas | Provocar erros localmente; comparar respostas de usuário desconhecido e senha errada | medium |
| 19 | Sem dados sensíveis nos logs; eventos de segurança registrados | Ler config do logger e amostras de log | medium |
| 20 | Lockfile versionado; CI usa instalação congelada; audit roda no CI | Ler o workflow do CI e o lockfile | medium |
| 21 | Nenhuma vulnerabilidade alta/crítica conhecida com caminho alcançável | `npm audit --omit=dev`; checar alcançabilidade | high |
| 22 | Workflows do CI seguros (actions fixadas por SHA, token somente leitura, sem código não confiável com segredos, sem `github.event` cru em `run`) | Ler `.github/workflows/*` | high |
| 23 | Endpoints de webhook verificam assinatura sobre o corpo bruto e deduplicam | Ler o handler | high |
| 24 | Cookies: HttpOnly, Secure, SameSite, escopo estreito; sessões rotacionam no login e são revogadas no logout e na troca de senha | Ler config de cookies; inspecionar `Set-Cookie` localmente | high |
| 25 | Verificação de JWT fixa o algoritmo e confere `exp`, `iss`, `aud` | Ler o código de verificação | high |

## Plano: o que este departamento entrega
- **Fundação:** tabela de fronteiras de confiança; modelo de ameaças para os 5 ativos principais (prontuários, credenciais, pagamentos, isolamento entre inquilinos, uploads); camada de validação; autorização com negar-por-padrão; scan de segredos e higiene de `.env`; headers de segurança; lockfile e audit no CI; logger seguro com redação.
- **MVP:** limite de taxa em autenticação e endpoints públicos; política de CSRF e CORS testada; cliente HTTP à prova de SSRF; checagem de assinatura de webhooks; bot de atualização de dependências; workflows do CI com SHA fixado; testes de segurança do isolamento entre inquilinos (dois inquilinos fictícios); tratamento de erro que falha fechado.
- **Crescimento:** CSP imposta com nonces; revisão de segurança periódica a cada release (modo review) e auditoria completa antes de clientes grandes ou funcionalidades importantes; canal para reporte de vulnerabilidades (`security.txt`); teste de intrusão por terceiro; alertas de eventos de segurança; calendário de rotação de chaves.
- **Decisões que o usuário precisa tomar:** quão rígida é a CSP no lançamento (a recomendação é começar em report-only); quem recebe os relatos de vulnerabilidade; se vale contratar um pentest externo antes da primeira clínica pagante; qual pilha de scanners (gitleaks, `npm audit`, CodeQL, Semgrep) cabe no orçamento.
- **Dependências:** `auth` (identidade), `multi-tenant` (isolamento), `segredos-config` (armazenamento), `lgpd` (o que é sensível), `trilha-auditoria` (eventos), `observabilidade` (alertas).

## Antipadrões
- Reportar "header ausente" ou "sem limite de taxa" como severidade alta sem caminho explorável; reporte como endurecimento e diga o que faria virar achado.
- Checar permissões só na interface ou só no endpoint de listagem; imponha na camada de serviço para toda porta.
- Validar no cliente "por segurança"; checagem no cliente é UX, checagem no servidor é segurança.
- Usar 403 versus 404, texto de erro ou tempo de resposta que revelam se um registro ou conta existe.
- "Temos WAF" como motivo para pular a validação de entrada; WAF é cinto de segurança, não freio.
- Corrigir um segredo vazado apagando o commit em vez de rotacioná-lo.
- Testar um exploit em produção "só para confirmar"; use uma cópia local com dados fictícios.
- Tratar a saída do `npm audit` como lista de tarefas sem checar alcançabilidade e se existe correção.
- Escrever JWT, sessão ou criptografia por conta própria; use a biblioteca e seus padrões seguros.

## Handoffs
- `auth`: login, sessões, senhas, 2FA, papéis; esta skill os revisa com as Regras 11-17, 28 e 52.
- `multi-tenant`: modelo de inquilino e row-level security; esta skill testa que o isolamento vale (Regra 13, checklist 3).
- `segredos-config`: armazenamento, injeção e rotação de segredos (Regras 18-21).
- `lgpd`, `trilha-auditoria`: quais dados pessoais precisam de proteção e quais eventos devem ser registrados.
- `upload-arquivos`, `integracoes-webhooks`: detalhes de manuseio de arquivos e webhooks.
- `atualizar-dependencias`, `git-seguro`, `lancar`: atualização de dependências, proteções do repositório, portão de segurança antes do lançamento.
- `incidentes`: quando um achado crítico confirmado já está sendo explorado ou dados podem ter vazado.
- `revisar`, `auditar-repo`: revisão geral de código e saúde do repositório; chamam esta skill para a parte de segurança.
- `verificar`: confirma uma correção com um teste de regressão.

## Referências
Leia só os arquivos que combinam com o alvo. Todos são adaptados, com minhas palavras, da skill de auditoria de segurança da Cloudflare (licença MIT).
- `references/attack-classes.md` — classes centrais: injeção, controle de acesso, arquivos e URLs, criptografia, lógica de negócio, abuso de funcionalidades, problemas encadeados, varredura do "óbvio". Leia em qualquer revisão.
- `references/web-protocol-and-auth.md` — enquadramento HTTP e cache, CSRF, sessões, JWT, OAuth/OIDC, SAML, MFA, passkeys, recuperação, chaves de API, mTLS. Leia para apps web e APIs.
- `references/data-isolation-and-lifecycle.md` — isolamento de inquilinos, cópias derivadas, exportação e restauração, exclusão. Leia para multi-inquilino ou dados de saúde.
- `references/client-side.md` — XSS no DOM, postMessage, CORS, WebSocket, service workers, armazenamento do navegador. Leia para SPAs e frontends Next.js.
- `references/cloud-and-deployment.md` — IAM, ingress, contêineres, ciclo de vida de segredos, armazenamento e eventos. Leia quando o repo tem código de infraestrutura.
- `references/supply-chain-and-release.md` — dependências, CI, confiança em release e atualização. Leia para revisões de CI e release.
- `references/resource-exhaustion-and-availability.md` — abuso de CPU, memória, cotas, retentativas. Leia para APIs públicas e filas.
- `references/protocols-rpc-and-messaging.md` — gRPC, GraphQL, filas, webhooks. Leia quando serviços conversam entre si.
- `references/ai-and-llm.md` — injeção de prompt, abuso de ferramentas, MCP. Leia quando o produto embute um LLM (veja `ia-no-produto`).
- `references/desktop-mobile-and-local-ipc.md` — deep links, webviews, IPC local. Leia só para apps móveis ou desktop (veja `mobile-pwa`).
- `references/memory-safety-and-binary.md` — código nativo, parsers, kernels. Raramente necessário num SaaS em TypeScript; leia só se houver módulos nativos ou FFI.
- `references/reconnaissance.md` — como mapear um alvo antes de uma auditoria.
- `references/hunting.md` — método para achar falhas de invariante e o portão de candidatos.
- `references/validation-and-reporting.md` — verificação, veredictos, calibração de severidade, formato do relatório.

## Fontes
- [OWASP Top 10:2025](https://top10.owasp.org/2025/) — lista atual de categorias (A01 Controle de Acesso Quebrado até A10 Tratamento Inadequado de Condições Excepcionais) usada para organizar as regras.
- [OWASP ASVS 5.0.0](https://asvs.owasp.org/) — estilo dos requisitos e estrutura de capítulos; cite os requisitos com a versão.
- [CWE Top 25 (2025)](https://cwe.mitre.org/top25/) — identificadores de fraquezas para os achados.
- [OWASP Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) — atributos de cookie, prefixo `__Host-`, renovação após mudança de privilégio.
- [OWASP Secure Headers Project](https://owasp.org/www-project-secure-headers/) — orientação sobre headers (os valores foram escolhidos por mim; a página em si não lista valores, então confirme no repositório do projeto).
- [cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill) — licença MIT, Copyright (c) 2025-2026 Cloudflare, Inc. Regras de evidência, âncoras de severidade, fases da auditoria e os 14 temas de referência estão parafraseados e condensados com minhas palavras; nenhum arquivo foi copiado.
- Addy Osmani, `security-and-hardening` (agent-skills, MIT) e `security-review` do ECC (MIT): ideias de checklist geral de endurecimento, combinadas e reescritas.


---

# Referência: classes centrais de ataque (`references/attack-classes.md`)

> Adaptado, com minhas palavras, de cloudflare/security-audit-skill (MIT, Copyright (c) 2025-2026 Cloudflare, Inc.). Não é uma cópia.

Leia em qualquer revisão. Escolha as classes que combinam com o tipo de aplicação; nem toda classe se aplica. Mantenha a validação em leitura de código e fixtures locais limitadas com dados fictícios.

Regra de veredicto: `confirmed` exige a fronteira completa e um resultado significativo mostrados por código mais validação limitada. `needs_validation` é para um fato decisivo fora do repositório (implantação, provedor, identidade ou runtime); diga o fato que falta e uma checagem segura.

## Injeção
Rastreie a entrada não confiável da origem até um ponto perigoso. Os pontos dependem do app: SQL, HTML, shell, motores de template, caminhos de arquivo, redirecionamentos, desserialização, linhas de log, LDAP/XPath, consultas de busca.
- Não pare nos caminhos diretos. Procure injeção de segunda ordem: dado guardado com segurança, depois lido e usado em contexto perigoso por outro código.
- Olhe nomes de campos, chaves, headers e metadados, não só valores.
- Olhe sistemas secundários que recebem o dado: logs, caches, índices de busca, analytics, templates de e-mail, geradores de PDF.

## Controle de acesso
Verifique que o chamador não consegue agir fora da sua autoridade: a permissão certa, para o recurso certo, pelo mecanismo certo.
- Existe outro caminho para a mesma mudança de estado que checa uma permissão mais fraca?
- Um campo do corpo consegue sobrescrever o que o sistema de permissões queria restringir (papel, dono, inquilino)?
- Há endpoints que checam autenticação mas esquecem a autorização?
- Um mesmo recurso tem vários caminhos de acesso com checagens diferentes?
- Operações em lote, exportação e importação aplicam permissões por item?
Divida modelos complexos em duas revisões: bypass de autenticação versus lógica de autorização.

## Recursos e arquivos
- Path traversal, inclusive por symlinks, codificações e bytes nulos.
- SSRF, inclusive por redirecionamentos, DNS rebinding e diferenças entre parsers de URL.
- Desserialização insegura, extração de arquivos compactados (zip slip), arquivos temporários.
- Corridas em arquivos (checar e depois usar).

## Criptografia e segredos
- Aleatoriedade fraca em tokens, chaves e nonces; segredos fixos no código; segredos em logs, erros, URLs ou respostas ao cliente.
- Derivação de chave quebrada, falta de checagem de HMAC, reuso de nonce, modo ECB, cifra sem autenticação, IVs estáticos.
- Diferenças de tempo ao comparar segredos.
- O que acontece quando uma operação criptográfica falha: o caminho de erro cai em silêncio para "sem criptografia"?

## Lógica de negócio
Scanners não pegam isso; leia cada fluxo importante.
- Máquina de estados: dá para pular, repetir ou reverter etapas? Se a etapa 2 de 3 falha, a etapa 1 é desfeita?
- Corridas com impacto no negócio: gasto duplo, aprovação dupla, atualização perdida onde checar e agir não é atômico.
- Números: negativo, zero, estouro, arredondamento, coerção entre string e número.
- É a checagem certa para a regra de negócio, e não qualquer checagem?
- Confiança implícita: dado vindo do armazenamento ou da configuração, tido como seguro porque "validamos na entrada", embora outro caminho o tenha escrito.
- Tempo: expiração, agendamento, janelas de taxa, defasagem de relógio, fusos horários, momentos exatos de fronteira.
- Padrões: a postura de segurança quando falta configuração, uma flag está desligada, uma dependência caiu ou a migração está pela metade.

## Abuso de funcionalidades e vazamento de dados
Funcionalidades legítimas usadas para outra coisa.
- Exportação ou backup que inclui dados acima do acesso do solicitante, de outros inquilinos, conteúdo apagado ou rascunho, revisões antigas.
- Importação ou restauração que sobrescreve dados, pula validação ou escreve em coleções onde o usuário não pode escrever.
- Busca, filtro e ordenação como oráculo de conteúdo ou campos ocultos.
- Erros, tempos ou tamanhos diferentes para "não existe" versus "sem acesso"; enumeração por redefinição, convite ou cadastro.
- Tokens de preview e rascunho que liberam mais de um item; rascunhos visíveis em busca, feeds, sitemaps; CDN guardando páginas privadas.
- URLs de webhook ou callback definidas pelo usuário que o servidor busca (SSRF).

## Problemas encadeados e fronteiras de confiança
- Mapeie o que um ator de baixo privilégio pode ler, escrever, invocar e reter, e depois ligue apenas saídas concretas a decisões de confiança posteriores.
- Compare o que o componente A garante com o que o componente B assume (truncamento, coerção de tipo, normalização, escopo de inquilino).
- Uso de segunda ordem: nome de campo virando caminho, slug virando nome de arquivo, texto escapado entrando em renderização crua.
- Crescimento de capacidade: tokens, chaves de API, plugins ou agentes ficando mais amplos após delegação, renovação, cache ou mudança de papel.
- Janelas de ordenação: configuração inicial, migração, exclusão lógica, revogação versus expiração de cache, checagem versus uso.
- Reversão e recuperação (desfazer exclusão, restaurar, voltar revisão) devem reaplicar a propriedade e a autorização atuais.

## Coringa
Leia código que parece chato ou inacabado: caminhos experimentais, de compatibilidade e de contingência recebem a menor revisão. Use a API como a interface nunca usaria. Procure rotas, parâmetros e headers não documentados; combinações de funcionalidades que ninguém projetou; correções de segurança revertidas e checagens comentadas no histórico; ações de usuários válidos que prejudicam outros ou custam dinheiro ao operador; operações irreversíveis sem confirmação; suposições sobre o ambiente (relógio, DNS, banco local); e o que os testes não cobrem. Se um comentário diz "isto é seguro porque...", verifique.

## Varredura do óbvio (seja literal e completo)
- Senhas, chaves, tokens fixos no código; blocos `-----BEGIN`; credenciais padrão; dados de seed que funcionam em produção.
- Menções a `TODO/FIXME/HACK` sobre autenticação ou validação.
- Modo debug ou dev alcançável em produção; `/debug`, `/admin`, `/metrics`, `/env`, `/health` com detalhes sem proteção.
- `.env`, `*.pem`, `*.key`, `credentials.json` no repositório; cobertura do `.gitignore`.
- Dependências sem versão fixa; vulnerabilidades conhecidas no lockfile.
- `eval`, `exec`, `child_process`, `new Function`, `vm`, `import()` dinâmico com entrada.
- CORS `*`, ou credenciais com origem ampla; cookies sem `HttpOnly`, `Secure`, `SameSite`.
- Open redirects (`redirect`, `return`, `next`, `url`, `goto`, `continue`); endpoints só HTTP.
- Stack traces, caminhos internos ou SQL em erros de produção.
Uma flag não é um achado: rastreie o impacto primeiro (por exemplo, a falta de `HttpOnly` só importa se o cookie guarda uma sessão e nada precisa lê-lo).


---

# Referência: protocolo HTTP e autenticação (`references/web-protocol-and-auth.md`)

> Adaptado, com minhas palavras, de cloudflare/security-audit-skill (MIT, Copyright (c) 2025-2026 Cloudflare, Inc.). Não é uma cópia.

Leia para apps web, APIs, gateways, sessões, JWT, OAuth/OIDC, SAML, MFA, passkeys, recuperação e chaves de API. A revisão de controle de acesso pergunta "este ator pode fazer isto?"; este arquivo pergunta "a camada HTTP ou de identidade consegue confundir a quem pertencem a operação, a requisição, o nível de garantia ou o token?". Divida por: enquadramento de requisição e cache, autenticação no navegador, identidade federada, autenticação forte e recuperação, credenciais de serviço, ciclo de vida da sessão.

## Disciplina
- Achados de enquadramento e cache exigem duas interpretações da mesma requisição, resposta ou chave de cache: nomeie os dois componentes e o valor normalizado de cada lado.
- Para cada credencial ache a checagem de assinatura ou segredo e cada vínculo que seu papel exige: emissor, audiência, origem, cliente, sessão, ator, recurso, nível de garantia, expiração, estado de uso único.
- `Host`, `Forwarded`, `X-Forwarded-*`, `Origin`, `Referer`, destinos de redirecionamento, state de callback e URLs derivadas da requisição são decisões de confiança; rastreie cada uma até a identidade ou resposta que afeta.
- Header, atributo de cookie, pedido de MFA ou limite de taxa ausente não é achado sozinho; exija uma requisição inválida aceita, impacto entre atores, rebaixamento do nível de garantia ou divulgação de credencial.
- Se o proxy, IdP, navegador, certificado ou segredo está fora do repo, use `needs_validation`.

## Enquadramento e cache
- **Request smuggling:** front end e back end discordam sobre tamanho ou normalização de headers (`Content-Length` duplicado, `Transfer-Encoding`, downgrade HTTP/2, tratamento de CR/LF). Um servidor único atrás de um proxy gerenciado invisível tem pouca superfície confirmável pelo código.
- **Envenenamento de cache:** uma entrada altera a resposta em cache mas não está na chave do cache (host ou esquema encaminhado, cookies, normalização de query, headers de idioma).
- **Cache deception:** um caminho dinâmico privado é guardado em cache como arquivo estático por causa do tratamento de sufixo ou parâmetros de caminho; confira o `Cache-Control` de páginas autenticadas.
- **Host e headers encaminhados:** dados de host não confiáveis usados em URLs absolutas, roteamento de inquilino, links de redefinição, callbacks ou IP do cliente. Confira que o ingress confiável remove as cópias vindas do cliente.
- **Injeção de header:** dado não confiável em `Location`, `Set-Cookie` ou CSP com caracteres de controle.

## Sessões no navegador
- **CSRF:** toda mutação autenticada por cookie (formulário, JSON, multipart, method override, rotas legadas) deve rejeitar requisições entre sites por token, vínculo de mesmo site ou checagem estrita de Origin. `SameSite` só ajuda para o cookie e os contextos realmente em uso; CSRF de login é diferente.
- **Fixação e invalidação:** rotacione o id de sessão no login, na conclusão do MFA, em mudança de privilégio e na personificação; invalide no logout, troca de senha, revogação e desativação da conta (sessões no servidor, refresh tokens, cookies assinados, websockets, caches).
- **Escopo do cookie:** `Domain` ou `Path` amplos demais, transporte inseguro, conflitos com cookies irmãos. Flags ausentes isoladas são endurecimento, a menos que uma origem de menor confiança ou posição de rede realista consiga obter ou substituir a credencial.

## Identidade federada
Estabeleça primeiro se o componente é o servidor de autorização ou a parte confiante (relying party); a lista de redirect permitidos pertence ao primeiro, a verificação de token ao segundo.
- **JWT:** fixe o algoritmo e a origem da chave no servidor; confira a assinatura e depois `exp`, `nbf`, `aud`, `iss`; trate `kid`, `jku`, `x5u` como seletores não confiáveis; nada de decodificar sem verificar. Um token válido para outro serviço é inválido aqui.
- **OAuth/OIDC:** `redirect_uri` exato, `state` vinculado à sessão, PKCE e vínculo do código, emissor, audiência, assinatura e nonce do ID token, vínculo ao provedor escolhido em fluxos multi-provedor; compare as rotas inicial, de nova tentativa, deep link e de vinculação de conta.
- **SAML:** o elemento assinado deve ser o usado como identidade; parsing XML seguro; canonicalização; janela de validade, audiência, destinatário, correlação da requisição, estado de replay.

## MFA, passkeys, transições de conta
- **Cadastro e rebaixamento:** cadastrar, trocar, desativar um fator, gerar códigos de recuperação e confiar em um dispositivo exigem o nível de garantia prévio correto; o primeiro fator sozinho não pode substituir o segundo.
- **Vínculo do step-up:** um desafio deve se vincular a ator, sessão, nível de garantia alvo, operação, expiração e uso único; compare os fluxos de UI, API, lote, recuperação e retomados.
- **WebAuthn:** vincule challenge, RP ID, origem esperada, credencial, user handle, algoritmo e verificação de usuário à sessão que iniciou; no login verifique challenge, origem, pertencimento da credencial e assinatura.
- **Vinculação de contas:** adicionar provedor, passkey, e-mail ou telefone exige sessão atual, prova da nova identidade, step-up quando a política pede e state de callback vinculado à conta que iniciou; revise aceite de convite e desvincular/revincular.
- **Recuperação:** tokens de redefinição, recuperação por suporte, códigos de backup, troca de e-mail ou telefone costumam ser a porta mais fraca. Verifique aleatoriedade, vínculo a usuário e ação, expiração, uso único, controle de taxa, URL de entrega confiável e invalidação de tokens e sessões anteriores. Diferenças que revelam só a existência pública de uma conta não são automaticamente achados.

## Chaves de API e mTLS
- **Escopo e vínculo:** uma chave não deve alcançar mais inquilinos, recursos ou ambientes do que seu registro concede, e parâmetros da requisição não podem sobrescrever isso; atenção à confusão entre chave publicável e secreta, rotação, caches de revogação, endpoints em lote.
- **Exposição:** chaves em bundles, URLs, redirecionamentos, logs, artefatos de build. Um identificador público chamado de chave não é segredo.
- **mTLS:** nunca confie em headers de identidade de certificado vindos de pares arbitrários; se um proxy termina o mTLS, confira que só ele consegue conectar, que remove headers de identidade recebidos e que o backend vincula a identidade higienizada.
- **Contingência do ciclo de vida:** certificados expirados ou revogados não podem voltar em silêncio para operação só com bearer ou anônima.

## Movimentos universais
- Percorra emitir, guardar, transmitir, consumir, renovar, revogar para cada credencial e desafio, inclusive os caminhos de erro, nova tentativa, migração, legado e troca de conta.
- Liste toda porta para a mesma identidade e para a mesma operação sensível; a política efetiva é o caminho mais fraco.
- Para recuperação e vinculação, desenhe o grafo da conta antes e depois; cada aresta nomeia o ator atual, a prova da nova identidade, o nível de garantia, o vínculo de sessão e o efeito de revogação.

## Regras de validação
1. Aplique um portão de visibilidade do código: proxies, política do IdP, certificados, comportamento do navegador e segredos podem estar fora do repo.
2. Enquadramento e cache: nomeie os dois componentes e a interpretação ou chave divergente; mostre impacto entre usuários ou em resposta privada com fixtures locais.
3. Achados de token, MFA, passkey, vinculação, recuperação, chave e mTLS: cite a linha de verificação e o vínculo ausente; prove que o servidor aceita a transição ou credencial inválida.
4. CSRF: nomeie a credencial ambiente, a rota que muda estado, o formato de requisição entre sites aceito, a política do cookie e a checagem ausente. Ações só de leitura e tokens bearer não ambientes não contam.
5. Verifique padrões e versões do framework; se desconhecidos, `needs_validation`.
6. `confirmed` só com rastro completo e uma identidade, estado ou divulgação não autorizados observáveis.


---

# Referência: isolamento de dados e ciclo de vida (`references/data-isolation-and-lifecycle.md`)

> Adaptado, com minhas palavras, de cloudflare/security-audit-skill (MIT, Copyright (c) 2025-2026 Cloudflare, Inc.). Não é uma cópia.

Leia para dados multi-inquilino ou com controle de acesso, cópias derivadas (busca, cache, analytics), links de objetos, exportações, restaurações, migrações, exclusão e retenção. Siga um item de dado por todas as cópias e mudanças de estado. Divida alvos grandes: armazenamento primário, cache e busca, armazenamento de blobs, analytics e logs, exportação e backup, exclusão e revogação, migração.

## Disciplina
- Uma coluna de inquilino ou dono não é isolamento. Ache a consulta, chave, caminho, política ou controle em nível de linha que o impõe em cada caminho de leitura e escrita.
- Rastreie cópias derivadas: dado seguro na tabela primária pode ser inseguro em busca, cache, analytics, exportações, prévias, logs, réplicas e backups, cada um com outros acessos e retenção.
- Exclusão e revogação são promessas: confira cópias atuais, históricas, em cache, indexadas, exportadas, restauradas e em fila dentro da fronteira declarada do produto.
- Uma preferência de privacidade ou retenção não é automaticamente uma vulnerabilidade; exija uma fronteira de acesso explícita ou garantia de exclusão e um leitor ou operação posterior não autorizados.
- Prove localmente com dois inquilinos fictícios. Se política de armazenamento externo, CDN, atraso de réplica ou acesso a backup decidir, use `needs_validation`.

## Isolamento de inquilinos e objetos
- **Imposição ausente:** consulta de leitura, atualização, exclusão, listagem, contagem ou lote que não vincula o objeto ao inquilino autenticado, ou que pega o inquilino do corpo. Compare busca direta, relação aninhada, job em segundo plano, admin, importação e caminhos legados.
- **Colisão de chaves:** chaves de cache, caminhos de objeto, constraints únicas, ids de documentos de busca, arquivos temporários ou chaves de deduplicação sem o inquilino, de modo que dois inquilinos podem sobrescrever ou ler a mesma chave lógica.
- **Divergência entre política e consulta:** política em nível de linha, escopos padrão do ORM e clientes brutos aplicam predicados diferentes; confira joins, agregações, views, transações, clientes `unscoped` ou de serviço e caminhos de erro quando falta contexto.
- **Links assinados e chaves de blob:** devem vincular operação, objeto ou versão exatos, audiência, expiração e inquilino, e deixar de funcionar depois que a permissão de origem muda.

## Dados derivados e divulgação
- **Deriva em busca, cache e índice:** mudança de ACL ou ciclo de vida no registro primário que não invalida cópias pesquisáveis, em cache, embeddings, miniaturas, feeds ou prévias; filtre no momento da recuperação, não só na ingestão.
- **Logs, traces e analytics como leitores alternativos:** conteúdo privado ou credenciais enviados a sistemas com acesso mais amplo, retenção mais longa ou inquilinos misturados.
- **Enumeração e oráculos:** contagens, filtros, ordenação, erros, mensagens de constraint única, tempos ou checagens de existência que revelam estado protegido; exija um predicado confidencial concreto e uma diferença observável.

## Exportação, backup, restauração, migração
- **Escopo da exportação:** exportações, snapshots, pacotes de portabilidade e relatórios que incluem outros inquilinos, campos ocultos, linhas com exclusão lógica, segredos ou histórico acima do acesso do solicitante; autorize por item e autorize o download do arquivo final.
- **Autoridade de importação e restauração:** restauração que ignora dono, schema, ACL, unicidade ou validação, sobrescreve recursos ou recria registros num inquilino onde o solicitante não pode escrever; trate o conteúdo do arquivo como não confiável.
- **Padrões de migração:** linhas antigas sem campos de inquilino, ACL ou ciclo de vida; colisão de ids; leitores antigos e novos misturados durante o rollout; backfill, escrita dupla e caminhos de rollback.
- **Fronteiras de backup:** chaves, contas, réplicas, ambientes de restauração e snapshots de suporte com escopo mais amplo que os dados primários (geralmente `needs_validation`).

## Exclusão, revogação, ciclo de vida
- **Exclusão lógica e tombstones:** busca, pesquisa, travessia de relações, links, jobs ou restauração que ignoram o predicado de ciclo de vida; identificadores excluídos re-registrados antes de todas as referências sumirem.
- **Autorização obsoleta:** remoção de membro, mudança de ACL, retirada de consentimento, revogação de segredo ou rebaixamento de papel que não invalida sessões, caches, assinaturas, jobs ou dados materializados.
- **Retenção excedida:** exclusão feita no armazenamento primário enquanto jobs na fila, novas tentativas, exportações ou analytics recriam ou mantêm o dado; procure exclusão idempotente e propagação de tombstones.
- **Restauração reintroduzindo estado inválido:** desfazer, restaurar exclusão ou recuperar réplica trazendo de volta dados, credenciais, vínculos ou permissões que a política atual proíbe; reautorize e reaplique mudanças posteriores.

## Movimentos universais
- Escolha um registro protegido e desenhe os caminhos de escrita, consulta, cache, índice, evento, exportação, backup, exclusão e restauração; marque ator e inquilino em cada aresta.
- Rode os mesmos métodos de serviço para dois inquilinos fictícios, depois repita após mudança de ACL, exclusão, troca de conta e restauração.
- Comece por clientes de bypass, jobs em segundo plano, migrações, unicidade global e chaves de cache; costumam omitir a identidade escopada por requisição que os endpoints interativos carregam.

## Regras de validação
1. Nomeie o ator de menor confiança, o dado protegido, o dono afetado, a cópia ou operação alternativa e a divulgação ou alteração não autorizadas.
2. Cite a política pretendida e o caminho que a omite ou contradiz; confirme que nenhuma outra camada impõe a mesma condição.
3. Use inquilinos fictícios locais; pare no registro mínimo observável.
4. Se armazenamento externo, CDN, réplica, backup ou política de retenção decide, classifique como `needs_validation` com a checagem a ser observada pelo responsável.
5. `confirmed` só com linhagem completa e impacto concreto na fronteira.

---

# Referência: lado do cliente e navegador (`references/client-side.md`)

> Adaptado, com minhas palavras, de cloudflare/security-audit-skill (MIT, Copyright (c) 2025-2026 Cloudflare, Inc.). Não é uma cópia.

Leia quando decisões de confiança ou renderização não confiável acontecem no navegador: SPAs, frontends Next.js, extensões, webviews, service workers, apps offline. Esses caminhos incluem fontes que o servidor nunca vê: fragmento da URL, `window.name`, `postMessage`, conteúdo em cache. CSRF, sessões e callbacks no servidor estão em `web-protocol-and-auth.md`.

## Disciplina
- Um candidato no lado do cliente precisa de uma fonte controlável e de um ponto de execução ou divulgação; mostre dado influenciado pelo atacante chegando ao ponto.
- O impacto deve alcançar a sessão de uma vítima, outra origem ou armazenamento compartilhado. Injetar na própria página ou vazar os próprios dados não é achado.
- Escape do framework, política de mesma origem, CSP, COOP/CORP, escopo de service worker e padrões de `noopener` são controles reais; verifique-os antes de atribuir impacto.
- O armazenamento do navegador é compartilhado por origem e pode sobreviver ao login. Identifique quem escreve, quem lê e o que limpa cada registro (logout, troca de conta, ciclo de vida do worker).
- Se um header implantado, permissão de extensão ou versão do navegador decide, use `needs_validation`.

## DOM e estado de objetos
- **XSS no DOM:** rastreie `location`, `document.referrer`, `window.name`, dados de mensagens e armazenamento até `innerHTML`, `outerHTML`, `document.write`, APIs que avaliam strings, URLs executáveis, helpers HTML do jQuery ou saídas de emergência do framework (`dangerouslySetInnerHTML`). A interpolação normal do framework não é achado.
- **DOM clobbering:** atributos `id` ou `name` injetados que escondem um global ou objeto de configuração em que o código confia depois; exige markup que preserve o atributo e um uso relevante para segurança.
- **Poluição de protótipo:** chave do atacante chegando a merge profundo ou atribuição por caminho, mais um gadget alcançável que transforme a propriedade poluída em mudança de autorização, execução, navegação ou renderização. Poluição sem gadget não basta.

## Mensagens entre origens e rede
- **`postMessage`:** handlers precisam de lista exata de origens permitidas (e `event.source` quando frames compartilham origem); checagem por substring, prefixo ou regex sem âncora não é checagem. No envio, nunca use `*` para dados sensíveis.
- **WebSocket:** um upgrade que aceita cookies de qualquer origem sem checar `Origin` ou token do canal permite que uma página visitada leia ou mude dados como a vítima.
- **CORS com credenciais:** `Origin` refletido ou casado de forma fraca com credenciais e respostas sensíveis; curinga puro com credenciais é rejeitado pelos navegadores.

## Service workers e armazenamento
- **Registro e escopo:** conteúdo influenciável pelo atacante virando o script do worker, `Service-Worker-Allowed` amplo demais ou imports sem verificação na atualização.
- **Confusão de identidade no cache:** respostas personalizadas guardadas sem conta, inquilino ou estado de autenticação na chave, e servidas depois de logout ou troca de conta (confira roteamento de fetch, nomes de cache, navegação e fallbacks offline).
- **Divulgação por armazenamento:** tokens, respostas privadas ou rascunhos em `localStorage`, `sessionStorage`, IndexedDB ou Cache Storage legíveis por um componente de mesma origem menos confiável, ou usados depois da revogação. Guardar um token sozinho não é achado.
- **Confusão entre abas:** eventos `storage`, `BroadcastChannel` ou shared workers carregando identidade ou comandos entre abas sem vínculo com a sessão atual; abas obsoletas sobrescrevendo estado de autenticação mais novo.

## Vazamentos entre sites e navegação
- **XS-Leaks:** uma página do atacante distingue estado protegido por eventos de carga ou erro, estado de frame, redirecionamentos, tempo, estado do cache ou tamanho da resposta enquanto o navegador envia os cookies da vítima; exige um predicado secreto concreto (por exemplo "este objeto privado existe?").
- **Opener e estado de janela:** `window.opener` retido ou janelas nomeadas que revelam estado ou influenciam navegação privilegiada; confira COOP, `noopener`, origem exata.
- **Clickjacking:** uma ação que muda estado e pode ser concluída dentro de um frame porque falta `frame-ancestors` ou equivalente; headers em páginas só de leitura são endurecimento.
- **Confusão de navegação:** redirecionamento no cliente a partir de fonte do usuário sem política de esquema e host (`javascript:`, `data:`); reverse tabnabbing só onde o código mantém o opener.

## Movimentos universais
- Comece pelos pontos de risco (DOM, navegação, workers, mensagens, armazenamento) e rastreie de volta às fontes do navegador e do servidor; registre a política do navegador que deveria barrar.
- Teste troca de conta, logout, atualização de worker, fallback offline e abas obsoletas numa origem local com contas fictícias.
- Para XS-Leaks, liste apenas predicados provados por código e comportamento local do navegador, depois nomeie o header ou a escolha de renderização que remove o oráculo.

## Regras de validação
1. Cite fonte, ponto de risco, política do navegador, origem ou sessão afetada e a mudança ou divulgação observável.
2. Poluição de protótipo: prove a escrita recursiva e o gadget. Clobbering: prove que o markup sobrevive e o valor escondido é usado.
3. Workers e armazenamento: prove que uma escrita controlada pelo atacante alcança outra conta, inquilino ou estado de autorização posterior.
4. Mensagens, CORS, WebSocket, XS-Leaks: mostre a checagem exata de origem e o estado ou ação exposto; confirme que CSP, COOP/CORP, cookies e SameSite já não bloqueiam.
5. `confirmed` só com caminho completo no cliente e evidência local limitada; senão `needs_validation` com o header, permissão ou fato do navegador necessário.


---

# Referência: nuvem e implantação (`references/cloud-and-deployment.md`)

> Adaptado, com minhas palavras, de cloudflare/security-audit-skill (MIT, Copyright (c) 2025-2026 Cloudflare, Inc.). Não é uma cópia.

Leia quando o repositório define identidade em nuvem, infraestrutura como código, contêineres, Kubernetes, serverless ou workers de borda, ingress, armazenamento de objetos, serviços gerenciados ou configuração por ambiente. O código costuma mostrar intenção, não fato ao vivo; separe defeitos confirmados pelo código de perguntas sobre a implantação. Confiança de build e promoção está em `supply-chain-and-release.md`; escopo de inquilino no armazenamento de dados em `data-isolation-and-lifecycle.md`.

## Disciplina
- Não deduza uma exposição real só de um manifesto. Estabeleça qual ambiente o usa, quais padrões ou overlays o alteram e se o caminho está ativo.
- Mapeie a identidade de cada workload para as operações e recursos que ela alcança. Política ampla só é achado quando entrada de menor confiança consegue direcioná-la a uma ação não autorizada.
- Ingress, proxies, malhas, serviços de metadados e políticas de admissão são fronteiras reais, mas só conte um controle quando sua configuração e vínculo estiverem visíveis.
- Referência a um segredo não é divulgação de segredo; exija um leitor, saída, log, artefato ou contingência insegura de menor confiança.
- Configuração ativa no repo mais renderização ou avaliação de política local pode ser `confirmed`; política da conta, vínculo de rede, admissão em runtime e deriva são `needs_validation`.

## Identidade de workload e IAM
- **Excesso de alcance:** uma identidade de workload, função, pod ou nó que age sobre outros inquilinos, contas ou recursos, com alvo escolhido por entrada não confiável da requisição ou do job. Revise condições de política, padrões de recurso, vínculo de service account, mapeamento de namespace, credenciais de contingência.
- **Confusão de papéis entre contas:** assunção de papel, external IDs, troca de tokens ou federação que aceitam declarações não vinculadas à conta, audiência, repositório, namespace ou workload pretendidos.
- **Metadados como autorização:** app que confia em headers de identidade, tags, labels ou ids de conta fornecidos pelo chamador. IAM da nuvem e autorização da aplicação são checagens separadas.

## Ingress, rede, plano de controle
- **Alcance inesperado:** ingress, serviço, listener, security group, mapeamento de porta ou bind que expõe admin, debug, métricas, nó ou APIs internas. Controles de rede ausentes sozinhos são `needs_validation`; uma rota pública definida no repo para um handler sensível pode ser `confirmed`.
- **Bypass do proxy confiável:** backends que aceitam identidade encaminhada ou sujeito mTLS de pares fora do ingress pretendido, ou portas alternativas e caminhos de health ou legados que pulam a malha; confira remoção de headers e comportamento de falha aberta.
- **Metadados e serviços internos:** URLs não confiáveis alcançando metadados da instância, sockets do runtime ou APIs internas com credenciais do workload (o tratamento de URL está em `attack-classes.md`; aqui confira rede, versão de metadados e identidade).

## Contêineres e orquestração
- **Capacidade do host ou do plano de controle:** workload de menor confiança que consegue escolher modo privilegiado, capabilities, namespaces do host, caminhos do host, montagem de dispositivos, sockets do runtime ou tokens de service account. Ausência de seccomp ou de sistema de arquivos somente leitura é endurecimento, a menos que uma operação alcançável cruze a fronteira.
- **Inconsistência de caminhos de política:** um caminho de deploy impõe política de imagem, namespace, recurso, segredo ou privilégio enquanto outro controller, job, atualização ou restauração não impõe.
- **Confiança em labels e namespaces:** política de rede, admissão ou identidade baseada em labels ou nomes que um ator de menor confiança pode definir.

## Configuração e ciclo de vida de segredos
- **Deriva de precedência de controles:** valores de dev, padrões de chart, variáveis de ambiente, flags, feature gates, injeção de sidecar ou overlays regionais que desativam autenticação, segurança de transporte, escopo de inquilino ou auditoria num ambiente implantado; renderize a configuração final de cada ambiente mantido.
- **Exposição de segredos entre fronteiras:** segredos em logs, relatórios de falha, argumentos de processo, ambiente compartilhado ou montagens amplas.
- **Renovação e contingência em falhas:** falha ao montar, renovar ou revogar credenciais que deixa credenciais antigas ativas ou faz o app aceitar um modo de identidade mais fraco.

## Armazenamento gerenciado, eventos, borda
- **Política de objetos e URLs assinadas:** política de bucket ou CDN, chaves e URLs assinadas que não vinculam ator, operação, namespace, audiência ou expiração; caminhos de listagem, versão e escrita além dos de leitura.
- **Identidade de eventos:** funções que confiam em campos do corpo do evento como origem em vez de validar o envelope assinado pelo provedor, tópico, conta, região e estado de replay; compare push, pull, nova tentativa e dead-letter.
- **Descompasso borda versus origem:** runtime de borda ou serverless que assume segredos, APIs, isolamento ou política de inquilino diferentes dos da origem, ou fallback para a origem alterando autoridade ou cache.

## Movimentos universais
- Renderize cada ambiente mantido e monte uma matriz: portas expostas, identidade do workload, pares de rede, segredos montados, recursos de nuvem. Diferenças precisam de explicação do responsável.
- Siga uma requisição, objeto, label ou evento de menor confiança até a política de nuvem; mostre qual credencial executa a operação final e qual condição deveria delimitá-la.
- Compare deploy normal, migração, restauração, manutenção de nó, failover e caminhos locais ou de emulador; confira o comportamento quando a malha, a admissão, a identidade ou o serviço de segredos/políticas estiver fora do ar.

## Regras de validação
1. Estabeleça o caminho ativo no código e o objeto efetivamente implantado, ou use `needs_validation` nomeando o manifesto renderizado ou vínculo ausente.
2. Nomeie o chamador ou workload, a identidade, o seletor controlável, o recurso afetado e a operação ou divulgação não autorizada.
3. Verifique padrões do provedor e do orquestrador na versão fixada; não assuma IP público, serviço de metadados alcançável, firewall aberto nem admissão ausente.
4. Checagens locais podem renderizar templates, avaliar política ou rodar um emulador com identidades fictícias; nunca sonde endpoints ao vivo nem altere recursos compartilhados na nuvem.
5. `confirmed` só com rastro ativo completo e resultado concreto na fronteira.

---

# Referência: cadeia de suprimentos e release (`references/supply-chain-and-release.md`)

> Adaptado, com minhas palavras, de cloudflare/security-audit-skill (MIT, Copyright (c) 2025-2026 Cloudflare, Inc.). Não é uma cópia.

Leia quando o alvo resolve dependências, compila a partir de contribuições externas, roda CI, cria e assina artefatos de release, carrega plugins ou atualiza software implantado. O domínio é a cadeia de confiança do código-fonte e da dependência até o artefato que um usuário ou servidor executa. Divida: resolução de dependências, isolamento de CI, proveniência de artefatos, autorização de release, confiança em atualizador e plugins.

## Disciplina
- Uma dependência mutável ou com vulnerabilidade conhecida não é achado por si só. Mostre quem pode influenciar a resolução, qual build a consome e qual fronteira de execução ou release vem depois.
- Siga a integridade por cada passagem: identidade do código, entradas resolvidas, worker de build, identidade do artefato, resultado de testes, assinatura ou atestado, promoção, consumidor da atualização.
- A configuração de CI é código de autorização: qual evento disparou o workflow, o código de quem roda, quais segredos e tokens existem, o que pode publicar ou alterar.
- Um checksum buscado do mesmo lugar não confiável que o artefato não prova nada independente. Nomeie a raiz de confiança e o comportamento de falha.
- Fatos hospedados (proteção de branch, runners, configurações do registro, serviço de assinatura) são `needs_validation`, a menos que estejam visíveis.

## Dependências e entradas de build
- **Confusão de namespace:** configuração do resolvedor que pode escolher o namespace público ou privado errado, registro de contingência, espelho ou URL de origem; confira nomes de pacotes, prioridade de fontes, uso de lockfile e checksum, resolução específica de plataforma.
- **Entradas mutáveis:** builds que consomem branches, tags, submódulos, ferramentas baixadas, includes remotos, actions de CI flutuantes ou tags de contêiner que podem mudar sem revisão. Exija um escritor de menor confiança e um caminho até a saída confiável.
- **Proveniência de código gerado:** schemas, arquivos vendorizados, clientes gerados ou blobs entregues sem a mesma revisão do código-fonte; compare a regeneração com a saída versionada.
- **Contexto de build:** segredos, configuração local, metadados do repositório ou fixtures entrando num pacote ou imagem porque as regras de ignore são frouxas; confirme que o artefato realmente expõe uma credencial ou dado privado.

## CI e automação
- **Código não confiável em workflow privilegiado:** pull requests de forks, comentários de issue, atualizações de dependência ou eventos externos que rodam código controlado por contribuidor com segredos, tokens de escrita ou direito de deploy (no GitHub Actions o caso clássico é `pull_request_target` ou `workflow_run` com checkout do head do PR). Compare gatilho, ref do checkout, portão de aprovação, proteção de ambiente e redução de permissões.
- **Injeção de comandos e expressões:** nomes de branch, mensagens de commit, títulos de issue, nomes de artefato ou valores de matriz colocados em comandos de shell ou expressões sem validação; passe-os por variáveis de ambiente.
- **Mistura de cache e artefatos:** um job de menor confiança escrevendo cache, artefato ou workspace que um job de maior confiança restaura e executa ou publica; confira chaves de cache, identidade do produtor, vínculo por digest.
- **Excesso de identidade da automação:** tokens com mais permissões, escopo ou duração do que o job precisa, quando entrada não confiável pode escolher o alvo. Menor privilégio sozinho é endurecimento; exija uma ação privilegiada alcançável.

## Release e atualização
- **Substituição entre build e promoção:** testes, revisão, assinatura e publicação referindo-se a tags, nomes de arquivo ou canais em vez do mesmo digest imutável; confira cada cópia e reempacotamento.
- **Autorização de release:** assinaturas aceitas do workflow, branch, ambiente ou papel de chave errados; o consumidor deve verificar as declarações de identidade dentro do atestado, não só que existe uma assinatura; rotação, expiração e revogação devem falhar fechado.
- **Metadados de atualização e rollback:** atualizadores que autenticam os bytes mas não versão, produto, plataforma, canal, expiração ou estado de rollback, ou que misturam metadados e payload de transações diferentes.
- **Expansão de confiança em plugins:** extensões que ganham autoridade no host além do escopo declarado, troca de identidade do publicador ou hooks de instalação rodando antes das checagens de autenticidade. Instalar de propósito um plugin do mesmo usuário não é fronteira de privilégio.

## Movimentos universais
- Caminhe para trás, de um digest publicado ou atualização instalada, até cada código-fonte, entrada gerada, credencial, worker, cache, resultado de teste e decisão de autorização.
- Compare lado a lado eventos de workflow não confiáveis e protegidos; marque cada canal persistido que cruza entre eles e exija identidade imutável e confiança no produtor.
- Revise caminhos de falha: chave revogada, download falho, atestado ausente, release parcial por plataforma, rollback, queda do registro. A política de falha faz parte da integridade do release.

## Regras de validação
1. Nomeie o ator de menor confiança, a fonte, cache, artefato ou metadado controlável, o consumidor confiável e a publicação, inclusão de código, divulgação de segredo ou execução não autorizadas resultantes.
2. Prove a identidade do artefato na passagem quebrada: um nome mutável diferente ou digest não vinculado deve chegar a um consumidor real.
3. Verifique padrões de gerenciador de pacotes, host, registro e assinatura na versão fixada; controles hospedados desconhecidos são `needs_validation`.
4. Valide localmente com um repositório de fixture inofensivo, marcador de credencial fictício e registro local; nunca publique nem altere um release real.
5. `confirmed` só com uma passagem completa visível no código e resultado significativo.


---

# Referência: exaustão de recursos e disponibilidade (`references/resource-exhaustion-and-availability.md`)

> Adaptado, com minhas palavras, de cloudflare/security-audit-skill (MIT, Copyright (c) 2025-2026 Cloudflare, Inc.). Não é uma cópia.

Leia quando requisições, mensagens, arquivos, estado de inquilino ou trabalho de agentes não confiáveis podem consumir CPU, memória, disco, conexões, workers, APIs pagas ou capacidade de fila, ou podem derrubar ou travar um serviço compartilhado. Isto separa uma vulnerabilidade de disponibilidade revisável de um problema geral de desempenho. Nunca valide estressando um serviço ao vivo ou compartilhado.

## Disciplina
- Exija um caminho de entrada até custo, um limite efetivo ausente e um impacto sobre outro usuário, serviço compartilhado, função de segurança ou gasto pago pelo operador. Trabalho que só deixa lento o processo do próprio solicitante não é vulnerabilidade de serviço.
- Limite de taxa ausente não basta. Confira limites de corpo, mensagem e arquivo, concorrência, filas, prazos, constraints do banco, gateways a montante e cotas por inquilino antes de chamar um caminho de ilimitado.
- Não rode testes de estresse, saturação ou em produção. Use análise de complexidade, fixtures pequenas de fronteira, chamadas pagas simuladas, limites locais estritos e testes determinísticos de cancelamento.
- Declare custo do atacante, trabalho do serviço, persistência, escopo e recuperação. Uma entrada limitada com efeito superlinear ou duradouro compartilhado é pior que volume sustentado.
- Limites a montante, topologia, autoescala ou cota paga fora do repo levam a `needs_validation`.

## Amplificação computacional
- **Trabalho superlinear:** backtracking catastrófico de regex, parsing aninhado, validação recursiva, travessia de grafos, expansão de templates, comportamento adversário de ordenação ou hash. Derive a profundidade ou tamanho aceitos e a complexidade; mostre uma curva de crescimento limitada localmente.
- **Descompressão e representação:** entrada comprimida, esparsa, aninhada ou codificada que se expande muito além do tamanho checado; verifique limites após cada expansão nas etapas do parser (arquivos compactados, imagens, fontes, documentos).
- **Amplificação de consultas:** requisições pequenas causando varreduras amplas, joins patológicos, fan-out, ordenações sem limite ou muitas chamadas a jusante porque profundidade, cardinalidade de filtros, paginação ou campos de expansão não são limitados (profundidade GraphQL, cadeias de `include` em ORMs).

## Acúmulo de recursos
- **Buffering e cardinalidade:** corpos, streams, uploads, sessões, chaves de cache únicas, labels de métricas, campos de log, assinaturas ou jobs pendentes crescendo sem limites por item e agregados; confira a limpeza em desconexão, timeout, cancelamento e parse parcial.
- **Vazamentos:** sockets, arquivos, cursores, timers, subprocessos, arquivos temporários ou referências de objetos retidos após trabalho malformado ou cancelado; confirme que o vazamento se repete e afeta um pool compartilhado.
- **Trabalho após cancelamento:** timeout do cliente, desconexão ou autorização falha que devolve o controle enquanto o trabalho no banco, modelo, rede ou worker continua; rastreie prazos e cancelamento em todas as camadas.

## Cotas e escalonamento
- **Trabalho antes da autenticação:** parsing caro, busca de chave, criptografia, descompressão ou requisições de saída antes da autenticação e do primeiro portão de tamanho ou taxa.
- **Falhas de contabilização:** cotas atreladas a algo que o atacante controla (IP, rota, prefixo de chave, id de tarefa) ou com estouro, corridas distribuídas, brechas de nova tentativa, reconexão e troca de conta.
- **Inanição:** jobs de baixa prioridade ou controlados pelo atacante segurando locks, workers, vagas do pool do banco, turnos do event loop ou prioridade do escalonador de que outros usuários precisam.

## Falha e recuperação
- **Erro fatal alcançável:** entrada não confiável chegando a panic, abort, exceção não tratada, saída do processo, ciclo de locks ou loop infinito num processo compartilhado; confirme o escopo do supervisor (um worker ou o serviço todo). No Node.js uma rejeição não tratada ou exceção não capturada pode encerrar o processo.
- **Tempestade de retentativas:** timeouts ou processamento parcial que disparam novas tentativas sincronizadas ou ilimitadas, sem jitter, tetos, circuit breaker ou deduplicação.
- **Registros venenosos:** uma mensagem malformada falhando repetidamente na cabeça de uma fila compartilhada, partição, varredura de inicialização ou migração; confira a política de pular e de quarentena.
- **Recuperação insegura:** reinício, restauração ou limpeza que reconstrói estado ilimitado, ignora cotas atuais ou restaura a entrada que falha de novo.

## Movimentos universais
- Monte uma tabela de entrada até recurso: tamanho ou cardinalidade aceitos primeiro, trabalho antes da autenticação, fan-out a jusante, persistência, pool compartilhado, dono do limite e da limpeza, recuperação.
- Compare limites agregados com limites por objeto; dez mil itens válidos de um byte podem escapar de um limite por mensagem e esgotar o estado do inquilino todo.
- Valide só num fixture isolado com limites estritos de CPU, memória e tempo; simule chamadas externas e pagas; pare quando o limite ausente ou o cancelamento for observável.

## Regras de validação
1. Nomeie a entrada não confiável, o trabalho do solicitante, a amplificação do serviço ou recurso retido, o raio de impacto compartilhado e a recuperação. Limites ausentes sem impacto compartilhado são endurecimento.
2. Confirme que nenhum limite visível a montante, no parser, na fila, no inquilino ou no framework impede o caminho.
3. Superlinear: mostre a complexidade aceita e o crescimento limitado. Vazamentos: mostre retenção repetível. Caminhos fatais: identifique o isolamento de processo e supervisor.
4. Priorize pouco esforço do solicitante, alcance sem autenticação, escopo entre inquilinos, persistência e má recuperação; nunca valide com impacto real de disponibilidade.
5. `confirmed` só com prova local segura e efeito compartilhado significativo.

---

# Referência: protocolos, RPC e mensageria (`references/protocols-rpc-and-messaging.md`)

> Adaptado, com minhas palavras, de cloudflare/security-audit-skill (MIT, Copyright (c) 2025-2026 Cloudflare, Inc.). Não é uma cópia.

Leia para gRPC, transportes GraphQL, Protobuf e schemas semelhantes, protocolos próprios, streaming, webhooks, brokers, filas, pub/sub e barramentos de eventos. Cobre identidade do par, como as mensagens são interpretadas, roteamento, replay, ordenação e entrega. Divida por par produtor e consumidor, papel externo ou interno, caminhos síncronos, de streaming e assíncronos.

## Disciplina
- "Interno" não é autenticação. Nomeie a identidade do par em cada salto e como ela vira o ator da aplicação usado na autorização.
- Validação de schema prova o formato, não a proveniência, a autoridade sobre o recurso, a ordenação nem valores seguros. Siga os campos decodificados até a política e os efeitos colaterais.
- Garantias do broker diferem das garantias da aplicação. Escreva o comportamento de retentativa, ordenação, confirmação, deduplicação e transação antes de julgar mudanças de estado.
- Divergência entre parsers exige dois consumidores, versões ou formas de fio concretos e um valor divergente relevante para segurança.
- ACLs do broker, identidade da malha e vínculo de tópicos fora do repo são `needs_validation`.

## Enquadramento, schema, interpretação
- **Divergência de fronteira e canonicalização:** componentes discordam sobre tamanho, compressão, campos duplicados ou desconhecidos, codificação, largura numérica ou precedência entre envelope e corpo; compare parsers gerados e próprios, gateways, bindings de linguagens e conversores de versão.
- **Confusão de união, enum e padrão:** variantes desconhecidas, discriminadores ausentes, valores zero, privilégios padrão ou mapeamentos de compatibilidade chegando a código que assume um caso validado; confira despacho exaustivo e como consumidores antigos leem campos novos.
- **Descompasso entre envelope e payload:** autorização usando metadados de roteamento enquanto o handler age sobre outro inquilino, sujeito ou remetente no corpo; decida qual fonte é a autoritativa e impeça os clientes de sobrescrevê-la.

## Identidade e autorização em RPC
- **Interceptors e rotas:** um interceptor de autenticação que cobre chamadas unárias mas não streams, reflection, health, caminhos transcodificados por gateway, serviços de compatibilidade ou mensagens individuais de um stream.
- **Canal versus ator declarado:** mTLS ou identidade de workload autentica um canal, mas um campo controlado pelo chamador escolhe o usuário ou inquilino; vincule os dois por política determinística.
- **Streams e lotes:** autorizados uma vez, depois itens posteriores nomeiam outros recursos ou continuam após revogação de papel, vínculo ou token; reverifique onde o escopo pode mudar e vincule assinaturas ao ator original.
- **Ids de correlação:** ids previsíveis, reutilizados ou entre inquilinos que deixam uma resposta, webhook, cancelamento ou confirmação satisfazer a operação pendente de outro chamador.

## Brokers e filas
- **Escopo de tópicos e assinaturas:** publicadores ou assinantes que conseguem escolher o tópico, curinga, grupo de consumidores, partição, fila de resposta ou rota de dead-letter de outro inquilino; texto do inquilino dentro do payload não é isolamento.
- **Dead letters e diagnósticos:** mensagens com falha, tópicos de erro, traces ou visões de operadores que expõem segredos ou payloads entre inquilinos a um consumidor de menor confiança.
- **Produtor não confiável como plano de controle:** um corpo de mensagem que se declara evento de admin, callback de provedor ou instrução de migração sem um produtor autenticado; verifique assinaturas e vínculo de origem, conta e audiência (webhooks: verifique a assinatura sobre o corpo bruto e o timestamp).

## Replay, ordenação, transações
- **Entrega duplicada:** novas tentativas que repetem um efeito colateral porque a deduplicação não existe, roda depois da mudança ou usa chave que colide entre inquilinos; use chaves de idempotência delimitadas por inquilino e operação.
- **Mensagens obsoletas ou fora de ordem:** estado antigo, vínculo revogado ou trabalho cancelado chegando depois do estado novo e sobrescrevendo-o; confira campos de sequência ou versão, tombstones e fluxos de replay.
- **Ordem de ack e commit:** confirmar antes do commit durável perde trabalho; fazer commit antes de um ack não confiável duplica; prefira outbox e inbox transacionais.
- **Transições parciais com vários consumidores:** vários consumidores implementando uma mesma mudança de autorização ou de negócio em que retentativas deixam só parte confirmada; ache invariantes que precisam ser atômicas ou compensadas com a autorização atual.

## Movimentos universais
- Desenhe produtor, broker ou transporte, gateway, consumidor, armazenamento para cada família de mensagens; em cada salto anote o par autenticado, os campos de inquilino autoritativos, a validação e o efeito colateral.
- Alimente a mesma fixture pequena em cada versão de schema ou binding; teste mensagens duplicadas, ausentes, desconhecidas, de fronteira, repetidas e fora de ordem sem gerar carga.
- Compare caminhos normal, de nova tentativa, dead-letter, replay, migração, reflection, stream e gateway: a política deve sobreviver a trocas de transporte.

## Regras de validação
1. Nomeie o produtor ou par realista, a mensagem aceita, a identidade autenticada do canal, o recurso afetado e a mudança ou divulgação não autorizada.
2. Alegações de divergência citam os dois parsers e o valor decodificado divergente; rejeição segura por qualquer um dos lados impede a confirmação.
3. Alegações de replay e ordem estabelecem as garantias reais de entrega e reproduzem a falha da invariante com um transporte local limitado.
4. Alegações de autorização e isolamento conferem todas as camadas visíveis de interceptor, ACL, gateway e consumidor.
5. `confirmed` só com o ciclo de vida completo da mensagem e um resultado significativo observado.


---

# Referência: IA, LLM e agentes (`references/ai-and-llm.md`)

> Adaptado, com minhas palavras, de cloudflare/security-audit-skill (MIT, Copyright (c) 2025-2026 Cloudflare, Inc.). Não é uma cópia.

Leia quando um modelo de linguagem participa de uma decisão sensível à segurança: assistentes de chat, RAG, memória persistente, agentes que chamam ferramentas, servidores e clientes MCP, prompts montados com entrada não confiável, ou código que age sobre a saída do modelo. O fluxo-chave é conteúdo não confiável, para modelo ou memória, para capacidade ou ponto de risco. As fronteiras comuns (transporte, controle de acesso, consultas, arquivos, renderização) continuam valendo; este arquivo cobre a camada de delegação. O desenho de funcionalidades de IA do produto está em `ia-no-produto`.

## Disciplina
- Injeção de prompt sozinha não é achado. Exija uma falha de fronteira no código: conteúdo chegando ao contexto de outro ator, invocando autoridade que o solicitante não tem, divulgando dados que ele não pode ler ou acionando um ponto de risco que ele não alcançaria diretamente.
- Saída do modelo, memória, descrições de ferramentas e respostas MCP são entrada não confiável. Aponte o código que concede autoridade, confia na saída, grava estado durável ou alimenta um ponto de risco.
- Um prompt de proteção (guardrail) não é fronteira. Conte apenas checagens determinísticas, autorização por recurso, isolamento, vínculos e credenciais restritas.
- Declare o atacante, o ator afetado, a identidade efetiva, o recurso, a ação exata e o impacto. Um usuário pedindo ao agente para usar a própria autoridade não é defeito só porque um modelo executa.
- Autorização e vínculo de ação são coisas distintas: conteúdo do atacante que faz uma ação acontecer sob a autoridade válida de uma vítima é uma falha de vínculo de ação se a vítima não pretendia nem aprovou aquela ação exata.
- Se um comportamento de provedor, modelo, renderizador ou identidade não pode ser observado localmente, use `needs_validation`.

## Contexto, recuperação, memória
- **Injeção indireta:** um atacante escreve um documento de RAG, página, arquivo, e-mail, issue ou resposta de ferramenta que entra no contexto de outro ator. Rastreie quem escreve cada fonte, como a recuperação é delimitada, a sessão de quem a lê e qual capacidade está ligada. O defeito é o controle determinístico ausente, não o texto persuasivo.
- **Vazamento de contexto:** histórico, embeddings, resultados de recuperação ou caches de prompt com chaves amplas demais; confira o filtro de inquilino e ACL dentro da consulta e em cada chave de cache.
- **Envenenamento de memória:** conteúdo do atacante ou resumos do modelo gravados em memória que depois molda outra tarefa, usuário ou sessão privilegiada; revise quem cria, atualiza, mescla e apaga memória, sua proveniência e escopo de inquilino, e se observações de baixa confiança viram instruções duráveis.
- **Confusão de papel e proveniência:** montagem de prompt que deixa texto não confiável se passar por mensagem de sistema, turno anterior, resultado de ferramenta ou registro de memória (concatenação de strings, histórico sem tipos, campos de papel definidos pelo chamador).

## Ferramentas e ações
- **Injeção em argumentos de ferramentas:** argumentos produzidos pelo modelo chegando a SQL, shell, arquivos, busca de URL ou APIs privilegiadas sem validação no handler. Trate o schema da ferramenta como parsing de entrada; saída estruturada restringe o formato mas não prova autorização, caminhos seguros nem URLs seguras.
- **Agência excessiva e confused deputy:** o agente roda com identidade de serviço ou credencial ampla e o handler não reverifica a permissão do usuário solicitante sobre o recurso nomeado. Uma credencial compartilhada com escopo de consulta por usuário imposto está correta.
- **Vínculo da aprovação:** um usuário aprova uma ação descrita mas a execução pode usar argumentos, recurso, ator ou um turno posterior diferentes; vincule a confirmação à chamada de ferramenta normalizada.
- **Schema versus despachante:** aliases, campos extras, chaves duplicadas, coerções ou objetos livres que o despachante lê de forma diferente do validador de schema; valide de novo onde os valores viram seletores ou opções.
- **Laços descontrolados:** uma requisição limitada enfileirando gastos, envios, mutações ou chamadas externas repetidos sem orçamento por requisição, autorização por ação, cancelamento ou idempotência; raciocine pela contabilidade no código, não esgote um serviço.

## MCP e subagentes
- **Herança de confiança:** uma tarefa delegada recebendo a sessão inteira, credenciais, memória ou capacidades em vez do mínimo de autoridade; confira ator, inquilino e audiência da credencial em cada chamada e trate os resultados devolvidos como não confiáveis.
- **Confusão de identidade:** roteamento por nomes de servidor, nomes de ferramenta, ids de requisição, URIs de recurso ou apelidos escolhidos pelo modelo, influenciáveis pelo atacante, em vez da conexão autenticada e da requisição pendente; dois servidores reivindicando o mesmo nome de ferramenta; reconexões mudando vínculos.
- **Metadados como política:** descrições, metadados de recursos, prompts ou schemas vindos de um par MCP tratados como autorização. Podem orientar o modelo, mas não conceder capacidade; ache a lista de permissão determinística e a autorização no handler.

## Saída e divulgação
- **Renderização insegura:** saída do modelo chegando a pontos HTML, Markdown, template, URL ou comando sem a codificação do ponto (veja `client-side.md`).
- **Extração de contexto sensível:** o contexto montado contém credenciais, dados de outros usuários ou valores de política que concedem acesso, e a saída influenciada pelo usuário os expõe. Revelar instruções genéricas que não cruzam fronteira de dados não é achado.

## Movimentos universais
- Desenhe quatro mapas: identidades de execução, capacidades, fontes de contexto ou memória graváveis, destinos de saída; depois ligue o ator inicial à autoridade final.
- Comece pelas ferramentas com efeito colateral e volte pelo despachante, schema, confirmação, contexto, recuperação e ingestão; comece pelas leituras de memória durável e rastreie cada escritor.
- Compare os caminhos direto, em fila, nova tentativa, retomada, lote e delegado para a mesma ação: o portão mais forte deve valer depois que os argumentos estão finais e antes de cada efeito colateral.

## Regras de validação
1. Nomeie a fronteira cruzada e o resultado observável.
2. Confused deputy: prove que a ferramenta não tem autorização de solicitante e recurso e que o atacante não poderia fazer aquilo normalmente. Vínculo de ação: prove que conteúdo do atacante causou uma ação sob a autoridade da vítima que ela não pediu nem aprovou.
3. Memória ou recuperação: cite a escrita controlada pelo atacante e a leitura posterior entre atores ou decisão privilegiada.
4. Compare o objeto aprovado ou validado com o que o handler usa; confirme uma ação não solicitada localmente observável sem estender para execução danosa.
5. Identidade MCP: verifique a conexão autenticada, a correlação da requisição, o namespace da ferramenta e a credencial efetiva; identidade de servidor externo ou roteamento são `needs_validation`.

---

# Referência: desktop, mobile e IPC local (`references/desktop-mobile-and-local-ipc.md`)

> Adaptado, com minhas palavras, de cloudflare/security-audit-skill (MIT, Copyright (c) 2025-2026 Cloudflare, Inc.). Não é uma cópia.

Leia só para apps desktop ou móveis, helpers privilegiados, atualizadores, daemons locais, hosts de webview, handlers de deep link, hosts de native messaging e IPC local. Declare a capacidade inicial do atacante: outro app, outro usuário do SO, um processo em sandbox, um documento baixado, conteúdo web remoto. O comportamento de webview no navegador está em `client-side.md`; a autenticidade de atualizações em `supply-chain-and-release.md`. Para PWA veja `mobile-pwa`.

## Disciplina
- Estabeleça o atacante realista. Prejudicar a própria conta com a própria autoridade não é violação de fronteira.
- Caminhos, nomes de processo, ids de bundle e campos de remetente não são autenticação do par; use credenciais do par no SO, identidade do código, handles de capacidade ou estado protegido do canal.
- Uma ponte nativa ou helper deve autorizar cada operação e o recurso final depois do parsing; uma interface confiável não torna os argumentos confiáveis.
- Sandbox do SO, assinatura, entitlements, permissões, ACLs do keychain e política de componentes exportados são controles reais quando visíveis.
- Assinatura, merge de manifesto, versão do SO, política do dispositivo ou ACL do instalador não observáveis significam `needs_validation`.

## Deep links e passagens
- **Ambiguidade de esquema customizado:** outro app ou página invocando uma rota que muda estado, importa dados, conclui o login ou escolhe uma conta sem sessão atual e vínculo de callback de uso único; confira normalização de URI, parâmetros duplicados, handlers exportados, links repetidos.
- **Passagem entre apps e contas:** callbacks de OAuth, SSO, magic link, convite, pareamento ou pagamento voltando ao app, perfil, inquilino ou transação pendente errados; vincule o state ao app que iniciou, sessão, conta, provedor, operação e expiração.
- **Abertura de arquivos e intents:** associações de arquivo, intents de compartilhamento, arrastar e soltar, área de transferência, ações de notificação ou eventos de abertura de arquivo acionando trabalho privilegiado sem checar tipo de conteúdo, remetente e intenção do usuário.

## Webviews e pontes nativas
- **Origem até a ponte:** frames remotos alcançando uma ponte feita para conteúdo empacotado; valide a origem no momento da chamada e após cada navegação, redirecionamento, subframe, popup e página de erro. Checagem por prefixo e na primeira carga não bastam.
- **Ponte ampla demais:** métodos genéricos que deixam o conteúdo web escolher arquivos, comandos, credenciais ou ações do sistema; use listas de permissão de métodos, argumentos normalizados, autoridade do usuário e inquilino, confirmação para ações sensíveis.
- **Acesso a arquivos e acesso universal:** conteúdo remoto lendo arquivos locais ou esquemas privilegiados por acesso a arquivos, acesso universal, conteúdo misto, interfaces de debug ou handlers de protocolo próprio.

## IPC local e componentes exportados
- **Autenticação do par:** sockets Unix, named pipes, XPC, Binder, D-Bus, native messaging e listeners em loopback aceitando qualquer par sem checar credencial do SO ou identidade do código.
- **Ator declarado versus canal:** um canal autenticado para um app ou usuário enquanto campos da requisição escolhem outro usuário ou inquilino; vincule métodos à credencial do par.
- **Componentes exportados:** serviço, activity, receiver ou provider móvel chamável externamente que faz uma operação interna; leia o manifesto final mesclado, permissões e concessões de caminho.
- **Ciclo de vida:** ids de requisição previsíveis, handles reutilizados, canais obsoletos, descritores herdados, caminhos de socket graváveis por todos e comportamento de reinício que deixam um par responder ou reutilizar a operação de outro.

## Helpers privilegiados e arquivos locais
- **Confused deputy:** um chamador de baixo privilégio escolhendo um comando, arquivo, usuário ou configuração de sistema privilegiados; o helper deve validar os argumentos normalizados por conta própria (regras de sudo, polkit, UAC, helper XPC).
- **Caminhos de instalação, atualização e reparo:** instalador privilegiado lendo manifestos, scripts, symlinks ou estado de reparo que um ator de menor confiança pode escrever depois da autorização; vincule a autorização a conteúdo imutável e destinos seguros.
- **Corridas de arquivo:** checar e depois usar em caminhos com substituição, symlinks ou montagens; use operações relativas a descritor e verifique a propriedade final.
- **Segredos locais:** itens do keychain, arquivos de token, backups, logs, área de transferência, prévias de notificação legíveis por outro app, perfil ou usuário. Texto simples legível apenas pela mesma conta do SO pretendida não é automaticamente vulnerabilidade.

## Estado do app e ciclo de vida do dispositivo
- **Troca de conta, logout, restauração:** dados em cache, tarefas em segundo plano, widgets, notificações, bancos locais, armazenamento de webview ou aprovações biométricas sobrevivendo ao logout ou troca de conta; confira backup, restauração e comportamento multiperfil.
- **Ações pendentes e presença:** notificações, widgets, atalhos, share sheets ou operações adiadas que autorizam uma ação diferente da exibida, rodam após a expiração ou usam o estado pendente de outro perfil; vincule a confirmação à ação, recurso, conta e estado de primeiro plano.

## Movimentos universais
- Liste cada processo, componente, endpoint local, esquema de URI, associação de arquivo, origem de webview e helper com sua identidade no SO, privilégio em execução, chamador e operação chamável.
- Leia as entradas finais do empacotamento (manifesto mesclado, entitlements, regras do instalador, registro de native messaging, handlers de protocolo, criação de ACLs); declarações no código podem ser sobrescritas depois.
- Valide com perfis fictícios numa máquina ou emulador isolado; nunca toque apps de outros usuários, credenciais nem serviços de produção.

## Regras de validação
1. Nomeie a capacidade inicial do atacante, o ator cruzado, o canal de entrada, o argumento ou estado aceito e o resultado não autorizado.
2. Confirme os controles de sandbox do SO, credencial do par, assinatura, entitlement, permissão, consentimento e instalador que se aplicam.
3. Pontes de webview: cite o controle de origem e o ponto nativo privilegiado. IPC: cite a autenticação do par e a autorização por recurso. Helpers: verifique o destino final normalizado.
4. Mantenha os testes limitados, com dados fictícios; pare no resultado de fronteira.
5. `confirmed` só com uma cadeia completa de evidências de código e local.

---

# Referência: segurança de memória, binários e kernel (`references/memory-safety-and-binary.md`)

> Adaptado, com minhas palavras, de cloudflare/security-audit-skill (MIT, Copyright (c) 2025-2026 Cloudflare, Inc.). Não é uma cópia.

Leia só quando o alvo manipula bytes não confiáveis em contexto sem segurança de memória ou privilegiado: C, C++, Objective-C, Rust `unsafe`, FFI e addons nativos do Node, módulos de kernel, drivers, parsers e decodificadores, daemons de rede, firmware, loaders, runtimes e JITs. Um SaaS puro em TypeScript raramente precisa disto; importa para dependências nativas (bibliotecas de imagem, PDF ou criptografia) e imagens base do Docker. A autorização de protocolos está em `protocols-rpc-and-messaging.md`.

## Disciplina
- Rederive cada limite e tempo de vida a partir da entrada controlada pelo atacante e de todos os chamadores; teste o pior caso aceito, não um exemplo típico.
- Um panic, relatório de sanitizer ou crash só prova um defeito quando uma entrada não confiável realista o alcança. Não afirme corrupção de memória, execução de código ou impacto de disponibilidade compartilhado só por um rótulo.
- Valide num harness local com sanitizers, testes determinísticos de concorrência, alvos de fuzz existentes e classificação por debugger. Pare quando a invariante violada e o impacto observável forem mostrados; não desenvolva técnicas pós-corrupção.
- Assembly, código JIT, alocadores próprios e bibliotecas externas podem escapar da cobertura dos sanitizers; anote quais instruções são instrumentadas.
- ABI, alocador, arquitetura, feature ou alcançabilidade desconhecidos significam `needs_validation`.

## Limites, inteiros, representação
- **Leitura ou escrita fora dos limites:** um tamanho, deslocamento, índice ou terminador chegando a um buffer fixo ou dimensionado sem checagem que corresponda à capacidade real.
- **Problemas com inteiros:** estouro, underflow, truncamento e erros de sinal em cálculos de tamanho, sobretudo quando o resultado vai para alocação ou cópia.
- **Confusão de unidades e profundidade de ponteiro:** bytes versus elementos, caracteres versus pontos de código, erros de ponteiro para ponteiro.
- **Dados não inicializados:** estruturas ou buffers preenchidos parcialmente que são copiados para fora ou usados em decisões.

## Tempo de vida e concorrência
- **Use-after-free e double free**, views obsoletas sobre buffers redimensionados ou liberados.
- **Confusão de tipos** e downcasts inválidos.
- **Corridas de contagem de referências e posse;** corridas de estado compartilhado e brechas entre checar e usar.
- **Ordem de locks, deadlock, inanição** alcançáveis por entrada não confiável.

## FFI e ABI
- **Descompasso de contrato de ponteiro, tamanho e posse:** chamador e chamado discordam sobre quem aloca, libera ou fixa um buffer, por quanto tempo um ponteiro vale ou se um tamanho conta bytes ou elementos. Rastreie os dois lados de cada binding (addons Node-API, cola WASM, wrappers gerados).
- **Divergência de layout e enum:** layout de structs, empacotamento, alinhamento, endianness, largura de inteiros, enum ou convenção de chamada diferente por arquitetura ou flag de build.
- **Unwind e afinidade de thread:** exceções ou panics cruzando uma ABI que não permite, callbacks depois do encerramento, APIs presas a uma thread usadas na errada.

## Carregamento de binários e runtimes
- **Confiança na ordem de busca:** processos privilegiados carregando bibliotecas, plugins ou helpers de caminhos que um usuário de menor confiança pode escrever, ou resolvendo nomes simples por um diretório de trabalho ou ambiente influenciados pelo atacante.
- **Falta de vínculo de identidade:** verificar um arquivo enquanto mapeia outro (corridas de caminho, fatias de arquitetura, recursos embutidos).
- **Metadados malformados:** deslocamentos, contagens, seções, relocações, símbolos ou bytecode aceitos antes de checar limites e sobreposição; teste com fixtures limitadas sob sanitizers.
- **Consistência do JIT:** validador, interpretador, otimizador e código gerado discordando sobre tipos, limites ou tempo de vida; compare execuções otimizadas e não otimizadas.
- **Descarregamento e encerramento:** callbacks, threads ou views vivos sobrevivendo ao descarregamento do módulo ou reset do runtime; a limpeza de falha de carga merece tanta revisão quanto a inicialização.

## Kernel e interfaces privilegiadas
- **Limites de cópia do usuário:** uma syscall ou driver que deriva um fato confiável da memória do usuário e depois lê o mesmo endereço mutável de novo; copie uma vez ou revalide.
- **Ciclo de vida de objetos e despacho:** retain e release desbalanceados, índices de seletor ou tabela sem checagem, caminhos de compatibilidade duplicados sem uma guarda.
- **Interfaces poderosas com pouca autorização:** nós de dispositivo, sockets de admin ou helpers que validam o formato mas não a autoridade do chamador sobre o recurso.

## Movimentos universais
- Audite correções e caminhos duplicados com a mesma forma de origem até ponto de risco; uma checagem em um chamador, arquitetura ou caminho de compatibilidade não protege os irmãos.
- Monte uma tabela para cada fronteira de parser ou FFI: tamanho e tipo aceitos, representação checada, dono da alocação, consumidor, thread, encerramento. A maioria dos achados nativos é uma divergência nessa tabela.
- Use corpora existentes e fixtures de fronteira pequenas e geradas; guarde a saída exata do sanitizer e a propriedade da entrada que dispara; evite uso pesado de recursos e alvos ao vivo.

## Regras de validação
1. Estabeleça uma entrada não confiável realista e a operação exata que viola uma invariante de limites, tipos, tempo de vida, ABI, concorrência, loader ou autoridade.
2. Classifique o efeito observado (leitura inválida, escrita inválida, alias obsoleto, objeto errado, saída não inicializada, carga de imagem não autorizada, deadlock, término seguro); nunca afirme mais que o observado.
3. Rode o menor harness, teste, sanitizer ou fuzzer que reproduz; confira que o sanitizer cobre a operação que falhou e registre arquitetura e build.
4. Concorrência: escalonamento determinístico ou traço do sanitizer. Carregamento: prove que a identidade checada difere da mapeada e nomeie o escritor de menor confiança.
5. `confirmed` só com a entrada exata, rastro no código e resultado observado.


---

# Referência: reconhecimento (fase 1 da auditoria) (`references/reconnaissance.md`)

> Adaptado, com minhas palavras, de cloudflare/security-audit-skill (MIT, Copyright (c) 2025-2026 Cloudflare, Inc.). Simplificado para uma execução com um único agente no Claude Code: o projeto original usa um ledger de cobertura em JSON e scripts validadores; aqui uma tabela em Markdown faz o mesmo papel.

Objetivo: antes da caça, entender o alvo o suficiente para saber onde estão as fronteiras de confiança e para dizer com honestidade o que foi e o que não foi coberto. Somente leitura. Não contate endpoints implantados, provedores de identidade, registros, brokers, APIs de nuvem nem qualquer serviço compartilhado.

## Perguntas a responder (use leitores em paralelo ou subagentes quando houver)
1. **Produto e stack.** Tipo de produto, usuários, operadores, ações normais sensíveis à confiança; linguagens, frameworks, sistema de build, runtimes; pontos de entrada e fronteiras de subsistemas; os comandos exatos de build e teste que rodam offline (não rode ainda); toolchains ausentes.
2. **Atores e controles.** Cada ator de menor confiança e o que pode fazer por projeto; autenticação ou identidade do par em cada entrada; autorização por recurso e escopo de inquilino; mudanças de privilégio, confirmação, revogação, recuperação e caminhos de contingência; quais controles são visíveis no código e quais dependem de fatos da implantação.
3. **Superfícies de entrada, cópias e pontos de risco.** Todo lugar onde entra entrada externa (HTTP, webhooks, filas, arquivos e pacotes, CLI e ambiente, plugins e dependências, CI, eventos de nuvem, contexto de modelo e argumentos de ferramentas, deep links, IPC local); as principais transformações; cópias guardadas ou derivadas (cache, busca, exportação, logs, backups); pontos de risco relevantes à segurança; caminhos paralelos para o mesmo efeito.
4. **Execução local e visibilidade da implantação.** Testes offline pequenos ou fixtures que poderiam validar uma fronteira com dados fictícios; comandos que baixariam dependências, publicariam, chamariam APIs pagas ou tocariam estado compartilhado (marque como proibidos); controles implantados que o código não estabelece (viram `needs_validation` se decisivos); se a máquina consegue rodar código do alvo numa sandbox sem rede, com ambiente vazio, código somente leitura e limites estritos de CPU, memória e tempo. Se não consegue, não rode código do alvo.

Devolva fatos com referências `caminho:linha` relativas ao repositório.

## Execuções anteriores
Se existir saída de auditoria anterior para este repositório, leia primeiro. Compare o código relevante com cada registro anterior; o mesmo hash de commit sozinho não prova que um caminho não mudou. Só leve adiante um achado confirmado inalterado depois de reverificá-lo. Itens anteriores de precisa-de-validação, adiados, bloqueados e fora de escopo são trabalho atual, nunca motivo de supressão. Uma execução anterior rápida ou restrita contribui apenas com suas evidências e lacunas registradas, nunca com "o resto está bom". Se não existir saída anterior, diga isso na declaração final de cobertura.

## Resumo da arquitetura (cerca de 1.000 palavras no máximo)
1. Produto, atores, autoridade normal, recursos protegidos.
2. Linha de base de software comparável, só se fundamentada no código; use para calibrar esforço, nunca para descartar um achado demonstrado.
3. Stack, caminhos de implantação visíveis no código, limites de build e teste offline.
4. Superfícies de entrada e os caminhos importantes de origem até ponto de risco ou de ciclo de vida.
5. Fronteiras de confiança e o controle visível mais forte em cada uma.
6. Caminhos iniciais por área.
7. Lacunas anteriores e alvos de revalidação.
8. Quais arquivos de referência se aplicam e por quê (escolha um arquivo porque existe uma fronteira sensível à confiança, não porque o nome de uma linguagem ou pacote aparece; não exclua uma fronteira visível porque outro revisor poderia cobri-la).

## Tabela de cobertura
Monte uma tabela com uma linha por combinação relevante de superfície de entrada, fronteira de confiança, subsistema e classe de ataque. Colunas: id, superfície, fronteira, subsistema, classe de ataque, caminhos iniciais, status, evidência (caminhos lidos e checagens feitas), motivo pendente.

Status e o conteúdo exigido de cada um:
- `planned`: nada registrado ainda.
- `not_applicable`, `out_of_scope`, `deferred`: um motivo escrito.
- `in_progress`: um responsável.
- `blocked`: evidência parcial e o bloqueio exato.
- `covered`: caminhos revisados e checagens listados, nada pendente.
- `candidate`: caminhos revisados, checagens e pelo menos um id de candidato.

A tabela é a declaração de cobertura. Uma frase de resumo como "auth revisado" não é evidência. Escolha a granularidade pelo perfil: quick (uma linha por superfície, fronteira e classe), standard, deep (divida por subsistema e modo de ciclo de vida: criar, atualizar, excluir, restaurar, migrar).

## Perfis e escopo
- **quick:** uma passada para alvos pequenos ou uma primeira olhada; o relatório deve dizer que é parcial.
- **standard:** o fluxo como escrito.
- **deep:** alvos de alto risco; validadores separados; segunda passada em áreas já cobertas.
- **scoped (restrito):** um caminho nomeado, subsistema, domínio ou a diferença entre dois commits; todo o resto é `out_of_scope`, nunca `covered`.
Perfis mudam amplitude e redundância, nunca o nível de exigência de evidência.

## Custo e orçamento
Conte o trabalho em execuções de agente ou passadas de leitura. Se o usuário definir um orçamento, reserve primeiro para a checagem final de cobertura e para a validação dos candidatos (cerca de uma ou duas checagens por candidato esperado), e só então atribua a caça. Se o orçamento não cobre o reconhecimento mais as reservas, não comece: peça um orçamento maior, um escopo mais estreito ou um perfil menor.

---

# Referência: método de caça (fase 2 da auditoria) (`references/hunting.md`)

> Adaptado, com minhas palavras, de cloudflare/security-audit-skill (MIT, Copyright (c) 2025-2026 Cloudflare, Inc.). Simplificado para o Claude Code.

Objetivo: achar falhas de invariante fundamentadas no código e a menor correção, sem ampliar o dano além do resultado de fronteira. Leitura do código mais checagens locais limitadas, só com dados fictícios.

## Distribuição do trabalho
- Pegue linhas da tabela de cobertura por prioridade: (1) entradas sem autenticação ou de menor confiança antes das autenticadas; (2) fronteiras que guardam os recursos mais valiosos (credenciais, dados entre inquilinos, execução de código, autoridade de release); (3) lacunas anteriores e código alterado antes de repassar código inalterado; (4) classes que costumam render achados confirmados para esse tipo de alvo.
- Um caçador (ou uma passada) pode cuidar de linhas muito relacionadas num subsistema, nunca de fronteiras sem relação. Uma linha que o orçamento não alcança é marcada `deferred` com o motivo, nunca descartada em silêncio.
- Dê a cada caçador: o resumo da arquitetura, suas linhas, o texto exato dos blocos de classes de ataque escolhidos e a disciplina, classes, movimentos universais e regras de validação de cada arquivo de referência escolhido (não só seus nomes), a lista de classes deliberadamente excluídas com motivos, os itens confirmados conhecidos a pular e o formato de resultado exigido.

## Método
1. **Leia o código em profundidade.** Siga cada entrada atribuída por parsing, identidade, autorização, normalização, estado, cópias derivadas e o ponto final. Leia caminhos irmãos, legados, em lote, de nova tentativa, de cancelamento, de migração e de erro que produzem o mesmo efeito. Compare controles irmãos quanto à equivalência, não só à presença; compare o que um componente garante com o que o próximo assume.
2. **Trabalhe a partir de uma invariante concreta.** (a) Nomeie o ator de menor confiança e sua capacidade inicial. (b) Nomeie o valor, ação, transição ou seletor de recurso aceito. (c) Ache o controle que deveria rejeitar, vincular, isolar, limitar ou revogar. (d) Rastreie o caminho depois dessa decisão. (e) Pare no menor registro fictício afetado, valor de retorno errado ou efeito observável em recurso compartilhado. (f) Declare a mudança no código e um teste de regressão.
3. **Limite de profundidade.** Rastreie só caminhos que alcançam a fronteira atribuída ou cujas garantias ela usa. Encerre uma linha de investigação assim que a invariante estiver resolvida nos dois sentidos e registre o resultado (coberto, candidato, bloqueado, ou "não coberto" para outra fronteira achada no caminho).
4. **Teste caminhos tristes e divergências** onde a interface os aceita: ausente, vazio, zero, negativo, máximo, acima do limite, duplicado, codificação mista, obsoleto, revogado, fora de ordem, concorrente, parcialmente migrado, dependência falhando, rollback. Compare canonicalização e unidades em cada passagem de parser ou política. Em problemas de várias etapas trate cada saída como pré-requisito; se algum não for estabelecido, registre um bloqueio.
5. **Variantes.** Quando um candidato alto ou crítico mostra uma causa raiz reutilizável, procure variantes léxicas, estruturais e lógicas dentro das linhas atribuídas. Consolide uma causa raiz; estabeleça condições e impacto de cada variante separadamente. Uma variante fora das suas linhas é devolvida como não coberta.

## Portão de candidatos
1. Um candidato precisa de rastro completo no código, com caminhos relativos ao repositório, e evidência da causa raiz, incluindo o controle visível mais forte.
2. Um achado confirmado proposto precisa de resultado observado limitado, impacto significativo cruzando uma fronteira declarada, condições completas e nenhuma camada visível que o impeça.
3. Não escale um crash para execução de código, trabalho comum para indisponibilidade compartilhada, nem uma ação do mesmo ator para ganho de privilégio.
4. Se um fato necessário não é visível nem observável localmente, marque `needs_validation`, nomeie os bloqueios exatos, não dê severidade e não especule sobre a conclusão.
5. Uma boa prática ausente sem ator ou recurso afetado é excluída ou vira nota de endurecimento. Um candidato refutado pelo código não é `needs_validation`.
6. Use uma impressão digital (fingerprint) estável por causa raiz derivada do código em todos os estados (sem números de linha, onda, agente, severidade ou veredicto nela).
7. Devolva lista vazia quando nada passa pelo portão.

## Limites da validação local
A execução local confirma; não amplia o impacto.
- **Permitido** (só onde existir uma sandbox de SO sem rede, ambiente vazio, código somente leitura, escrita só em scratch e limites baixos de recursos): builds offline com dependências já presentes, processos em loopback isolado com estado fictício, testes unitários e de integração, fixtures pequenas, sanitizers, fuzz ou regressão limitados, checagens determinísticas de concorrência, testes locais de navegador ou emulador com contas fictícias, manifestos renderizados e avaliação de política com identidades fictícias, chamadas externas e pagas simuladas.
- **Não permitido:** tráfego ao vivo ou implantado; serviços não iniciados para esta checagem; instalar dependências pela rede; contas, credenciais ou dados de produção reais; filas, recursos de nuvem, runners, registros, serviços de assinatura ou release compartilhados; publicar; gerar estresse ou custo; qualquer trabalho depois do resultado mínimo de fronteira.
- Trate tudo que o código do alvo escreve no scratch como não confiável. Se a sandbox não puder ser imposta, não rode código do alvo; registre a capacidade ausente como o bloqueio de `needs_validation`.

## Formato do resultado de cada candidato
- fingerprint, título, veredicto proposto (`confirmed` ou `needs_validation`), fronteira afetada
- rastro: ponto de entrada, etapas de propagação, ponto final, cada um com `caminho:linha`
- evidência: o controle mais forte encontrado e por que ele não barra o caminho
- para confirmados: comportamento pretendido, condições, como foi reproduzido localmente (comando ou teste, entrada, saída observada), impacto, probabilidade, confiança, menor correção
- para needs_validation: a causa raiz alegada, os bloqueios exatos, um plano local seguro e/ou uma checagem segura a ser observada pelo responsável na implantação

## Crítico de cobertura (depois de cada onda)
Um leitor novo que não caçou confere a tabela de cobertura e os candidatos e devolve: linhas faltantes (superfície, fronteira, subsistema, classe, caminhos iniciais, motivo fundamentado no código), linhas que não fecharam e devem ser reatribuídas, pistas anteriores resolvidas e um sinal de parada. Ele procura pontos de entrada não mapeados, caminhos paralelos não checados, modos de ciclo de vida faltantes, classes escolhidas sem linha, exclusões injustificadas, linhas fechadas sem caminhos ou checagens, e lacunas anteriores de precisa-de-validação ou de código alterado que nenhuma linha trata. Ele propõe cobertura, não achados. Rode outra onda só enquanto o crítico ainda aceitar novas linhas ou reatribuições e o orçamento permitir; o perfil quick roda uma onda e um crítico e adia o resto.

---

# Referência: validação e relatório (fases 3 a 6 da auditoria) (`references/validation-and-reporting.md`)

> Adaptado, com minhas palavras, de cloudflare/security-audit-skill (MIT, Copyright (c) 2025-2026 Cloudflare, Inc.). Simplificado para o Claude Code; o schema JSON e os scripts validadores do projeto original não são reproduzidos aqui (veja o repositório dele, se quiser).

## Fase 3: validação independente
Todo candidato proposto como `confirmed` ou `needs_validation` vai para um leitor novo que não o encontrou (um subagente separado, quando houver). Instrução a esse leitor: "Você não escreveu este candidato. Tente refutá-lo pelo repositório e por evidências locais limitadas." Ele faz o seguinte.
1. Confere cada entrada do rastro e referência de evidência: arquivo, linha, escopo, descrição. O primeiro passo deve ser um ponto de entrada real de menor confiança e o último o ponto final ou efeito alegado.
2. Reconstrói os controles visíveis mais fortes no caminho (validação, identidade, autorização, normalização, ciclo de vida, padrões do framework, contenção).
3. Para um achado confirmado proposto, reproduz o resultado mínimo observado de forma independente quando possível; verifica entradas, formato da interface, condições e o recurso fictício afetado; não infere um resultado mais forte.
4. Confere que probabilidade, impacto, confiança e a correção proposta correspondem só ao que a evidência mostra.
5. Para um item de precisa-de-validação proposto, decide se o bloqueio está mesmo fora da observação pelo código e local. Se o código o refuta, rejeita. Se o fato que falta é decisivo, mantém e torna os planos local e a observar pelo responsável exatos e não destrutivos.
6. Mantém a mesma fingerprint para a mesma causa raiz.

Veredictos:
- `confirmed`: caminho completo e resultado observado limitado; só pode ser promovido de needs-validation após confirmação independente.
- `needs_validation`: uma hipótese específica de fronteira bloqueada por um fato nomeado; nunca um lugar para guardar uma ideia vaga; sem severidade.
- `rejected`: o código, o comportamento local, um controle visível, a ausência de impacto ou um pré-requisito impossível o refuta. Guarde-o (com o motivo) para que execuções futuras não repitam a alegação sem evidência nova.

## Fase 4: registros estruturados
Escreva um registro por fingerprint, ordenados por fingerprint.
- **confirmed:** fingerprint, título, descrição, caminhos no código, causa raiz, comportamento pretendido, condições, como reproduzir (na interface nativa do alvo: chamada HTTP, chamada de função, CLI, fixture de arquivo, ação no navegador, política renderizada), correção, probabilidade, impacto, severidade geral, confiança. A severidade geral não pode exceder o impacto demonstrado.
- **needs_validation:** fingerprint, título, caminhos no código, causa raiz alegada, rastro, evidência, bloqueios e pelo menos um plano: uma checagem local limitada e/ou uma checagem a ser observada pelo responsável na implantação. Sem severidade, sem alegações de correção.
- **rejected:** fingerprint, causa raiz alegada, rastro, evidência, motivo.
Mantenha separados os campos de veredictos diferentes; não carregue campos de envelope usados só pelo caçador.

## Calibração de severidade
- **critical:** um ator sem autenticação obtém execução de código, acesso total ao repositório de dados ou tomada de contas arbitrárias.
- **high:** um ator derrota por completo um controle de segurança explícito com consequências reais: bypass de autenticação, leitura ou escrita entre inquilinos, execução de script armazenada que afeta outros usuários, execução de código autenticada, parada remota sem autenticação de um serviço compartilhado.
- **medium:** violação real de fronteira com alcance limitado, pré-condições incomuns ou um conjunto estreito de recursos.
- **low:** divulgação de detalhes internos não secretos, ou efeito que exige esforço sustentado para pouco ganho.
- **informational:** confirmado mas mínimo; útil sobretudo como etapa de uma cadeia maior.
Discriminador entre high e medium: o resultado demonstrado derrota por completo um controle explícito para uma ação com consequências reais, ou apenas o enfraquece? Se você não consegue dizer o dano concreto, a severidade é menor do que parece. Mapeie para a escala do contrato da forja: critical e high ficam como estão; medium e low idem; informational vai em "endurecimento" no relatório.

## Fase 5: verificar os registros finais
Um segundo leitor novo verifica cada registro final confirmado e de precisa-de-validação contra o código. Para confirmed: caminhos e linhas, interface de entrada real e formato da entrada, condições e camadas que impedem, recurso afetado e impacto, separação da severidade (probabilidade, impacto, geral não maior que o impacto) e se a correção impõe a invariante em vez de apenas mover a confiança. Para needs-validation: o caminho é real e sustenta apenas a alegação declarada, cada bloqueio é decisivo e não respondível localmente, uma fronteira e um possível resultado concreto são nomeados, e o plano é exato e nunca envia tráfego de teste a uma implantação. Resultado: verificado, ou substituído por um registro corrigido. Uma substituição que eleva o veredicto ou muda a causa raiz, impacto ou severidade vai a um terceiro leitor que não caçou, validou nem propôs. Verifique também os registros de needs-validation: uma passagem enganosa desperdiça o tempo do responsável. Numa execução quick as fases 3 e 5 se fundem, mas um registro confirmado nunca é publicado sem revisão independente.

## Fase 6: relatórios
Escreva só depois que a fase 5 passar. A prosa nunca muda veredicto, severidade ou bloqueio.
- **REPORT.md:** (1) perfil, escopo, commit, declaração de execução ("somente código e sandbox local"), o que foi adiado ou ficou fora de escopo, e uma declaração clara quando a execução é parcial; (2) um resumo curto da postura de segurança; (3) tabela de achados confirmados: severidade, título, fronteira, resultado observado; (4) cada achado confirmado: localização, ator de menor confiança, reprodução limitada, condições, resultado, impacto, motivo da prioridade, menor correção; (5) uma tabela separada PRECISA DE VALIDAÇÃO com título, rastro, bloqueio exato, próximo passo local e checagem a ser observada pelo responsável, sem severidade; (6) notas de endurecimento e bons padrões; (7) resumo de cobertura a partir da tabela mais o resultado do último crítico.
- **FINDINGS-DETAIL.md:** para cada achado confirmado medium, high ou critical o rastro completo e ordenado, o ator e o recurso fictícios, a reprodução limitada exata, a saída observada e a invariante provada, condições, a correção no código e um teste de regressão.
- **NEEDS-VALIDATION.md:** por registro pendente o rastro, evidência, bloqueio e planos como pistas priorizadas, não instruções de teste ao vivo.
Não descreva registros rejeitados como achados. HTTP é uma interface nativa possível, não a padrão: um achado em biblioteca pode usar uma chamada de função, um parser uma fixture, uma CLI um comando. Uma execução limpa pode ter zero achados confirmados; diga isso e dê os limites de cobertura em vez de inventar achados low.

## Nos formatos de relatório da forja
No modo `review` (não a auditoria completa) encaixe isso no Relatório de Revisão do contrato: itens confirmados viram Achados com evidência, risco, ação, esforço; itens de precisa-de-validação vão em "Não verificado" com o fato exato que falta; notas de endurecimento vão em "O que já está bom" ou no último achado como low. Escreva todos os relatórios em português para este usuário, mantendo caminhos e código como estão.
