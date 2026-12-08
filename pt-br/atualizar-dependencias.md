> Versão para leitura humana. A skill em si é o arquivo em inglês `skills/atualizar-dependencias/SKILL.md` (mais `references/update-bots.md`); este arquivo nunca é carregado pelo Claude.

---
name: atualizar-dependencias
description: Mantém dependências e runtimes atualizados com segurança: inventário e lockfiles, configuração de Dependabot ou Renovate (agrupamento, agenda, cooldown), leitura de semver e changelogs antes de atualizar, uma atualização major por vez protegida por testes, migrações de framework com codemods, planejamento de LTS do Node.js, remoção de pacotes não usados, triagem de vulnerabilidades (npm audit, OSV-Scanner, alcançabilidade, KEV/EPSS), checagem de licenças e tratamento de deprecações. Use ao atualizar pacotes, configurar bots, planejar major, reagir a um CVE ou auditar a saúde das dependências. Não é para: segredos e desenho de segurança da aplicação (seguranca-conformidade), escrita de pipelines (skills de CI/CD), testes que protegem as atualizações (skills de teste).
license: MIT
metadata:
  department: qualidade
  argument-hint: "[review|plan] <repo | package | upgrade target>"
  forja-version: "0.1.0"
---

# Atualização de Dependências

Este departamento é dono da saúde de tudo que o projeto importa mas não escreveu: bibliotecas, frameworks, runtimes, imagens base e GitHub Actions. Resultado garantido: as versões são reproduzíveis, as atualizações chegam em passos pequenos e revisáveis protegidos por testes, vulnerabilidades conhecidas são triadas em prazos definidos, pacotes não usados ou sem licença adequada não se infiltram, e o runtime nunca sai de suporte sem ninguém perceber.

## Quando usar
- Atualizar pacotes, um framework ou a versão do Node.js.
- Configurar ou ajustar Dependabot ou Renovate.
- Um alerta de vulnerabilidade (npm audit, Dependabot, OSV) precisa de decisão.
- Auditar dependências desatualizadas, não usadas, deprecadas ou com licença inadequada.
- Uma atualização major (React, Next.js, Prisma, TypeScript, ESLint) está planejada.

**Não é para:** desenho de segurança da aplicação e segredos (`lgpd`, `segredos-config`); escrita de pipelines (skills de CI/CD); escrita dos testes de regressão em si (skills de teste deste departamento); atualização de motor de banco de dados (`containers-ambientes`, `backup-recuperacao`).

## Modos
- **build** — produz a configuração de atualização (arquivos de config, política, runbook) ou executa uma atualização específica passo a passo.
- **review** — audita a saúde das dependências num repositório existente; a saída segue o Review Report de `../diretor/references/contract.md`
- **plan** — como chefe de saúde das dependências de um projeto novo; a saída segue o Department Plan do mesmo contrato

## Princípios centrais
1. **Pequeno e frequente vence grande e raro.** Um lote semanal de patch/minor custa minutos; um salto major de três anos custa semanas.
2. **Reprodutível primeiro.** Um lockfile versionado e `npm ci` no CI tornam a atualização um diff deliberado e revisável.
3. **Testes são a rede de segurança.** Uma atualização que você não consegue verificar é aposta; adicione o teste que falta antes da atualização, não depois do incidente.
4. **Uma coisa arriscada por vez.** Uma versão major por PR, nunca misturada com refatorações ou outras majors.
5. **Triagem por exposição, não por nota.** A nota diz quão grave; alcançabilidade, sinais de exploração e exposição dizem quão urgente.
6. **Menos código, menos problema.** Toda dependência é um passivo: remova as não usadas e prefira recursos nativos da plataforma.

## Fluxo (build)
1. Leia o Project Profile. Identifique ecossistemas (npm/pnpm/yarn, pip, Docker, GitHub Actions), layout de monorepo, plataforma de hospedagem e cobertura de testes.
2. **Inventário:** liste as dependências diretas com versões current, wanted e latest (`npm outdated`), versões de runtime (`.nvmrc`, `engines`, `FROM` do Dockerfile) e o lockfile usado. Registre numa tabela: pacote, tipo (prod/dev), atual, mais recente, tipo de atualização, último release, deprecado?
3. **Linha de base:** rode a instalação a partir do lockfile (`npm ci`), build, lint, typecheck e todos os testes na branch principal intocada. Tudo verde, senão conserte a base primeiro.
4. **Passada de vulnerabilidades:** rode a auditoria (Regras, "Triagem de vulnerabilidades") e produza uma lista triada.
5. **Passada de higiene:** remova pacotes não usados e duplicados; confira licenças; sinalize deprecados e sem manutenção.
6. **Automatize:** adicione config de Dependabot ou Renovate com agrupamento, agenda e cooldown (modelos em `references/update-bots.md`).
7. **Atualize em ordem:** primeiro o lote patch e minor; depois runtime/LTS; depois majors uma a uma, cada uma com sua branch, leitura de changelog, codemod (se houver), testes completos e fumaça manual das áreas afetadas.
8. Em cada PR de atualização: descreva versões de-para, breaking changes lidas, risco, como foi verificado e rollback (reverter o PR, lockfile restaurado).
9. Nunca faça merge automático de uma atualização major, e nunca envie mudanças de dependência a branches que vão para produção sem confirmação do usuário; mostre antes o diff do manifesto e do lockfile.
10. Escreva a política (cadência, quem revisa, SLA de vulnerabilidades) em `docs/dependencies.md` ou no guia de contribuição.

## Regras

### Inventário e lockfiles
1. Versione exatamente um lockfile por projeto (`package-lock.json`, `pnpm-lock.yaml` ou `yarn.lock`); nunca misture gerenciadores de pacotes.
2. Instale no CI e nos builds Docker a partir do lockfile: `npm ci` falha quando lockfile e `package.json` divergem e nunca os reescreve, o que torna os builds reproduzíveis.
3. Trate diffs de lockfile como código: revise-os e rejeite mudanças inesperadas de URL de registry ou novos scripts de instalação.
4. Declare o runtime: `engines.node` no `package.json`, `.nvmrc` ou `.node-version`, e a mesma major no Dockerfile e no CI.
5. Aplicações podem fixar dependências diretas em versões exatas para previsibilidade, pois cada atualização aparece como uma mudança revisável própria; bibliotecas mantêm ranges semver nas dependências de runtime para os consumidores deduplicarem.
6. Use `npm outdated` para ler as três versões: current (instalada), wanted (a maior permitida pelo seu range) e latest (a tag do registry). Wanted difere de latest quando uma nova major está fora do seu range.
7. Acompanhe também dependências fora do npm: imagens base Docker (fixe tag mais digest), GitHub Actions (fixe num SHA de commit completo) e pacotes de sistema.

### Lendo versões e changelogs
1. Leia semver assim: MAJOR = mudança incompatível de API, MINOR = funcionalidade compatível (ou deprecação), PATCH = correção compatível. As versões comparam-se numericamente (1.10.0 é mais nova que 1.9.0).
2. Trate `0.y.z` como instável: qualquer coisa pode mudar em qualquer release, então um bump minor de um pacote `0.x` pode quebrar você. Não faça auto-merge desses.
3. Tags de pré-lançamento (`-alpha`, `-rc`) ficam abaixo do release e não são para produção.
4. Antes de atualizar leia as notas de release ou o CHANGELOG de cada versão atravessada e o guia oficial de migração nas majors. Procure por "breaking", "removed", "deprecated", "Node.js >=" e mudanças de peer dependency.
5. Semver é uma promessa, não uma garantia: atualizações de patch também quebram coisas. A suíte de testes, não o número da versão, decide.
6. Confira peer dependencies e requisitos de engine da nova versão contra o resto da árvore antes de começar (`npm install --dry-run`, `npm ls <pkg>`).

### Bots: Dependabot e Renovate
1. Habilite um bot para atualizações de versão; não rode dois no mesmo ecossistema.
2. Agrupe para reduzir ruído. Dependabot: `groups:` com `patterns`, `dependency-type` e `update-types` (uma dependência entra no primeiro grupo que casar). Renovate: `packageRules` com `groupName`; os presets `group:monorepos` e `group:recommended` vêm com `config:recommended`.
3. Agrupamento típico: um grupo para minor e patch de devDependencies; um por família de framework (por exemplo `react*`, `@types/*`, `eslint*`); minor e patch de produção num grupo semanal; majors nunca agrupadas, cada uma sozinha.
4. Agende semanalmente fora do horário comercial no fuso da equipe. Dependabot: `schedule.interval: weekly`, `day`, `time`, `timezone: America/Sao_Paulo` (sem `time`, o Dependabot escolhe um horário aleatório). Renovate: `schedule` estilo cron com janela de ao menos 3 a 4 horas e `timezone` como nome IANA.
5. Adicione um cooldown para que releases recém-publicados tenham tempo de ser retirados ou corrigidos. Dependabot: `cooldown` com `default-days` e `semver-major-days` (o padrão é 3 dias para atualizações de versão quando não definido; atualizações de segurança o ignoram). Renovate: `minimumReleaseAge` (por exemplo `"3 days"`; exige timestamp de release do datasource).
6. Limite PRs em paralelo: Dependabot `open-pull-requests-limit` (padrão 5); Renovate `prConcurrentLimit` (padrão 10, PRs de segurança isentos). Comece baixo (5).
7. Faça automerge só de patch e minor de ferramentas de desenvolvimento bem testadas, com CI obrigatório e verde; nunca automerge de majors, `0.x`, runtimes, ORMs ou bibliotecas de autenticação. Renovate: `automerge` numa entrada de `packageRules` com `matchUpdateTypes`.
8. Habilite o Dependency Dashboard do Renovate (parte do `config:recommended` desde a v26) ou a lista de PRs do Dependabot como lugar único para ver as atualizações pendentes.
9. Configure o refresh do lockfile: `lockFileMaintenance` do Renovate (desligado por padrão; quando ligado, a agenda padrão é antes das 4h de segunda-feira) ou um PR mensal de "atualizar dependências transitivas".
10. Exija CI verde nos PRs de bot, com a mesma proteção de branch dos PRs humanos; os PRs de bot trazem o link do changelog, então leia-o.
11. Mantenha as atualizações de segurança ligadas independentemente da agenda das atualizações de versão, e revise-as dentro do SLA abaixo.

### Procedimento de atualização
1. Uma branch por atualização; registre as versões antes e depois.
2. Ordem: (a) lote patch + minor, (b) ferramentas (TypeScript, ESLint, test runner), (c) runtime/LTS, (d) majors de framework, (e) outras majors por risco.
3. Atualize uma major por vez e passe pelas versões do framework (14 para 15 para 16), não direto de 14 para 16, salvo se o guia do fornecedor disser o contrário.
4. Rode primeiro o codemod do fornecedor quando existir (por exemplo `npx @next/codemod upgrade <patch|minor|major>`, que também pode ser executado por transformação com `--dry` ou `--print` para pré-visualizar). Comece com a árvore git limpa, revise cada arquivo alterado e conclua os itens que o codemod marcar para trabalho manual.
5. Rode: instalação do zero, typecheck, lint, unitários, integração, build, fumaça e2e. Adicione testes de caracterização para áreas sem cobertura antes de atualizá-las.
6. Confira tamanho do bundle, tempo de inicialização e memória do serviço afetado depois de uma atualização major de runtime ou framework.
7. Implante primeiro em homologação e observe erros e desempenho por ao menos um dia útil antes da produção; mantenha o lockfile e a imagem anteriores para rollback imediato.
8. Em bibliotecas com diff grande, use os avisos de deprecação do release: rode a aplicação com avisos visíveis (`node --trace-deprecation`) e corrija-os ainda na major antiga quando possível.
9. Nunca combine uma major de framework com uma major de banco, ORM ou autenticação no mesmo release.

### Runtime e LTS (Node.js)
1. Produção roda apenas linhas Active LTS ou Maintenance LTS; linhas Current e ímpares/alpha são para teste.
2. Consulte o cronograma oficial em `github.com/nodejs/release` antes de escolher. No momento da escrita: fim de vida da 22.x em 2027-04-30, 24.x em 2028-04-30, 26.x em 2029-04-30 (as datas estão sujeitas a mudança; confirme antes de depender delas).
3. A partir do Node.js 27 o modelo muda: uma major por ano, cada uma com cerca de seis meses de alpha, seis de Current e depois LTS (cerca de 30 meses); a regra par/ímpar deixa de valer.
4. Migre para a próxima LTS em até 6 meses depois que ela entrar em Active LTS, e nunca rode uma linha além do fim de vida. Coloque a data de EOL do runtime atual no repositório como lembrete de calendário ou ticket.
5. Aplique a mesma regra a Python, JDK, PostgreSQL e imagens base: cada um tem janela de suporte publicada; registre-a no inventário.
6. Teste a aplicação na próxima LTS no CI como job extra da matriz antes da troca.

### Triagem de vulnerabilidades
1. Escaneie em todo PR e em agenda: `npm audit` (exige lockfile; `--audit-level=high` define o limite do código de saída sem filtrar o relatório; `--omit=dev` para só produção), mais o OSV-Scanner (`osv-scanner scan source -r .`, ou `--lockfile=package-lock.json`) como segunda base.
2. Use `npm audit signatures` para verificar assinaturas e proveniência do registry dos pacotes instalados quando o registry suportar.
3. Para cada achado registre: pacote e versão, como é alcançado (direto ou transitivo, por qual pai), severidade (CVSS), versão corrigida, só dev ou produção, e exposição.
4. Verifique a **alcançabilidade**: a função vulnerável é chamada pelo nosso código ou só existe na árvore? A análise de chamadas do OSV-Scanner (Go por padrão, experimental para Rust) marca vulnerabilidades não executadas; para npm, leia o advisory e procure no código a API afetada. Inalcançável não é "ignorar para sempre": registre o motivo e uma data de revisão.
5. Some sinais de exploração: presença no catálogo Known Exploited Vulnerabilities da CISA (explorada de fato: corrija primeiro) e alta probabilidade EPSS (pontuação diária da chance de exploração em 30 dias). Combine com o CVSS, nunca use um só.
6. Prazos de resposta padrão, ajustáveis pelo usuário: crítica ou explorada conhecida e alcançável: 48 horas; alta e alcançável: 7 dias; média: próximo ciclo agendado (30 dias); baixa ou só dev inalcançável: na próxima atualização de rotina.
7. Ordem de correção: atualize o pai direto que puxa o filho corrigido; senão adicione uma entrada `overrides` (npm) ou `resolutions` (yarn) com comentário e ticket de remoção; senão troque o pacote; senão mitigue e documente.
8. `npm audit fix` aplica atualizações compatíveis; `--force` permite saltos major, então nunca use `--force` às cegas: é uma atualização major e segue o procedimento acima. Pré-visualize com `--dry-run`.
9. As atualizações de segurança do Dependabot abrem PRs para alertas que têm correção; para controlar quais alertas geram PR, use regras de auto-triagem.
10. Mantenha um arquivo de exceções (pacote, advisory, motivo, responsável, data de validade); o CI falha quando uma exceção expira.

### Dependências não usadas e duplicadas
1. Rode um verificador de dependências (o Knip encontra dependências, exports e arquivos não usados em JS/TS; é configurado por plugins por ferramenta) no CI, primeiro em modo de relatório.
2. Verifique cada achado à mão antes de apagar: imports dinâmicos, uso apenas em config, ferramentas CLI em scripts e requisitos de peer causam falsos positivos.
3. Remova num PR separado das atualizações; rode a suíte completa e um build de produção.
4. Troque pacotes minúsculos por recursos da plataforma quando for trivial (`structuredClone`, `fetch`, `node:test`, `Intl`), depois de conferir o runtime mínimo.
5. Detecte duplicatas do mesmo pacote em majors diferentes (`npm ls <pkg>`, `npm dedupe`) e alinhe-as.

### Licenças
1. Defina com o usuário uma lista permitida de identificadores SPDX (tipicamente MIT, Apache-2.0, BSD-2-Clause, BSD-3-Clause, ISC) e uma lista de revisão para as demais (LGPL, MPL, GPL, AGPL, SSPL, "unknown", "UNLICENSED").
2. Escaneie no CI: por exemplo `osv-scanner --licenses="MIT,Apache-2.0,BSD-3-Clause,ISC" <caminho>` reporta violações contra a lista permitida. Confira dependências transitivas e de produção, não só as diretas.
3. Encaminhe licenças copyleft ou desconhecidas a um humano com responsabilidade jurídica; este departamento não emite parecer jurídico.
4. Reconfira a cada nova dependência e em atualizações, pois licenças podem mudar entre versões.
5. Mantenha um arquivo gerado de avisos de terceiros ao distribuir software.

### Tratamento de deprecações
1. Trate mensagens de `npm deprecate` mostradas na instalação, avisos de deprecação em runtime e repositórios arquivados como itens de backlog com responsável e data.
2. Para uma dependência deprecada, encontre o sucessor oficial no README ou na mensagem de deprecação; se não houver, decida: substituir, fazer fork (raro) ou isolar atrás de uma interface.
3. Use `npm view <pkg> deprecated time` para ver datas de deprecação e de releases; sinalize pacotes sem release há 24 meses e com um único mantenedor.
4. Não adicione um pacote já deprecado, arquivado ou com advisories críticos sem solução.
5. Deprecações do fornecedor em APIs que você usa (recursos de framework marcados para remoção) são corrigidas durante a major anterior, não na próxima atualização.

## Checklist de review
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Exatamente um lockfile versionado e usado pelo CI | listar lockfiles; ler o passo de instalação do CI | high |
| 2 | CI e Docker instalam com `npm ci` (ou instalação congelada equivalente) | grep em workflows e Dockerfile | high |
| 3 | Versão do runtime declarada (`engines`, `.nvmrc`, Dockerfile) e consistente | comparar os três arquivos | medium |
| 4 | Runtime numa linha LTS suportada, com data de EOL registrada | conferir a versão contra o cronograma do nodejs/release | critical se EOL, high se EOL em menos de 6 meses |
| 5 | Há vulnerabilidade conhecidamente explorada ou crítica alcançável aberta | `npm audit --omit=dev`, `osv-scanner`, conferir KEV | critical |
| 6 | A auditoria roda no CI em PRs e em agenda | ler workflows | high |
| 7 | Advisories altos têm responsável e data; existe arquivo de exceções com validade | ler o arquivo de exceções | medium |
| 8 | Dependabot ou Renovate configurado, um só bot | ler `.github/dependabot.yml` / `renovate.json` | high |
| 9 | Atualizações agrupadas, agendadas e limitadas (teto de PRs) | ler a config do bot | medium |
| 10 | Cooldown / minimumReleaseAge definido para atualizações de versão | ler a config do bot | low |
| 11 | Majors nunca têm automerge; automerge só para atualizações testadas e de baixo risco | ler regras de automerge | high |
| 12 | PRs de bot exigem CI verde sob proteção de branch | ler regras de branch | high |
| 13 | Dependências atrasadas em uma major: quantidade e idade | `npm outdated`; comparar majors | medium (high se o framework estiver 2+ majors atrás) |
| 14 | Existem testes ou fumaça nos fluxos principais antes das atualizações | ler setup de testes; relatório de cobertura | high |
| 15 | GitHub Actions e imagens base Docker fixadas (SHA / digest) | grep em `uses:` e `FROM` | medium |
| 16 | Dependências não usadas são verificadas e removidas | rodar o Knip em modo de relatório | low |
| 17 | Lista permitida de licenças definida e aplicada | ler o passo de licenças do CI | medium (high para software distribuído) |
| 18 | Nenhum pacote deprecado ou arquivado nas dependências de produção | `npm ls`, `npm view` deprecated | medium |
| 19 | `overrides`/`resolutions` comentados com ticket de remoção | ler package.json | low |
| 20 | Existe documento de política com cadência, revisores e SLA | achar `docs/dependencies.md` ou similar | low |
| 21 | Scripts de instalação das dependências são revisados ou restritos | ler `.npmrc` (`ignore-scripts`) e diffs de lockfile | medium |

## Plan: o que este departamento entrega
- **foundation:** lockfile versionado e instalações congeladas no CI; runtime declarado numa LTS suportada; `npm audit` e OSV no CI; Dependabot ou Renovate com agrupamento, agenda, cooldown e teto de PRs; atualizações de segurança ligadas; política escrita com SLAs.
- **mvp:** testes de linha de base que tornam as atualizações seguras; lista de licenças aplicada; relatório de dependências não usadas; Actions e imagens base fixadas; runbook de atualização; arquivo de exceções.
- **growth:** janelas agendadas de atualização major (trimestrais) com codemods; migração de LTS do runtime ensaiada numa matriz de CI; geração de SBOM; verificação de proveniência (`npm audit signatures`); métricas (idade das dependências, tempo para corrigir críticas).
- **Decisões que o usuário costuma tomar:** Dependabot (mais simples no GitHub) vs Renovate (mais controle: recomendo Renovate se houver vários ecossistemas ou monorepo, senão Dependabot); versões exatas vs ranges (recomendo dependências diretas fixas em aplicações); SLAs de vulnerabilidade; escopo do automerge; lista de licenças; cadência (recomendo minor/patch semanal, majors trimestrais).
- **Dependências:** skills de teste (a rede de segurança), skills de CI/CD (jobs, proteção de branch), `lgpd`, `segredos-config` (tratamento de advisories, cadeia de suprimentos), `containers-ambientes`, `backup-recuperacao` (imagens base, rollback), `diretor` (profile).

## Anti-padrões
- `npm update` ou `npm audit fix --force` na main sem revisão: use PRs de bot ou branches com testes.
- Pular várias majors num salto só: passe por cada major.
- Ignorar para sempre todos os alertas de baixa severidade: mantenha uma exceção com validade.
- Tratar o número CVSS como prioridade: acrescente alcançabilidade, KEV e EPSS.
- Deixar o lockfile derivar (`npm install` no CI): use `npm ci`.
- Tags `latest` flutuantes em imagens Docker e Actions: fixe tags com digest ou SHA de commit.
- Automerge verde de pacotes `0.x`: podem quebrar em qualquer release.
- Um PR gigante de "atualizar tudo": agrupe por risco e ecossistema.
- Copiar uma entrada `overrides` e esquecê-la: comente e abra ticket de remoção.

## Handoffs
- Skills de teste: suíte de regressão e testes de fumaça exigidos antes de atualizações major.
- skills de CI/CD: jobs de auditoria, licenças e atualização; checks obrigatórios; matriz de runtime.
- `lgpd`, `segredos-config`: decisões sobre advisories, controles de cadeia de suprimentos, resposta a incidentes de CVEs explorados.
- `containers-ambientes`, `backup-recuperacao`: atualização de imagens base e SO, rollout em homologação, rollback.
- `diretor`: recebe o Review Report ou o Department Plan.

## Fontes
- [Semantic Versioning 2.0.0](https://semver.org/) — significado de MAJOR/MINOR/PATCH, `0.y.z`, precedência de pré-lançamentos.
- [Node.js: previous releases](https://nodejs.org/en/about/previous-releases) — fases de release, produção só em LTS, cadência anual a partir do Node.js 27.
- [Cronograma do nodejs/release](https://github.com/nodejs/release#release-schedule) — datas de início de LTS, manutenção e fim de vida, fases de 12 + 18 meses.
- [npm audit](https://docs.npmjs.com/cli/v10/commands/npm-audit) — `--audit-level`, `--omit=dev`, `audit fix`, `--force`, `audit signatures`.
- [npm ci](https://docs.npmjs.com/cli/v10/commands/npm-ci) — comportamento da instalação com lockfile congelado.
- [npm outdated](https://docs.npmjs.com/cli/v10/commands/npm-outdated) — current, wanted, latest.
- [npm deprecate](https://docs.npmjs.com/cli/v10/commands/npm-deprecate) — deprecação de versões e avisos na instalação.
- [Referência de opções do Dependabot](https://docs.github.com/en/code-security/dependabot/working-with-dependabot/dependabot-options-reference) — `groups`, `schedule`, `cooldown`, `open-pull-requests-limit`, `versioning-strategy`, `ignore`.
- [Sobre as atualizações de segurança do Dependabot](https://docs.github.com/en/code-security/dependabot/dependabot-security-updates/about-dependabot-security-updates) — alertas vs atualizações de segurança vs de versão, regras de auto-triagem.
- [Opções de configuração do Renovate](https://docs.renovatebot.com/configuration-options/) — `schedule`, `timezone`, `groupName`, `matchUpdateTypes`, `minimumReleaseAge`, `prConcurrentLimit`, `lockFileMaintenance`, `automerge`, `rangeStrategy`.
- [Presets do Renovate](https://docs.renovatebot.com/presets-config/) — o que o `config:recommended` inclui.
- [Renovate: fixação de dependências](https://docs.renovatebot.com/dependency-pinning/) — fixar em apps, ranges em bibliotecas, papel do lockfile.
- [OSV](https://google.github.io/osv.dev/) — base de dados e API.
- [OSV-Scanner: scan source](https://google.github.io/osv-scanner/usage/scan-source/) — escaneamento de lockfile, análise de chamadas, ignores.
- [OSV-Scanner: license scanning](https://google.github.io/osv-scanner/usage/license-scanning/) — `--licenses` com lista permitida SPDX.
- [FIRST EPSS](https://www.first.org/epss/) — pontuação de predição de exploração.
- [Knip](https://knip.dev/) — dependências, exports e arquivos não usados.
- [Codemods do Next.js](https://nextjs.org/docs/app/guides/upgrading/codemods) — `@next/codemod upgrade`, `--dry`, `--print`.

---

# Anexo: modelos de bots de atualização (`references/update-bots.md`)

Leia quando: criar ou ajustar a configuração do Dependabot ou do Renovate. Verifique os nomes das opções na documentação oficial antes de commitar; as duas ferramentas evoluem.

## Dependabot (`.github/dependabot.yml`)

```yaml
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
      day: "monday"
      time: "06:00"
      timezone: "America/Sao_Paulo"
    open-pull-requests-limit: 5
    cooldown:
      default-days: 3
      semver-major-days: 14
    groups:
      dev-minor-patch:
        dependency-type: "development"
        update-types: ["minor", "patch"]
      prod-minor-patch:
        dependency-type: "production"
        update-types: ["minor", "patch"]
    ignore:
      - dependency-name: "typescript"
        update-types: ["version-update:semver-major"]   # tratado em janela planejada
  - package-ecosystem: "github-actions"
    directory: "/"
    schedule:
      interval: "weekly"
  - package-ecosystem: "docker"
    directory: "/"
    schedule:
      interval: "weekly"
```

Notas: uma dependência entra no primeiro grupo que casar; majors ficam sem agrupar para cada uma chegar sozinha; entradas de `ignore` precisam de responsável e data de revisão em comentário.

## Renovate (`renovate.json`)

```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["config:recommended", "helpers:pinGitHubActionDigests"],
  "timezone": "America/Sao_Paulo",
  "schedule": ["* 0-5 * * 1"],
  "prConcurrentLimit": 5,
  "minimumReleaseAge": "3 days",
  "lockFileMaintenance": { "enabled": true },
  "packageRules": [
    {
      "matchDepTypes": ["devDependencies"],
      "matchUpdateTypes": ["minor", "patch"],
      "groupName": "dev dependencies (non-major)",
      "automerge": true
    },
    {
      "matchUpdateTypes": ["major"],
      "automerge": false,
      "labels": ["major-upgrade"]
    },
    {
      "matchCurrentVersion": "/^0\\./",
      "automerge": false
    }
  ]
}
```

Notas: o schedule usa campos de cron com minutos `*` e janela de várias horas; `helpers:pinGitHubActionDigests` faz parte do `config:best-practices`, por isso é listado explicitamente aqui; o automerge exige checks de status obrigatórios na proteção de branch; o `lockFileMaintenance` roda na sua agenda padrão (antes das 4h de segunda-feira) salvo se sobrescrita.

## Modelo de PR de atualização

```markdown
## Atualização: <pacote> <de> -> <para>  (patch | minor | major)
- Notas de release / guia de migração lidos: <links>
- Breaking changes que nos afetam: <lista ou "nenhuma encontrada">
- Codemod executado: <comando> (arquivos alterados: N)
- Verificado: typecheck, lint, unitários, integração, build, fumaça e2e, homologação por <tempo>
- Risco: baixo | médio | alto   Rollback: reverter este PR (lockfile incluso)
```
