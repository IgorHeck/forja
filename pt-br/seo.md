> Versão para leitura humana. A skill em si é o arquivo em inglês `skills/seo/SKILL.md`; este arquivo não é carregado pelo Claude.

# SEO para páginas públicas

Este departamento faz o lado público do produto (landing, preços, blog, central de ajuda, páginas de clínicas) ser encontrado, ser lido corretamente pelos rastreadores, ser rápido e aparecer descrito com precisão nos resultados de busca, mantendo o app logado fora do índice. Garante HTML rastreável, uma URL canônica por página, metadados e dados estruturados válidos, Core Web Vitals aprovados e um ciclo de monitoramento no Search Console.

## Quando usar
- Construir ou revisar landing, página de preços, blog ou central de ajuda.
- Escolher renderização (SSG/SSR) e estrutura de URLs das rotas públicas no Next.js.
- Definir metadados, Open Graph, sitemap, robots.txt, canonical, JSON-LD.
- Páginas não indexadas, URLs duplicadas, títulos errados nos resultados, páginas lentas, queda de tráfego.
- Visibilidade local de clínicas (Google Business Profile).

**Não é para:** métricas de uso dentro do produto (`analytics-produto`); performance geral de front-end e bundle (`performance`); aquisição paga e campanhas sociais; rotas privadas atrás de login (não devem ser indexadas); estratégia de redação além de casar com a intenção de busca.

## Modos
- **build** — produz decisões de renderização e rotas, helpers de metadados, `robots`, `sitemap`, componentes JSON-LD, briefs de conteúdo e a configuração do Search Console.
- **review** — audita o SEO de um sistema existente; a saída segue o Review Report de `../diretor/references/contract.md`
- **plan** — como chefe de visibilidade em buscas num projeto novo; a saída segue o Department Plan do mesmo contrato

## Princípios centrais
1. **Rastreadores leem HTML.** O conteúdo público deve estar na resposta do servidor (SSG/SSR), acessível por links reais e retornar códigos de status corretos.
2. **Uma página, uma URL.** Duplicatas são resolvidas com redirecionamentos e tags canonical, não deixadas para o Google adivinhar.
3. **Conteúdo para pessoas primeiro.** As páginas devem corresponder ao que quem busca quer; tentar enganar o ranking com volume ou truques volta contra você.
4. **Não indexe o que deve ser privado.** O app autenticado, o staging e páginas ligadas a pacientes nunca aparecem na busca.
5. **Dados estruturados descrevem conteúdo visível,** e um rich result nunca é garantido; confira a orientação atual antes de investir.
6. **Meça com dados reais.** Search Console e Core Web Vitals de campo, não impressões.

## Fluxo de trabalho (build)
1. **Inventarie as URLs públicas** (landing, preços, funcionalidades, blog, central de ajuda, páginas legais) e marque todo o resto (app, admin, API, staging) como não indexável. Resultado: uma tabela de rotas com indexável sim/não.
2. **Escolha a renderização** (regras 1-5) e o esquema de URLs (regras 6-9).
3. **Implemente metadados, canonical e Open Graph** com um único helper (regras 17-24).
4. **Gere `robots` e `sitemap`** (regras 10-16) e referencie o sitemap.
5. **Adicione JSON-LD** onde for válido (regras 25-30) e valide.
6. **Atinja os Core Web Vitals** (regras 31-35) e teste no celular.
7. **Escreva o conteúdo pela intenção** (regras 36-41): um tema principal por página, com um brief.
8. **Configure o Search Console** e o Google Business Profile das clínicas (regras 43-50); envie o sitemap, verifique o domínio.
9. **Monitore** mensalmente: cobertura, consultas, vitals, erros de status.

## Regras

### Renderização e rastreabilidade
1. Renderize todas as páginas públicas de marketing, blog e ajuda de forma estática (SSG) ou no servidor (SSR/ISR) para que o conteúdo esteja no HTML inicial; no Next.js use Server Components e evite renderizar o conteúdo principal só no cliente.
2. O Google executa JavaScript numa segunda etapa, mas ainda recomenda renderização no servidor ou pré-renderização porque é mais rápida para os usuários e nem todo bot executa JavaScript; não dependa de renderização no cliente para texto, títulos ou links.
3. Use links reais `<a href>` na navegação (o `<Link>` do Next.js gera isso); o Google só segue links dessa forma. Não use fragmentos (`#/rota`) para rotas.
4. Retorne códigos de status corretos: 200 para páginas reais, 301 (ou 308) para mudanças permanentes, 404 ou 410 para páginas removidas (nunca uma página "não encontrada" com 200, um soft 404), 503 com `Retry-After` para indisponibilidade planejada. Um 5xx reduz o rastreamento e erros persistentes tiram páginas do índice.
5. Mantenha o app autenticado, o admin e a API fora do índice com cabeçalho `X-Robots-Tag: noindex` ou meta tag `noindex`, e também atrás de login; lembre que só o robots.txt não impede a indexação.

### URLs
6. Use URLs curtas, em minúsculas, com hifens e legíveis, em português para o público brasileiro (`/precos`, `/blog/como-reduzir-faltas-na-clinica`); uma política de barra final, um host (com ou sem `www`), somente HTTPS.
7. Redirecione toda variante (http para https, www para sem www, barra final, maiúsculas) com um único 301 para a URL canônica.
8. Evite ids de sessão e parâmetros de rastreamento em URLs indexáveis; retire parâmetros UTM do canonical.
9. Quando uma página mudar de lugar, faça 301 da URL antiga para a nova e atualize links internos e o sitemap; mantenha os redirecionamentos por pelo menos 12 meses.

### robots.txt e sitemap
10. Sirva `/robots.txt` na raiz; use-o para gerenciar a carga de rastreamento e bloquear áreas não públicas (`/app/`, `/api/`, `/admin/`), nunca para esconder páginas da busca, porque uma URL bloqueada ainda pode ser indexada sem seu conteúdo. Use `noindex` nas páginas que não devem aparecer e não as bloqueie no robots.txt, senão o Google nunca vê a tag.
11. Não bloqueie CSS, JS ou imagens de que as páginas precisam para renderizar; páginas bloqueadas não são renderizadas.
12. No Next.js gere `app/robots.ts` e `app/sitemap.ts` a partir da tabela de rotas (convenções de arquivo que produzem `/robots.txt` e `/sitemap.xml`).
13. Liste no `sitemap.xml` apenas URLs canônicas, indexáveis e com status 200, absolutas e em UTF-8; no máximo 50.000 URLs ou 50 MB sem compactar por arquivo, com um arquivo de índice acima disso.
14. Defina `lastmod` só quando o conteúdo mudar de forma relevante e com data precisa; o Google ignora `priority` e `changefreq`, então omita-os.
15. Referencie o sitemap no `robots.txt` (`Sitemap: https://example.com/sitemap.xml`) e envie-o no Search Console; o envio é uma sugestão, não uma garantia.
16. Gere os sitemaps automaticamente a partir do banco ou da fonte de conteúdo (posts do blog, artigos de ajuda), não à mão.

### Metadados
17. Dê a cada página um `<title>` único de cerca de 50-60 caracteres que nomeie o tema da página primeiro e a marca por último (`Agenda online para clínicas | NomeProduto`); evite texto padrão e excesso de palavras-chave. O Google pode reescrever títulos.
18. Dê a cada página uma meta description única de cerca de 120-160 caracteres que resuma a página e convide ao clique; o Google pode usá-la como snippet quando se encaixa na busca e trunca conforme a largura do dispositivo, sem limite rígido.
19. Exatamente um `<h1>` por página, próximo do título em significado; use os títulos em ordem para estruturar.
20. Defina `rel="canonical"` como URL absoluta em toda página indexável, inclusive autorreferente; mantenha canonical, sitemap e redirecionamentos consistentes e coloque o canonical no HTML inicial, não injetado por JavaScript.
21. Defina `metadataBase` uma vez no layout raiz e `alternates.canonical` por página no Next.js; use `generateMetadata` para rotas dinâmicas (posts, artigos de ajuda) e memorize a busca de dados compartilhada com a página.
22. Adicione tags Open Graph e Twitter (`og:title`, `og:description`, `og:image` 1200x630, `og:url`, `og:locale` `pt_BR`) para que links compartilhados fiquem corretos; o Next.js pode gerar imagens com `opengraph-image`.
23. Defina `<html lang="pt-BR">`; use `noindex` em páginas fracas ou duplicadas (resultados de busca interna, páginas de tag com pouco conteúdo, combinações de filtros).
24. Adicione favicon e web app manifest; use texto `alt` descritivo nas imagens e nomes de arquivo descritivos.

### Dados estruturados
25. Use JSON-LD (formato recomendado pelo Google) renderizado no HTML do servidor; ele deve descrever conteúdo visível na página, e a página deve estar acessível ao Google (não bloqueada, sem noindex, sem login).
26. Higienize o JSON ao injetar em React: substitua `<` por `<` depois do `JSON.stringify` para evitar injeção de script; tipifique os payloads com `schema-dts`, se quiser.
27. Use `Organization` (nome, url, logo, contato, perfis sociais em `sameAs`) na home; `BreadcrumbList` nas páginas profundas; `Article`/`BlogPosting` nos posts do blog com autor e datas.
28. Use `SoftwareApplication` para o produto só se conseguir cumprir os requisitos do Google: `name`, `offers.price` (0 se gratuito) e um `aggregateRating` ou `review` genuíno; nunca fabrique avaliações. Sem avaliações reais, a marcação não gera rich result e pode violar as diretrizes; deixe o conteúdo da página claro em vez disso.
29. Marcação de FAQ: a documentação do rich result de FAQ do Google foi marcada como descontinuada em maio de 2026 e removida em junho de 2026, e o recurso deixou de aparecer na busca. Não adicione `FAQPage` para obter rich results; mantenha uma seção de FAQ visível para os usuários e reconfira a documentação do Google antes de depender disso.
30. Valide com o Rich Results Test e o Schema Markup Validator antes do release e acompanhe os relatórios de rich results no Search Console após a implantação.

### Core Web Vitals e performance
31. Mire em "bom" no percentil 75 de usuários reais, celular e desktop separados: LCP até 2,5 s, INP até 200 ms, CLS até 0,1; os três precisam passar.
32. Para LCP: sirva a imagem principal com `next/image` marcada como imagem prioritária/pré-carregada (o nome da propriedade depende da versão do Next.js; consulte a documentação), com dimensões corretas e formatos modernos (AVIF/WebP), faça preload do recurso LCP, evite texto principal renderizado no cliente, use CDN e cache do HTML estático.
33. Para INP: mantenha curto o trabalho na thread principal, carregue scripts de terceiros (chat, analytics, gerenciadores de tags) após a interação ou com `afterInteractive`/`lazyOnload`, e evite hidratação pesada em páginas de marketing.
34. Para CLS: defina largura e altura em imagens e embeds, reserve espaço para banners (consentimento de cookies) e use `font-display: swap` com `next/font` para evitar deslocamentos de layout.
35. Teste dados de laboratório (Lighthouse/PageSpeed Insights) no CI, mas julgue pelos dados de campo (Chrome UX Report, relatório de Core Web Vitals do Search Console).

### Conteúdo e intenção
36. Defina uma intenção de busca principal por página (informacional, comercial, transacional, navegacional) e molde a página para respondê-la; não faça uma página competir com outra pelo mesmo tema (canibalização).
37. Escreva para pessoas: experiência de primeira mão, respostas claras, profundidade real, autor e datas de atualização que reflitam mudanças reais; evite conteúdo produzido em massa, automatizado ou raso e falsas edições de "atualização".
38. Em temas de saúde, o conteúdo deve ser preciso e consistente com o consenso de especialistas; faça um profissional de saúde qualificado revisar afirmações clínicas e mostre suas credenciais, e evite prometer resultados.
39. Monte um mapa de temas simples: landing (produto), páginas de solução por especialidade (dermatologia, odontologia, fisioterapia...), páginas de comparação e preços, guias de blog que respondam perguntas reais vindas de `feedback-clientes` e do suporte, artigos da central de ajuda para buscas do tipo como fazer.
40. Faça links internos com texto âncora descritivo do blog e da ajuda para as páginas de produto; toda página alcançável em até 3 cliques a partir da home.
41. Confira a intenção olhando os resultados atuais da busca-alvo antes de escrever; acompanhe o formato dominante (guia, lista, ferramenta, comparação).

### Internacionalização
42. Multilíngue só se atender públicos distintos: use URLs separadas por idioma (`/pt-br/`, `/en/`), nunca redirecione automaticamente por IP; adicione anotações `hreflang` (`pt-BR`, `en`, `x-default`) listando todas as versões, inclusive a própria, de forma recíproca em todas as páginas. Use códigos de idioma ISO 639-1 e região opcional ISO 3166-1; região sozinha é inválida. Dispense totalmente o hreflang num site só para o Brasil.

### SEO local para clínicas (nota)
43. Para cada unidade da clínica crie e verifique um Google Business Profile com nome, endereço, telefone, horários, categoria e serviços corretos; mantenha-os consistentes com o site e outros cadastros.
44. O ranking local depende de relevância, distância e proeminência; perfil completo, avaliações e respostas, fotos e links ajudam, e não há como pagar para ranquear melhor nos resultados locais.
45. Coloque nome, endereço e telefone da clínica como texto visível numa página da unidade, com JSON-LD `LocalBusiness` ou `MedicalClinic` idêntico ao perfil, e incorpore o mapa.
46. Siga as regras profissionais de publicidade ao descrever serviços e resultados (por exemplo as dos conselhos de medicina) e obtenha consentimento antes de mostrar avaliações ou fotos de pacientes; confira as regras atuais do órgão regulador (questão em aberto: confirmar com a orientação do CFM/CRO de cada profissão).

### Monitoramento
47. Verifique a propriedade do domínio no Search Console (verificação por DNS), envie o sitemap e revise mensalmente: Indexação de páginas (erros, excluídas), Desempenho (consultas, páginas, CTR), Core Web Vitals, rich results e ações manuais.
48. Use a ferramenta de Inspeção de URL para testar URLs ao vivo e solicitar indexação de páginas novas importantes; não solicite indexação em massa.
49. Configure alertas para quedas bruscas de páginas indexadas, picos de 404/5xx ou regressões de CWV; compare antes/depois ao mudar templates e mantenha um registro das versões relevantes para SEO.
50. Mantenha o staging fora do índice (senha, cabeçalho `noindex`, bloqueio no robots) e crie uma verificação no deploy que falhe se a produção servir `noindex` em páginas públicas.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | O conteúdo principal das páginas públicas está no HTML inicial | `curl -s URL` e procurar o h1 e o texto do corpo | high |
| 2 | A navegação interna usa `<a href>` | inspecionar HTML e links | medium |
| 3 | Códigos de status corretos (200, 301, 404/410), sem soft 404 | amostras com `curl -I`; relatórios do Search Console | high |
| 4 | App autenticado, admin e staging não são indexáveis | checar cabeçalhos noindex, telas de login, robots | critical |
| 5 | `robots.txt` existe, bloqueia áreas privadas, lista o sitemap e não bloqueia recursos necessários | abrir `/robots.txt` | high |
| 6 | `sitemap.xml` contém só URLs canônicas, indexáveis e 200 | buscar e amostrar | medium |
| 7 | Cada página tem title e description únicos | rastrear, checar duplicatas | medium |
| 8 | Um `<h1>` por página | rastrear | low |
| 9 | Canonical absoluto, autorreferente e no HTML inicial | ver o código-fonte | high |
| 10 | Variantes de URL redirecionam com um único 301 | testar http, www, barra, maiúsculas | medium |
| 11 | Tags Open Graph e imagem presentes | prévia social ou código-fonte | low |
| 12 | `lang` definido; hreflang só se multilíngue e recíproco | ver o código-fonte | low |
| 13 | JSON-LD válido, baseado em conteúdo visível, higienizado | Rich Results Test; checar o código de injeção | medium |
| 14 | Sem avaliações fabricadas na marcação | ler os dados estruturados | high |
| 15 | Sem dependência do rich result de FAQ | grep `FAQPage` | low |
| 16 | LCP, INP, CLS passam no p75 em celular | CWV do Search Console ou dados de campo do PageSpeed | medium |
| 17 | Imagens dimensionadas, otimizadas, com lazy exceto a do LCP | inspecionar o uso de `next/image` | medium |
| 18 | Scripts de terceiros não prejudicam o INP | Lighthouse e trace | medium |
| 19 | Search Console verificado, sitemap enviado | checar acesso | medium |
| 20 | Cobertura de indexação revisada; páginas-chave indexadas | Search Console | medium |
| 21 | Uma intenção por página, sem canibalização | comparar consultas por página | low |
| 22 | Afirmações de saúde revisadas por profissional | ler as páginas | high |
| 23 | Google Business Profile verificado e consistente com o site (clínicas) | checar perfil e NAP | medium |
| 24 | A produção não serve `noindex` em páginas públicas | verificação no deploy, buscar cabeçalhos | critical |

## Plano: o que este departamento entrega
**Fundação**
- Tabela de rotas (indexável vs privada), escolha de renderização (SSG/ISR para páginas públicas), esquema de URLs, host canônico, `robots.ts`, `sitemap.ts`, helper de metadados com títulos, descrições, canonical e OG; noindex no app e no staging.

**MVP**
- Landing, preços e uma página por especialidade-alvo com texto guiado pela intenção; JSON-LD Organization e BreadcrumbList; Core Web Vitals aprovados no celular; Search Console e Business Profile configurados; primeiros 5-10 artigos de ajuda.

**Crescimento**
- Programa de blog ligado a perguntas reais de clientes; páginas de comparação; revisão de links internos; hreflang e versão em inglês se necessário; revisão mensal do Search Console; orçamento de CWV no CI; conquista de links (parceiros, associações).

**Decisões que o usuário normalmente precisa tomar:** subdomínio ou subpasta para blog e central de ajuda (recomendado subpastas no domínio principal); idiomas; se a central de ajuda é pública (recomendado sim); quem escreve e revisa clinicamente o conteúdo; páginas locais por clínica.

**Dependências:** `react-boas-praticas` (renderização, performance), `containers-ambientes` e `cache` (redirecionamentos, cabeçalhos, CDN), `analytics-produto` (analytics do site sem cookies, consentimento), `lgpd` (efeito do banner de cookies no CLS e consentimento), `notas-cliente` (página pública de novidades), `feedback-clientes` (ideias de conteúdo).

## Antipadrões
- Renderizar landing pages só no cliente - use SSG/SSR para o conteúdo.
- Usar robots.txt para esconder páginas - use `noindex` ou login.
- Mesmo title e description em todas as páginas - gere únicos.
- Sitemaps listando redirecionamentos, URLs noindex e 404 - liste só URLs canônicas 200.
- Estrelas falsas em `SoftwareApplication` - use avaliações reais ou nenhuma.
- Marcação FAQPage para rich results - o rich result deixou de ser exibido.
- Excesso de palavras-chave e artigos em massa por IA - responda perguntas reais com expertise real.
- Uma página mirando dez temas - uma intenção por página.
- Banner de cookies empurrando o conteúdo - reserve espaço para evitar deslocamento de layout.
- Site de staging indexado - proteja e confira os cabeçalhos no deploy.

## Integrações com outras skills
- `react-boas-praticas` recebe: modo de renderização por rota, helper de metadados, regras de imagem e fonte.
- `containers-ambientes` recebe: redirecionamentos, HTTPS, cabeçalhos (`X-Robots-Tag`), proteção do staging; `cache` recebe: cache de CDN do HTML estático.
- `analytics-produto` recebe: escolha de analytics do site público (sem cookies) e eventos de conversão da landing ao cadastro.
- `lgpd` recebe: ferramentas e cookies usados nas páginas públicas.
- `feedback-clientes` fornece: perguntas para conteúdo; `notas-cliente` fornece: a URL pública do changelog.

## Fontes
- [Google Search Central - Introduction to robots.txt](https://developers.google.com/search/docs/crawling-indexing/robots/intro) - robots.txt gerencia o rastreamento, não é forma de manter páginas fora do Google; use noindex.
- [Google - Build and submit a sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) - formatos, limite de 50 MB/50.000 URLs, URLs absolutas, lastmod, priority e changefreq ignorados, envio como sugestão.
- [Google - Consolidate duplicate URLs](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls) - redirecionamentos, rel=canonical, autorreferência, URLs absolutas, consistência.
- [Google - JavaScript SEO basics](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics) - renderização, recomendação de SSR/pré-renderização, links `<a href>`, soft 404 em SPAs.
- [Google - HTTP status codes and network errors](https://developers.google.com/search/docs/crawling-indexing/http-network-errors) - tratamento de 200, redirecionamentos, 404/410, 5xx, soft 404.
- [Google - Title links](https://developers.google.com/search/docs/appearance/title-link) - boas práticas do elemento title.
- [Google - Snippets and meta descriptions](https://developers.google.com/search/docs/appearance/snippet) - descrições únicas, sem limite de tamanho, truncamento.
- [Google - Intro to structured data](https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data) - JSON-LD recomendado, conteúdo visível, Rich Results Test.
- [Google - Structured data search gallery](https://developers.google.com/search/docs/appearance/structured-data/search-gallery) - tipos suportados (Organization, Software app, Breadcrumb, Article, Local business).
- [Google - Software app structured data](https://developers.google.com/search/docs/appearance/structured-data/software-app) - exige name, offers.price, rating ou review.
- [Google - FAQ structured data](https://developers.google.com/search/docs/appearance/structured-data/faqpage) - a página traz as entradas de descontinuação (maio de 2026) e remoção (junho de 2026) do rich result de FAQ.
- [Google - Localized versions (hreflang)](https://developers.google.com/search/docs/specialty/international/localized-versions) - métodos, autorreferência, links de retorno, x-default, códigos de idioma e região.
- [Google - Creating helpful, reliable, people-first content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content) - conteúdo para pessoas, E-E-A-T, precisão YMYL em saúde.
- [Google - Get started with Search Console](https://developers.google.com/search/docs/monitor-debug/search-console-start) - verificação, desempenho, indexação, sitemaps, relatórios de CWV e Inspeção de URL.
- [web.dev - Web Vitals](https://web.dev/articles/vitals) - limiares de LCP, INP, CLS no percentil 75.
- [Next.js - Metadata and OG images](https://nextjs.org/docs/app/getting-started/metadata-and-og-images) - `metadata`, `generateMetadata`, convenções de arquivo `robots`, `sitemap` e imagens OG.
- [Next.js - JSON-LD guide](https://nextjs.org/docs/app/guides/json-ld) - abordagem por tag script, higienização com `<`, `schema-dts`.
- [Google Business Profile Help - Improve your local ranking](https://support.google.com/business/answer/7091) - relevância, distância, proeminência, verificação, sem ranking pago.
