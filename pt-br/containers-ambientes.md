> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/containers-ambientes/SKILL.md`; este texto nunca é carregado pelo Claude.

**Descrição:** Containers e ambientes. Cria imagens Docker pequenas e reprodutíveis (multi-stage, digests fixados, usuário não-root, .dockerignore, healthcheck), um docker-compose que espelha os serviços de produção, paridade dev/staging/produção, promoção entre ambientes, setup local em um comando com dados de seed e ambientes de preview por pull request. Gatilhos: dockerfile, docker compose, imagem docker, container, ambiente de desenvolvimento, paridade dev/prod, staging, homologação, subir ambiente local, seed, preview por PR, ambiente efêmero, .dockerignore, healthcheck, WSL. Não é para: recursos de nuvem como código (infra-como-codigo), variáveis e segredos (segredos-config), desenho de pipeline de CI (ci-cd).

# Containers e ambientes

Este departamento cuida de como a aplicação é empacotada e de como ela roda em cada ambiente: o Dockerfile, os arquivos compose, o setup local e o caminho de promoção do desenvolvimento até a produção. Ele garante que a mesma imagem que passou nos testes é a que roda em produção e que uma pessoa nova chega a um sistema funcionando com um único comando.

## Quando usar
- Escrever ou corrigir um `Dockerfile`, `.dockerignore` ou `compose.yaml`.
- Tornar o desenvolvimento local reprodutível (banco, cache, fila, captador de e-mail, dados de seed).
- Decidir o que muda entre dev, staging e produção e como uma versão é promovida.
- Montar ambientes de preview por PR.
- Imagem grande, build lento, execução como root ou "na minha máquina funciona".

**Não é para:** recursos de nuvem, redes e clusters como código (`infra-como-codigo`); de onde vêm variáveis e segredos e como são validados (`segredos-config`); etapas e cache do pipeline de CI (`github`); política de vulnerabilidades e SBOM (`seguranca-conformidade`); custo dos ambientes (`custos-cloud`).

## Modos
- **build** — produz Dockerfile, `.dockerignore`, `compose.yaml` (+ arquivos de override), um script de setup em um comando, script de seed, endpoint de healthcheck e um `docs/environments.md` curto
- **review** — audita imagens, arquivos compose e paridade de ambientes em um sistema existente; a saída segue o Review Report de `../diretor/references/contract.md`
- **plan** — como chefe de containers e ambientes de um projeto novo; a saída segue o Department Plan do mesmo contrato

## Princípios centrais
1. **Construa uma vez, promova o mesmo artefato.** Releases são imutáveis; só a configuração muda entre ambientes (Twelve-Factor "build, release, run").
2. **Mantenha a diferença de ferramentas pequena.** Mesmo tipo e versão de banco, cache e fila em dev, staging e produção, para que bugs não se escondam nas diferenças.
3. **Imagens pequenas e sem graça.** Menos pacotes significam menor superfície de ataque, pulls mais rápidos e rollbacks mais rápidos.
4. **Reprodutível acima de conveniente.** Versões e digests fixados, lockfiles, nada de `latest`.
5. **Ambiente é dado, não código.** Nada de `if (env === "production")` mudando comportamento; as diferenças ficam na configuração.
6. **Do zero ao funcionando em um comando.** Se o onboarding exige uma página de wiki com passos manuais, está quebrado.

## Fluxo de trabalho (build)
1. Ler o Project Profile (stack, banco, destino de hospedagem, sistema operacional dos desenvolvedores). Resultado: lista dos serviços de que a aplicação precisa.
2. Escrever o `Dockerfile` como build multi-stage (dependências, build, runtime). Resultado: `docker build` gera uma imagem sem compilador nem dependências de desenvolvimento.
3. Escrever o `.dockerignore` antes do primeiro build. Resultado: contexto de build abaixo de ~50 MB para uma aplicação web típica.
4. Adicionar usuário não-root, `HEALTHCHECK` e um endpoint `/healthz`. Resultado: `docker inspect` mostra `healthy`.
5. Escrever o `compose.yaml` com os mesmos serviços e versões da produção (mesma versão major do PostgreSQL, mesmo Redis etc.). Resultado: `docker compose up` sobe a stack completa.
6. Adicionar `compose.override.yaml` para conveniências só de dev (bind mount, watch, captador de e-mail). Resultado: o conjunto de arquivos de produção não precisa de ferramentas de dev.
7. Fornecer `scripts/setup` (e um equivalente `.ps1` ou script npm para Windows) que copia o `.env.example`, sobe os serviços, roda migrações e seed. Resultado: de um clone limpo à aplicação rodando com um comando.
8. Definir o caminho de promoção: um único digest de imagem vai de dev para staging e produção; só a configuração difere. Resultado: documentado em `docs/environments.md`.
9. Se solicitado, adicionar ambiente de preview por PR (ver Regras). Resultado: o PR recebe uma URL e o ambiente é destruído ao fechar.
10. Rodar o Review checklist sobre a própria saída e reportar usando o resumo de build.

## Regras

### Dockerfile
1. Sempre use build multi-stage: um estágio para instalar dependências e compilar, e um estágio final que copia somente a saída de runtime. A documentação do Docker apresenta isso como forma de manter a imagem final só com o que a aplicação precisa.
2. Sempre fixe a imagem base: no mínimo uma tag de versão específica e, para imagens de produção, um digest (`FROM node:22-bookworm-slim@sha256:...`). Tags podem mudar; digests não. Deixe o Dependabot ou o Renovate abrirem PRs para atualizar os digests, para que o pin não apodreça.
3. Nunca use `latest` e nunca dependa de uma tag major flutuante em imagens de produção.
4. Sempre rode como usuário não-root com UID/GID explícitos (por exemplo `USER 10001:10001`); crie-o no Dockerfile e faça `chown` apenas nos diretórios em que a aplicação escreve.
5. Sempre ordene as camadas da que menos muda para a que mais muda: copie o lockfile e instale as dependências primeiro, depois copie o código. Assim a camada de dependências fica em cache.
6. Sempre instale a partir do lockfile com o comando congelado (`npm ci`, `pnpm install --frozen-lockfile`). Remova dependências de desenvolvimento no estágio de runtime.
7. Em imagens baseadas em Debian, rode `apt-get update` e `apt-get install --no-install-recommends` no mesmo `RUN` e depois remova `/var/lib/apt/lists`. Uma camada `update` separada fica velha no cache.
8. Nunca copie segredos para uma camada da imagem e nunca os passe com `ARG` ou `ENV`; eles continuam legíveis no histórico da imagem. Use secret mounts do BuildKit (`RUN --mount=type=secret,id=npmrc ...`) para credenciais de build.
9. Sempre use a forma exec em `CMD` e `ENTRYPOINT` (`["node","dist/server.js"]`) para que a aplicação receba SIGTERM; trate SIGTERM na aplicação e conclua as requisições em andamento em até 10 s (o período de tolerância padrão do `docker stop`).
10. Adicione `HEALTHCHECK` com valores explícitos; os padrões são intervalo de 30 s, timeout de 30 s, start period de 0 s e 3 tentativas. Recomendado: `--interval=30s --timeout=3s --start-period=20s --retries=3`. O comando deve sair com 0 para saudável e 1 para não saudável (2 é reservado). Não instale `curl` só para isso; use o próprio runtime (`node -e "fetch(...)"`) ou um binário compatível com distroless.
11. Prefira imagens de runtime slim ou distroless a imagens de SO completas; use Alpine só depois de testar módulos nativos contra musl.
12. Adicione labels OCI (`org.opencontainers.image.source`, `.revision`, `.version`) e marque as imagens com o SHA do git, nunca apenas com uma tag mutável.

### .dockerignore
13. Sempre crie o `.dockerignore` com pelo menos: `.git`, `node_modules`, `.env*` (exceto `.env.example`), `*.log`, saídas de build como `dist`/`.next` que são refeitas na imagem, `Dockerfile*`, `compose*.yaml`, pastas de teste e cobertura, pastas de IDE.
14. Revise-o sempre que uma nova pasta de topo for adicionada; um arquivo de segredo copiado por `COPY . .` é o caminho de vazamento mais comum.

### Compose para desenvolvimento local
15. Chame o arquivo de `compose.yaml` e mantenha-o como a definição de dev; coloque extras só de dev em `compose.override.yaml` e as diferenças de produção em um `compose.production.yaml` separado, aplicado com `-f`. O override de produção remove bind mounts do código-fonte, define política de restart e muda o nível de log.
16. Use o mesmo motor e a mesma versão major da produção em todo serviço de apoio (`postgres:16`, não "o que estiver instalado"). Nunca substitua o banco de produção por SQLite ou um fake em memória em dev; adaptadores escondem diferenças reais.
17. Dê um `healthcheck` a todo serviço e use `depends_on` com `condition: service_healthy` para que as migrações não disputem com o banco.
18. Persista dados em volumes nomeados; documente `docker compose down -v` como o comando de reset.
19. Vincule as portas publicadas ao localhost (`127.0.0.1:5432:5432`) para que bancos de dev não fiquem expostos à rede do escritório ou do café.
20. Leia variáveis de arquivos `.env` via `env_file`; não coloque valores ou segredos fixos no compose. Mantenha um único `.env.example` (ver `segredos-config`). Use Compose secrets em vez de variáveis de ambiente para valores confidenciais quando a imagem aceitar variáveis `*_FILE`.
21. Adicione `docker compose watch` (ou bind mount mais servidor de dev) para hot reload, mas mantenha o caminho da imagem de produção testável com `docker compose -f compose.yaml -f compose.production.yaml up`.

### Desenvolvimento local no Windows
22. No Windows, use o Docker Desktop com o backend WSL 2 e mantenha o repositório dentro do sistema de arquivos Linux do WSL (`~/projects/...`), não em `/mnt/c`. O Docker documenta que bind mounts a partir do lado Linux têm desempenho muito melhor e que eventos de mudança de arquivo (hot reload) só chegam aos containers a partir dali.
23. Adicione `.gitattributes` com `* text=auto eol=lf` e `*.sh text eol=lf`; CRLF em scripts shell e entrypoints causa `exec format error` ou `bad interpreter`.
24. Não exija `make` nem bash no Windows nativo: exponha o setup como `npm run setup` (ou `pnpm`) que funcione tanto no PowerShell quanto no WSL.

### Ambientes e paridade
25. Mantenha exatamente estes ambientes por padrão: `local`, `preview` (efêmero), `staging`, `production`. Adicione outros somente com responsável e finalidade nomeados.
26. Faça do staging uma cópia menor da topologia de produção: mesmos serviços, mesmas versões, mesmo caminho de deploy, mesmas chaves de configuração com valores diferentes. Um staging diferente em natureza deixa de pegar bugs.
27. Nunca crie caminhos de código baseados no nome do ambiente; leia configurações individuais (`SMTP_HOST`, `FEATURE_X_ENABLED`). O Twelve-Factor alerta que agrupar configuração por ambientes nomeados não escala conforme os deploys se multiplicam.
28. Promova por digest: o CI constrói e publica `app@sha256:...` uma vez; staging e produção implantam esse digest. Nunca reconstrua para produção.
29. Rode as migrações de banco como uma etapa explícita e separada do release, antes de a nova versão receber tráfego, e faça-as retrocompatíveis (expandir, depois contrair) para que o rollback da aplicação não exija rollback do schema.
30. Mantenha deploys frequentes e pequenos; o intervalo entre escrever o código e rodá-lo em produção deve ser de horas, não semanas.
31. Nunca copie dados de produção para ambientes não produtivos sem anonimização. Dados de saúde ou pessoais (LGPD) devem ser mascarados ou sintéticos fora da produção.

### Dados de seed
32. Forneça um comando de seed idempotente (`npm run db:seed`) que possa rodar duas vezes sem duplicar, criando um usuário admin, um tenant de demonstração e registros realistas porém falsos (gerados, nunca pessoas reais; para o Brasil, use geradores de CPF/CNPJ falsos com formato válido).
33. Separe dados de referência (necessários em todo ambiente, entregues como migrações) de dados de demonstração (só local, preview e staging). A produção nunca roda seeds de demonstração; proteja o comando com uma flag explícita.

### Ambientes de preview por PR
34. Crie o preview na abertura do PR e atualize a cada push; destrua-o ao fechar o PR e por TTL (por exemplo, 3 dias de inatividade). Previews órfãos são vazamento de custo (ver `custos-cloud`).
35. Dê a cada preview seu próprio banco (um branch ou um schema criado a partir do seed), nunca o banco de staging ou de produção.
36. Use o número do PR em nomes e URLs (`pr-123.preview.example.com`), marque todos os recursos com `env=preview` e `pr=123` e publique a URL como comentário no PR.
37. Dê aos previews segredos próprios de baixo privilégio e credenciais sandbox de terceiros; nunca chaves reais de pagamento ou mensageria. Não deixe PRs de forks receberem segredos.
38. Mostre o plano (o que será criado, custo estimado, TTL) e obtenha confirmação antes de criar a infraestrutura de preview pela primeira vez; isso altera recursos de nuvem.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | O Dockerfile é multi-stage e o estágio final não tem compiladores nem dependências de desenvolvimento | Ler `Dockerfile`; `docker history <image>` | medium |
| 2 | Imagem base fixada por versão e, em imagens de produção, por digest | `grep -n "^FROM" Dockerfile` | medium |
| 3 | Nenhuma tag `latest` no Dockerfile, compose ou manifestos de deploy | `grep -rn ":latest"` | medium |
| 4 | O container roda como não-root | `USER` presente; `docker run --rm <image> id` | high |
| 5 | `.dockerignore` existe e exclui `.git`, `node_modules`, `.env*` | Ler o arquivo | high |
| 6 | Nenhum segredo em camadas da imagem, `ARG`, `ENV` ou `COPY` | `docker history --no-trunc`; grep no Dockerfile por key, token, password | critical |
| 7 | `HEALTHCHECK` definido (ou probe equivalente do orquestrador) e a aplicação tem endpoint de saúde | Ler Dockerfile, compose, manifesto | medium |
| 8 | `CMD` usa a forma exec e a aplicação trata SIGTERM | Ler Dockerfile e o bootstrap do servidor | medium |
| 9 | A instalação pelo lockfile é congelada (`npm ci`) e a camada de dependências fica em cache antes da cópia do código | Ler Dockerfile | low |
| 10 | Tamanho da imagem razoável para a stack (aplicação web Node abaixo de ~300 MB) | `docker images` | low |
| 11 | O compose usa o mesmo motor e as mesmas versões major da produção | Comparar tags de imagem do `compose.yaml` com a configuração de produção | high |
| 12 | Serviços têm healthchecks e `depends_on` usa `service_healthy` | Ler compose | low |
| 13 | Portas de dev vinculadas a 127.0.0.1 | Ler `ports:` | medium |
| 14 | Um clone limpo chega a uma aplicação rodando com um comando documentado | Seguir o README em um checkout limpo | medium |
| 15 | `.env.example` existe e o compose não tem credenciais fixas | Ler compose e a raiz do repositório | high |
| 16 | O seed é idempotente e se recusa a rodar em produção | Rodar duas vezes; ler a proteção | high |
| 17 | A imagem de produção é construída uma vez e promovida por digest | Ler workflow de CI/deploy | high |
| 18 | Nenhum desvio de código pelo nome do ambiente | `grep -rn "NODE_ENV ===\|APP_ENV ==="` fora de ferramentas | medium |
| 19 | O staging espelha a topologia e o caminho de deploy da produção | Comparar configuração de staging e produção | medium |
| 20 | Dados de produção nunca são carregados em não-produção sem mascaramento | Ler scripts de refresh, perguntar ao responsável | critical |
| 21 | Windows: a orientação do repositório cita o sistema de arquivos do WSL 2; `.gitattributes` força LF em scripts | Ler README, `.gitattributes` | low |
| 22 | Ambientes de preview são destruídos ao fechar o PR e têm TTL, banco próprio e tags | Ler workflow de preview | medium |
| 23 | Migrações rodam em etapa separada e são retrocompatíveis | Ler workflow de deploy, últimas migrações | high |
| 24 | Imagens são marcadas com o SHA do git e levam labels de source/revision | Ler workflow de build | low |

## Plano: o que este departamento entrega
**Fundação:** Dockerfile (multi-stage, não-root, healthcheck), `.dockerignore`, `compose.yaml` com serviços equivalentes à produção, setup em um comando (seguro no Windows), `.env.example` (com `segredos-config`), `docs/environments.md` listando ambientes, responsáveis e caminho de promoção.
**MVP:** ambiente de staging espelhando a produção, imagem construída uma vez e promovida por digest, seed com tenant de demonstração, migrações como etapa de release, atualização automática de imagens base (Dependabot ou Renovate).
**Crescimento:** ambientes de preview por PR com TTL e tags de custo, varredura e assinatura de imagens no CI, builds multi-arquitetura se o time usa Apple Silicon ou hosts ARM, bancos de teste efêmeros para testes de integração.

Decisões que o usuário normalmente precisa tomar:
1. Destino de hospedagem (plataforma gerenciada de containers vs VM com compose vs Kubernetes) — recomendação: plataforma gerenciada de containers para um time pequeno, porque elimina a operação de nós.
2. Ambientes de preview agora ou depois — recomendação: depois (crescimento), a menos que várias pessoas revisem PRs todos os dias.
3. Alpine vs Debian slim vs distroless — recomendação: Debian slim primeiro, distroless quando já existirem healthchecks e rotinas de depuração.
4. Banco do staging: cópia anonimizada da produção vs seed sintético — recomendação: sintético, principalmente com dados de clínica ou saúde.

Dependências: `infra-como-codigo` (onde as imagens rodam), `segredos-config` (variáveis, segredos), `github` (build e promoção), `seguranca-conformidade` (varredura, mascaramento de dados), `custos-cloud` (custo de preview e staging).

## Antipadrões
- Imagem de um só estágio com compiladores e `devDependencies` em produção — use multi-stage.
- `FROM node:latest` ou `node:22` sem fixar em produção — fixe versão e digest.
- `COPY . .` sem `.dockerignore` — crie o arquivo de ignore primeiro.
- Rodar como root "porque permissões ficam mais fáceis" — corrija o dono dos diretórios graváveis.
- Reconstruir a imagem para cada ambiente — construa uma vez, promova o digest.
- Dev em SQLite, produção em PostgreSQL — rode o motor de produção localmente via compose.
- Scripts de setup só em shell para um time no Windows — forneça setup baseado em Node ou WSL documentado.
- Repositório em `C:\` montado por bind em containers — mova-o para o sistema de arquivos do WSL.
- "Staging" compartilhado de longa vida que ninguém reinicia — recrie a partir do seed com regularidade.
- Ambientes de preview que nunca morrem — TTL e destruição ao fechar.

## Passagens de bastão
- `infra-como-codigo`: recebe nome e digest da imagem, necessidades de runtime (CPU, memória, portas, probes); fornece a plataforma, o registry e os detalhes de rede.
- `segredos-config`: recebe a lista de variáveis por serviço; fornece `.env.example` e a injeção em runtime.
- `github`: recebe o Dockerfile e os comandos de build; fornece as etapas de construir uma vez, varrer, publicar e promover.
- `seguranca-conformidade`: recebe o inventário de imagens e imagens base para varredura e SBOM.
- `custos-cloud`: recebe a pegada de preview e staging, agendas e TTLs.
- `dados-teste`: fornece os dados de seed e fixtures; recebe o comando de setup que os executa.
- `migracoes-banco`: fornece a ferramenta de migração e as regras expandir/contrair que a etapa de release executa.
- `homologacao`: usa o ambiente de staging definido aqui.

## Fontes
- [Docker: Building best practices](https://docs.docker.com/build/building/best-practices/) — builds multi-stage, fixação por digest, USER não-root, .dockerignore, prática com apt-get.
- [Dockerfile reference: HEALTHCHECK](https://docs.docker.com/reference/dockerfile/) — padrões das opções e códigos de saída.
- [The Twelve-Factor App: Dev/prod parity](https://12factor.net/dev-prod-parity) — lacunas de tempo, pessoas e ferramentas; mesmos serviços de apoio em todo lugar.
- [The Twelve-Factor App: Config](https://12factor.net/config) — configuração em variáveis de ambiente; sem grupos de ambientes nomeados.
- [The Twelve-Factor App: Build, release, run](https://12factor.net/build-release-run) — releases imutáveis, separação estrita de estágios.
- [Docker Compose: Use Compose in production](https://docs.docker.com/compose/how-tos/production/) — arquivo de override para produção, remover mounts de código, política de restart.
- [Docker Compose: Environment variables best practices](https://docs.docker.com/compose/how-tos/environment-variables/best-practices/) — secrets em vez de variáveis de ambiente, arquivos env por ambiente.
- [Docker Desktop: WSL best practices](https://docs.docker.com/desktop/features/wsl/best-practices/) — manter o código montado por bind no sistema de arquivos Linux; eventos inotify.
