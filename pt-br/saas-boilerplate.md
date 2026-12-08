> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/saas-boilerplate/SKILL.md`; este texto nunca é carregado pelo Claude.

# SaaS boilerplate (Open SaaS no Wasp)

Um guia para começar um SaaS a partir do modelo Open SaaS e transformar o modelo genérico no seu produto sem deixar código de demonstração para trás. Também responde à pergunta anterior: este projeto deve usar o Wasp?

## Quando usar
- O usuário quer um esqueleto de SaaS rodando (login, cobrança, e-mail, admin, landing page) em dias, não em semanas.
- Um projeto foi criado a partir do Open SaaS e precisa ser customizado, limpo ou publicado.
- O usuário quer uma lista de funcionalidades ("o que um SaaS precisa além da funcionalidade central?") mesmo sem usar o modelo.

**Não serve para:** decidir o que construir (`definir-mvp`), autenticação ou pagamentos em um app que já é Next.js (`auth`, `pagamentos-polar`, `pagamentos-brasil`), modelagem das tabelas do próprio produto (`modelar-banco`), a publicação em produção em si (`lancar`).

## Princípios centrais
1. **O Wasp é outra stack, não um starter de Next.js.** O Open SaaS é um app Wasp: um arquivo de especificação `main.wasp.ts` declara rotas, autenticação, operações e jobs, e o Wasp gera um cliente React e um servidor Node. Escolha-o de propósito, ou aproveite só o checklist e construa na sua stack.
2. **A documentação é a fonte da verdade, e ela muda.** O Open SaaS e o Wasp publicam índices `llms.txt`. Busque o guia da tarefa atual em vez de confiar na memória; nomes de comandos e versões mudam.
3. **Um modelo é um monte de decisões.** Cada provedor que ele traz (Stripe, Polar, Paddle, Lemon Squeezy, S3, Plausible, demo da OpenAI) é uma decisão que você ainda não tomou. Fique com o que o produto precisa e apague o resto.
4. **Um boilerplate por projeto.** Nunca junte um segundo starter no mesmo repositório.
5. **Nunca invente um comando do Wasp.** Rode `wasp --help` ou leia a referência da CLI quando tiver dúvida.

## Fluxo de trabalho
1. **Decidir (Regras 1-4).** Apresente ao usuário a tabela de adequação. Resultado: "usar o Open SaaS" / "aproveitar o checklist" / "outra stack", confirmado pelo usuário.
2. **Conferir pré-requisitos (Regra 5).** Rode `node -v`, `docker --version`; no Windows, confirme o WSL2. Resultado: a lista do que falta, mostrada antes de instalar qualquer coisa.
3. **Buscar o mapa da documentação.** Busque `https://docs.opensaas.sh/llms.txt` e depois as páginas Getting Started e Guided Tour que ele aponta (URLs de markdown bruto). Resultado: comandos conferidos na documentação atual.
4. **Criar e rodar.** Instale a CLI do Wasp, `wasp new` (modelo `saas`), suba o banco de desenvolvimento, rode a primeira migração, copie o arquivo de ambiente, `wasp start`. Resultado: o app abre na URL do cliente.
5. **Customizar.** Percorra o checklist da Regra 12, de cima para baixo, fazendo commit a cada grupo. Resultado: nenhum nome "Open SaaS" sobrando, nenhuma página de demonstração, nenhum provedor sem uso.
6. **Ligar os provedores reais.** Um de cada vez (pagamentos, e-mail, armazenamento), cada um seguindo o seu guia no mapa da documentação, com chaves de teste primeiro. Resultado: cada provedor funciona de ponta a ponta em modo de teste.
7. **Publicar.** Siga o guia Deploying; mostre ao usuário o destino, o custo e as variáveis de ambiente antes de criar qualquer coisa. Resultado: uma URL de homologação.
8. **Relatar** o que foi mantido, o que foi removido e o que ainda é um marcador provisório.

## Regras

### Decidindo
1. Escolha o Open SaaS quando o produto for um SaaS clássico (contas, assinaturas, uma visão de admin), a equipe aceitar um framework full-stack com convenções próprias e uma primeira versão rápida importar mais do que controlar cada camada.
2. Não o escolha quando o produto precisar viver em um código Next.js existente, quando a equipe precisar do ecossistema do Next.js (server components, App Router, deploy pensado para a Vercel) ou quando precisar de um meio de pagamento brasileiro como Pix ou boleto (o modelo traz Stripe, Polar, Paddle e Lemon Squeezy; veja `pagamentos-brasil`).
3. Para um SaaS de clínicas (o produto planejado pelo usuário), diga com clareza: o modelo não tem multi-tenancy, nem trilha de auditoria, nem recursos de LGPD. Isso vem de `multi-tenant`, `trilha-auditoria` e `lgpd` seja qual for a escolha, e é mais fácil de acrescentar numa stack que o usuário conhece.
4. "Aproveitar o checklist" é um resultado válido: use a lista de customização (Regra 12) e o inventário de funcionalidades como lista de tarefas para qualquer stack.

### Pré-requisitos e instalação
5. Pré-requisitos a verificar, não a presumir: Node.js e npm na versão que o modelo fixa (leia o `.nvmrc` do modelo e o quick start do Wasp), Docker rodando (o banco de desenvolvimento gerenciado usa Docker) e, no Windows, WSL2 com o projeto no sistema de arquivos do Linux, porque o Wasp não enxerga mudanças de arquivo no sistema de arquivos do Windows.
6. Instale a CLI com `npm i -g @wasp.sh/wasp-cli` (dentro do WSL2 no Windows) e confirme com `wasp version`. Pergunte antes de instalar qualquer coisa globalmente.
7. Crie o projeto com `wasp new` e escolha o modelo `saas`. O resultado tem uma pasta `app/` (o projeto Wasp), uma pasta `blog/` (docs e blog em Astro, pode ser apagada) e `e2e-tests/` (Playwright).
8. Rode a partir de `app/`: suba o banco de desenvolvimento; em um segundo terminal `wasp db migrate-dev`; depois `cp .env.server.example .env.server`; depois `wasp start`. As chaves de mentira do arquivo de exemplo bastam para subir; as chaves reais vêm depois. Portas padrão: banco 5432, cliente 3000, servidor 3001.
9. O comando para subir o banco aparece escrito de duas formas nas fontes lidas (`wasp start db` na referência da CLI e no Getting Started; `wasp db start` no Guided Tour). Use `wasp start db`; se falhar, rode `wasp --help`.
10. Depois de editar o `schema.prisma`, rode `wasp db migrate-dev` de novo. Nunca edite `.wasp/` (saída gerada). Quando algo estranho acontecer, `wasp clean` e tente de novo.

### Customizando
11. A especificação é `app/main.wasp.ts`; cada funcionalidade tem o seu próprio `*.wasp.ts` ao lado do código (`src/auth/auth.wasp.ts`, `src/payment/payment.wasp.ts` e assim por diante). Versões mais antigas do Wasp usavam um arquivo `main.wasp`; veja qual o projeto tem antes de editar.
12. Checklist de customização, em ordem (do Guided Tour do modelo):
    - Renomear: `name` e `title` do app em `main.wasp.ts` (mudar o `name` cria um banco de desenvolvimento novo e vazio: repita os passos de subir o banco, migrar e iniciar); meta tags em `src/client/head.wasp.ts`; `defaultFrom.name` em `src/server/emailSender.wasp.ts`.
    - Remover o que o produto não usa: métodos de autenticação em `src/auth/auth.wasp.ts` (se tirar `email`, tire também as rotas e páginas de redefinição de senha e verificação), envio de e-mail, Plausible no `head`, upload de arquivos (o modelo `File` no `schema.prisma`, `src/file-upload/`), o app de demonstração de IA (`src/demo-ai-app/`), provedores de pagamento sem uso.
    - Aparência e estilo: trocar `public/favicon.ico` e a imagem de banner e atualizar `og:image`/`twitter:image`; JSON-LD em `SchemaMarkup.tsx`; `navBar`, `features`, `testimonials`, `faqs` em `contentSections`; logos em `static`; estilos globais em `Main.css`.
    - Analytics e admin: domínio do Plausible, o job de estatísticas diárias em `src/analytics/` (provedor e agenda do cron), os componentes do painel de admin.
    - Arquivos de ambiente: coloque as chaves reais em `.env.server` e `.env.client`, apague as variáveis sem uso deles e dos arquivos `.example`.
    - Outros: novo repositório no GitHub, hospedagem, domínio, testes e2e atualizados para as suas mudanças, um pipeline de CI.
13. Nunca deixe depoimentos do modelo, logos falsos, textos "Open SaaS" ou preços de exemplo em uma página pública. Troque ou remova (parecem afirmações falsas).
14. Pagamentos: fique com exatamente um provedor no início. Siga o guia dele, use o modo de teste do provedor e confira o fluxo de webhook de ponta a ponta antes de qualquer cobrança real. Nunca coloque uma chave secreta em `.env.client`.
15. Não renomeie nem remodele às cegas as entidades centrais (usuário, campos de assinatura): o código de pagamento e de admin depende delas. Renomeie, depois rode o verificador de tipos e os testes e2e.

### Publicação e atualizações
16. A CLI do Wasp documenta `wasp build` e `wasp deploy` (a referência lista Fly.io e Railway para o `wasp deploy`); o guia Deploying do Open SaaS pode descrever outros destinos. Leia, depois mostre ao usuário o destino, o custo estimado e as variáveis de ambiente antes de criar qualquer coisa.
17. Atualizar um projeto criado a partir do modelo é manual: leia "How (Not) to Update Your Open SaaS App" antes de tentar juntar mudanças do upstream. Fixe a versão do Wasp em `main.wasp.ts` e atualize o Wasp de propósito, uma versão menor por vez.
18. Trate os padrões do modelo como não revisados: rode `seguranca` e `segredos-config` no resultado antes do lançamento.

## Anti-padrões
- Encaixar peças do Open SaaS em um projeto Next.js: as peças pressupõem operações e entidades do Wasp. Aproveite ideias e o checklist, não arquivos.
- Publicar com todos os provedores ligados "só por garantia". Remova o que não usa.
- Deixar o app de demonstração de IA e o seed de usuários falsos em produção.
- Copiar os valores de `.env.server.example` para um repositório público.
- Rodar dois boilerplates no mesmo repositório.
- Tratar o checklist como opcional porque o app "já roda".

## Encaminhamentos
- `definir-mvp`: o que o produto é, antes de escolher um modelo.
- `pagamentos-polar`, `pagamentos-brasil`: escolhas de provedor de pagamento além do que o modelo traz.
- `multi-tenant`, `trilha-auditoria`, `lgpd`: o que um SaaS de clínicas precisa e o modelo não tem.
- `seguranca`, `segredos-config`: revisão antes do lançamento.
- `lancar`: a publicação em produção em si.
- `emails`, `auth`: quando você trocar o e-mail ou a autenticação do modelo pelos seus.

## Fontes
- [Repositório Open SaaS (wasp-lang/open-saas, MIT)](https://github.com/wasp-lang/open-saas) — estrutura (`template/app`, `main.wasp.ts`, pastas de funcionalidades), as três skills que acompanham o modelo (getting-started, guided-tour, add-wasp-skills), a regra do CLAUDE.md de buscar a documentação.
- [Índice da documentação do Open SaaS (llms.txt)](https://docs.opensaas.sh/llms.txt) — lista de guias: Getting Started, Guided Tour, pagamentos, deploy, atualização.
- [Open SaaS Getting Started](https://raw.githubusercontent.com/wasp-lang/open-saas/main/opensaas-sh/blog/src/content/docs/start/getting-started.mdx) — pré-requisitos, instalação, `wasp new`, banco, migração, ambiente, portas.
- [Open SaaS Guided Tour](https://raw.githubusercontent.com/wasp-lang/open-saas/main/opensaas-sh/blog/src/content/docs/start/guided-tour.md) — estrutura do projeto e checklist de customização.
- [Referência da CLI do Wasp](https://wasp.sh/docs/general/cli) — quais comandos existem (`wasp start db`, `wasp db migrate-dev`, `wasp build`, `wasp deploy`, `wasp clean`).
- [Quick start do Wasp](https://wasp.sh/docs/quick-start) — instalação, exigência do WSL2.
- Questões em aberto: o mínimo de Node.js difere entre as fontes lidas (o `.nvmrc` do modelo e a página de quick start do Wasp) e o modelo fixa o Wasp `^0.27.0` enquanto a página `llms.txt` do Wasp cita a 0.26 como a mais recente; confira `wasp version`, `.nvmrc` e a documentação no momento do uso.
