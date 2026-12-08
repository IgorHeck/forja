> Versão para leitura em português. A skill em si é o arquivo em inglês `skills/mobile-pwa/SKILL.md`; este arquivo nunca é carregado pelo Claude.

# Mobile e PWA

Este departamento põe o produto no bolso dos usuários com a abordagem mais leve que atenda a necessidade. Garante uma escolha explícita entre web responsiva, PWA e nativo, um caminho funcional de instalação e atualização, comportamento offline honesto, tratamento seguro de tokens e dados locais, e velocidade aceitável em celulares Android baratos.

## Quando usar
- O usuário pede um app, "funcionar no celular", instalar na tela inicial, modo offline, notificações push ou publicação nas lojas.
- Escolher entre PWA e React Native/Expo num produto novo (por exemplo app do paciente ou da equipe da clínica).
- Um site mobile ou app existente tem problemas de instalação, atualização, push, deep link, segurança ou desempenho.

**Não é para:** APIs de backend e filas (`backend-integracoes`), design system e UX (skills de `produto`), auditorias gerais de desempenho e segurança web (`qualidade`, `seguranca-conformidade`). Se o produto só será usado em desktop, reporte NOT APPLICABLE e cite o gatilho ("passa a valer quando os usuários precisarem do produto no celular ou offline").

## Modos
- **build** — decide a abordagem e implementa PWA ou Expo, offline, push, links e publicação nas lojas
- **review** — audita a prontidão mobile de um app web ou mobile existente; a saída segue o Review Report em `../diretor/references/contract.md`
- **plan** — como chefe de mobile num projeto novo; a saída segue o Department Plan do mesmo contrato

## Princípios centrais
1. **A opção mais leve que atende a necessidade.** Web responsiva primeiro, PWA quando instalação/offline/push ajudam, nativo só quando uma capacidade ou presença nas lojas exigir.
2. **O público decide.** No Brasil, o Android tem cerca de 88% do mercado de SO móvel (StatCounter, nov. 2026), muitos aparelhos são de entrada e as redes são irregulares; teste nesses, não num topo de linha.
3. **Offline é decisão de produto**, não um interruptor: escolha o que funciona offline, como conflitos se resolvem e o que nunca deve ser guardado no aparelho.
4. **Uma base de código onde compensa.** Compartilhe lógica, tipos, clientes de API e validação; não force UI compartilhada onde ela deve parecer nativa.
5. **Dado no celular é dado exposto.** Celulares se perdem; tokens e dados de saúde precisam de proteção no aparelho e revogação remota.
6. **Entregar atualizações com segurança.** Saiba o que pode ir pelo ar (OTA) e o que exige revisão da loja.

## Fluxo (build)
1. **Levantar necessidades**: usuários e aparelhos, necessidade offline, necessidade de push, câmera/biometria/Bluetooth, exigência de loja, habilidades do time. Resultado: lista de requisitos marcados must/should.
2. **Escolher a abordagem** com a tabela de decisão (Regras 1). Resultado: uma opção recomendada mais o gatilho para migrar depois.
3. **Se PWA**: manifest, HTTPS, service worker, estratégia de cache por rota, plano de dados offline, UX de instalação, push se necessário (Regras 2–5).
4. **Se Expo/React Native**: configuração do projeto, pacotes compartilhados, perfis do `eas.json`, política de runtime version, deep links, armazenamento seguro (Regras 6–9).
5. **Proteger** (Regras 9) e **otimizar para Android de entrada** (Regras 10).
6. **Testar em aparelhos reais**: um Android de entrada, um Android recente, um iPhone; com rede limitada e modo avião.
7. **Publicar**: PWA por deploy mais o fluxo de atualização do service worker; nativo via EAS Build e depois EAS Submit, com liberação gradual.
8. **Relatar**: abordagem, o que funciona offline, o que não é suportado (limites do iOS), próximos passos.

## Regras

### 1. PWA vs React Native/Expo vs web responsiva
| Necessidade | Web responsiva | PWA | Expo / React Native |
| --- | --- | --- | --- |
| Alcance, sem instalar, links do WhatsApp/e-mail | melhor | melhor | exige instalar |
| Ícone na tela inicial, janela standalone | não | sim | sim |
| Leitura offline e escrita offline leve | não | sim (com limites) | sim |
| Notificações push | não | Android sim; iOS só instalado (verificar) | sim (APNs/FCM) |
| Tarefas em segundo plano, Bluetooth, APIs profundas do aparelho, widgets | não | limitado | sim |
| Presença/descoberta nas lojas | não | limitado | sim |
| Velocidade de atualização | imediata | imediata (ciclo do SW) | OTA só para JS, binários pelas lojas |
| Custo e time | menor | baixo | maior (duas contas de loja, builds) |

1. Recomendação padrão para um SaaS de clínicas: web responsiva agora, PWA para conveniência da equipe e do paciente (instalar, agenda offline), Expo só quando surgir uma necessidade só-nativa (sincronização em segundo plano, biometria além de WebAuthn, presença na loja exigida por clientes).
2. Escolha Expo quando o time já conhece React e precisa de módulos nativos, e planeje duas contas de loja (Apple Developer Program, Google Play Console) e atrasos de revisão.
3. Não crie um invólucro nativo em torno de um site só para "estar na loja"; as lojas podem rejeitar wrappers rasos e você herda o custo dos dois.

### 2. Requisitos de PWA
1. Sirva tudo por HTTPS (localhost vale para desenvolvimento); inclua `<link rel="manifest" href="/manifest.webmanifest">` em todas as páginas.
2. Critérios de instalação do Chromium para o manifest: `name` ou `short_name`, `icons` com ao menos uma de 192 px e uma de 512 px, `start_url`, `display` igual a `standalone`, `fullscreen`, `minimal-ui` ou `window-controls-overlay`, e `prefer_related_applications` ausente ou falso. Adicione também um ícone maskable e `theme_color`, `background_color`, `scope` e um `id` estável.
3. Service worker não é obrigatório para ser instalável, mas é necessário para offline e push; entregue um mesmo assim.
4. O Chrome dispara `beforeinstallprompt` quando as condições de engajamento são atendidas; capture-o e mostre um botão de instalar próprio no momento certo. O Safari no iOS não tem `beforeinstallprompt`: mostre instruções de Compartilhar > Adicionar à Tela de Início.
5. O iOS 26, segundo relatos, abre sites adicionados à Tela de Início como web apps por padrão (o usuário pode desligar); não dependa disso para push, teste.
6. Teste com Lighthouse e o painel Application do navegador; teste também o app instalado, não só a aba.

### 3. Service worker e offline
1. Escolha uma estratégia por tipo de requisição: cache first para o shell do app versionado e ativos estáticos; stale-while-revalidate para conteúdo em que velocidade e frescor razoável importam; network first para dados em que o frescor importa mas uma cópia velha é melhor que nada; network only para o que nunca pode estar velho (pagamentos, disponibilidade, qualquer coisa legalmente sensível a tempo).
2. Nunca faça cache de requisições `POST` nem de respostas com dados pessoais ou de saúde no cache HTTP; guarde esses dados de forma deliberada no IndexedDB (regra 4).
3. Versione os caches (`app-shell-v12`) e apague os antigos no `activate`; use Workbox (precaching, routing, plugins de expiração) em vez de cache artesanal em apps não triviais.
4. Planeje o fluxo de atualização: um novo service worker espera as abas antigas fecharem; mostre um aviso "atualização disponível, recarregar" e chame `skipWaiting` só por essa ação do usuário.
5. Clone as respostas antes de cachear; trate `QuotaExceededError` em toda escrita.
6. Mostre o estado offline na UI e enfileire escritas (outbox no IndexedDB) com chaves de idempotência; sincronize ao reconectar, usando Background Sync onde houver suporte com alternativa em primeiro plano.
7. Defina as regras de conflito desde o início (última escrita vence só para campos inofensivos; caso contrário mostre mesclagem ou rejeite com explicação).

### 4. Armazenamento local e cotas
1. Use Cache Storage para ativos, IndexedDB (via wrapper como `idb`) para dados, OPFS para arquivos; evite localStorage (síncrono, cerca de 5 MB, só strings) e cookies para dados do app.
2. O Safari permite cerca de 1 GB e limita o armazenamento gravável por script a 7 dias sem uso para sites no navegador; apps instalados na tela inicial ficam isentos. Trate dados locais como cache que pode sumir; o servidor é a fonte da verdade.
3. Peça armazenamento persistente (`navigator.storage.persist()`) para dados que precisam sobreviver, e consulte `navigator.storage.estimate()`.
4. Para dados de saúde offline: guarde o mínimo, criptografe campos sensíveis com uma chave que não fique junto dos dados (WebCrypto, chave derivada após o login), defina validade, apague no logout e decida isso com `seguranca-conformidade`.

### 5. Notificações push
1. Web Push funciona com as APIs Push, Notifications e Service Worker e chaves VAPID; envie do servidor com uma biblioteca como `web-push`; guarde assinaturas por usuário e aparelho, apague em 404/410.
2. iOS e iPadOS (16.4 e posteriores): o push só funciona para web apps adicionados à Tela de Início com `display` do manifest `standalone` ou `fullscreen`, e a permissão deve ser pedida em resposta a um gesto do usuário. Verifique a documentação atual da Apple e a versão do iOS do usuário antes de prometer push no iOS; as fontes lidas aqui foram o anúncio do 16.4 e artigos secundários.
3. Peça a permissão no contexto (após uma ação do usuário que explique o valor), nunca no primeiro carregamento; um aviso negado é difícil de desfazer.
4. Mantenha payloads pequenos e sem dados pessoais ou de saúde ("Você tem uma nova mensagem"), pois o push passa por serviços de terceiros; busque o detalhe depois de abrir.
5. Ofereça configurações de notificação no app; use e-mail ou SMS/WhatsApp como alternativa para lembretes críticos (consultas), já que a entrega de push é de melhor esforço.
6. Em apps nativos, use Expo Notifications com credenciais APNs e FCM configuradas pelo EAS.

### 6. Noções de Expo e React Native
1. Crie o app com `npx create-expo-app`, use o Expo Router para navegação baseada em arquivos e mantenha a configuração nativa em `app.json`/`app.config.ts`; prefira config plugins a editar as pastas nativas.
2. Use o EAS Build (`eas build --platform android|ios|all`) com perfis no `eas.json`: `development` (dev client), `preview` (`"distribution": "internal"` para testadores, APK ou ad hoc), `production` (builds de loja). Deixe as credenciais gerenciadas pelo EAS, a menos que uma política exija outra coisa.
3. Envie com o EAS Submit (`eas submit --platform <p> --latest`): todo upload exige um novo `android.versionCode` / `ios.buildNumber`; o Play exige que o app exista no Play Console e assinatura com uma upload keystore, e o CI precisa de uma chave de service account do Google; builds da Apple caem no TestFlight e ainda precisam de metadados, capturas de tela e App Review. Apps novos no Play vão primeiro para teste interno.
4. Use o EAS Update para correções pelo ar: pode mudar JavaScript, estilos, imagens e textos, mas não código nativo, permissões, a versão do SDK nem nada que exija novo binário. Publique num canal (`eas update --channel production`); os usuários recebem na próxima abertura; reverta republicando uma atualização anterior.
5. Defina uma política de runtime version para que atualizações só cheguem a binários compatíveis: `appVersion` (suba junto com mudanças nativas) ou `fingerprint` (automática, mais builds). Qualquer mudança nativa exige um novo build antes de publicar uma atualização.
6. Confira as regras atuais de cada loja antes de depender de OTA para grandes mudanças de comportamento; não use OTA para mudar o propósito principal do app (verificar as políticas da Apple e do Google).
7. Libere em etapas (liberação gradual do Play, lançamento faseado do TestFlight) e acompanhe relatórios de falhas antes de chegar a 100%.

### 7. Compartilhar código com a web
1. Use um monorepo (pnpm workspaces ou Turborepo): `packages/core` (tipos, schemas Zod, cliente de API, regras de negócio), `apps/web`, `apps/mobile`.
2. Compartilhe lógica e validação, não UI; se a UI for compartilhada, use um kit multiplataforma conscientemente e aceite telas específicas por plataforma.
3. Gere o cliente de API a partir de um contrato único (OpenAPI ou tRPC) para web e mobile não divergirem.
4. Mantenha os fluxos de autenticação adequados a cada plataforma: cookies na web, tokens em armazenamento seguro no nativo.

### 8. Deep links
1. Prefira universal links (iOS) e App Links (Android) a esquemas customizados: usam URLs https do seu domínio e caem no site quando o app não está instalado. Esquemas customizados (`myapp://`, definidos por `scheme` na configuração do app) servem para desenvolvimento e como reserva.
2. Hospede os arquivos de associação no seu domínio (`/.well-known/apple-app-site-association` e `/.well-known/assetlinks.json`); o formato exato deve ser tirado da documentação da Apple e do Android (não verificado nesta rodada).
3. Mapeie caminhos de URL para telas um a um com as rotas da web, para um link de e-mail, WhatsApp ou SMS abrir a mesma coisa em todo lugar.
4. Valide todo parâmetro vindo de um link como entrada não confiável e exija login antes de mostrar dados pessoais.
5. Teste com `npx uri-scheme open <url> --android|--ios` para esquemas e em aparelhos reais para universal links.

### 9. Segurança mobile
1. Guarde tokens no armazenamento seguro da plataforma: `expo-secure-store` (armazenamento criptografado pelo Android Keystore, Keychain no iOS); nunca em AsyncStorage, localStorage ou logs. Os valores são pequenos: o iOS já recusou valores acima de cerca de 2 KB, então guarde chaves e tokens, não documentos.
2. Para ações sensíveis use `requireAuthentication` (biometria/senha do aparelho); note que mudanças de cadastro biométrico invalidam a chave, então trate o erro e peça novo login.
3. Use tokens de acesso de vida curta com refresh tokens, rotacione a cada uso, suporte revogação remota (sair de todos os aparelhos) e amarre as sessões a registros de dispositivo.
4. Use somente HTTPS; considere certificate pinning apenas com plano de rotação, pois um pin errado inutiliza o app.
5. Não embarque segredos no pacote do app (chaves de API que concedam mais que acesso público); tudo que está no pacote pode ser lido.
6. Desative capturas de tela ou desfoque o snapshot do seletor de apps em telas com dados de saúde quando a análise de risco pedir; bloqueie automaticamente após inatividade.
7. Para o PWA vale o mesmo: sessões curtas, cookies HttpOnly Secure SameSite, nenhum token no localStorage.
8. Aplique a LGPD: peça permissões (câmera, localização, notificações) no contexto, minimize os dados coletados, publique o link da política de privacidade exigido pelas duas lojas e preencha com exatidão os formulários de segurança de dados das lojas.

### 10. Desempenho em Android de entrada
1. Defina orçamentos: JS abaixo de cerca de 170 KB gzip no primeiro carregamento de uma rota web, LCP abaixo de 2,5 s num perfil "Slow 4G" limitado com CPU 4x mais lenta, latência de interação abaixo de 200 ms.
2. Teste num aparelho de entrada real (2–3 GB de RAM) ou emule a limitação de CPU; observe memória e travadas, não só o tempo de carga.
3. Web: divida o código por rota, carregue componentes pesados sob demanda, sirva formatos modernos de imagem com tamanhos explícitos, evite bibliotecas grandes no cliente (datas, gráficos) na primeira tela, virtualize listas longas.
4. React Native: use o motor Hermes (padrão no Expo), `FlashList` ou listas virtualizadas, evite cálculos pesados inline durante a renderização, memoize só onde o profiling mostrar ganho, mantenha as imagens redimensionadas.
5. Reduza o uso de dados: comprima respostas, pagine, envie deltas, respeite `Save-Data`; muitos usuários têm planos pré-pagos.
6. Mantenha o APK/AAB pequeno e acompanhe o Android vitals no Play Console: o Play sinaliza apps acima de cerca de 1,09% de taxa de falhas percebidas pelo usuário ou 0,47% de ANR no geral (8% por modelo de aparelho) e pode reduzir a visibilidade.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | A abordagem mobile está documentada com motivos | ler docs/README | medium |
| 2 | Manifest tem name, ícones 192/512, start_url, display, ícone maskable | abrir `manifest.webmanifest`, Lighthouse | medium |
| 3 | HTTPS em tudo, sem conteúdo misto | console do navegador, `curl -I` | high |
| 4 | Existe service worker com estratégia por rota | ler `sw.js` / configuração do Workbox | medium |
| 5 | Caches antigos são apagados no activate; existe aviso de atualização | ler o SW | medium |
| 6 | Sem dados pessoais/de saúde no cache HTTP nem em armazenamento local sem criptografia | inspecionar Cache Storage, IndexedDB | critical |
| 7 | Escritas offline usam outbox com chaves de idempotência | ler o código de sincronização | medium |
| 8 | Permissão de push é pedida após gesto do usuário, payloads sem dados pessoais | ler o fluxo de assinatura e o emissor | high |
| 9 | Limites de push/instalação no iOS têm alternativas | testar no iPhone, ler a documentação | medium |
| 10 | Tokens ficam em armazenamento seguro (nativo) ou cookies HttpOnly (web) | grep de AsyncStorage/localStorage | critical |
| 11 | `eas.json` tem perfis development, preview, production | ler o arquivo | low |
| 12 | Política de runtime version definida; OTA só muda JS/ativos | ler `app.config` e scripts de atualização | high |
| 13 | Version code/build number incrementa automaticamente | checar `autoIncrement` ou CI | low |
| 14 | Deep links usam universal/app links https com arquivos de associação verificados | buscar os arquivos `.well-known` | medium |
| 15 | Parâmetros de link são validados; login exigido para dados pessoais | ler os tratadores de link | high |
| 16 | Testado em Android de entrada e rede limitada | pedir evidência/notas de teste | medium |
| 17 | Existem orçamentos de desempenho verificados no CI | ler CI, configuração do Lighthouse | low |
| 18 | Existem revogação remota de sessão e tokens de vida curta | ler o código de autenticação | high |
| 19 | Link da política de privacidade e respostas de segurança de dados das lojas estão corretos | ler as fichas das lojas | medium |
| 20 | Relatório de falhas e Android vitals são monitorados | checar Sentry/Play Console | medium |
| 21 | Web e mobile compartilham validação e tipos de API | inspecionar os pacotes | low |
| 22 | Segredos não estão embarcados no cliente | grep de chaves no bundle/configuração | critical |

## Plano: o que este departamento entrega
- **foundation:** registro da decisão de abordagem (web vs PWA vs Expo), layouts responsivos, HTTPS, orçamento de desempenho, matriz de aparelhos de teste com um Android de entrada.
- **mvp:** manifest e ícones, service worker com cache do shell do app, UX do convite de instalação, leitura offline das telas principais, sessão segura, web push para Android/desktop com alternativa no iOS por e-mail/WhatsApp.
- **growth:** escritas offline com sincronização e regras de conflito, app Expo (EAS Build/Submit/Update) se surgir necessidade nativa, deep links, liberações graduais, acompanhamento do Android vitals.
- **Decisões do usuário:** só PWA ou adicionar Expo (recomendado: PWA primeiro), o que funciona offline (recomendado: ler agenda e resumo do paciente, enfileirar notas simples), se push é necessário no iOS (recomendado: não depender dele; usar WhatsApp/e-mail para lembretes de consulta).
- **Dependências:** `backend-integracoes` (emissor de push, endpoints de sincronização, idempotência), `seguranca-conformidade` (dados offline, LGPD), skills de `produto` (UX), `infra-operacao` (CDN, relatórios de falha), `qualidade` (testes em aparelhos, Lighthouse CI).

## Anti-padrões
- Construir nativo primeiro para um produto CRUD; comece com web responsiva ou PWA.
- Cachear respostas de API autenticadas às cegas; escolha por rota e exclua dados pessoais.
- Pedir permissão de push no primeiro carregamento; peça no contexto.
- Guardar JWT em localStorage ou AsyncStorage; use armazenamento seguro ou cookies HttpOnly.
- Supor que OTA entrega mudanças nativas; não entrega.
- Testar só num celular topo de linha no Wi-Fi do escritório; teste aparelho de entrada e rede limitada.
- Prometer push no iOS sem testar num web app instalado.

## Passagens de bastão
- `backend-integracoes`: entrega de push, API de sincronização, idempotência, APIs versionadas para versões antigas do app.
- `seguranca-conformidade`: criptografia offline, política de tokens, respostas de privacidade das lojas.
- Skills de `produto`: UX de instalação e offline.
- `infra-operacao`: pipelines de release, monitoramento.
- `ia-no-produto`: funcionalidades de IA no aparelho ou por API devem seguir as regras de privacidade dela.

## Fontes
- [web.dev: Learn PWA](https://web.dev/learn/pwa) — service workers, Cache Storage, Workbox, tópicos de armazenamento (página-índice).
- [web.dev: critérios de instalação](https://web.dev/articles/install-criteria) — condições de instalação do Chrome e membros do manifest.
- [MDN: tornar PWAs instaláveis](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable) — instalabilidade por navegador, service worker não obrigatório, `beforeinstallprompt` ausente no iOS.
- [MDN: estratégias de cache para PWAs](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Caching) — cache first, stale-while-revalidate, network first, network only.
- [web.dev: armazenamento para a web](https://web.dev/articles/storage-for-the-web) — cotas, despejo, limite de 7 dias do Safari, evitar localStorage.
- [WebKit: Web Push para web apps no iOS e iPadOS](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/) — exigência de Tela de Início no iOS 16.4 e permissão por gesto do usuário (anúncio da época do beta; verificar o comportamento atual).
- [heise: comportamento de web apps no iOS 26](https://heise.de/-10749652) — sites adicionados à Tela de Início abrem como web apps por padrão no iOS 26; impacto em push não informado.
- [Expo: EAS Build](https://docs.expo.dev/build/introduction/), [EAS Submit](https://docs.expo.dev/submit/introduction/), [EAS Update](https://docs.expo.dev/eas-update/introduction/), [Runtime versions](https://docs.expo.dev/eas-update/runtime-versions/) — perfis de build, regras de envio, limites do OTA, políticas de runtime version.
- [Expo: SecureStore](https://docs.expo.dev/versions/latest/sdk/securestore/) — Keystore/Keychain, ressalva de tamanho, `requireAuthentication`.
- [Expo: Deep linking](https://docs.expo.dev/guides/deep-linking/) — esquemas, recomendação de universal links e App Links.
- [Limites do Android vitals](https://developer.android.com/topic/performance/vitals) — limites de mau comportamento para falhas e ANR.
- [StatCounter: SO móvel no Brasil](https://gs.statcounter.com/os-market-share/mobile/brazil) — Android cerca de 88%, iOS cerca de 11,5% (nov. 2026).
