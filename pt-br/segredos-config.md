> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/segredos-config/SKILL.md`; este texto nunca é carregado pelo Claude.

**Descrição:** Gestão de configuração e segredos. Configuração twelve-factor por variáveis de ambiente, um .env.example documentado, validação de schema do ambiente na inicialização (zod ou envalid), segredos fora do git (secret scanning, push protection, pre-commit com gitleaks), gerenciadores de segredos (gerenciadores da nuvem, Doppler, 1Password, Vault), segredos separados por ambiente, calendário de rotação, privilégio mínimo, segredos de CI com OIDC em vez de chaves de longa duração e a resposta a vazamentos (rotacionar primeiro). Gatilhos: variáveis de ambiente, .env, segredo vazou, chave de API no git, rotacionar chave, secret manager, gitleaks, zod env, validar configuração, GitHub secrets, OIDC, vault, doppler, config por ambiente, API key exposed. Não é para: login e senhas de usuários (autenticacao), política de conformidade (seguranca-conformidade), detalhes de Dockerfile (containers-ambientes).

# Configuração e segredos

Este departamento cuida de como cada configuração e credencial chega à aplicação em execução: onde é definida, como é validada, quem pode lê-la, como é rotacionada e o que acontece quando vaza. O resultado é que a aplicação se recusa a iniciar com configuração inválida, nenhum segredo vive no git ou em uma imagem, cada ambiente tem suas próprias credenciais e um vazamento é tratado em minutos com um procedimento conhecido.

## Quando usar
- Definir `.env.example` e a validação na inicialização de um projeto.
- Escolher e integrar um gerenciador de segredos; separar segredos de dev, staging e produção.
- Configurar secret scanning, push protection e hooks de pre-commit.
- Substituir chaves de nuvem de longa duração no CI por OIDC.
- Uma chave, token, senha ou string de conexão foi commitada, colada em um chat ou escrita em log.
- Planejar rotação e revisões de acesso.

**Não é para:** autenticação de usuários e hash de senhas (`auth`); desenho de criptografia e obrigações de conformidade (`seguranca-conformidade`); estrutura de Dockerfile e compose (`containers-ambientes`); provisionar o próprio cofre de segredos (`infra-como-codigo`).

## Modos
- **build** — produz `.env.example`, um módulo tipado de validação de env, regras de `.gitignore`, varredura de segredos no pre-commit e no CI, integração do gerenciador de segredos, configuração do workflow OIDC, calendário de rotação e um runbook de vazamento
- **review** — audita o tratamento de configuração e segredos em um sistema existente; a saída segue o Review Report de `../diretor/references/contract.md`
- **plan** — como chefe de configuração e segredos de um projeto novo; a saída segue o Department Plan do mesmo contrato

## Princípios centrais
1. **Configuração é o que difere entre deploys; código não é.** Credenciais, hostnames e ajustes por ambiente ficam fora da base de código (Twelve-Factor).
2. **Falhe cedo.** Configuração inválida ou ausente interrompe o processo na inicialização, com mensagem clara, e não na primeira requisição às 3 da manhã.
3. **Nenhum segredo estático dura para sempre.** Prefira credenciais de curta duração (OIDC, segredos dinâmicos); rotacione o restante por calendário e imediatamente diante de suspeita.
4. **Raio de impacto por ambiente e por carga de trabalho.** Uma chave de staging vazada não pode abrir a produção, e um serviço não pode ler segredos de outro.
5. **Um segredo vazado é um segredo comprometido.** Rotacione primeiro; limpar o histórico do git é opcional e secundário.
6. **Faça do caminho seguro o caminho fácil.** Varredura, hooks e templates devem funcionar sem esforço do desenvolvedor.

## Fluxo de trabalho (build)
1. Ler o Project Profile; inventariar toda configuração que a aplicação lê (grep por `process.env`, arquivos de config, variáveis de CI). Resultado: tabela com nome, finalidade, segredo sim/não e valores por ambiente.
2. Separar configuração não secreta de segredos. Resultado: duas listas.
3. Escrever o `.env.example` documentando toda variável (ver Regras). Resultado: uma pessoa desenvolvedora copia e roda localmente.
4. Escrever o módulo de configuração validada e torná-lo o único lugar que lê `process.env`. Resultado: a inicialização falha diante de variável ausente.
5. Adicionar regras de `.gitignore`, varredura no pre-commit e no CI. Resultado: um segredo de teste é bloqueado localmente e no CI.
6. Escolher o gerenciador de segredos e criar escopos separados por ambiente. Resultado: cada ambiente tem seu projeto/caminho e seu papel de acesso.
7. Ligar a entrega: injeção em runtime para a aplicação, OIDC para o CI. Resultado: nenhuma chave de nuvem guardada nos secrets do CI.
8. Escrever o calendário de rotação e o runbook de vazamento (`docs/secrets.md`). Resultado: todo segredo tem responsável e intervalo de rotação.
9. Rodar o Review checklist sobre a própria saída e reportar usando o resumo de build.

## Regras

### Configuração no ambiente
1. Sempre leia a configuração de variáveis de ambiente (ou variáveis injetadas pela plataforma); nunca de arquivos versionados por ambiente (`config.production.json`) e nunca de constantes no código. O teste do Twelve-Factor: o repositório poderia virar código aberto sem vazar credenciais?
2. Nunca ramifique por nome de ambiente (`if production`); exponha cada comportamento como sua própria variável (`EMAIL_PROVIDER`, `ENABLE_X`). Grupos de ambientes nomeados não escalam conforme os deploys se multiplicam.
3. Leia `process.env` em exatamente um módulo (por exemplo `src/config/env.ts`); o restante do código importa o resultado tipado.
4. Use nomes claros: `UPPER_SNAKE_CASE`, prefixados pelo serviço em plataformas compartilhadas (`BILLING_API_KEY`), `_URL` para strings de conexão, sufixo `_FILE` quando o valor é o caminho de um arquivo de segredo montado.
5. Mantenha defaults não secretos no schema (`PORT` com padrão 3000); segredos e endpoints específicos de ambiente não têm default, para que a ausência falhe de forma ruidosa.

### `.env.example`
6. Sempre versione o `.env.example` e mantenha `.env` e `.env.*.local` no `.gitignore` (também `*.pem`, `*.key`, `*.p12`, `terraform.tfvars` se contiver segredos).
7. Documente toda variável no `.env.example` com um comentário: finalidade, tipo ou formato, obrigatória ou opcional, valor de exemplo obviamente falso, onde obter um valor real e o responsável. Agrupe por assunto. Exemplo de linha: `# Postgres connection string, required. Local value works with compose. DATABASE_URL=postgres://app:app@localhost:5432/app`.
8. Nunca coloque segredos reais ou com aparência real no `.env.example`; use placeholders como `changeme` ou `sk_test_xxx`. Adicione uma verificação no CI de que o conjunto de chaves do `.env.example` é igual ao conjunto de chaves do schema de validação.
9. No Windows, crie o `.env` com um script (`npm run setup`) em vez de documentar `cp`; mantenha os arquivos em LF e UTF-8 sem BOM, pois um BOM ou CRLF pode corromper a primeira chave ou os valores.

### Validação na inicialização
10. Valide o ambiente completo uma vez na inicialização com uma biblioteca de schema e saia com código diferente de zero e uma mensagem listando todos os problemas (não só o primeiro). Em TypeScript use zod (`z.object({...}).parse(process.env)`, com `z.coerce.number()` para números) ou envalid (`cleanEnv` com `str`, `num`, `port`, `url`, `bool`); o envalid encerra o processo com entrada inválida por padrão.
11. Valide tipo e formato: URLs são URLs, portas ficam entre 1 e 65535, booleanos são explícitos (`"true"`/`"false"`, nunca strings "truthy"), enums são listas fechadas, segredos têm tamanho mínimo.
12. Nunca registre em log o objeto de ambiente nem um erro de validação que repita o valor de um segredo; registre apenas os nomes das variáveis.
13. Exponha a configuração validada como somente leitura e tipada; não a altere em runtime.
14. Adicione uma checagem `/healthz` que não imprime configuração e uma linha de log de inicialização apenas com valores não secretos (rótulo do ambiente, versão, região).

### Mantendo segredos fora do git
15. Ative secret scanning e push protection em todo repositório (repositórios públicos são varridos automaticamente; privados exigem GitHub Secret Protection nos planos Team ou Enterprise). A push protection bloqueia o push antes de o segredo entrar no histórico; os bypasses ficam registrados.
16. Adicione um hook local de pre-commit com gitleaks (`.pre-commit-config.yaml` apontando para o hook do gitleaks, fixado em uma tag de release; rode `pre-commit install`). Os comandos antigos `detect`/`protect` do gitleaks foram descontinuados em favor de `git`, `dir` e `stdin`; use os atuais nos scripts de CI. No Windows, é possível instalar o binário da página de releases ou usar o hook baseado em Docker.
17. Rode uma varredura de histórico completo uma vez ao adotar um repositório (`gitleaks git`) e em todo PR no CI. Reprove o build diante de achados; trate falsos positivos em uma allowlist revisada (`.gitleaks.toml`), nunca desligando a varredura.
18. Nunca cole segredos em issues, PRs, chats, tickets, assistentes de IA ou logs; compartilhe pelo gerenciador de segredos ou por um link de uso único.
19. Nunca coloque segredos em `ARG`/`ENV` do Docker, camadas de imagem, defaults de variáveis do Terraform, bundles do lado do cliente (`NEXT_PUBLIC_*`, `VITE_*` são públicas por definição) ou URLs.

### Gerenciadores de segredos
20. Guarde os segredos em um gerenciador central e com controle de acesso, mantendo uma única fonte da verdade: um gerenciador de segredos da nuvem (AWS Secrets Manager ou SSM Parameter Store SecureString, Google Secret Manager, Azure Key Vault), Doppler, 1Password (Secrets Automation / service accounts) ou HashiCorp Vault. Recomendação padrão para um time pequeno em uma nuvem: o gerenciador dessa nuvem; adicione Doppler ou 1Password quando muitas chaves de SaaS de terceiros pedirem uma interface amigável; Vault quando forem necessários segredos dinâmicos ou multi-cloud e houver quem o opere.
21. Mantenha um caminho ou projeto separado por ambiente (`/clinic/production/db`, `/clinic/staging/db`) com valores e papéis de acesso diferentes. Nunca reutilize um valor de produção em staging e nunca compartilhe uma chave de API entre ambientes; peça aos fornecedores chaves separadas de teste/sandbox.
22. Entregue os segredos à aplicação em runtime (injeção pela plataforma, arquivo montado ou busca por SDK na inicialização), não embutidos em imagens ou artefatos de build. Prefira um arquivo montado (`*_FILE`) a uma variável de ambiente do processo quando a plataforma permitir, porque variáveis de ambiente vazam em dumps de falha, em `/proc` e em processos filhos.
23. Dê a cada carga de trabalho sua própria identidade e acesso de leitura apenas aos seus segredos (`secretsmanager:GetSecretValue` em um único ARN, não `*`). Separe quem administra o cofre de quem lê valores; pessoas não leem segredos de produção no dia a dia.
24. Ative log de auditoria no cofre (quem leu qual segredo, falhas, rotações) e alerte sobre leituras incomuns.
25. Trate a credencial de administração do próprio gerenciador de segredos como o segredo de maior valor: MFA, cópia de emergência guardada offline, uso raro.

### Rotação
26. Dê a todo segredo um responsável, uma data de criação e um intervalo de rotação. Padrões: credenciais de banco e de serviço a cada 90 dias; chaves de API de terceiros a cada 90–180 dias ou quando houver troca de pessoas; chaves de assinatura anualmente; qualquer chave IAM de nuvem de longa duração no máximo 90 dias (e o objetivo é não ter nenhuma). Reduza o intervalo para privilégios maiores; rotacione imediatamente diante de suspeita ou quando alguém com acesso sair.
27. Automatize a rotação onde o cofre suportar. Onde duas credenciais podem estar ativas ao mesmo tempo, crie a nova, faça o deploy, verifique e só então revogue a antiga; onde não for possível, prepare e teste o novo valor antes de trocar.
28. Projete as aplicações para recarregar segredos sem redeploy, ou faça do redeploy uma rotina de um comando, para que a rotação não seja uma indisponibilidade.
29. A rotação de credenciais de produção altera sistemas em funcionamento: mostre o plano (o que muda, ordem, rollback) e obtenha confirmação explícita do usuário antes de executá-la.

### Segredos de CI/CD e OIDC
30. Nunca guarde chaves de acesso de nuvem de longa duração nos secrets do CI. Use federação OIDC: o workflow pede um token de curta duração (`permissions: id-token: write`) e o papel na nuvem confia no emissor do GitHub. Cada token vale para um job e expira sozinho.
31. Restrinja a política de confiança do papel na nuvem em `aud` e `sub`: limite ao repositório e, para produção, a um environment do GitHub (`repo:ORG/REPO:environment:production`). Evite curingas amplos em `sub`. Note que repositórios criados após meados de 2026 podem usar claims de subject imutáveis que incluem IDs do proprietário e do repositório; confira o formato que o seu repositório emite antes de escrever a condição.
32. Use secrets de environment do GitHub para valores de produção, para que só sejam liberados depois das regras de proteção do environment (revisores obrigatórios, restrição de branch). Mantenha os secrets de nível de repositório no mínimo, liste-os em `docs/secrets.md` e revise-os a cada trimestre.
33. Dê aos workflows o mínimo de `permissions:` (padrão `contents: read`), fixe actions de terceiros em SHAs de commit e nunca rode código não confiável (PRs de forks) com segredos disponíveis; evite `pull_request_target` com checkout do código do PR.
34. Mascare valores derivados (`::add-mask::`) e nunca dê `echo` em segredos nem despeje `env` nos logs.

### Quando um segredo vaza
35. Rotacione primeiro, investigue depois. A sequência: (1) revogue ou rotacione a credencial no provedor agora; (2) faça o deploy do novo valor; (3) verifique os logs do provedor e de acesso por uso da antiga desde a exposição; (4) remova o segredo do código, logs, tickets e caches; (5) registre uma nota de incidente com a linha do tempo; (6) corrija a causa raiz (hook ausente, `.gitignore` errado).
36. Não confie em apagar o commit: presuma que o valor foi copiado no instante em que foi enviado ou publicado. Reescrever o histórico é opcional, custoso e muitas vezes desnecessário quando a credencial já está morta; se o fizer, rotacione de qualquer forma.
37. Se dados pessoais podem ter sido acessados com a credencial vazada, passe imediatamente a `seguranca-conformidade`: na LGPD, incidentes que possam acarretar risco relevante aos titulares exigem avaliação e possível comunicação à ANPD e aos titulares. Não decida a comunicação sozinho.
38. Revogar uma credencial de produção pode derrubar serviços; antes de agir, diga ao usuário o que vai quebrar e em que ordem reiniciar, mas não atrase a revogação por conveniência quando a exposição estiver confirmada.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Nenhum segredo commitado na árvore atual | Rodar `gitleaks dir .` ou equivalente; grep por `BEGIN PRIVATE KEY`, `AKIA`, `sk_live` | critical |
| 2 | Nenhum segredo no histórico do git | Varredura completa com `gitleaks git` | critical |
| 3 | `.env` e arquivos de chave são ignorados | Ler `.gitignore`; `git ls-files` por `.env` | high |
| 4 | `.env.example` existe, documenta toda variável e não tem valores reais | Ler o arquivo | medium |
| 5 | As chaves do `.env.example` batem com o schema de validação | Comparar os conjuntos de chaves (script ou manual) | low |
| 6 | O env é validado na inicialização e a falha sai com código diferente de zero | Ler o módulo de config; rodar com uma variável ausente | high |
| 7 | Apenas um módulo lê `process.env` | `grep -rn "process.env" src` | low |
| 8 | Nenhuma configuração escolhida por ramificação no nome do ambiente | `grep -rn "NODE_ENV ===\|APP_ENV ==="` | low |
| 9 | Secret scanning e push protection ativados | Configurações do repositório, aba de segurança | high |
| 10 | Scanner de pre-commit configurado e varredura no CI roda nos PRs | Ler `.pre-commit-config.yaml`, workflows | medium |
| 11 | Segredos de produção vivem em um gerenciador de segredos, não só em arquivos ou variáveis de CI | Ler a configuração de deploy | high |
| 12 | Staging e produção usam valores de segredo e papéis de acesso diferentes | Comparar caminhos e IAM; perguntar ao responsável | critical |
| 13 | Cada carga de trabalho lê somente seus próprios segredos | Ler políticas IAM por recursos com curinga | high |
| 14 | O CI usa OIDC; sem chaves de nuvem de longa duração nos secrets do repositório | Ler workflows; listar nomes dos secrets | high |
| 15 | A política de confiança OIDC restringe `sub` (repositório, environment) | Ler a trust policy do papel na nuvem | high |
| 16 | `permissions` do workflow mínimas e actions fixadas | Ler workflows | medium |
| 17 | Cada segredo tem responsável e intervalo de rotação, e a rotação ocorreu dentro dele | Ler `docs/secrets.md`, metadados do segredo (data da última rotação) | medium |
| 18 | Existe runbook de vazamento que diz quem rotaciona o quê | Ler `docs/secrets.md` | medium |
| 19 | Nenhum segredo em `ARG`/`ENV` do Docker, camadas de imagem ou bundles de frontend | Ler Dockerfile; inspecionar nomes `NEXT_PUBLIC_*` e `VITE_*` | critical |
| 20 | O acesso aos segredos tem log de auditoria | Configurações de auditoria do gerenciador de segredos | medium |
| 21 | Logs de inicialização e de erro nunca imprimem valores de segredos | Ler o log de configuração e erros; rodar com debug ligado | high |
| 22 | PRs de forks não acessam segredos | Ler gatilhos `on:`, uso de `pull_request_target` | high |

## Plano: o que este departamento entrega
**Fundação:** `.env.example`, módulo de configuração tipada e validada, `.gitignore`, secret scanning com push protection, hook de pre-commit, caminhos de segredos separados por ambiente, runbook de vazamento, nenhum segredo em imagens.
**MVP:** gerenciador de segredos ligado a staging e produção, OIDC do CI para a nuvem, environments do GitHub com revisores obrigatórios para produção, `docs/secrets.md` com responsáveis e datas de rotação, varredura de segredos no CI nos PRs.
**Crescimento:** rotação automatizada para bancos e terceiros principais, credenciais dinâmicas ou de curta duração onde possível, revisões de acesso a cada trimestre, alertas de log de auditoria, inventário de segredos por script, um exercício de rotação por ano (rotacionar uma chave de produção de propósito).

Decisões que o usuário normalmente precisa tomar:
1. Qual gerenciador de segredos — recomendação: o gerenciador nativo da nuvem de hospedagem no MVP, pois não exige fornecedor extra e se integra ao IAM.
2. Variáveis de ambiente vs arquivos montados para segredos — recomendação: arquivos montados ou busca por SDK para segredos de alto valor; variáveis de ambiente são aceitáveis para o restante no MVP.
3. Zod vs envalid — recomendação: zod se o projeto já o usa para validar entradas (uma só biblioteca de schema); envalid para a configuração mínima.
4. Quem é responsável pela rotação e quem é acionado em um vazamento — recomendação: um responsável nomeado por segredo.

Dependências: `infra-como-codigo` (cria cofres, papéis e a confiança OIDC), `containers-ambientes` (injeção em containers), `github` (estrutura dos workflows), `seguranca-conformidade` (tratamento de incidentes, comunicação LGPD), `auth` (chaves de assinatura da aplicação, segredos de sessão).

## Antipadrões
- Commitar o `.env` "temporariamente" — fica no histórico para sempre; use `.env.example` e um gerenciador.
- A mesma chave de API em dev, staging e produção — uma chave por ambiente.
- Chaves de acesso da AWS guardadas nos secrets do GitHub para deploy — assumir papel via OIDC.
- Tratar apagar o commit como a correção de um vazamento — rotacione primeiro.
- Ler `process.env.X` em todo lugar com `|| "default"` — valide uma vez, sem defaults silenciosos para segredos.
- Segredos em variáveis `NEXT_PUBLIC_*` ou `VITE_*` — elas vão para o navegador.
- Segredos em build args do Docker — use secret mounts do BuildKit.
- Nunca rotacionar "porque funciona" — agende e treine.
- Compartilhar credenciais por chat ou e-mail — use o gerenciador.
- Scanner desligado para silenciar um falso positivo — adicione uma entrada revisada na allowlist.

## Passagens de bastão
- `infra-como-codigo`: recebe o pedido de criar cofres, papéis e a confiança OIDC; fornece a lista de segredos e suas necessidades de acesso.
- `containers-ambientes`: fornece o `.env.example` e o método de injeção; recebe as variáveis que cada serviço lê.
- `github`: fornece a etapa de varredura e a configuração do job OIDC.
- `seguranca-conformidade`: recebe incidentes de vazamento envolvendo dados pessoais; fornece o inventário de segredos e os logs de auditoria.
- `auth`: recebe requisitos de chaves de sessão e de assinatura e de sua rotação.

## Fontes
- [The Twelve-Factor App: Config](https://12factor.net/config) — configuração em variáveis de ambiente, teste do código aberto, sem grupos de ambientes nomeados.
- [OWASP Secrets Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html) — centralização, rotação, privilégio mínimo, CI/CD, resposta a vazamentos, auditoria.
- [GitHub Docs: About secret scanning](https://docs.github.com/en/code-security/secret-scanning/introduction/about-secret-scanning) — varredura de histórico, disponibilidade, orientação de rotacionar primeiro.
- [GitHub Docs: About push protection](https://docs.github.com/en/code-security/secret-scanning/introduction/about-push-protection) — bloqueio de pushes, registro de bypass, disponibilidade.
- [GitHub Docs: OpenID Connect](https://docs.github.com/en/actions/security-for-github-actions/security-hardening-your-deployments/about-security-hardening-with-openid-connect) — tokens de curta duração em vez de credenciais armazenadas.
- [GitHub Docs: OIDC in AWS](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws) — `id-token: write`, condições `sub`/`aud`, action de assumir papel.
- [GitHub Docs: Managing environments](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments) — secrets de environment liberados após as regras de proteção.
- [Gitleaks README](https://github.com/gitleaks/gitleaks) — hook de pre-commit, comandos `git`/`dir`/`stdin`, descontinuação de `detect`/`protect`.
- [envalid README](https://github.com/af/envalid) — `cleanEnv`, validadores, saída com env inválido.
- [Zod](https://zod.dev/) — validação de schema para TypeScript.
- [HashiCorp Vault: Lease, renew, revoke](https://developer.hashicorp.com/vault/docs/concepts/lease) — segredos dinâmicos, TTL, revogação.
- [AWS Well-Architected SEC02-BP05](https://docs.aws.amazon.com/wellarchitected/latest/framework/sec_identities_audit.html) — credenciais temporárias, rotação de 90 dias para chaves de longa duração inevitáveis.
- [Docker Compose: environment variable best practices](https://docs.docker.com/compose/how-tos/environment-variables/best-practices/) — recurso de secrets em vez de variáveis de ambiente.
