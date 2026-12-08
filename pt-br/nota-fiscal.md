> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/nota-fiscal/SKILL.md`; este arquivo nunca é carregado pelo Claude.

# Nota Fiscal (NFS-e)

Este departamento cuida da emissão automática de notas fiscais de serviço eletrônicas (NFS-e) para um SaaS ou sistema de clínica: em qual sistema emitir, como roda a integração, como segredos e certificados são protegidos e como cada nota é guardada e conciliada com os pagamentos. Resultado garantido: cada cobrança paga que exige nota recebe exatamente uma NFS-e válida, com XML e PDF guardados, e as falhas ficam visíveis e podem ser reprocessadas.

> **Aviso tributário.** Tudo sobre tratamento tributário (código de serviço, alíquota de ISS, retenção, regime, local de incidência, isenções, IBS/CBS) é decisão do contador da empresa, não do desenvolvedor nem desta skill. Construa o sistema para que esses valores sejam configuração aprovada pelo contador, nunca constantes no código.

## Quando usar
- Um produto precisa emitir NFS-e automaticamente após um pagamento ou um ciclo mensal.
- Escolher entre padrão nacional, sistema municipal, provedor de API ou integração direta.
- Auditar guarda de certificado, reenvios, cancelamento e arquivamento de notas.

**Não é para:** receber pagamentos (veja `pagamentos-brasil`); notas de produto (NF-e, NFC-e) e ICMS, que são outros documentos; política geral de segredos (veja `seguranca-conformidade`); aconselhamento jurídico ou tributário.

## Modos
- **build** — projeta e implementa a integração de emissão: configuração, worker de emissão, tratamento de status, cancelamento e armazenamento.
- **review** — audita a emissão de notas em um sistema existente; a saída segue o Review Report de `../diretor/references/contract.md`
- **plan** — como chefe de documentos fiscais em um projeto novo; a saída segue o Department Plan do mesmo contrato

## Princípios centrais
1. **O contador é dono dos fatos tributários; o código é dono do processo.** Dado fiscal ausente ou não confirmado bloqueia a emissão em vez de assumir padrão.
2. **Emita na confirmação do pagamento (ou no fato gerador combinado), uma única vez.** A nota é um documento legal; duplicidade e emissão errada têm consequências reais.
3. **O estado fiscal é assíncrono e pode falhar.** Modele `pending`, `authorized`, `rejected`, `cancelled`, `substituted` e reprocesse com segurança.
4. **O status oficial vale mais que o marketing do provedor.** A adesão dos municípios ao padrão nacional muda por cidade e data; confira as páginas oficiais.
5. **Guarde a evidência.** XML (o documento legal) e PDF ficam guardados pelo prazo de retenção que o contador indicar.
6. **O certificado é a chave da identidade da empresa.** Trate-o como chave privada de produção.

## Fluxo de trabalho (build)
1. Leia o Project Profile. Levante, com o contador: CNPJ da empresa, regime tributário, município do estabelecimento, inscrição municipal quando exigida, código de serviço, regra do ISS. Resultado: um documento `fiscal-config` aprovado (modelo em `references/fiscal-data.md`).
2. Confira o status do município no portal oficial da NFS-e (gov.br/nfse): usa o emissor nacional, sistema próprio ou ambos em transição? Resultado: nota com data e link no repositório.
3. Decida a rota de integração com `references/providers-and-routes.md` (provedor de API vs direta). Recomendação para um SaaS pequeno: provedor de API. Resultado: decisão registrada com a página de preços atual do provedor para o usuário conferir.
4. Defina o caminho do certificado: arquivo A1 (.pfx) enviado ao provedor ou guardado em um gerenciador de segredos. Resultado: data de vencimento do certificado registrada e com alerta.
5. Crie as tabelas `invoices` e `invoice_events` (`references/fiscal-data.md`). Resultado: migration aplicada.
6. Implemente o worker de emissão disparado por `charge.paid` (não pelo navegador), com chave de idempotência `invoice:<charge_id>`. Resultado: reprocessar o evento não cria segunda nota.
7. Implemente o tratamento de status: webhook do provedor preferencialmente, polling como reserva com backoff. Resultado: toda nota chega a um estado terminal ou gera alerta.
8. Implemente os fluxos de cancelamento e substituição atrás de aprovação humana. Resultado: não é possível cancelar sem motivo e sem aprovador.
9. Guarde XML e PDF em armazenamento de objetos junto ao registro da nota. Resultado: endpoint de download para a equipe e para o cliente.
10. Rode no ambiente de homologação do provedor com os casos de exemplo do contador. Resultado: aprovação por escrito antes de produção.
11. Mostre ao usuário a lista de produção (certificado, série/numeração, parâmetros tributários, URL do webhook) e espere confirmação explícita antes da primeira nota real.

## Regras

### Escolha do sistema
1. Confira o município no portal oficial antes de projetar. A NFS-e nacional (Padrão Nacional) é operada pelo sistema nacional com o Ambiente de Dados Nacional (ADN). Segundo o FAQ oficial, o município que não habilitou os emissores nacionais mantém seu sistema próprio para os contribuintes, enquanto o MEI sempre emite pelo emissor nacional.
2. Trate a data de compartilhamento obrigatório como oficial, mas verifique: o FAQ afirma que o compartilhamento das notas com o ADN passou a ser obrigatório em 1º de janeiro de 2026, com suspensão de transferências voluntárias federais para municípios que não cumprirem. Um município que compartilha com o ADN ainda pode manter seu próprio sistema de emissão; o caminho para o contribuinte depende da configuração do município.
3. Um mesmo contribuinte não pode emitir pelo sistema municipal e pelo emissor nacional na mesma competência (FAQ, adoção faseada). Confirme com a prefeitura qual caminho vale para o seu CNPJ.
4. Os códigos de serviço do padrão nacional têm 6 dígitos, enquanto os itens da LC 116/2003 têm 4 (por exemplo 1.05 licenciamento de software, 1.03 hospedagem/processamento de dados, 1.07 suporte técnico). O contador escolhe o código nacional correto para o seu serviço; nunca chute.
5. A documentação técnica nacional é publicada pelo CGNFS e muda com frequência (novos leiautes substituíram os anteriores em 28/09/2025; campos da reforma tributária para IBS/CBS estão em "RTC"). Fixe a versão do leiaute em que você constrói e reconfira antes de cada release.

### Provedor vs integração direta
6. O padrão é um **provedor de API** (Focus NFe, NFE.io, PlugNotas, eNotas) para um SaaS com um ou poucos municípios: eles escondem diferenças municipais, cuidam de assinatura e reenvios. Confirme na documentação de cada um o suporte atual ao seu município e ao padrão nacional.
7. Escolha **integração direta** com a API Sefin Nacional só com motivo forte (volume, controle, custo). Pelo manual oficial da API do contribuinte: `POST /nfse` recebe o XML da DPS assinado e responde de forma síncrona com o XML da NFS-e ou uma rejeição; `GET /nfse/{chaveAcesso}` consulta; `POST /nfse/{chaveAcesso}/eventos` registra eventos como o cancelamento; existe um ambiente de produção restrita para testes. Detalhes de TLS mútuo, codificação do payload e estrutura de erros devem ser lidos no manual vigente (pergunta em aberto aqui).
8. Nunca use um provedor que peça a senha do certificado por e-mail ou chat. Use o envio pela API/portal deles sobre TLS, ou prefira delegar pelo mecanismo que o provedor documentar.
9. Avalie: cobertura de municípios, suporte ao padrão nacional, endpoints de cancelamento e substituição, webhooks, sandbox, recuperação de XML/PDF, limites de taxa, suporte, dependência. Mantenha a integração atrás de uma interface (`issue`, `get`, `cancel`, `substitute`).
10. Não fixe preços de provedores nem taxas fiscais. Linke a página atual.

### Certificado A1 e segredos
11. O A1 é um certificado de software em arquivo (.pfx/.p12) emitido por uma autoridade ICP-Brasil; a ICP-Brasil define uma validade máxima por tipo (confirme o prazo exato com a autoridade emissora e registre a data de vencimento). O A3 (token/cartão) não serve para servidores sem operador.
12. Guarde o .pfx e sua senha somente em um gerenciador de segredos ou criptografados em repouso, com acesso restrito ao serviço de emissão; nunca no repositório, em arquivo de ambiente commitado no git, em logs ou em imagens.
13. Alerte 60, 30 e 7 dias antes do vencimento ao responsável e ao contador; um certificado vencido para a emissão em silêncio.
14. Use certificados ou contas de provedor separados para homologação e produção. Nunca teste com o certificado real contra produção.
15. Rotacione na renovação: envie o novo certificado, emita um teste em homologação se possível, depois troque; mantenha o antigo até a última requisição em andamento terminar.
16. Registre em log a impressão digital do certificado, nunca seu conteúdo ou senha. Restrinja quem pode baixá-lo; registre todo acesso.

### Dados necessários (a confirmar com o contador)
17. Dados necessários por empresa: CNPJ (note o formato alfanumérico do CNPJ a partir de julho de 2026, veja `references/fiscal-data.md`), razão social, regime tributário (Simples Nacional, lucro presumido...), município do estabelecimento, inscrição municipal (onde a cidade exigir), regras de série e numeração, código de serviço (código nacional e item da LC 116), alíquota de ISS e se é retido, isenções, local de incidência, modelo de descrição do serviço.
18. Dados necessários por nota: CPF/CNPJ e nome do cliente, endereço (quando exigido pelo município), e-mail, descrição do serviço, valor, data de competência, dados do ISS. Valide CPF/CNPJ antes de enviar.
19. As alíquotas de ISS são fixadas por cada município dentro dos limites da LC 116 (a lei limita a alíquota em 5% e fixa um piso de 2% com exceções); a alíquota efetiva e qualquer redução vêm do município e do contador.
20. O local onde o ISS é devido pode diferir da cidade do prestador para alguns serviços (o art. 3º da LC 116 lista exceções, e a lista foi alterada); o contador deve dizer qual se aplica ao seu serviço. Pergunta em aberto para serviços de software.
21. Dado fiscal ausente ou não aprovado deve interromper a emissão com erro claro ("configuração fiscal incompleta"); nunca recorra a padrões.

### Fluxo de emissão
22. Dispare a emissão pelo evento de pagamento confirmado de `pagamentos-brasil` (ou pelo fato gerador que o contador definir, por exemplo o mês de competência). Nunca pelo navegador.
23. Crie primeiro a linha em `invoices`, com chave única por evento de negócio (`charge_id`), estado `pending`, e só então chame o provedor com um id de idempotência/referência igual a essa chave. Provedores como a Focus NFe usam uma referência fornecida pelo cliente por emissão.
24. Trate a chamada de emissão como assíncrona na camada de integração, mesmo quando a API oficial é síncrona: persista a requisição e, em caso de timeout, consulte pela referência ou pelo id da DPS antes de reenviar.
25. Reenvie apenas em erros de transporte e 5xx, com backoff exponencial e jitter (padrão 5 tentativas: 30 s, 2 min, 10 min, 1 h, 6 h), depois estacione a nota como `needs_attention`. Nunca reenvie diante de rejeição de negócio; mostre o motivo a um humano.
26. Prefira webhooks do provedor para o status; use polling só como reserva (padrão a cada 60 s nos primeiros 10 min, depois a cada 15 min até 24 h). A documentação da Focus NFe recomenda expressamente webhooks em vez de GETs repetidos, por causa de tráfego e limites de taxa.
27. Marque `authorized` somente depois que o provedor ou o sistema nacional confirmar a autorização e devolver a chave de acesso/número; guarde chave, número, código de verificação, data de emissão e URLs.
28. Só pode existir uma nota não cancelada por evento de negócio: garanta com índice único em `(charge_id) where status in ('pending','authorized')`.
29. Envie ao cliente a nota (link do PDF ou e-mail) após a autorização, não antes.

### Cancelamento e substituição
30. Cancelar e substituir uma nota altera um documento legal: mostre ao usuário exatamente qual nota, motivo e efeito, e exija confirmação explícita e um aprovador registrado em `invoice_events` antes de executar.
31. O cancelamento é limitado por parâmetros municipais no sistema nacional: um prazo máximo (o FAQ diz que, quando o município não define, o teto é de 730 dias), um valor limite e se notas com tributo já recolhido podem ser canceladas. Passado o prazo, é preciso uma solicitação de análise fiscal junto à prefeitura.
32. A substituição é feita enviando uma nova DPS que referencia a chave de acesso da original mais um dos códigos oficiais de motivo (01 a 05 e 99); o sistema cancela a original e emite a substituta. Nota cancelada ou bloqueada não pode ser substituída, e a identificação do tomador não pode ser alterada por substituição.
33. A rejeição da nota pelo tomador não a cancela; o prestador deve cancelar ou substituir dentro do prazo municipal, ou a prefeitura pode cancelar de ofício.
34. O cancelamento pode afetar créditos de IBS/CBS do cliente com a reforma; consulte o contador antes de cancelar notas para empresas.
35. Quando um pagamento for estornado, não cancele a nota automaticamente: pergunte ao contador a regra por caso (momento do estorno, mês de competência).

### Armazenamento e auditoria
36. Guarde o XML exatamente como autorizado (byte a byte, nunca reserializado) e o PDF em armazenamento de objetos com versionamento; salve o SHA-256 e o caminho em `invoices`.
37. Mantenha o XML pelo prazo de retenção que o contador indicar (pergunta em aberto: confirmar o prazo legal para o seu regime); nunca apague notas do banco, marque-as.
38. Registre toda chamada em `invoice_events` (id da requisição, provedor, status, mensagem, timestamp) sem segredos nem dados completos do certificado.
39. Conciliação mensal: pagamentos que exigem nota vs notas autorizadas; liste pagamentos sem nota e notas sem pagamento para o contador.
40. Dados pessoais nas notas (CPF, endereço) estão sob a LGPD: restrinja o acesso e inclua-os na política de retenção (veja `seguranca-conformidade`).

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Parâmetros fiscais aprovados por contador e registrados | Procurar o documento fiscal-config com data e aprovador | critical |
| 2 | Rota do município (nacional vs municipal) documentada com data e link | Ler docs e config | high |
| 3 | Certificado e senha fora do git, de imagens e de logs | Procurar no histórico, Dockerfiles e logs por `.pfx`, `.p12`, senha | critical |
| 4 | Certificado em gerenciador de segredos com acesso limitado | Verificar config de infra | high |
| 5 | Alerta de vencimento do certificado existe | Procurar agendador/monitor | high |
| 6 | Homologação e produção separadas | Verificar env e contas do provedor | high |
| 7 | Emissão disparada por evento de pagamento, não pelo navegador | Ler o código do gatilho | critical |
| 8 | Idempotência: uma nota por evento de negócio | Índice único e teste de reenvio | critical |
| 9 | Dado fiscal ausente bloqueia a emissão | Testar com config incompleta | high |
| 10 | Reenvio só em erros transitórios, com backoff | Ler a política de retry | medium |
| 11 | Estados terminais e alerta para notas paradas | Consultar `pending` com mais de 24 h e alertas | high |
| 12 | Webhook autenticado, polling de reserva presente | Ler handler e job | medium |
| 13 | Cancelamento e substituição exigem aprovação e motivo | Ler fluxo e linhas de auditoria | high |
| 14 | XML guardado sem modificação com hash, PDF guardado | Inspecionar armazenamento e tabela | high |
| 15 | Conciliação pagamentos vs notas existe | Achar job/relatório | medium |
| 16 | CPF/CNPJ do cliente validado antes do envio | Ler o código de validação | medium |
| 17 | Versão do leiaute/API fixada e revisada | Verificar dependência/config | medium |
| 18 | Alíquota de ISS e códigos vêm de config, não de constantes | Procurar alíquotas e códigos | high |
| 19 | Provedor atrás de uma interface | Contar imports do provedor | low |
| 20 | Regras de retenção e acesso LGPD para notas | Ler política e permissões do bucket | medium |

## Plan: o que este departamento entrega
- **foundation:** reunião com o contador e `fiscal-config` aprovado; verificação do status do município; decisão de provedor; obtenção do certificado e guarda em segredos; tabelas.
- **mvp:** emissão automática em cobrança paga em homologação e depois produção; armazenamento de XML/PDF; e-mail ao cliente; alerta de nota parada; alerta de vencimento do certificado.
- **growth:** fluxo de cancelamento/substituição com aprovação; conciliação mensal; suporte a vários municípios; atualização de campos da reforma (IBS/CBS); migração para o padrão nacional quando a cidade mudar.

Decisões que o usuário toma: provedor de API vs direta (recomendação: provedor), quem aprova cancelamentos, quando ocorre o fato gerador (pagamento vs mês de competência; o contador decide), se emite também para pessoa física (CPF). Dependências: `pagamentos-brasil` (evento pago), `seguranca-conformidade` (segredos, LGPD), infra-operacao (alertas, armazenamento).

## Antipadrões
- Fixar a alíquota de ISS ou o código de serviço no código. Use configuração aprovada pelo contador.
- Emitir na página de sucesso do checkout. Emita a partir do evento de pagamento confirmado.
- Reenviar automaticamente uma nota rejeitada. Mostre o motivo; corrija o dado.
- Reserializar o XML antes de guardar. Guarde os bytes autorizados.
- Deixar o certificado no repositório "por enquanto". Use um gerenciador de segredos.
- Cancelar notas automaticamente num estorno. Pergunte ao contador a regra e exija aprovação.
- Assumir que todos os municípios funcionam igual. Confira o status oficial por cidade.

## Passagens de bastão (handoffs)
- `pagamentos-brasil`: fornece eventos `charge.paid` e de estorno.
- `whatsapp`: pode entregar o link da nota ao cliente após a autorização.
- `seguranca-conformidade`: guarda do certificado, logs de acesso, retenção LGPD.
- `modelar-banco`: tabelas e constraints de notas.

## Fontes
- [Portal NFS-e (gov.br/nfse)](https://www.gov.br/nfse/pt-br) — portal oficial do padrão nacional.
- [FAQ da NFS-e v1.4 (gov.br)](https://www.gov.br/nfse/pt-br/perguntas-frequentes/perguntas-frequentes-nfs-e-v1-4-20261118.pdf) — regra do MEI, adesão municipal, compartilhamento com o ADN desde 1º/1/2026, parâmetros de cancelamento (730 dias), códigos e regras de substituição.
- [Implementação da NFS-e (ADN)](https://www.gov.br/nfse/pt-br/municipios/como-implementar-a-nfs-e-1/implementacao-da-nfs-e-adn) — adesão municipal ao ADN.
- [Documentação técnica da NFS-e](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica) — seções da documentação, nota sobre minutas, leiautes substituídos em 28/09/2025.
- [Manual de contribuintes, API do emissor público](https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/documentacao-atual/manual-contribuintes-emissor-publico-api-sistema-nacional-nfs-e-v1-2-out2025.pdf/@@download/file) — POST /nfse, endpoints GET, eventos.
- [Contábeis: NFS-e nacional obrigatória em 2026](https://www.contabeis.com.br/noticias/71679/nfs-e-nacional-sera-obrigatoria-para-municipios-a-partir-de-2026/) — LC 214/2025 como base legal (fonte secundária).
- [LC 116/2003](https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp116.htm) — lista de serviços, limites do ISS, local de incidência.
- [Receita Federal: CNPJ alfanumérico](https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/perguntas-e-respostas/cnpj/cnpj-alfanumerico.pdf) — formato e dígitos verificadores.
- [ITI glossário](https://www.gov.br/iti/pt-br/centrais-de-conteudo/glossario) — tipos de certificado, validade máxima depende do tipo.
- [Docs da Focus NFe](https://doc.focusnfe.com.br/reference/introducao), [docs da NFE.io](https://nfe.io/docs/), [docs da PlugNotas](https://docs.plugnotas.com.br/) — capacidades.

## Perguntas em aberto
- Se o seu município está no emissor nacional, em sistema próprio ou em ambos: conferir no portal e na prefeitura.
- Prazo legal exato de guarda do XML e regra de local de incidência para o seu serviço de software: contador.
- TLS mútuo, codificação do payload e estrutura de erros da API Sefin Nacional: ler o manual vigente; o resumo da página não cobriu.
- A documentação da eNotas não pôde ser aberta (restrição de robots); suas capacidades não foram verificadas.
- Se a validade usual de um certificado A1 é de um ano: não confirmado em página oficial; consultar a autoridade.

---

# Referência: dados fiscais e esquema

Leia quando: levantar dados com o contador ou criar as tabelas de notas.

## Questionário para o contador (preencher e guardar no repositório, com data e aprovador)
| Item | Valor | Confirmado por / data |
| --- | --- | --- |
| CNPJ (14 caracteres; podem aparecer letras em novos registros a partir de julho de 2026) | | |
| Razão social e nome fantasia | | |
| Regime tributário (Simples Nacional, lucro presumido, lucro real) | | |
| Município do estabelecimento (código IBGE) | | |
| Inscrição municipal (necessária ou não nesta cidade) | | |
| Rota: emissor nacional, sistema municipal ou específica do provedor | | |
| Código de serviço, nacional (6 dígitos) e item da LC 116 (ex.: 1.05, 1.03, 1.07) | | |
| Alíquota de ISS, retido ou não, isenções, regimes especiais | | |
| Local onde o ISS é devido para este serviço | | |
| Modelo de descrição do serviço (texto na nota) | | |
| Regras de série / numeração | | |
| Fato gerador fiscal: pagamento, mês de competência, outro | | |
| Nota para pessoa física (CPF) permitida e dados exigidos | | |
| Prazo de retenção de XML/PDF | | |
| Política de cancelamento e estorno por caso | | |
| Campos da reforma (IBS/CBS) exigidos agora? | | |

## CNPJ alfanumérico
Conforme o Perguntas e Respostas da Receita Federal: os primeiros CNPJs alfanuméricos estão previstos a partir de julho de 2026, os CNPJs existentes não mudam, o número mantém 14 caracteres (12 de raiz e ordem, depois 2 dígitos verificadores), e os dígitos verificadores usam módulo 11 sobre o valor ASCII de cada caractere menos 48. Nunca guarde CNPJ em coluna numérica e nunca remova as letras.

## Tabelas
```sql
create table invoices (
  id uuid primary key,
  charge_id uuid not null,
  status text not null check (status in ('pending','authorized','rejected','cancelled','substituted','needs_attention')),
  provider text not null, provider_ref text not null,
  access_key text, number text, issued_at timestamptz,
  amount_cents bigint not null, service_code text not null,
  rejection_reason text, xml_path text, xml_sha256 text, pdf_path text,
  replaces_invoice_id uuid references invoices(id),
  created_at timestamptz not null default now()
);
create unique index invoices_one_active_per_charge on invoices (charge_id) where status in ('pending','authorized');
create unique index invoices_provider_ref on invoices (provider, provider_ref);

create table invoice_events (
  id bigserial primary key, invoice_id uuid not null references invoices(id),
  kind text not null, detail jsonb, actor text, created_at timestamptz not null default now()
);
```

---

# Referência: rotas e provedores (somente capacidades)

Leia quando: decidir entre um provedor e a integração direta.

| Aspecto | Provedor de API | Direta (API Sefin Nacional) |
| --- | --- | --- |
| Diferenças municipais | Escondidas pelo provedor (confira sua cidade) | Nenhuma em cidades do emissor nacional; sistemas municipais são separados |
| Assinatura | O provedor assina (a Focus NFe diz que cuida da assinatura digital) | Você assina o XML da DPS e os eventos com o certificado |
| Esforço | Baixo: JSON na entrada, status na saída | Alto: XML, assinatura, leiautes, eventos, atualizações |
| Controle e custo | Preço do provedor (conferir página) | Seu tempo de engenharia |
| Risco | Dependência, disponibilidade do provedor | Mudanças de leiaute, parâmetros municipais |
| Recomendado para | SaaS pequeno, clínicas, poucas cidades | Grande volume ou necessidades especiais |

| Provedor | Confirmado na documentação oficial |
| --- | --- |
| Focus NFe | API JSON; assina e conversa com as autoridades; referência por emissão; webhooks recomendados em vez de polling; endpoints de NFSe e NFSe Nacional (emitir, consultar, cancelar, reenviar); gestão de empresas |
| NFE.io | NFS-e inclusive nacional; processamento assíncrono via HTTP 202; webhooks; tratamento de certificados; cancelamento; sandbox |
| PlugNotas (TecnoSpeed) | Emissão, cadastro de certificado, webhooks, consulta, cancelamento, sandbox, NFSe Nacional |
| eNotas | Não verificado (documentação não pôde ser aberta) |

Pergunte por escrito a todo provedor: meu município é atendido, status do padrão nacional, cancelamento/substituição, reenvio de webhooks, retenção de XML/PDF, saída/exportação de dados, SLA.

## Fontes
- https://doc.focusnfe.com.br/reference/introducao
- https://nfe.io/docs/
- https://docs.plugnotas.com.br/
- https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/documentacao-atual/manual-contribuintes-emissor-publico-api-sistema-nacional-nfs-e-v1-2-out2025.pdf/@@download/file
