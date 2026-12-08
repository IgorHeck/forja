> Versão de leitura em português das regras `rules/angular/*.md`. As regras instaladas (em inglês) são as que o Claude carrega, só para arquivos Angular; este texto nunca é carregado.

# Regras Angular

## 1. Estilo (`coding-style.md`) — estende `../typescript/coding-style.md`. Skill: `angular`. Agente revisor: `revisor-angular`.

### Versão primeiro
- Leia a versão do Angular (`package.json` → `@angular/core`, ou `ng version`) antes de escrever código: standalone, signals, controle de fluxo, `inject()`, inputs com signals e signal forms chegaram em versões maiores diferentes. Siga o que o projeto usa; não migre padrões por oportunidade.
- Gere com a CLI (`ng generate component features/agenda/agenda-lista`) para manter nomes e ligações consistentes. Depois das mudanças, `ng build` precisa passar.

### Componentes (padrões da v17+)
- Componentes standalone; `ChangeDetectionStrategy.OnPush` em todo componente novo.
- Inputs/outputs com signals (`input()`, `input.required()`, `output()`, `model()`) na v17.1+; decorators em código antigo.
- Controle de fluxo nativo (`@if`, `@for` com `track item.id`, `@switch`, `@defer`) na v17+; `*ngIf/*ngFor` com `trackBy` em código antigo.
- Templates sem lógica além de condições simples: mova para signals `computed()`, métodos ou pipes puros. Nada de chamadas de função no template que façam trabalho a cada detecção de mudanças.
- Um artefato por arquivo, sufixos da CLI (`.component.ts`, `.service.ts`, `.pipe.ts`), funcionalidades em `features/<funcionalidade>/`, UI compartilhada em `shared/`, singletons em `core/`.
- Estilos com escopo no componente (`:host`, CSS custom properties para temas); nada de `ViewEncapsulation.None` exceto numa camada de design system; nada de `::ng-deep` em código novo.

### Injeção de dependências
- `inject()` em inicializadores de campo (v14+) em código novo; injeção por construtor serve em código antigo — seja consistente dentro de um arquivo.
- `providedIn: 'root'` para services da aplicação toda; `providers` no nível de rota/componente para estado com escopo; `InjectionToken` para valores de config.

### Signals e RxJS
- Estado local e derivado com `signal()`/`computed()`; `linkedSignal()` para estado gravável que reinicia com uma fonte; `effect()` só para efeitos colaterais (nunca para copiar um signal em outro).
- RxJS para fluxos no tempo (busca enquanto digita, websockets): `switchMap` para o-último-vence, `exhaustMap` para envios, `concatMap` para escritas em ordem; sempre `catchError` para o fluxo não morrer.
- Ponte com `toSignal()`/`toObservable()`; inscrições manuais usam `takeUntilDestroyed()`; prefira o pipe `async` ou signals a `subscribe` em componentes.

### Formulários
- Siga o projeto: formulários reativos (tipados, `FormGroup`/`NonNullableFormBuilder`) para formulários complexos, template-driven para os triviais, signal forms só onde a versão do Angular suportar.
- Mensagens de validação em português ao lado do campo, `aria-describedby` ligando campo e mensagem.

## 2. Padrões (`patterns.md`) — estende `../typescript/patterns.md`. Skill: `angular`.

### Componentes inteligentes e de apresentação
- Componentes contêiner (páginas) injetam services, são donos do estado e tratam as rotas; componentes de apresentação recebem inputs, emitem outputs e não injetam nada além de helpers de UI. Isso deixa a maioria dos componentes trivialmente testável.

### Acesso a dados
- Componentes nunca usam `HttpClient` direto: um service da funcionalidade (`agenda.service.ts`) é dono dos endpoints, dos tipos de DTO e do mapeamento para modelos de tela.
- `resource()`/`httpResource()` (onde a versão suportar) ou um service devolvendo `Observable` → `toSignal`; mostre os estados de carregando, erro e vazio de forma explícita.
- URL base e valores de ambiente por `InjectionToken` ou `environment.ts`; nunca hosts fixos no código.

### Estado
- Comece com signals num service por funcionalidade (`AgendaStore` com `signal`s privados e `computed`s / signals somente leitura públicos). Acrescente NgRx (Store ou SignalStore) só quando a aplicação tiver estado compartilhado, complexo e entre funcionalidades, e a equipe já conhecer.
- Nunca duplique estado derivado; nunca altere objetos de input com `OnPush`.

### Rotas
- Carregue funcionalidades sob demanda (`loadComponent`, `loadChildren`); guards (`CanActivateFn`, `CanMatchFn`) e resolvers (`ResolveFn`) funcionais; `canMatch` para não carregar código que o usuário não pode acessar.
- Parâmetros de rota via `input()` com `withComponentInputBinding()` ou signals do `ActivatedRoute`.
- O guard é só experiência do usuário: a autorização é garantida pelo backend.

### HTTP
- Interceptors funcionais (`HttpInterceptorFn`) registrados com `provideHttpClient(withInterceptors([...]))`: cabeçalho de autenticação, mapeamento de erro para mensagem ao usuário, id de correlação. Nada de retries para requisições não idempotentes.
- Mapeie os erros da API (Problem Details) para mensagens num único lugar; mostre erros de campo no formulário.

### Performance
- `OnPush` em todo lugar, `track` em todo `@for`, `@defer` para partes pesadas abaixo da dobra, rotas sob demanda, `NgOptimizedImage` para imagens, budgets do `angular.json` verdes.
- Detecção de mudanças zoneless só quando o projeto optou; aí tudo precisa fluir por signals ou `markForCheck`.

### SSR / hidratação
- Com SSR: nada de acesso direto a `window`/`document` fora de `afterNextRender`/`isPlatformBrowser`; `TransferState`/cache HTTP para evitar buscar duas vezes.

## 3. Testes (`testing.md`) — estende `../typescript/testing.md`. Skills: `angular`, `tdd`, `testar-webapp`.

### Executor
- Use o que o workspace tem: Karma + Jasmine (CLI clássica), Jest (`jest-preset-angular`) ou Vitest (builders mais novos da CLI). Rode sem navegador visível e uma vez no CI: `ng test --watch=false --browsers=ChromeHeadless` (Karma) ou o script `test` do projeto.

### O que testar e onde
| Unidade | Como |
| --- | --- |
| Service com HTTP | `provideHttpClient()` + `provideHttpClientTesting()`, `HttpTestingController.expectOne(...)`, `verify()` no `afterEach` |
| Lógica pura, pipes, stores de signals | instanciação direta (`TestBed.runInInjectionContext` quando usa `inject()`) |
| Componente | `TestBed.configureTestingModule({ imports: [Componente] })`, inputs com `fixture.componentRef.setInput()`, consulte o DOM por papel/texto, verifique o que o usuário vê |
| Componente com Material/CDK | harnesses de componente (`TestbedHarnessEnvironment`) em vez de seletores CSS |
| Rotas | `RouterTestingHarness` + `provideRouter(routes)` |
| Guards/interceptors | `TestBed.runInInjectionContext(() => guard(route, state))`, interceptor pelo `HttpTestingController` |

- Prefira Angular Testing Library (`@testing-library/angular`) quando o projeto tiver: `render`, `screen.getByRole`, `userEvent`.
- Assíncrono: `fakeAsync` + `tick`/`flush` ou `await fixture.whenStable()`; nunca timeouts reais.
- Simule services com `{ provide: AgendaService, useValue: jasmine.createSpyObj(...) }` / `vi.fn()` só na fronteira HTTP/service do componente.
- Teste componentes OnPush pelos inputs e eventos, não mexendo nos campos do componente.

### Ponta a ponta
- Playwright (preferido para suítes novas) ou Cypress (se existir). Fluxos críticos: login, o CRUD principal do produto, o fluxo que o cliente homologa (skill `homologacao`).
- Seletores estáveis: papéis e rótulos primeiro, `data-testid` quando nada mais for estável.

### Cobertura
- `ng test --code-coverage` (Karma/Istanbul) ou a cobertura do executor; limites no `karma.conf.js`/config do executor; primeiro componentes com lógica e services, não todo template.

## 4. Segurança (`security.md`) — estende `../typescript/security.md`. Skill: `seguranca`.

- O Angular escapa interpolações e property bindings por padrão; mantenha assim. `bypassSecurityTrustHtml/Url/ResourceUrl/Script` só em conteúdo que você produziu ou sanitizou, com um comentário dizendo por quê; nunca em conteúdo do usuário ou da API.
- Nada de `[innerHTML]` com HTML não confiável, a menos que passe pelo sanitizador do Angular (passa por padrão — não contorne) ou pelo DOMPurify.
- Nunca monte templates ou URLs com entrada do usuário (URLs `javascript:`); nunca use `ElementRef.nativeElement.innerHTML =`.
- Ligue Trusted Types e uma Content Security Policy em produção; o Angular suporta os dois (`trusted-types angular angular#unsafe-bypass` quando o bypass for realmente necessário).
- `environment.ts` vai para o navegador: nada de segredos, chaves de API com privilégios ou URLs internas que precisam ficar privadas.
- Tokens de autenticação: prefira cookies `HttpOnly` definidos pelo backend; se um bearer token for inevitável, guarde em memória, anexe num interceptor só para a origem da sua API, nunca para URLs de terceiros.
- CSRF: com autenticação por cookie, use `provideHttpClient(withXsrfConfiguration(...))` com os nomes de cookie/cabeçalho do backend.
- Guards de rota escondem telas; não são autorização. Toda permissão é checada de novo pela API.
- Não registre tokens, CPF ou dados de saúde no console nem em rastreadores de erro do front; limpe-os no tratador de erros.
- Mantenha o Angular numa versão maior com suporte (correções de segurança vão só para versões ativas e LTS); `ng update` com regularidade.
