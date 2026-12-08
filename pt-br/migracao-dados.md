> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/migracao-dados/SKILL.md`; este arquivo nunca é carregado pelo Claude.

# Migração de Dados

Este departamento cuida de levar os dados históricos de um cliente de um sistema legado para o novo sistema: entender a origem, mapear e transformar, carregar de forma repetível, provar que nada se perdeu e obter a assinatura do cliente no resultado. Resultado garantido: uma migração ensaiada e reexecutável, com um relatório de conciliação aceito pelo cliente e um caminho de volta claro se a virada falhar.

## Quando usar
- Uma implantação de cliente exige importar dados de um banco legado, planilhas, exportações em texto ou uma API antiga.
- Preparar, executar ou auditar um ensaio (dry run), a virada (cutover) ou a conciliação pós-migração.
- Escrever o documento de mapeamento, as regras de transformação ou os relatórios de validação.

**Não é para:** projetar o esquema do sistema de destino (veja `modelar-banco`); sincronização contínua entre sistemas em produção (veja as skills de `backend-integracoes`); backup e recuperação de desastres do novo sistema (infra-operacao); aconselhamento jurídico.

## Modos
- **build** — produz o kit de migração: inventário, documento de mapeamento, esquema de staging, scripts de transformação e carga, relatórios de validação, plano de virada e de rollback.
- **review** — audita um projeto ou scripts de migração; a saída segue o Review Report de `../diretor/references/contract.md`
- **plan** — como chefe de migração em uma implantação nova; a saída segue o Department Plan do mesmo contrato

## Princípios centrais
1. **Nunca mexa na origem.** Leia de uma cópia ou com acesso somente leitura; o sistema legado continua sendo o plano B até a aceitação.
2. **Tudo é reexecutável.** Uma migração que você roda dez vezes sobre a mesma entrada com o mesmo resultado pode ser ensaiada, corrigida e confiável.
3. **Staging primeiro, destino por último.** Cópia bruta, cópia limpa, depois carga; cada etapa inspecionável.
4. **Prove com números que o cliente entende.** Contagens, somas e amostras por entidade, assinadas pelo cliente.
5. **Dado ruim é achado, não correção silenciosa.** Guarde o valor original, sinalize o problema e deixe o cliente decidir.
6. **Dados pessoais se movem sob as regras da LGPD.** O mínimo necessário, acesso controlado, nenhum dado real em lugares inseguros.

## Fluxo de trabalho (build)
1. Leia o Project Profile. Identifique sistemas de origem, sistema de destino, responsáveis dos dois lados, volumes, prazo e a janela de virada. Resultado: brief de migração de uma página.
2. Faça o inventário e o profiling da origem (`references/templates.md`: inventário e consultas de profiling): tabelas, contagem de linhas, tipos de coluna, taxas de nulos, contagens distintas, datas mínima/máxima, codificações, chaves órfãs. Resultado: `source-inventory.md` e um relatório de profiling.
3. Escreva o documento de mapeamento campo a campo (campo de destino, campo de origem, regra, padrão, decisão do responsável). Resultado: mapeamento sem nenhum campo obrigatório de destino sem origem; todo item em aberto tem dono.
4. Defina regras de transformação e limpeza (seção Regras) e a política para problemas: corrigir automaticamente, sinalizar, rejeitar. Resultado: `rules.md` aprovado pelo responsável pelos dados do cliente.
5. Construa o esquema de staging e o mapa de IDs antigo-novo (`references/templates.md`). Resultado: tabelas criadas em um schema separado.
6. Implemente extração, transformação e carga como etapas idempotentes com um id de execução. Resultado: rodar duas vezes produz contagens idênticas e nenhuma duplicata.
7. Implemente os relatórios de validação (contagens, somas, amostras, integridade referencial, rejeitados). Resultado: um comando imprime o relatório de conciliação.
8. Rode ensaios sobre uma cópia dos dados de produção (pelo menos dois; o último sob condições de virada, com cronometragem). Resultado: relatórios arquivados por execução, lista de problemas diminuindo.
9. Planeje a virada e o rollback (`references/cutover-and-signoff.md`): janela de congelamento, estratégia de delta, critérios de go/no-go, comunicação. Resultado: runbook com horários e responsáveis.
10. Apresente a conciliação final ao cliente e obtenha aceite por escrito antes de declarar o go-live; mostre exatamente o que será carregado e espere confirmação explícita antes de rodar em produção.
11. Após o go-live, guarde o mapa de IDs, os relatórios e o snapshot da origem pelo prazo de retenção combinado em contrato. Resultado: local de arquivo registrado.

## Regras

### Inventário e profiling
1. Faça o inventário de toda origem: sistema, versão, motor de banco, forma de acesso, tamanho, responsável, formato de exportação e codificação. Inclua planilhas e anexos (documentos, imagens) que vivem fora do banco.
2. Faça profiling antes de mapear: contagem de linhas por tabela, taxas de nulo e string vazia, contagens distintas, mínimo/máximo de datas e valores, valores mais frequentes em colunas de código, duplicatas por chaves naturais candidatas, chaves estrangeiras órfãs e datas fora de faixa (por exemplo 1900-01-01 ou 9999-12-31 usadas como "vazio").
3. Identifique a chave real de cada entidade: a chave primária legada, qualquer chave de negócio (CPF, CNPJ, número de matrícula) e o quanto cada uma é confiável.
4. Identifique as tabelas de código (status, tipo) e decida como cada código legado mapeia para a enumeração do novo sistema; códigos desconhecidos vão para uma lista explícita de "não mapeados", não para um padrão.
5. Registre os dados que o novo sistema não guardará (campos descartados) e peça ao cliente que confirme por escrito que não são necessários ou onde serão arquivados.
6. Verifique necessidades legais de retenção dos dados legados (registros públicos, fiscais, médicos); pergunta em aberto para cada cliente, respondida pelo responsável jurídico ou de gestão documental do cliente.

### Documento de mapeamento
7. Mantenha o mapeamento como uma tabela versionada com estas colunas: tabela.campo de destino, tipo e restrições, tabela.campo de origem, regra de transformação, padrão quando vazio, obrigatório (sim/não), validação, responsável, status, notas. Uma linha por campo de destino.
8. Todo campo de destino tem um destes: um mapeamento de origem, uma constante, um valor gerado ou um "não migrado" explícito com motivo. Nenhum em branco.
9. O responsável pelos dados do cliente aprova cada versão do mapeamento; guarde a data da aprovação. Mudanças após a aprovação passam por uma solicitação de mudança numerada.
10. Mapeie os relacionamentos explicitamente: pai antes de filho, tabelas muitos-para-muitos, autorreferências e a ordem de carga derivada delas.

### Regras de transformação
11. **Codificação:** Detecte a codificação da origem antes de converter; nunca chute a partir de um arquivo só. Exportações legadas costumam ser Latin-1 (ISO 8859-1) ou Windows-1252 (cp1252); este difere na faixa 0x80-0x9F (por exemplo aspas curvas, símbolo do euro). Prefira cp1252 na dúvida para dados de origem Windows. Converta para UTF-8 uma única vez, na fronteira de entrada no staging, e falhe em bytes que não podem ser decodificados em vez de substituí-los em silêncio. O PostgreSQL valida a codificação do servidor e pode ler um arquivo com a opção explícita `ENCODING` no `COPY`.
12. Verifique texto com dupla codificação (strings como "AÃ§Ã£o" em vez de "Ação") procurando `Ã` seguido de símbolo; corrija na conversão da origem, não com replaces.
13. **Datas:** Guarde datas como `date` ou `timestamptz`, nunca texto. Combine o fuso da origem (padrão para o Brasil: assumir America/Sao_Paulo somente quando o cliente confirmar) e aplique-o explicitamente. Trate datas sentinela (1900-01-01, 0000-00-00, 9999-12-31) como nulas e registre a contagem.
14. **Números e dinheiro:** Interprete formatos brasileiros (1.234,56) com um parser explícito sensível ao locale e guarde como numeric com escala fixa ou centavos inteiros; nunca ponto flutuante para dinheiro.
15. **CPF:** Normalize para 11 dígitos (remova pontos, traços, espaços), complete com zeros à esquerda apenas se a origem guardou como número e a regra de tamanho confirmar, valide os dois dígitos verificadores (módulo 11) e rejeite sequências de um mesmo dígito repetido. Mantenha a string original em uma coluna de staging.
16. **CNPJ:** Normalize para 14 caracteres (remova pontuação, maiúsculas) e guarde como texto, nunca como número. O Perguntas e Respostas da Receita Federal afirma que CNPJs com letras começam a ser emitidos a partir de julho de 2026 (novos registros; números existentes não mudam) e que os dígitos verificadores usam módulo 11 sobre o valor ASCII do caractere menos 48. Aceite letras na validação e nos tipos de coluna (`varchar(14)`).
17. CPF/CNPJ inválidos não são apagados nem corrigidos por palpite: vão para um relatório de "documentos inválidos" com a entidade, o valor original e uma ação sugerida; o cliente decide (corrigir na origem, carregar como nulo com sinalização ou excluir).
18. **Nomes, endereços, telefones:** Remova espaços das pontas e colapse espaços repetidos; não mude maiúsculas/minúsculas a menos que o cliente peça; guarde telefones como dígitos com regra de código do país definida; mantenha o CEP como texto de 8 dígitos.
19. **Booleanos e status:** Mapeie valores legados ('S','N','1','0','Sim') por uma tabela de consulta, com lista explícita de não mapeados.
20. **Texto livre e anexos:** Migre anexos por referência com checksum; verifique se a contagem de arquivos e o tamanho total conferem.

### Deduplicação
21. Defina a chave de correspondência por entidade (por exemplo CPF para pessoas, CNPJ para empresas, ou uma composição de nome normalizado mais data de nascimento) e a regra de sobrevivente (mais recentemente atualizado, mais completo ou escolhido pelo cliente).
22. Nunca una automaticamente só por similaridade de nome. Gere uma lista de candidatos com pontuação para revisão humana; una automaticamente apenas por chaves normalizadas exatas.
23. Mantenha todo ID legado unido no mapa de IDs apontando para o ID novo sobrevivente, para que referências antigas continuem resolvendo.
24. Registre as decisões de união (quem, quando, regra) em uma tabela de auditoria; o cliente assina a lista.

### Staging e mapa de IDs
25. Use três camadas em um schema separado: `raw_*` (cópia exata, colunas de texto, mais metadados de carga), `clean_*` (tipado e normalizado, com sinalizadores `issue_*`) e as tabelas de destino. Nunca transforme no lugar em `raw_*`.
26. Adicione a toda linha de staging: `run_id`, `source_system`, `source_pk`, `loaded_at` e um hash do conteúdo.
27. Mantenha `id_map(entity, source_system, old_id, new_id, run_id, created_at)` com chave única em `(entity, source_system, old_id)`. Mantenha-o após o go-live: usuários, integrações, relatórios e suporte pedirão os números antigos por anos.
28. Preserve identificadores legados no destino quando o domínio os usa (números de protocolo, de matrícula, de documento); caso contrário, guarde em uma coluna `legacy_id`.

### Cargas: idempotentes e reexecutáveis
29. Cada etapa de carga é idempotente: use `INSERT ... ON CONFLICT (chave natural ou legada) DO UPDATE` (ou `DO NOTHING` para dados imutáveis) contra um índice único na chave legada. O PostgreSQL exige o índice único para inferir o conflito e afeta cada linha no máximo uma vez por comando.
30. Carregue na ordem de dependência, dentro de transações por lote de entidade (padrão: lote de 5.000 linhas); em caso de falha, desfaça o lote e grave os ids das linhas em `rejects` com o motivo.
31. Prefira caminhos em massa (`COPY` para o staging, `INSERT ... SELECT` em conjunto) a laços linha a linha. O `COPY` do PostgreSQL suporta CSV com `HEADER`, `ENCODING` explícito e as opções `ON_ERROR`/`REJECT_LIMIT` em versões recentes; confira a versão que você usa.
32. Desative triggers e efeitos colaterais externos (e-mails, notificações, webhooks, WhatsApp, emissão de notas, spam na trilha de auditoria) durante a carga; reative depois e teste que voltaram.
33. Use os serviços de aplicação do destino ou uma API de importação documentada quando o destino tem regras de negócio (campos calculados, sequências, auditoria); se carregar direto nas tabelas, replique essas regras e teste a equivalência.
34. Reinicie as sequences após carregar ids explícitos e teste inserir um novo registro pela interface.
35. Uma carga é determinística: mesma entrada, mesma saída. Registre o id da execução, hashes dos arquivos de entrada, versões das ferramentas e tempos.

### Validação e conciliação
36. Produza, por entidade: contagem na origem, no staging, rejeitados com motivos, carregados e a diferença, que deve ser zero ou totalmente explicada (origem = carregados + rejeitados + excluídos intencionalmente).
37. Compare somas de controle em colunas relevantes: totais de valores, saldos, quantidades, por período ou categoria (por exemplo por ano e status), mais mínimo/máximo de datas.
38. Verifique a integridade referencial no destino: sem órfãos, sem chaves naturais duplicadas, contagem de filhos por pai coerente com a distribuição na origem.
39. Colete amostras: pelo menos 30 registros por entidade importante (padrão; estratifique por tipo e por antiguidade), mostrados lado a lado (origem vs destino) para o cliente inspecionar, mais todo caso extremo encontrado no profiling.
40. Execute verificações de nível de negócio que o cliente reconhece: o fechamento financeiro de um mês, a ficha de um cidadão ou paciente conhecido, o histórico de um processo conhecido; relatórios que existem nos dois sistemas devem mostrar os mesmos números.
41. Publique a conciliação como documento (não só saída de consulta): data, id da execução, escopo, tabelas com os números acima, problemas encontrados e sua resolução, itens em aberto.

### Ensaios, virada, rollback
42. Faça pelo menos dois ensaios completos com dados do tamanho de produção, o último cronometrado e executado por quem fará a virada, seguindo o runbook ao pé da letra.
43. Defina a janela de congelamento: quando o sistema legado fica somente leitura, quando começa a extração final, duração esperada a partir do último ensaio mais uma margem (padrão 50%) e o horário de go/no-go a partir do qual se faz rollback.
44. Escolha a estratégia e diga por quê: big bang (uma janela) ou em fases por módulo ou unidade. Para o delta após a carga principal, defina como as mudanças durante a carga são capturadas (timestamp, log de mudanças) ou proíba-as por meio do congelamento.
45. Escreva os critérios de go/no-go em números (por exemplo zero rejeitados críticos, diferenças de conciliação dentro da tolerância de zero acordada, relatórios-chave conferem) e nomeie quem decide.
46. Plano de rollback: backups do destino antes da carga (restauração verificada), instruções para desativar o novo sistema, reativar o legado como escritor e a comunicação aos usuários. Ensaie o rollback pelo menos uma vez.
47. A carga em produção é uma ação sem volta: mostre ao usuário a lista de passos do runbook, o ambiente de destino, a confirmação do backup e os efeitos esperados, e espere confirmação explícita antes de executar.
48. Após a virada, mantenha o legado somente leitura pelo período combinado; registre toda divergência reportada pelos usuários com responsável e prazo.

### Aceite
49. O cliente assina a conciliação (pessoa nomeada, data, versão, id da execução). Mantenha os itens não resolvidos listados como exceções aceitas com responsável.
50. Entregue o export do mapa de IDs, a versão final do mapeamento, as regras, os relatórios de rejeitados e a conciliação como o dossiê da migração.

### LGPD durante a transferência
51. Trate a migração como tratamento de dados pessoais: identifique o controlador (normalmente o cliente) e seu papel de operador agindo conforme instruções documentadas; guarde as instruções (contrato, ordem de serviço) no dossiê.
52. Mova o mínimo necessário: não migre dados de que o novo sistema não precisa, a menos que o cliente decida arquivá-los separadamente.
53. Nunca ponha dados pessoais reais em lugares sem controles acordados: notebooks pessoais, ferramentas de chat, assistentes de IA públicos, e-mail, drives compartilhados. Use armazenamento e canais de transferência criptografados e restrinja o acesso a pessoas nomeadas.
54. Use amostras mascaradas ou sintéticas para desenvolvimento e teste; se dados reais forem necessários, faça no ambiente controlado do cliente.
55. Apague as cópias de trabalho (extrações brutas, dumps de staging, backups em notebooks) ao final conforme o cronograma combinado e registre a eliminação; mantenha só o que o contrato exige.
56. Mantenha um procedimento de incidente: o controlador deve comunicar à ANPD um incidente de segurança que afete dados pessoais em até três dias úteis após tomar conhecimento (Resolução CD/ANPD 15/2024, conforme o resumo do Serpro), e o operador deve informar o controlador sem demora injustificada. Combine quem contata quem antes de a migração começar.
57. Dados sensíveis (saúde, biometria, filiação sindical e semelhantes) têm acesso mais restrito: liste quais entidades os contêm e limite as pessoas e ferramentas que podem abri-los.
58. Para clientes do setor público, verifique se os dados estão sujeitos a regras específicas de registros públicos ou retenção (gestão documental, tribunais de contas) antes de apagar qualquer coisa. Pergunta em aberto por cliente.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | A origem nunca recebe escrita da migração | Verificar credenciais/permissões de conexão | critical |
| 2 | Inventário e relatório de profiling existem | Procurar os documentos | medium |
| 3 | Mapeamento cobre todo campo de destino, aprovado pelo cliente | Ler o mapeamento, contar em branco | high |
| 4 | Codificação detectada e convertida uma vez, falhas não silenciadas | Ler o script de extração, procurar `errors='ignore'`/`replace` | high |
| 5 | Datas tipadas, datas sentinela tratadas | Consultar o destino por datas 1900/9999 | medium |
| 6 | CPF/CNPJ normalizados, validados, inválidos reportados e não descartados | Ler regras; verificar relatório de rejeitados | high |
| 7 | CNPJ guardado como texto com letras permitidas | Inspecionar tipos de coluna e validador | medium |
| 8 | Deduplicação usa chaves exatas; fuzzy só para lista de revisão | Ler o código de dedup | high |
| 9 | Camadas de staging separadas do destino | Inspecionar schemas | medium |
| 10 | Carga idempotente: a segunda execução não muda nada | Rodar duas vezes, comparar contagens e hashes | critical |
| 11 | Índice único na chave legada sustenta o upsert | Inspecionar o DDL | high |
| 12 | `id_map` existe e é mantido após o go-live | Consultar a tabela, ler a nota de retenção | high |
| 13 | Efeitos colaterais desativados durante a carga | Ler runbook e config | high |
| 14 | Sequences reiniciadas após carga com ids explícitos | Inserir uma linha em uma cópia de teste | medium |
| 15 | Conciliação por entidade com zero diferença não explicada | Ler o relatório | critical |
| 16 | Somas de controle e amostras incluídas | Ler o relatório | high |
| 17 | Integridade referencial verificada no destino | Rodar consultas de órfãos | high |
| 18 | Pelo menos dois ensaios, o último cronometrado | Ler o arquivo de ensaios | high |
| 19 | Runbook de virada com janela de congelamento e números de go/no-go | Ler o runbook | high |
| 20 | Rollback testado, restauração de backup verificada | Pedir evidência | critical |
| 21 | Aceite do cliente registrado | Procurar o documento assinado | high |
| 22 | Dados pessoais reais fora de lugares inseguros | Inspecionar onde estão as extrações | critical |
| 23 | Eliminação das cópias de trabalho planejada e registrada | Ler o dossiê | medium |
| 24 | Contatos de incidente e papéis de operador/controlador definidos | Ler contrato e runbook | medium |

## Plan: o que este departamento entrega
- **foundation:** brief de migração; inventário e acesso à origem; esqueleto do documento de mapeamento; papéis da LGPD e regras de manuseio de dados; esquema de staging; mapa de IDs.
- **mvp:** mapeamento e regras aprovados; scripts de ETL; primeiro ensaio e conciliação; listas de problemas ao cliente; segundo ensaio; runbook de virada e plano de rollback.
- **growth:** ensaio final sob condições de virada; virada em produção; aceite da conciliação; período de legado somente leitura e triagem de problemas; arquivamento e eliminação de cópias de trabalho; kit de migração reutilizável para o próximo cliente.

Decisões que o usuário toma: big bang vs em fases (recomendação: big bang com rollback ensaiado para clientes pequenos e médios; em fases por unidade para grandes órgãos públicos), quem no cliente é dono das decisões sobre os dados, tolerância a rejeitados, por quanto tempo o legado fica somente leitura, o que é arquivado em vez de migrado. Dependências: `modelar-banco` (esquema de destino), responsável pela API de importação do sistema de destino, `seguranca-conformidade` (LGPD, armazenamento), infra-operacao (backup e restauração).

## Antipadrões
- Corrigir dados à mão no destino depois da carga. Corrija nas regras ou na origem e reexecute.
- Um script gigante sem id de execução. Divida em etapas com logs e cargas idempotentes.
- `errors='ignore'` silencioso na decodificação. Falhe e decida.
- Deduplicar por similaridade de nome e unir automaticamente. Gere uma lista para revisão.
- Descartar CPFs inválidos porque "não validam". Reporte-os; o cliente decide.
- Carregar com notificações ligadas. Silencie os efeitos colaterais.
- A primeira execução completa na noite do go-live. Ensaie com tamanho de produção.
- Jogar fora o mapa de IDs. Mantenha; as pessoas vão pedir o número antigo.
- Enviar dados reais a um notebook pessoal ou chat público para "depurar rápido". Use amostras mascaradas ou o ambiente do cliente.

## Passagens de bastão (handoffs)
- `modelar-banco`: esquema de destino, constraints e índices dos quais as cargas dependem.
- `seguranca-conformidade`: papéis da LGPD, retenção, procedimento de incidente, controle de acesso.
- `pagamentos-brasil` e `nota-fiscal`: cobranças e notas históricas exigem cuidado (nunca reemitir documentos fiscais durante a migração).
- `whatsapp`: não migre contatos como se fossem consentimento, a menos que a evidência de consentimento também seja migrada.

## Fontes
- [PostgreSQL: COPY](https://www.postgresql.org/docs/current/sql-copy.html) — formato CSV, ENCODING, HEADER, ON_ERROR, REJECT_LIMIT.
- [PostgreSQL: INSERT (ON CONFLICT)](https://www.postgresql.org/docs/current/sql-insert.html) — semântica de upsert, inferência de índice único.
- [PostgreSQL: Character set support](https://www.postgresql.org/docs/current/multibyte.html) — conversão e validação de LATIN1, WIN1252, UTF8.
- [Receita Federal: CNPJ alfanumérico (perguntas e respostas)](https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/perguntas-e-respostas/cnpj/cnpj-alfanumerico.pdf) — formato, início em julho de 2026, dígitos verificadores módulo 11.
- [Serpro: incidentes de segurança com dados pessoais](https://www.serpro.gov.br/menu/noticias/noticias-2025/incidentes-seguranca-dados-pessoais) — três dias úteis para comunicar à ANPD, dever do operador (Resolução CD/ANPD 15/2024).
- [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/leis/l13709.htm) — princípios de necessidade e segurança, papéis de controlador e operador (texto não aberto nesta pesquisa).
- [ANPD: guia de segurança para agentes de pequeno porte](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/anonimizado___guia_orientat-_seg_da_inf_p_atpp.pdf) — referenciado para práticas de segurança; conteúdo não aberto.

## Perguntas em aberto
- O algoritmo do dígito verificador do CPF e suas regras foram aplicados de conhecimento geral; o folheto da Receita não foi aberto. Valide com números de teste conhecidos.
- Prazos de retenção dos dados legados (registros públicos, prontuários, fiscais) por cliente.
- Se o sistema de destino tem API de importação e quais regras de negócio ela impõe.
- O guia de segurança da ANPD e o texto dos artigos da LGPD não foram abertos; verifique os deveres no nível de artigo com o DPO do cliente.

---

# Referência: modelos e consultas

Leia quando: iniciar o inventário, o staging ou o relatório de validação.

## Inventário da origem (uma linha por objeto de origem)
| Sistema | Objeto (tabela/arquivo) | Responsável | Linhas | Tamanho | Codificação | Acesso | Método de exportação | Notas |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |

## Consultas de profiling (estilo PostgreSQL; adapte ao motor da origem)
```sql
-- contagem de linhas, taxa de nulos, contagem distinta por coluna
select count(*) total,
       count(*) filter (where col is null) as nulls,
       count(*) filter (where trim(col) = '') as empties,
       count(distinct col) as distinct_values,
       min(col), max(col)
from legacy.table;

-- duplicatas por chave candidata
select cpf_norm, count(*) from clean_pessoa group by 1 having count(*) > 1;

-- órfãos
select c.* from legacy.child c left join legacy.parent p on p.id = c.parent_id where p.id is null;

-- datas sentinela
select count(*) from legacy.table where dt in ('1900-01-01','9999-12-31');

-- texto suspeito de dupla codificação
select count(*) from legacy.table where col ~ 'Ã.';
```

## Layout do staging
```sql
create schema mig;
create table mig.raw_pessoa (run_id uuid, source_pk text, payload jsonb, row_hash text, loaded_at timestamptz default now());
create table mig.clean_pessoa (run_id uuid, source_pk text, cpf_orig text, cpf_norm text, cpf_valid boolean,
                               nome text, nascimento date, issues text[], primary key (run_id, source_pk));
create table mig.rejects (run_id uuid, entity text, source_pk text, reason text, detail jsonb, created_at timestamptz default now());
create table mig.id_map (entity text, source_system text, old_id text, new_id uuid, run_id uuid, created_at timestamptz default now(),
                         primary key (entity, source_system, old_id));
```

## Padrão de carga idempotente
```sql
insert into pessoa (id, legacy_id, nome, cpf, nascimento)
select gen_random_uuid(), c.source_pk, c.nome, c.cpf_norm, c.nascimento
from mig.clean_pessoa c where c.run_id = :run and c.cpf_valid
on conflict (legacy_id) do update set nome = excluded.nome, cpf = excluded.cpf, nascimento = excluded.nascimento;
-- depois preencher mig.id_map de pessoa.legacy_id -> pessoa.id
```
Exige um índice único em `pessoa(legacy_id)`.

## Colunas do documento de mapeamento
tabela.campo de destino | tipo/restrições | tabela.campo de origem | regra | padrão | obrigatório | validação | responsável | status | notas

## Esqueleto do relatório de conciliação
| Entidade | Origem | Em staging | Rejeitados | Excluídos (por quê) | Carregados | Diferença | Soma de controle origem | Soma de controle destino | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
Depois: amostras (lado a lado), verificações de integridade, problemas e resoluções, itens em aberto, id da execução, data, aprovador.

## Validadores
- CPF: 11 dígitos, não todos iguais; dígito 1 = 11 - (soma de d1..d9 ponderada de 10 a 2, mod 11), resultado 10 ou 11 vira 0; dígito 2 usa d1..d10 ponderados de 11 a 2 pela mesma regra. Teste com amostras válidas e inválidas conhecidas.
- CNPJ (alfanumérico): 14 caracteres, caracteres convertidos pelo código ASCII menos 48, pesos 5,4,3,2,9,8,7,6,5,4,3,2 para o primeiro dígito e 6,5,4,3,2,9,8,7,6,5,4,3,2 para o segundo, dígito = 11 - (soma mod 11), com resultado 10 ou 11 virando 0 (a regra usual do módulo 11; o Perguntas e Respostas da Receita traz os pesos e um exemplo resolvido 12.ABC.345/01DE-35).

---

# Referência: runbook de virada e aceite

Leia quando: planejar a virada ou o aceite do cliente.

## Modelo de cronograma
| Quando | Passo | Responsável | Duração (do último ensaio) | Verificação |
| --- | --- | --- | --- | --- |
| T-14 d | Mapeamento e regras congelados; ensaio final agendado | líder da migração | | aprovações arquivadas |
| T-7 d | Ensaio final sob condições de virada | executor | medida | relatório arquivado |
| T-2 d | Pré-verificação de go/no-go; comunicação aos usuários | gerente de projeto | | |
| T-0 início | Legado em somente leitura (abre a janela de congelamento); backup do legado e do destino; evidência de teste de restauração | DBA / TI do cliente | | backups verificados |
| T+0 | Extração final, staging, carga, validação | executor | | relatório |
| T+go/no-go | Decisão com os números | decisor nomeado | | critérios atendidos? |
| T+go | Habilitar o novo sistema; reativar triggers e integrações | | | testes de fumaça |
| T+1..N | Legado somente leitura; triagem de problemas | | | log |

## Critérios de go/no-go (preencher com números)
- Zero diferenças não explicadas nas contagens; somas de controle dentro da tolerância acordada (padrão zero).
- Zero rejeitados críticos; os de severidade alta têm tratamento aprovado.
- Relatórios-chave do cliente conferem.
- Restauração de backup verificada; rollback ensaiado.
- Pessoas nomeadas disponíveis durante a janela.

## Rollback
1. Pare o novo sistema para os usuários.
2. Restaure o destino a partir do backup anterior à carga (ou descarte o schema carregado).
3. Reative o sistema legado para escrita; comunique.
4. Registre a causa e planeje uma nova janela.

## Documento de aceite
Escopo; id da execução e data; tabelas de conciliação; exceções aceitas com responsáveis; lista de dados não migrados e onde estão arquivados; entrega do mapa de IDs; nome, cargo, data e assinatura do responsável do cliente; nome de quem entregou.

## Checklist de LGPD para a transferência
- Papéis documentados (controlador, operador) e instrução arquivada.
- Canal de transferência criptografado; lista de acesso com pessoas nomeadas.
- Nenhum dado real em dispositivos pessoais ou ferramentas públicas.
- Dados mascarados para desenvolvimento.
- Eliminação das cópias de trabalho agendada e registrada.
- Contatos de incidente combinados.
