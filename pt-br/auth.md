> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/auth/SKILL.md`; este texto nunca é carregado pelo Claude.

# Autenticação e Autorização

Este departamento cuida de quem o usuário é (autenticação), por quanto tempo isso continua valendo (sessões) e o que esse usuário pode fazer (autorização). O resultado garantido: senhas guardadas com hash que consome memória, sessões como cookies validados no servidor, com flags seguras e revogação, todo caminho de login com limite de taxa e registro, papéis impostos no servidor para cada recurso e inquilino, e recuperação de conta que não é mais fraca que o login.

## Quando usar
- Adicionar cadastro, login, logout, verificação de e-mail, redefinição de senha, OAuth (Google), 2FA ou passkeys.
- Desenhar papéis e permissões de um sistema de clínica, convites e participação em organizações.
- Escolher ou configurar uma biblioteca de autenticação (better-auth por padrão), revisar um fluxo de login existente ou migrar de autenticação feita à mão.

**Não serve para:** revisar a aplicação inteira atrás de vulnerabilidades (`seguranca`); o modelo de dados por inquilino e o isolamento em nível de linha (`multi-tenant`); os templates e o envio dos e-mails de verificação e redefinição (`emails`); desenho de logs de auditoria de longo prazo (`trilha-auditoria`); sistemas Betha e o login deles (plugin `betha` separado).

## Modos
- **build** — configura a biblioteca, o schema, as rotas, as checagens de sessão, os papéis e os testes do fluxo pedido
- **review** — audita uma implementação de autenticação existente; a saída segue o Relatório de Revisão em `../diretor/references/contract.md`
- **plan** — como chefe de identidade de um projeto novo; a saída segue o Plano de Departamento do mesmo contrato

## Princípios centrais
1. **Não escreva autenticação à mão.** Use uma biblioteca mantida, com padrões seguros, e gaste seu esforço em configuração, testes e no modelo de papéis. Criptografia e código de sessão feitos à mão são onde a maioria das invasões começa.
2. **Quem decide é o servidor.** Um botão escondido, uma proteção de rota no cliente ou um cookie que apenas existe não é checagem. Valide a sessão e a permissão no servidor a cada requisição e recurso.
3. **Recuperação é igual a login.** Redefinir senha, trocar e-mail, códigos de backup e vincular contas são portas alternativas; cada uma precisa ser tão forte quanto a porta da frente.
4. **Lento para o atacante, rápido para o usuário.** Hash que consome memória, limites de taxa e mensagens de erro genéricas custam ao atacante; passkeys e sessões longas em dispositivos confiáveis não custam nada ao usuário.
5. **Menor privilégio, por inquilino.** Um papel pertence a uma participação (membership) em uma clínica, nunca ao usuário de forma global.

## Fluxo de trabalho (build)
1. Leia o Perfil do Projeto (framework, banco, ORM, hospedagem, quem são os usuários: equipe, pacientes, ambos). Resultado: a lista de métodos de login e tipos de usuário a suportar.
2. Decida: biblioteca (padrão better-auth), modelo de identidade (user, account, session, verification; membership com papel por clínica) e quais métodos entram no MVP (e-mail e senha, Google, 2FA para a equipe; passkeys depois).
3. Instale e configure (Regras 1-8): `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` (explícito), adaptador de banco, origens confiáveis. Gere o schema com a CLI e revise a migração antes de aplicar (passe para `migracoes-banco`).
4. Monte o handler de rotas e crie as instâncias de servidor e cliente. Resultado: cadastro e login funcionam localmente.
5. Adicione os controles: verificação de e-mail, redefinição, limites de taxa e origem do IP, duração das sessões, configuração de cookies, política de senha e checagem de vazamento (Regras 9-30).
6. Adicione papéis e permissões (Regras 31-40) e um helper `requirePermission(session, action, resource)` no servidor, usado por toda rota e server action.
7. Adicione eventos de auditoria de login (Regras 41-44) e os testes do checklist (senha errada, bloqueio, sessão expirada, acesso entre inquilinos, rebaixamento de papel).
8. Resuma: configuração, o que falta decidir (obrigatoriedade do 2FA, duração das sessões) e os handoffs.

## Regras

### Biblioteca e configuração
1. Use better-auth por padrão em projetos TypeScript: cobre e-mail e senha, login social, 2FA, passkeys, organizações e sessões, e tem adaptadores Prisma e Drizzle (`prismaAdapter(prisma, { provider: "postgresql" })`). Prefira Auth.js, Clerk ou outra biblioteca mantida a código escrito à mão; se o usuário já tem uma, revise-a em vez de trocá-la.
2. Gere `BETTER_AUTH_SECRET` com pelo menos 32 caracteres de alta entropia (por exemplo `openssl rand -base64 32`) e mantenha só em variáveis de ambiente, nunca no repositório nem no bundle do cliente. Rotacione com `BETTER_AUTH_SECRETS` (segredos versionados) para que os dados cifrados existentes continuem funcionando.
3. Defina `BETTER_AUTH_URL` (ou `baseURL`) explicitamente; não dependa de inferi-la da requisição. Defina `trustedOrigins` com as origens exatas do app web e dos esquemas móveis; nunca use curinga.
4. Crie as tabelas com a CLI (`npx auth@latest generate`, ou `migrate` no adaptador Kysely embutido) e rode de novo depois de ativar qualquer plugin. Revise as migrações geradas antes de aplicá-las num banco real.
5. Monte o handler num caminho catch-all (`/api/auth/*`; no App Router do Next.js `toNextJsHandler(auth)`). Ao usar server actions que definem cookies, adicione o plugin `nextCookies()` como o último plugin.
6. Fixe a versão da biblioteca e leia o changelog ao atualizar; bibliotecas de autenticação lançam correções de segurança com frequência (veja `atualizar-dependencias`).
7. Mantenha `disableCSRFCheck` e `disableOriginCheck` no padrão `false`; eles removem a proteção contra CSRF e de URLs de redirecionamento.
8. Use o mesmo modelo de identidade para equipe e pacientes só se o ciclo de vida for o mesmo; senão mantenha tipos de usuário separados (um campo `kind` ou tabelas separadas) para que uma conta de paciente nunca ganhe um papel de equipe por erro de dados.

### Senhas
9. Faça hash com Argon2id. As configurações mínimas da OWASP são opções equivalentes, como memória de 19 MiB com 2 iterações e paralelismo 1 (m=19456, t=2, p=1), ou 46 MiB com 1 iteração; meça no hardware de produção e aumente o custo até um hash levar cerca de 200-500 ms sem prejudicar a capacidade de login. Se o Argon2id não estiver disponível, use scrypt com N=2^17, r=8, p=1; bcrypt só em sistemas legados (fator de custo de pelo menos 10 e limite de entrada de 72 bytes).
10. O better-auth faz hash com scrypt por padrão (uma boa escolha). Para usar Argon2id defina `emailAndPassword.password.hash` e `verify` com `@node-rs/argon2` (`algorithm: 2` é Argon2id). Planeje um rehash no login ao trocar de algoritmo ou de custo.
11. A política de senha segue o NIST SP 800-63B: tamanho mínimo de 15 caracteres quando a senha é o único fator (8 só se usada com MFA), aceitar pelo menos 64 caracteres (os padrões do better-auth são mínimo 8 e máximo 128, então aumente `minPasswordLength` se as senhas valem sozinhas), permitir todos os caracteres incluindo espaços e Unicode, sem regras de composição, sem expiração periódica, e rejeitar senhas que estão em listas de vazamentos ou são óbvias demais (nome do serviço, nome do usuário).
12. Ative o plugin Have I Been Pwned (`haveIBeenPwned()`); ele envia só um prefixo de 5 caracteres do hash. Decida o que fazer numa falha: o plugin lança erro se o serviço não consegue concluir a checagem; escolha se uma queda bloqueia o cadastro ou é registrada e permitida.
13. Nunca guarde, registre em log, envie por e-mail ou devolva uma senha ou seu hash. Nunca impeça colar nos campos de senha. Um pepper (chave HMAC fora do banco) é defesa em profundidade opcional; se usado, guarde no gerenciador de segredos e planeje a rotação.

### Cadastro, verificação e enumeração
14. Exija verificação de e-mail antes do acesso a dados de pacientes: `emailAndPassword.requireEmailVerification: true` e um `sendVerificationEmail` que envia o link (veja `emails`). Links de verificação são de uso único e expiram.
15. Não use `await` no envio do e-mail dentro dos callbacks de autenticação (cria um sinal de tempo que revela se a conta existe); use `void` e, em plataformas serverless, `waitUntil` para o envio ainda se completar.
16. Impeça a enumeração de contas: com `requireEmailVerification` ligado (ou `autoSignIn: false`) o cadastro devolve a mesma resposta para e-mails existentes e novos; use `onExistingUserSignUp` para avisar por e-mail o dono real. Faça o "esqueci minha senha" responder de forma idêntica exista ou não a conta.
17. Nunca crie nem vincule contas automaticamente com um endereço de e-mail não verificado.

### Sessões e cookies
18. Sessões são validadas no servidor: o cookie guarda um token imprevisível (o better-auth guarda a sessão no banco ou em armazenamento secundário), não os dados do usuário. Prefira isso a JWTs autocontidos de longa duração porque podem ser revogados.
19. Flags do cookie: `HttpOnly`, `Secure` (force com `advanced.useSecureCookies: true` em todo ambiente implantado), `SameSite=Lax` (ou `Strict` para apps só da equipe), `Path=/`, sem `Domain` a menos que subdomínios realmente compartilhem a sessão (`crossSubDomainCookies` amplia a superfície de ataque). Considere o prefixo `__Host-` em cookies de sessão próprios.
20. Durações: os padrões do better-auth são 7 dias com renovação a cada 1 dia (`session.expiresIn`, `session.updateAge`) e uma janela "fresca" de 1 dia para ações sensíveis (`session.freshAge`). Para a equipe da clínica com dados de pacientes, valores iniciais recomendados: tempo ocioso de 30 minutos (a OWASP cita 15-30 minutos para aplicações de baixo risco e 2-5 para as de alto valor), limite absoluto de 8-12 horas e `freshAge` de 5-10 minutos; confirme com o usuário porque troca conveniência por risco. Imponha todos os timeouts no servidor.
21. Rotacione a sessão no login, mudança de privilégio e troca de senha. Revogue sessões no logout, na troca de senha (`revokeOtherSessions: true`) e na redefinição (`revokeSessionsOnPasswordReset: true`, que por padrão é false). Ofereça "sair de todos os dispositivos" e a lista de sessões ativas (`listSessions`, `revokeSession`).
22. Exija uma sessão fresca (login recente) para ações sensíveis: trocar e-mail, trocar senha, ativar ou desativar 2FA, excluir conta, exportar dados, mudar papéis.
23. Verifique a sessão no servidor em todo handler de rota, server action e API; use `auth.api.getSession({ headers })`. No Next.js, um middleware ou `proxy.ts` que só confere se existe um cookie (`getSessionCookie`) é um redirecionamento otimista para UX e não é seguro; a checagem real fica na camada de dados.
24. Se `session.cookieCache` estiver ativo, mantenha o `maxAge` curto (minutos): revogações só valem depois que o cache expira.

### Limite de taxa e força bruta
25. Mantenha o limitador de taxa do better-auth ligado em produção (padrões: 100 requisições por 10 s no geral, com regras mais estritas como 3 por 10 s em `/sign-in/email` e em `/two-factor/*`); note que ele cobre só requisições de clientes, não chamadas `auth.api` feitas no servidor, e fica desligado em desenvolvimento a menos que `rateLimit.enabled` seja definido. Use armazenamento compartilhado ao rodar várias instâncias: `rateLimit.storage` aceita `"database"` ou `"secondary-storage"` (por exemplo Redis), ou um `customStorage` cujo `consume` confere e incrementa de forma atômica.
26. Configure corretamente a origem do IP do cliente: defina `advanced.ipAddress.ipAddressHeaders` com o único header que o seu proxy sobrescreve (por exemplo `cf-connecting-ip`), ou `trustedProxies` para o `X-Forwarded-For`; senão os atacantes escolhem o IP e contornam os limites. Os clientes devem alcançar o servidor só pelo proxy.
27. Some uma limitação por conta à limitação por IP: depois de cerca de 5 falhas seguidas, desacelere (atraso exponencial) ou exija um desafio (plugin de CAPTCHA) em vez de bloquear a conta para sempre, o que permite negação de serviço contra usuários reais. O NIST só exige limitar as falhas consecutivas num autenticador a no máximo 100.
28. Devolva a mesma mensagem genérica para senha errada e e-mail desconhecido ("e-mail ou senha incorretos").

### Login social, vinculação, 2FA, passkeys
29. OAuth: use o fluxo de código de autorização com PKCE e `state` (a biblioteca faz isso); registre URIs de redirecionamento exatas; guarde o client secret só no ambiente; peça o mínimo de escopos (`openid email profile`).
30. Vinculação de contas: limite a vinculação a e-mails verificados. Defina `account.accountLinking.trustedProviders` só para provedores cuja verificação de e-mail você confia (Google), considere `disableImplicitLinking: true` para que a vinculação aconteça só numa tela de configurações com o usuário logado, e exija sessão fresca para vincular ou desvincular. Um e-mail de provedor não verificado esquecido é um clássico de tomada de conta.
31. 2FA com o plugin `twoFactor()`: TOTP por padrão (códigos de 30 segundos, aceita uma janela de deriva), códigos de backup de uso único mostrados uma vez, ativar só depois que o usuário verifica um primeiro código. Exija 2FA para os papéis que veem dados de pacientes (decisão do usuário; recomendado). Trate a URI do TOTP como segredo e renderize o QR code localmente.
32. Importante: o better-auth impõe o desafio do 2FA nos endpoints de login por credencial (e-mail, username, telefone). Login por magic link, OTP por e-mail, login social e passkey não passam pelo desafio por padrão; se o 2FA é obrigatório, adicione um hook que encaminhe esses logins ao seu passo de 2FA, ou desative esses métodos para a equipe.
33. Passkeys com o plugin `@better-auth/passkey` (baseado no SimpleWebAuthn): defina `rpID` com o domínio registrável e `origin` com as origens exatas do app; mantenha `registration.requireSession` verdadeiro para que só usuários logados adicionem passkey; permita várias passkeys por usuário e mantenha um caminho de recuperação. Ofereça passkeys primeiro à equipe, com 2FA ou senha como alternativa.
34. Recuperação: tokens de redefinição de senha são aleatórios, de uso único, de curta duração (o padrão do better-auth é 1 hora, `resetPasswordTokenExpiresIn: 3600`), vinculados ao usuário, e invalidam as outras sessões quando usados; a troca de e-mail envia confirmação também ao endereço antigo; os códigos de backup são o caminho de recuperação do 2FA, nunca "o suporte desativa" sem prova de identidade e um registro de auditoria.

### Autorização e papéis
35. Modele o acesso como participação (membership): uma linha `membership` liga usuário, clínica (inquilino) e papel. A mesma pessoa pode ser profissional na clínica A e paciente na clínica B. Nunca guarde o papel na linha do usuário para permissões por inquilino. Com o plugin `organization()` do better-auth, uma clínica é uma organização e o papel do membro é o papel da participação.
36. Papéis padrão de clínica (adapte ao produto): `owner` (titular da conta da clínica, cobrança, pode excluir a clínica), `admin` (equipe e configurações, não cobrança nem exclusão), `professional` (prontuários dos seus pacientes e os compartilhados conforme a política da clínica), `reception` (agenda, cadastro de pacientes, sem anotações clínicas), `finance` (faturas e pagamentos, sem anotações clínicas), `patient` (só os próprios dados). Mantenha a lista de papéis curta; adicione permissões, não papéis, quando as necessidades diferirem.
37. Defina permissões como pares `recurso:ação` (`patient:read`, `appointment:write`, `record:read`) e mapeie papéis para permissões numa tabela ou numa definição de controle de acesso (better-auth: `createAccessControl(statement)` e `ac.newRole(...)`; note que definições customizadas para nomes de papéis embutidos substituem os padrões deles, então espalhe os statements padrão ao estender). No código, confira permissões, não nomes de papéis.
38. Imponha em toda requisição: autenticado, membro da clínica da requisição, com a permissão, e o recurso pertence àquela clínica (e, para dados clínicos, a um paciente que o profissional pode ver). Uma requisição sem os quatro falha fechado com 403 (ou 404 para esconder a existência).
39. Restrinja quem pode criar clínicas (`allowUserToCreateOrganization`), quem pode convidar e quais papéis um convidante pode conceder (um admin não concede `owner`). Convites são de uso único, expiram (o padrão do better-auth é 48 horas via `invitationExpiresIn`; mantenha curto), são vinculados ao e-mail convidado e exigem aceite de um usuário logado e verificado.
40. Proteção do último dono: bloqueie remover ou rebaixar o último `owner`; suporte a transferência de propriedade com autenticação fresca. Quando uma participação é removida ou um papel rebaixado, revogue ou atualize imediatamente as sessões ativas daquele usuário na clínica.
41. Acesso de emergência (break-glass: ver um prontuário fora da permissão normal) só se o produto precisar: exige um motivo, avisa o dono da clínica e é registrado.

### Auditoria de login e monitoramento
42. Registre eventos de autenticação com ator, clínica, IP, user agent, hora e resultado: login com sucesso e falha, logout, troca e redefinição de senha, troca de e-mail, ativação e desativação de 2FA, adição e remoção de passkey, sessão revogada, mudança de papel, convite enviado e aceito, conta vinculada, acesso de emergência. Nunca registre senhas, tokens, códigos TOTP nem links de redefinição (veja `trilha-auditoria`).
43. Alerte sobre rajadas de falhas por conta ou IP, logins de novo país ou dispositivo para papéis privilegiados e qualquer escalada de papel. Avise o usuário por e-mail sobre logins em novo dispositivo, trocas de senha e mudanças de 2FA (veja `emails`).
44. Guarde os logs de autenticação pelo tempo de retenção de que a clínica precisa (decisão com `lgpd` e `trilha-auditoria`); eles contêm dados pessoais (IP, e-mail) e estão sob a LGPD.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Senhas com hash Argon2id (ou scrypt/bcrypt com custo documentado), nunca reversível nem hash rápido | Ler a config de hash ou `emailAndPassword.password`; inspecionar o prefixo de um hash guardado | critical |
| 2 | Política de senha: tamanho de pelo menos 15 (ou 8 com MFA), máximo de pelo menos 64, sem regras de composição, checagem de vazamento | Ler a config da política e a lista de plugins | medium |
| 3 | Segredo com 32+ caracteres, só no ambiente, fora do repo e do bundle do cliente; existe caminho de rotação | grep no repo e na saída do build; ler a configuração do ambiente | critical |
| 4 | Cookie de sessão com HttpOnly, Secure, SameSite; sem `Domain` amplo | Inspecionar `Set-Cookie` localmente e em produção | high |
| 5 | Sessão validada no servidor em todo handler; checagens só no cliente ou "cookie existe" não protegem dados | Ler middleware e funções de acesso a dados; requisição sem sessão | critical |
| 6 | Sessões revogadas no logout, troca e redefinição de senha; existe "sair de todos" | Ler config (`revokeSessionsOnPasswordReset`) e testar duas sessões | high |
| 7 | Durações ociosa e absoluta definidas de propósito para dados de saúde; ações sensíveis exigem sessão fresca | Ler a config `session` e as proteções em rotas sensíveis | medium |
| 8 | Limite de taxa em login, cadastro, redefinição, OTP e 2FA; armazenamento compartilhado; header correto do IP do cliente | Ler config do limitador; fazer requisições repetidas localmente | high |
| 9 | Respostas de login, redefinição e cadastro não revelam se um e-mail existe | Comparar respostas e tempos para e-mails conhecidos e desconhecidos | medium |
| 10 | Verificação de e-mail exigida antes do acesso; links de uso único e com expiração | Ler config; reutilizar um link num teste | high |
| 11 | Tokens de redefinição aleatórios, de uso único, com expiração, invalidam outras sessões | Ler o fluxo de redefinição; testar reuso e expiração | high |
| 12 | Vinculação de contas só em e-mails verificados; provedores confiáveis limitados | Ler a config de `accountLinking` | high |
| 13 | URIs de redirecionamento OAuth exatas; PKCE e state ligados; segredos no ambiente | Ler a config dos provedores e a lista no console do provedor | high |
| 14 | 2FA exigido para papéis da equipe; imposto em todo método de login usado; códigos de backup de uso único | Entrar por cada método num teste e observar o passo de 2FA | high |
| 15 | `rpID` e origens do passkey exatos | Ler a config do passkey | medium |
| 16 | Permissões checadas no servidor por nome de permissão, por requisição, por clínica e por recurso | Ler o helper de autorização e dez rotas de amostra | critical |
| 17 | Nenhum papel guardado no usuário para acesso por inquilino; tabela de membership delimitada por clínica | Ler o schema | high |
| 18 | Usuário da clínica A recebe 403/404 em dados da clínica B (teste com dois inquilinos) | Rodar ou ler o teste de isolamento | critical |
| 19 | Fluxo de convite: uso único, expira, vinculado ao e-mail, não concede papel acima do convidante | Ler o código de convites e testar | high |
| 20 | O último dono não pode ser removido ou rebaixado; mudança de papel revoga sessões | Testar num banco local | medium |
| 21 | Eventos de autenticação registrados sem segredos; alertas em rajadas e mudanças de papel | Ler o gravador de auditoria e linhas de log de amostra | medium |
| 22 | Biblioteca fixada, atualizada, sem vulnerabilidade alta conhecida; checagens de CSRF e origem não desativadas | `npm audit`; grep `disableCSRFCheck`, `disableOriginCheck` | high |
| 23 | Recursos de admin ou personificação restritos, registrados e com prazo | Ler a config do plugin admin, se usado | high |

## Plano: o que este departamento entrega
- **Fundação:** escolha de biblioteca e adaptador; modelo de identidade (user, account, session, verification, membership); configuração de segredos; e-mail e senha com verificação e redefinição; política de sessão e cookies; custo do Argon2id ou scrypt definido; limites de taxa com a origem correta do IP; membership por inquilino e o helper de permissão no servidor; gravador de eventos de autenticação.
- **MVP:** tabela de papéis e permissões para os papéis da clínica; convites; login com Google (opcional, equipe); 2FA (TOTP e códigos de backup) obrigatório para os papéis da equipe; sair de todos os dispositivos e lista de sessões ativas; avisos por e-mail de novo dispositivo; testes de isolamento com dois inquilinos; ganchos de exclusão de conta e exportação de dados (com `lgpd`).
- **Crescimento:** passkeys como login preferido da equipe; login do portal do paciente (magic link ou OTP por e-mail, com política própria); SSO para clínicas maiores (plugin SAML ou OIDC); personificação de admin com auditoria; desafios baseados em risco; relatório periódico de revisão de acessos (quem tem qual papel); painéis de sessões e papéis.
- **Decisões que o usuário precisa tomar:** biblioteca (recomendação: better-auth); se o 2FA é obrigatório para a equipe (recomendado sim); limites de sessão ociosa e absoluta (recomendado 30 minutos e 8-12 horas para a equipe); se os pacientes fazem login já no MVP; quais provedores sociais; se acesso de emergência é necessário. Pergunta em aberto: se vale oferecer login gov.br para pacientes; não foi verificado aqui, confira os termos oficiais de integração do gov.br antes de planejar.
- **Dependências:** `multi-tenant` (modelo de inquilino), `emails` (verificação, redefinição, avisos), `trilha-auditoria` (eventos), `seguranca` (revisão), `lgpd` (retenção e dados de pacientes), `modelar-banco` e `migracoes-banco` (schema).

## Antipadrões
- Guardar o papel no usuário e confiar num campo `role` enviado pelo cliente; derive-o da membership no servidor.
- Proteger páginas com checagem no cliente ou com um teste "cookie existe" no middleware e deixar as APIs abertas; confira na camada de dados.
- JWTs de longa duração no `localStorage` como sessão; use sessões no servidor em cookies `HttpOnly`.
- Bloqueio permanente da conta após N falhas (negação de serviço); use atraso progressivo e desafios.
- Texto de erro ou tempo diferente para e-mail desconhecido versus senha errada.
- Regras de senha como "uma maiúscula, um símbolo" e expiração de 90 dias; use tamanho, checagem de vazamentos e MFA.
- Deixar o suporte desativar o 2FA de um usuário a pedido por e-mail; exija prova de identidade e registre na auditoria.
- Ativar todos os plugins "por via das dúvidas"; cada método é mais uma porta para proteger e revisar.
- Uma conta de admin compartilhada para a equipe da clínica; uma pessoa, uma conta, um papel.

## Handoffs
- `seguranca`: revisão geral; esta skill fornece as regras específicas de autenticação que ela confere (sessões, CSRF, limites de taxa).
- `multi-tenant`: modelo de inquilino e isolamento em nível de linha por trás das checagens de membership.
- `emails`: e-mails de verificação, redefinição, convite e novo dispositivo (envie de forma assíncrona).
- `trilha-auditoria`: armazenamento, imutabilidade e retenção dos eventos de autenticação definidos aqui.
- `lgpd`: base legal e retenção dos logs de autenticação, dados de identidade de pacientes, exclusão de conta.
- `segredos-config`: onde ficam `BETTER_AUTH_SECRET` e os segredos OAuth e como são rotacionados.
- `modelar-banco`, `migracoes-banco`: schema gerado pela CLI, revisado e aplicado com segurança.
- `testar-webapp`: testes de login ponta a ponta com estado de autenticação guardado por papel.
- `pagamentos-polar`: papel de dono da cobrança e quem pode trocar o plano.

## Fontes
- [Documentação do Better Auth (docs do repositório, MIT)](https://github.com/better-auth/better-auth) — instalação, e-mail e senha, sessões, cookies, limite de taxa, 2FA, passkey, organização e controle de acesso, vinculação de contas, página de segurança; lidas no clone local de `docs/content/docs`. Escrito com minhas palavras; o repositório separado better-auth/skills não tem licença e não foi usado.
- [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html) — tamanho de senha (15 como fator único, 8 com MFA), mínimo de 64 caracteres para o máximo, sem regras de composição nem rotação forçada, lista de bloqueio, limite de falhas de no máximo 100.
- [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) — parâmetros mínimos de Argon2id, configurações de scrypt e bcrypt, pepper.
- [OWASP Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) — atributos de cookie, `__Host-`, timeouts, renovação após mudança de privilégio.
- [OWASP Top 10:2025, A07 Falhas de Autenticação](https://top10.owasp.org/2025/) — categoria usada para enquadrar o checklist de revisão.
