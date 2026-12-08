> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/upload-arquivos/SKILL.md`; este arquivo nunca é carregado pelo Claude.

# Upload de Arquivos

Este departamento cuida de tudo entre "o usuário escolhe um arquivo" e "o arquivo está armazenado, seguro, acessível às pessoas certas e, um dia, apagado". O resultado garantido é que arquivos enviados não podem ser executados, não podem ser baixados pela pessoa ou tenant errado, são verificados pelo conteúdo e não pelo nome, e têm um ciclo de vida definido.

## Quando usar
- Usuários enviam documentos, fotos, PDFs, exames, avatares, anexos ou arquivos de importação.
- Escolher o armazenamento (S3, Cloudflare R2, MinIO, GCS, Supabase Storage) e o fluxo de upload/download.
- Revisar buckets, código de URL pré-assinada, endpoints de upload ou rotas que servem arquivos.
- Tratar arquivos sensíveis (exames médicos, documentos de identidade, contratos).

**Não é para:** o contrato geral de erros HTTP (`api-design`); mecânica de filas para jobs de varredura e thumbnail (`jobs-filas`); base legal e análise da lei de retenção (`seguranca-conformidade`, `brasil`); provisionamento de CDN e bucket (departamentos de infraestrutura).

## Modos
- **build** — desenha o fluxo de upload e download, a tabela de metadados, o esquema de chaves, a validação, o pipeline de varredura e as regras de ciclo de vida, e escreve o código.
- **review** — audita endpoints de upload, buckets, políticas e rotas de entrega de arquivos de um sistema existente; a saída segue o Review Report em `../diretor/references/contract.md`
- **plan** — como chefe de tratamento de arquivos de um projeto novo; a saída segue o Department Plan do mesmo contrato

Sem modo informado: código existente mais "verificar/auditar" é review; algo a construir mais "planejar" é plan; caso contrário, build. Leia o Project Profile primeiro.

## Princípios centrais
1. **Nunca confie na descrição que o cliente faz do arquivo.** Nome, extensão e `Content-Type` são todos falsificáveis; só os bytes contam.
2. **Privado por padrão.** Buckets nunca são públicos; o acesso passa pela sua autorização e por URLs assinadas de vida curta.
3. **Os bytes vão ao armazenamento, não pela API.** Uploads diretos mantêm a API leve, mas movem a validação para a política do storage e para uma checagem posterior.
4. **Um arquivo não é confiável até ser verificado.** Objetos enviados ficam em estado de quarentena até passarem nas checagens de tamanho, tipo e malware.
5. **O armazenamento não é a fonte da verdade sobre quem é dono de quê.** A linha no banco decide quem pode ler; a chave é só uma localização.
6. **Tudo tem prazo de vida.** Defina retenção e exclusão antes do primeiro byte armazenado.

## Fluxo (build)
1. Classifique os arquivos: tipos, tamanhos máximos, sensibilidade (avatar público vs exame médico), retenção. Resultado: tabela tipo / formatos permitidos / tamanho máx. / sensibilidade / retenção.
2. Crie o(s) bucket(s) privado(s) com bloqueio de acesso público, criptografia em repouso, decisão sobre versionamento, CORS limitado à origem do app e regras de ciclo de vida. Resultado: configuração do bucket em infraestrutura como código.
3. Desenhe a tabela de metadados e o esquema de chaves (Regras: Chaves e metadados). Resultado: migração com coluna de tenant e status.
4. Implemente `POST /uploads`, que autoriza, valida o tipo e tamanho declarados, cria a linha de metadados (status `pending`) e devolve uma URL pré-assinada ou política POST. Resultado: a resposta contém URL, cabeçalhos exigidos e expiração.
5. Implemente a etapa de conclusão: o cliente chama `POST /uploads/{id}/complete` (ou o evento do storage dispara); o servidor busca o cabeçalho e os bytes do objeto, verifica tamanho e magic bytes e então enfileira a varredura. Resultado: a linha passa de `pending` para `scanning` e depois `ready` ou `rejected`.
6. Implemente o download: autorize e então devolva uma URL GET assinada de vida curta (ou transmita pela API nos arquivos mais sensíveis). Resultado: um usuário de outro tenant recebe 404.
7. Adicione o ciclo de vida: abortar uploads incompletos, expirar linhas `pending`, job de retenção, exclusão sob pedido. Resultado: documentado e testado.
8. Adicione log de auditoria para arquivos sensíveis. Resultado: quem enviou, visualizou e apagou cada arquivo fica registrado.

## Regras

### Fluxo de upload
1. Envie direto do cliente ao object storage usando uma URL pré-assinada ou uma política POST pré-assinada; não transmita arquivos grandes pelo servidor da aplicação.
2. Sempre autentique e autorize a requisição que emite a URL pré-assinada (este usuário, este tenant, este recurso, este tipo de arquivo). A URL é um bearer token: quem a possui pode usá-la até expirar.
3. Faça as URLs de upload expirarem rápido: 5 minutos é um bom padrão, nunca mais que 15 minutos. URLs de download: 1-5 minutos para arquivos sensíveis, até 1 hora para baixo risco. O S3 permite até 7 dias com credenciais de longa duração, mas roles com credenciais temporárias limitam a URL à duração da sessão; não conte com valores longos.
4. Prefira política POST pré-assinada a PUT pré-assinado quando quiser que o storage imponha o tamanho: a política pode carregar `content-length-range`, um `starts-with` na chave e no `Content-Type`, e uma expiração. Um PUT pré-assinado simples não limita o tamanho do corpo, então você precisa verificar o tamanho depois e apagar objetos grandes demais.
5. Assine o `Content-Type` (e o cabeçalho de checksum, como `x-amz-checksum-sha256`) na URL e diga ao cliente para enviar exatamente esses cabeçalhos; qualquer divergência gera `SignatureDoesNotMatch`.
6. O servidor gera a chave do objeto. O cliente nunca escolhe o caminho nem o nome final. O PUT pré-assinado sobrescreve uma chave existente, então gere uma chave nova e única a cada upload.
7. Use multipart upload com URLs pré-assinadas por parte para arquivos acima de cerca de 100 MB, e uma regra de ciclo de vida para abortar multiparts incompletos (por exemplo 1 dia), para partes abandonadas não gerarem custo.
8. Para arquivos pequenos (até cerca de 5 MB, como avatares) em um app simples, transmitir pela API com um limite estrito de corpo é aceitável; aplique as mesmas validações.

### Validação
9. Imponha limites duas vezes: na política do storage ou gateway (tamanho) e de novo no servidor após o upload. Defina limites por tipo (por exemplo avatar 2 MB, documento 20 MB, imagem de exame 50 MB), um máximo de arquivos por requisição e uma cota por usuário.
10. Valide o tipo com uma lista de permissão de extensão, MIME declarado e conteúdo real: leia os primeiros bytes (magic numbers) com uma biblioteca (`file-type` no Node, `python-magic`, `libmagic`) e exija que os três concordem. Qualquer divergência é rejeição.
11. Use lista de permissão de formatos, nunca de bloqueio: por exemplo `image/jpeg`, `image/png`, `image/webp`, `application/pdf`; acrescente DICOM ou outros só quando necessário. Proíba HTML, SVG (pode conter script), executáveis, scripts e arquivos compactados, a menos que o produto precise.
12. Magic bytes são necessários, não suficientes: um PDF ainda pode carregar conteúdo ativo e uma imagem pode carregar um payload. Combine com varredura de malware e, para imagens e PDFs, reencodificação ou content disarm and reconstruction (CDR).
13. Trate arquivos compactados (zip) só quando necessário: limite o tamanho descompactado, o número de arquivos e a profundidade de aninhamento para barrar zip bombs, rejeite entradas com path traversal e inspecione cada arquivo extraído com as mesmas regras.
14. Sanitize o nome original só para exibição: remova separadores de caminho e caracteres de controle, limite a cerca de 100 caracteres e guarde como metadado, nunca na chave.
15. Nunca execute, inclua ou interprete um arquivo enviado; não guarde uploads no sistema de arquivos da aplicação nem em diretório servido pela web.

### Varredura de malware e processamento
16. Faça varredura de todo upload antes de ele ficar disponível a qualquer outra pessoa: ClamAV (auto-hospedado, por exemplo `clamd` alimentado por um worker), um serviço de varredura ou um scanner nativo da nuvem. O status fica `scanning` até o veredito; arquivos infectados vão para quarentena ou são apagados e o usuário é avisado.
17. Rode a varredura e o processamento de imagem em um worker de fila (`jobs-filas`), isolado da API (container separado, sem segredos, CPU/memória limitadas, limite de tempo), porque parsers são uma superfície de ataque comum.
18. Reencodifique imagens (por exemplo com `sharp`/libvips) para remover metadados (localização EXIF, dados da câmera) e neutralizar payloads embutidos; gere derivados de tamanho fixo (thumbnails, tamanhos web) como chaves separadas. Limite as dimensões em pixels (por exemplo 12.000 x 12.000) antes de decodificar, para evitar bombas de descompressão.
19. Para PDFs de origem não confiável, considere uma etapa de CDR ou renderizar em imagens quando o produto só precisa exibir.
20. Registre o veredito, o scanner e a versão das assinaturas na linha de metadados.

### Entrega de arquivos
21. Sirva downloads por meio de autorização mais URL assinada, ou por uma rota da API que transmite após a checagem. Nunca exponha o bucket nem uma URL pública permanente para conteúdo privado.
22. Defina `Content-Disposition: attachment` para documentos, o `Content-Type` armazenado (verificado) e `X-Content-Type-Options: nosniff`. Sirva conteúdo de usuário de um domínio separado (por exemplo `files.example-usercontent.com`), para que scripts não alcancem os cookies do app.
23. Ativos públicos (logos, avatares públicos) vão para um bucket público separado, contendo só o que se destina a ser público, atrás de uma CDN.
24. Não coloque URLs assinadas em logs, analytics ou rastreadores de erro; remova query strings dos logs de acesso e criptografe/restrinja os buckets de logs, pois a URI da requisição pode conter credenciais.
25. Devolva `404`, não `403`, quando um arquivo existe em outro tenant.

### Chaves e metadados
26. Esquema de chaves: `{env}/{tenantId}/{kind}/{yyyy}/{mm}/{uuid}` com UUID/ULID gerado e nenhum texto vindo do usuário, por exemplo `prod/2f1c.../exams/2026/03/0b9e...`. O prefixo de tenant permite listagem, política, exportação e exclusão por tenant; nunca dependa do prefixo para autorização.
27. Tabela de metadados `files`: `id`, `tenant_id`, `owner_user_id`, `kind`, `storage_key`, `bucket`, `original_name`, `declared_mime`, `detected_mime`, `size_bytes`, `sha256`, `status` (`pending`, `scanning`, `ready`, `rejected`, `deleted`), `scan_verdict`, `related_type`, `related_id`, `created_at`, `deleted_at`, `retention_until`. Índice em `(tenant_id, related_type, related_id)`.
28. A autorização sempre passa pela tabela (linha com `tenant_id`, recurso vinculado e a permissão do usuário sobre ele), não pela chave.
29. Guarde o SHA-256 para integridade e deduplicação; calcule-o no servidor após o upload ou confira contra o checksum assinado.

### Documentos sensíveis (exames médicos)
30. Trate arquivos de saúde como dado pessoal sensível (LGPD Art. 5º, II; Art. 11): criptografados em repouso com chave gerenciada (SSE-KMS, idealmente uma chave por ambiente ou por tenant para clientes grandes), TLS em trânsito, bucket privado, URLs assinadas de 1-5 minutos, e sem thumbnails ou prévias em cache de CDNs compartilhadas.
31. Registre um evento de auditoria para upload, visualização, download, compartilhamento e exclusão de arquivos sensíveis: ator, tenant, id do arquivo, ação, horário, IP. Mantenha os logs de auditoria separados do armazenamento de arquivos.
32. Limite quem pode vê-los por papel e por relacionamento (por exemplo, só o profissional que atende e o paciente), imposto na API, não no cliente.
33. Não coloque nomes de pacientes, números de documento ou diagnósticos em chaves, nomes de arquivo visíveis em URLs ou logs.
34. A retenção de prontuários é uma questão legal: a Lei 13.787/2018, Art. 6º, fixa um mínimo de 20 anos a partir do último registro para prontuários em papel e digitalizados, salvo regulamento em contrário, e exige processos de digitalização que preservem integridade, autenticidade e confidencialidade (Arts. 2º-3º). Confirme com a assessoria jurídica do usuário e com as normas aplicáveis do CFM quais arquivos de exame contam como parte do prontuário antes de definir regras de ciclo de vida. Questão em aberto: retenção exata de exames guardados fora do prontuário.
35. Apagar arquivos sensíveis ou rodar exclusão em massa ou expurgo de retenção exige mostrar a contagem e os critérios e obter confirmação explícita do usuário antes; exclusões de registros clínicos nunca são automáticas sem revisão jurídica documentada. Prefira exclusão lógica (`deleted_at`) com exclusão física atrasada, e lembre que o versionamento do bucket e os backups também guardam cópias.

### Ciclo de vida e limpeza
36. Rode um job que apaga linhas `pending` e seus objetos com mais de 24 horas, e configure o ciclo de vida do bucket para abortar multipart uploads incompletos.
37. Quando um usuário ou tenant for excluído, apague ou anonimize seus arquivos conforme a política de retenção (a LGPD Art. 16 exige eliminação após o fim do tratamento, salvo obrigações legais); mantenha um registro do que foi apagado e quando.
38. Defina cotas de armazenamento por tenant e alerte sobre crescimento; mova arquivos frios para classes de armazenamento mais baratas apenas se forem não sensíveis ou de arquivo morto, com tempo de recuperação documentado.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Buckets bloqueiam acesso público | Leia política/ACL/IaC do bucket; rode `aws s3api get-public-access-block` | critical |
| 2 | Arquivos privados só são acessíveis via autorização | Peça uma URL de arquivo sem sessão | critical |
| 3 | O endpoint que emite URLs pré-assinadas checa usuário, tenant e recurso | Leia o handler | critical |
| 4 | URLs pré-assinadas têm vida curta (uploads no máximo 15 min) | Leia os valores de `expiresIn` | high |
| 5 | Tamanho limitado na política do storage e reconferido no servidor | Leia a política POST ou checagem pós-upload; envie um arquivo grande demais | high |
| 6 | O tipo é validado por magic bytes, não só extensão ou MIME | Leia o código de validação; envie um `.exe` renomeado `.jpg` | critical |
| 7 | Lista de permissão de tipos, sem HTML/SVG/executáveis por padrão | Leia a lista permitida | high |
| 8 | Chaves geradas no servidor, sem texto do usuário | Leia a construção da chave | high |
| 9 | A chave inclui o tenant e a linha do banco autoriza o acesso | Leia o esquema de chaves e o código de acesso | high |
| 10 | Uploads passam por varredura de malware antes de ficarem disponíveis | Leia o pipeline; procure o bloqueio por status | high |
| 11 | Varredura/processamento rodam isolados da API | Leia o deployment do worker | medium |
| 12 | Imagens reencodificadas, EXIF removido, dimensões limitadas | Leia o código de imagem | medium |
| 13 | Downloads enviam Content-Disposition, nosniff e o tipo verificado | Baixe um arquivo; leia os cabeçalhos | high |
| 14 | Conteúdo de usuário é servido de uma origem separada | Leia URLs de arquivos e configuração de domínio | medium |
| 15 | URLs assinadas não aparecem em logs | grep na configuração de logs e em logs de exemplo | medium |
| 16 | Tabela de metadados tem tenant, status, hash, tipo detectado | Leia a migração | medium |
| 17 | Uploads pendentes/abandonados e partes multipart são limpos | Leia regras de ciclo de vida e job de limpeza | low |
| 18 | Existe política de retenção e exclusão e ela é aplicada | Leia o documento de política, regras de ciclo de vida, código de exclusão | high |
| 19 | Arquivos sensíveis criptografados com chave gerenciada | Leia a configuração de criptografia do bucket | high |
| 20 | Acesso a arquivos sensíveis tem log de auditoria | Leia eventos de auditoria de visualização/download | high |
| 21 | O CORS do bucket permite só as origens do app | Leia a configuração de CORS | medium |
| 22 | Tratamento de zip limita tamanho, quantidade, profundidade, caminhos | Leia o código de arquivos compactados | high |
| 23 | Acesso entre tenants devolve 404 | Peça o id de arquivo de outro tenant | critical |
| 24 | Uploads nunca são gravados no sistema de arquivos servido pela web | grep por caminhos de escrita locais | high |
| 25 | Cotas por usuário/tenant e rate limit na emissão de URLs | Leia os limites | medium |

Os achados seguem a escala de severidade do contrato: critical, high, medium, low, cada um com evidência.

## Plano: o que este departamento entrega
- **foundation:** tabela de classificação de arquivos; bucket(s) privado(s) com criptografia, bloqueio de acesso público e CORS; tabela de metadados `files`; esquema de chaves; desenho de autorização de upload e download; decisão de retenção solicitada ao usuário e à assessoria jurídica.
- **mvp:** fluxo de upload pré-assinado e conclusão; validação de tamanho e magic bytes; pipeline de varredura com bloqueio por status; downloads assinados; job de limpeza; log de auditoria para arquivos sensíveis.
- **growth:** derivados de imagem e CDN para ativos públicos; chaves por tenant e exportação; CDR para PDFs; deduplicação por hash; cotas e relatórios de custo; automação de retenção e legal hold.

Decisões que o usuário normalmente precisa tomar: provedor de armazenamento (recomendado: storage compatível com S3 como AWS S3 ou Cloudflare R2, com a região do provedor atendendo a necessidade de residência de dados); scanner (recomendado: ClamAV em um worker para começar); períodos de retenção por tipo de arquivo (exige parecer jurídico); se arquivos sensíveis são transmitidos pela API em vez de URLs assinadas; tamanhos máximos por tipo.

Depende de: `jobs-filas` (jobs de varredura, thumbnail e limpeza), `api-design` (endpoints, erros, idempotência da conclusão), `seguranca-conformidade` e `brasil` (base legal da LGPD, retenção, regras da ANPD), `modelar-banco` (tabela files, RLS), departamentos de infraestrutura (provisionamento de buckets, KMS, backups).

## Antipadrões
- Confiar em `Content-Type` ou na extensão — verifique magic bytes e use lista de permissão.
- Bucket público com nomes imprevisíveis — bucket privado mais URLs assinadas.
- URL pré-assinada válida por dias — minutos.
- Manter o nome original como chave — chave UUID gerada, nome como metadado.
- Transmitir 200 MB pelo processo da API — direto ao storage.
- Servir HTML/SVG de usuário no domínio principal — disposition attachment, nosniff, domínio separado.
- Varrer "depois" com o arquivo já disponível para download — bloqueio por status.
- Nome de paciente no caminho do objeto — apenas ids opacos.
- Apagar por script sem revisão — mostre contagens, confirme, exclusão lógica primeiro.
- Sem política de retenção — decida a retenção por tipo antes do lançamento.

## Passagens de bastão
- `jobs-filas`: recebe jobs de varredura, derivados e limpeza; fornece o payload do job (id do arquivo, tenant).
- `api-design`: compartilha formatos de endpoint, tipos de problema para uploads rejeitados (por exemplo `file-too-large`, `file-type-not-allowed`).
- `seguranca-conformidade` / `brasil`: recebem o inventário de arquivos sensíveis, as regras de retenção e exclusão para revisão jurídica.
- `modelar-banco`: fornece a tabela `files`, políticas de tenant.
- Departamentos de infra: fornecem buckets, chaves KMS, ciclo de vida e configuração de backup.

## Fontes
- [OWASP File Upload Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html) — listas de permissão, checagem de content-type e assinatura, renomeação, limites de tamanho, separação de armazenamento, varredura de malware, CDR, autorização.
- [OWASP: Unrestricted File Upload](https://community.owasp.org/vulnerabilities/Unrestricted_File_Upload) — riscos (web shells, XSS, exploração de parsers, sobrescrita, DoS) e mitigações, incluindo disposition attachment e nosniff.
- [AWS S3: Sharing objects with presigned URLs](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html) — natureza de bearer token, limites de expiração por tipo de credencial, checksums, política de idade da assinatura, cuidados com auditoria e logs.
- [AWS S3: Uploading objects with presigned URLs](https://docs.aws.amazon.com/AmazonS3/latest/userguide/PresignedUrlUploadObject.html) — upload por PUT, content type assinado, comportamento de sobrescrita.
- [AWS S3 API: Browser-based POST (SigV4) policy conditions](https://docs.aws.amazon.com/AmazonS3/latest/API/sigv4-HTTPPOST.html) — `content-length-range`, `starts-with`, expiração; a página obtida era uma página inicial, portanto a sintaxe exata das condições deve ser confirmada na página atual de política POST.
- [Lei 13.787/2018](https://planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13787.htm) — digitalização de prontuários (Arts. 2º-3º), retenção mínima de 20 anos (Art. 6º), valor probatório (Art. 5º).
- [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) — dado de saúde como dado sensível (Art. 5º, II), Art. 11, medidas de segurança (Art. 46), eliminação (Art. 16).
