> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/angular/SKILL.md`; este texto nunca é carregado pelo Claude.

# Angular

Este departamento é dono de como aplicações Angular são construídas. O resultado garantido: código compatível com a versão do Angular em uso, componentes fáceis de testar, acesso a dados isolado em services, nenhuma inscrição (subscription) vazando, detecção de mudanças rápida, formulários acessíveis e uma suíte de testes que roda sem navegador visível no CI.

## Quando usar
- Criar componentes, services, rotas, formulários, guards, interceptors ou stores numa aplicação Angular.
- Revisar ou planejar um front-end Angular; atualizar versões maiores (`ng update`) ou migrar para standalone/signals/novo controle de fluxo.

**Não serve para:** React ou Vue (`react-boas-praticas`, regras de Vue); direção visual, tokens e decisões de estilo de componentes (`design-ui`); estratégia de testes e2e do produto inteiro (`testar-webapp`); a API que ele chama (`api-design`, `java-spring`, `node-typescript`).

## Modos
- **build** — implementa com a CLI e as convenções do projeto; depois `ng build` e os specs precisam passar
- **review** — audita a aplicação Angular; a saída segue o Relatório de Revisão em `../diretor/references/contract.md` (revisão de diff: agente `revisor-angular`)
- **plan** — como chefe do front-end Angular de um projeto novo; a saída segue o Plano do Departamento no mesmo contrato
- **migrar** — plano de atualização ou modernização: `ng update` uma versão maior por vez, depois os schematics oficiais (standalone, control flow, `inject`, inputs/outputs com signals), funcionalidade por funcionalidade, testes verdes depois de cada passo

## Princípios centrais
1. **Versão primeiro.** Os recursos mudam a cada versão maior; escreva o que o Angular deste projeto suporta e o que o código dele já usa.
2. **Componentes renderizam, services decidem.** HTTP, mapeamento e regras de negócio ficam em services/stores, não em componentes.
3. **Signals para estado, RxJS para eventos no tempo.** Use cada um para o que faz bem e faça a ponte de forma explícita.
4. **OnPush por padrão.** Inputs imutáveis e signals deixam a detecção de mudanças barata e previsível.
5. **Quem manda é o backend.** Guards e botões escondidos são experiência do usuário; a permissão é garantida pela API.

## Fluxo (build)
1. Leia `package.json` (versão do `@angular/core`, Material/PrimeNG, NgRx, executor de testes), `angular.json` (builder, budgets, estilos) e uma funcionalidade existente; copie a forma. Sugira `/forja:regras instalar` se `.claude/rules/forja/angular/` não existir.
2. Gere com a CLI: `npx ng generate component features/<funcionalidade>/<nome>` (também `service`, `guard --functional`, `interceptor`, `pipe`), para que arquivos, seletores e specs sigam as convenções.
3. Modele os dados: tipos dos DTOs da API, o modelo de tela, o método do service devolvendo `Observable` ou um `resource`; estados de carregando, vazio, erro e sucesso.
4. Escreva o spec primeiro nas partes com lógica (service com `HttpTestingController`, store, pipe); specs de componente pela saída renderizada.
5. Implemente seguindo as Regras; `npx ng build` e os specs (`ng test --watch=false`) precisam passar; lint se estiver configurado.
6. Revise com `revisor-angular`, depois `verificar`.

## Regras

### Estrutura
1. `core/` (singletons: auth, interceptors, layout), `shared/` (componentes de apresentação, pipes, diretivas), `features/<funcionalidade>/` (páginas, componentes, service, rotas). Um artefato por arquivo, com os sufixos da CLI.
2. Componentes contêiner injetam services e guardam estado; componentes de apresentação só têm inputs/outputs.
3. Componentes standalone em projetos v15+ que já os usam (padrão a partir da v17); em apps com NgModule, siga os módulos até uma migração planejada.

### Componentes e templates
4. `ChangeDetectionStrategy.OnPush` em todo componente novo; nunca altere objetos recebidos como input.
5. Inputs/outputs com signals e `model()` onde houver suporte; senão `@Input`/`@Output` com tipos explícitos.
6. Controle de fluxo `@if/@for/@switch` (v17+) com `track item.id`; `*ngFor` precisa de `trackBy` em código antigo.
7. Nada de lógica no template além de condições simples: `computed()`, pipes puros ou métodos que não calculem a cada verificação.
8. `@defer` para partes pesadas abaixo da dobra (gráficos, editores) na v17+.

### Estado e reatividade
9. `signal`/`computed` para estado do componente e da funcionalidade; `linkedSignal` para estado gravável que reinicia; `effect` só para efeitos colaterais (log, storage, bibliotecas de DOM imperativas).
10. Stores de funcionalidade como services com signals graváveis privados e signals públicos somente leitura/computados; NgRx só quando estado compartilhado entre funcionalidades e experiência da equipe justificarem.
11. RxJS: `switchMap` (o último vence: busca, parâmetros de rota), `exhaustMap` (envio de formulário), `concatMap` (escritas em ordem), `mergeMap` (trabalho paralelo independente); `catchError` dentro do observable interno para o fluxo externo sobreviver; `debounceTime(300)` + `distinctUntilChanged()` em campos de busca.
12. Inscrições via pipe `async`, `toSignal` ou `takeUntilDestroyed()`; nada de `Subject` manual + `ngOnDestroy` em código novo.

### HTTP, rotas, formulários
13. Services são donos dos endpoints e dos DTOs tipados; URL base de um `InjectionToken`/environment; interceptors funcionais para o cabeçalho de autenticação (só para a origem da própria API), mapeamento de erros e id de correlação.
14. Rotas preguiçosas (`loadComponent`/`loadChildren`), guards funcionais (`canMatch` para não carregar código proibido), resolvers para dados necessários antes de renderizar, `withComponentInputBinding()` para parâmetros.
15. Formulários reativos tipados (`NonNullableFormBuilder`) para formulários complexos; validadores espelham as regras da API; erros de validação da API (`errors[]` do Problem Details) mapeados de volta para os campos.
16. Entradas brasileiras: máscaras de CPF/CNPJ/CEP/telefone que aceitam colar, `inputmode="numeric"`, datas `dd/MM/yyyy` com `registerLocaleData(localePt)` e `LOCALE_ID` `pt-BR`, pipe de moeda com `'BRL'`.

### Qualidade
17. Acessibilidade: elementos nativos, rótulo em todo campo, erros ligados com `aria-describedby`, foco gerenciado em diálogos (CDK/Material), suporte a teclado (veja `../../rules/web/accessibility.md` depois de instalado).
18. Segurança: nada de `bypassSecurityTrust*` em conteúdo externo, nenhum segredo em `environment*.ts`, CSP e Trusted Types em produção, tokens em cookies `HttpOnly` quando possível.
19. Performance: budgets do `angular.json` verdes, rotas preguiçosas, `NgOptimizedImage`, `track` em todo lugar, evitar bibliotecas grandes para necessidades pequenas.

### Testes
20. Services: `provideHttpClient()` + `provideHttpClientTesting()`, `expectOne`, `verify()` depois de cada teste.
21. Componentes: renderize com `TestBed` (ou Angular Testing Library), defina inputs com `fixture.componentRef.setInput`, consulte por papel/texto ou harnesses do Material, `fakeAsync`/`whenStable` para assíncrono; nada de timers reais.
22. Jornadas críticas no Playwright (`testar-webapp`, agente `executor-e2e`); cobertura com `ng test --code-coverage` e limites para services e componentes com lógica (`cobertura-testes`).

## Checklist de revisão
| # | Checagem | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Nenhum `bypassSecurityTrust*`/`innerHTML` com dado externo | grep | crítica |
| 2 | Nenhum segredo em `environment*.ts` | ler arquivos | crítica |
| 3 | Inscrições encerradas | grep `.subscribe(` e conferir `takeUntilDestroyed`/pipe async | alta |
| 4 | Observables internos com `catchError`; operador de achatamento certo nos envios | ler services/componentes | alta |
| 5 | OnPush nos componentes | grep `changeDetection` | média |
| 6 | `track`/`trackBy` em listas dinâmicas | templates | média |
| 7 | HTTP só em services | grep `HttpClient` em `*.component.ts` | média |
| 8 | Rotas de funcionalidade carregadas sob demanda | `*.routes.ts` | média |
| 9 | Budgets definidos e passando | `angular.json`, `ng build` | média |
| 10 | Formulários tipados e rotulados; erros anunciados | templates de formulário | média |
| 11 | Angular numa versão maior com suporte | `package.json` × releases do angular.dev | alta |
| 12 | Specs rodam sem navegador visível no CI | workflow de CI, script de teste | média |
| 13 | Interceptor envia token só para a própria API | código do interceptor | alta |

## Plano: o que este departamento entrega
- **Fundação:** versão do Angular, convenções standalone + signals, estrutura de pastas, camada HTTP com interceptors e mapeamento de erros, fluxo de autenticação com o backend, escolha da biblioteca de UI (com `design-ui`), executor de testes + CI, budgets.
- **MVP:** módulos de funcionalidade das jornadas principais com estados de carregando/erro e validação de formulário; e2e das 3–5 jornadas críticas.
- **Crescimento:** ajuste de performance (`@defer`, SSR se SEO exigir), biblioteca de estado só se precisar, i18n, PWA (`mobile-pwa`).
- **Decisões para o usuário:** biblioteca de componentes (Angular Material, PrimeNG, própria), NgRx ou stores com signals, Karma ou Jest/Vitest para suítes novas, SSR ou não.
- **Depende de:** `api-design` (contrato), `auth`, `design-ui`, `testar-webapp`.

## Antipadrões
- Componentes gordos chamando `HttpClient` e guardando regras de negócio — mova para um service/store.
- `subscribe` dentro de `subscribe` — componha com operadores.
- `effect()` copiando um signal para outro — use `computed`/`linkedSignal`.
- Migrar tudo para a sintaxe mais nova num PR de funcionalidade — migração é uma mudança própria (modo `migrar`).
- Testar métodos privados ou classes CSS — teste o que o usuário vê.

## Passagens
- `design-ui` — direção visual, tokens e escolha do kit de UI (Angular Material, PrimeNG ou próprio).
- `java-spring` / `node-typescript` — o lado da API; `api-design` — o contrato.
- `testar-webapp` e agente `executor-e2e` — jornadas; `tdd` e agente `testador` — testes unitários.
- Agente `revisor-angular` — revisão do diff; `verificar` — portão final.
- `corrigir-build` — `ng build` vermelho; `atualizar-dependencias` — cadência do `ng update`.

## Fontes
- [Documentação do Angular (angular.dev)](https://angular.dev/overview) — componentes, signals, controle de fluxo, DI, rotas, formulários.
- [Angular: guia de Signals](https://angular.dev/guide/signals) — `signal`, `computed`, `effect`, `linkedSignal`, `resource`.
- [Guia de estilo do Angular](https://angular.dev/style-guide) — nomes, organização de arquivos, um conceito por arquivo.
- [Angular: Segurança](https://angular.dev/best-practices/security) — sanitização, APIs de bypass, CSP, Trusted Types, XSRF.
- [Angular: Testes](https://angular.dev/guide/testing) — TestBed, testes de HTTP, harnesses de componente, harness de rotas.
- [Angular: guia de atualização](https://angular.dev/update-guide) e [versões e suporte](https://angular.dev/reference/releases) — uma versão maior por vez, versões com suporte.
- [Documentação do RxJS](https://rxjs.dev/guide/overview) — operadores de achatamento e tratamento de erro.
- [ECC: skill angular-developer e rules/angular](https://github.com/affaan-m/ECC) (MIT) — orientação por versão e checklist de revisão; parafraseado.
