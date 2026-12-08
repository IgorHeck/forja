> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/shadcn/SKILL.md`; este texto nunca é carregado pelo Claude.

# shadcn/ui

Skill de ferramenta para trabalhar num projeto que usa shadcn/ui: os componentes são copiados para o repositório como código-fonte por meio de um CLI, e depois pertencem ao projeto e são editados por ele. As regras abaixo foram adaptadas da skill oficial `shadcn` do repositório shadcn-ui/ui (MIT) e conferidas na documentação pública em ui.shadcn.com.

## Quando usar
- Adicionar, atualizar, buscar, tematizar ou corrigir componentes, blocos e presets do shadcn.
- Montar telas (formulários, diálogos, tabelas, sidebars, estados vazios) a partir de peças do shadcn.
- Criar um registry para compartilhar seus próprios componentes entre projetos.

**Não serve para:** decidir como o produto deve ser, criticar telas ou escrever o registro do design (`design-ui`); divisão servidor/cliente e pacote (`react-boas-praticas`); a migração de um projeto inteiro de Radix para Base UI (existe uma skill upstream `migrate-radix-to-base` no repositório do shadcn; não incluída aqui, veja Handoffs).

## Princípios centrais
1. O CLI é a fonte da verdade. Nunca copie código de componente de memória nem de arquivos brutos do GitHub; rode o CLI (`add`, `docs`, `view`, `--diff`) para que versões, aliases e CSS combinem com o projeto.
2. Procure um componente existente antes de escrever marcação. Uma página de configurações é Tabs + Card + campos de formulário; um painel é Sidebar + Card + Chart + Table.
3. Estilize por tokens, não por valores literais. As cores vêm de variáveis CSS semânticas (`bg-primary`, `text-muted-foreground`), então mudar o tema é uma edição só.
4. Os componentes são seu código: edite-os de propósito (variantes via `cva`), mas veja as mudanças do upstream com `--dry-run` e `--diff` em vez de sobrescrever.
5. Verifique primeiro a configuração real do projeto (`info`), porque as APIs variam por base (Radix, Base UI), versão do Tailwind e framework.

## Fluxo de trabalho
1. **Contexto:** na raiz do projeto rode `npx shadcn@latest info --json` (use `pnpm dlx shadcn@latest` ou `bunx --bun shadcn@latest` quando o projeto usar pnpm ou bun). Leia: framework, `aliases`, `isRSC`, versão do Tailwind e arquivo CSS, `base`, `iconLibrary`, componentes instalados. Sem `components.json`, o shadcn não está inicializado: pergunte antes de rodar `init`.
2. **Liste o que existe:** confira os componentes instalados na pasta do alias `ui` antes de adicionar; não readicione nem importe os que faltam.
3. **Busque:** `npx shadcn@latest search @shadcn -q "sidebar"` (acrescente `-t ui` ou similar se o CLI instalado suportar o filtro de tipo; confira `--help`). Nunca presuma um registry para blocos: se o usuário não nomeou um (`@shadcn`, `@acme`, `owner/repo`), pergunte.
4. **Docs e exemplos:** `npx shadcn@latest docs button dialog` imprime as URLs de documentação e exemplos para a base do projeto; busque-as antes de escrever código.
5. **Veja e depois adicione:** `npx shadcn@latest add button --dry-run`, depois `--diff <arquivo>` ou `--view <arquivo>`; só então `add`. Código de registry de terceiros é código que você vai executar: leia (`--view`) antes de instalar.
6. **Revise o que foi adicionado:** leia os arquivos, corrija imports para os aliases do projeto, troque ícones pelo `iconLibrary` do projeto e confira as regras abaixo.
7. **Verifique:** typecheck, rode o servidor de desenvolvimento, veja a tela em claro e escuro, percorra com Tab.

## Comandos (verificados em ui.shadcn.com/docs/cli)
```bash
npx shadcn@latest init [-t next|vite|start|react-router|laravel|astro] [-b base|radix|aria] [-p <preset>] [-n <nome>] [--monorepo|--no-monorepo] [-d] [-f]
npx shadcn@latest apply <preset> [--only theme,font]   # aplica um preset a um projeto existente
npx shadcn@latest preset decode|resolve|url|open <código>
npx shadcn@latest add <nomes|@ns/nome|owner/repo/item|url> [-y] [-o] [-a] [-p <caminho>] [--dry-run] [--diff [arquivo]] [--view [arquivo]]
npx shadcn@latest search [registries] -q <texto> [-l <n>] [-o <n>]    # alias: list
npx shadcn@latest view <itens>
npx shadcn@latest docs <componentes> [-b <base>] [--json]
npx shadcn@latest info [--json]
npx shadcn@latest build [-o public/r]                  # gera um registry
npx shadcn@latest migrate [--list] -f <de> -t <para>   # migrações documentadas: cn, icons, base-color, radix, rtl
npx shadcn@latest eject
```
Use só flags que aparecem no `--help` da versão instalada. Códigos de preset são opacos: decodifique com `preset decode`, nunca na mão.

## components.json
Campos documentados pelo shadcn: `$schema` (`https://ui.shadcn.com/schema.json`); `style`, `tailwind.baseColor` e `tailwind.cssVariables` ficam fixos no init (mudá-los significa reinstalar componentes); `tailwind.config` fica vazio no Tailwind v4; `tailwind.css` é o CSS global a editar; `tailwind.prefix`; `rsc` (adiciona `"use client"` aos componentes cliente); `tsx`; `aliases` (`components`, `ui`, `utils`, `lib`, `hooks`); `iconLibrary`; `registries` (com namespace, com templates de URL contendo `{name}`, headers opcionais e expansão `${ENV_VAR}`). Veja `references/registry-and-theming.md` para tema e criação de registry.

## Regras

### Estilo
1. Use tokens semânticos (`bg-background`, `bg-primary text-primary-foreground`, `text-muted-foreground`, `border`), nunca cores cruas da paleta (`bg-blue-500`) nem sobrescritas manuais de cor com `dark:`.
2. Use `className` só para layout e espaçamento (margens, largura, posição); não sobrescreva cores ou tipografia de um componente a cada uso. Adicione uma variante ao componente.
3. Use `flex` com `gap-*` (`flex flex-col gap-4`), não `space-x-*` nem `space-y-*`; `size-10` quando largura igual altura; `truncate` para o atalho de reticências.
4. Combine classes condicionais com `cn()`, não com ternários em template literal.
5. Não defina `z-index` em Dialog, Sheet, Popover e similares; eles cuidam do empilhamento.
6. Para cores de status use uma variante de Badge ou um token semântico (`text-destructive`); se faltar um token de sucesso, adicione uma variável CSS ao tema e exponha-a (veja a referência), não use `text-green-600` fixo.

### Formulários
7. Monte formulários com `FieldGroup` e `Field` (`FieldLabel`, `FieldDescription`, `FieldError`); agrupe checkboxes ou radios relacionados em `FieldSet` com `FieldLegend`.
8. Expresse estado inválido com `data-invalid` no `Field` e `aria-invalid` no controle; desabilitado com `data-disabled` no `Field` e `disabled` no controle.
9. Botões ou ícones dentro de um input usam `InputGroup` com `InputGroupAddon` e `InputGroupInput`/`InputGroupTextarea`.
10. Conjuntos de duas a sete opções usam `ToggleGroup`, não um laço de botões com estado ativo feito à mão. Combine formulários com `react-hook-form` ou validação em server action conforme a escolha do projeto; valide sempre também no servidor.

### Composição
11. Itens ficam dentro do seu grupo (`SelectItem` em `SelectGroup`, `DropdownMenuItem` em `DropdownMenuGroup`, `CommandItem` em `CommandGroup`); `TabsTrigger` dentro de `TabsList`.
12. `Dialog`, `Sheet` e `Drawer` sempre precisam de título (`DialogTitle` etc.); esconda visualmente com `sr-only` se o design não tiver. Confirmações de ação destrutiva usam `AlertDialog`.
13. Use a anatomia completa do Card (`CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`); `Avatar` sempre tem `AvatarFallback`.
14. Use as peças existentes em vez de marcação própria: `Alert` para destaques, `Empty` para estados vazios, `Separator` para divisórias, `Skeleton` para carregamento, `Badge` para etiquetas. Botões não têm prop de loading: componha um `Spinner` e use `disabled`.
15. Gatilhos personalizados: bases Radix usam `asChild`; bases Base UI usam `render={<Button />}`. Confira o `base` em `info`; nunca misture, e não envolva um gatilho em elemento extra.
16. Toasts seguem a base do projeto (por exemplo `sonner` em projetos Radix); confira a documentação da sua base.

### Ícones
17. Ícones dentro de `Button` usam `data-icon="inline-start"` ou `"inline-end"` e nenhuma classe de tamanho; passe componentes de ícone como valor (`icon={CheckIcon}`) e importe do `iconLibrary` do projeto, não sempre de `lucide-react`.

### Segurança e higiene do projeto
18. Nunca rode `add --overwrite`, `apply` ou `init --force` sem mostrar o que muda (`--dry-run`, `--diff`) e obter a confirmação do usuário; eles substituem arquivos que podem ter edições locais.
19. Troca de preset: pergunte se é para sobrescrever tudo, aplicar só tema e fonte (`apply <código> --only theme,font`) ou manter os componentes (`init --preset <código> --force --no-reinstall`, e depois mesclar componente a componente com `--diff`). Rode comandos de preset dentro do projeto; `apply` precisa de um `components.json` existente.
20. Instale dependências que não são do shadcn com o gerenciador de pacotes do projeto (de `info`), nunca com outro.
21. Registries executam código no seu projeto: use só os que o usuário nomeou, leia a saída de `--view` antes e nunca ponha segredos num registry público; registries privados recebem headers de variáveis de ambiente (`${VAR}`), fora do git.
22. Componentes com estado ou eventos precisam de `"use client"` quando `isRSC` é true; mantenha páginas como Server Components e importe a folha cliente.
23. Edite o arquivo CSS global já indicado em `tailwind.css`; nunca crie um segundo arquivo de tema.

## Anti-padrões
- Colar código de componente de blog ou de memória; use `add` ou `view`.
- `bg-blue-500`, `text-gray-600` em código de funcionalidade; mapeie para um token.
- Formulários com `div` + `space-y-4`; use `FieldGroup`.
- Modal feito à mão com `fixed inset-0`; use `Dialog` ou `Sheet`.
- Corrigir estilo a cada uso com `className` longo; mude a variante uma vez.
- Rodar `shadcn add --all` num projeto maduro "por garantia" (custo de pacote e de revisão).
- Sobrescrever componentes personalizados numa atualização; use `--diff` e mescle.

## Handoffs
- Para `design-ui`: valores de token e estados de componente a definir no `DESIGN.md`; mapeie os tokens dele para as variáveis CSS listadas em `references/registry-and-theming.md`.
- Para `react-boas-praticas`: quais peças do shadcn são client components e como manter páginas no servidor.
- Para `logo`: cores da marca que viram variáveis do tema.
- Para `testar-webapp`: formulários e diálogos que precisam de testes de teclado e de fluxo.
- A skill upstream `migrate-radix-to-base` (shadcn-ui/ui `skills/migrate-radix-to-base`) cobre a migração de Radix para Base UI; não está incluída, busque no repositório quando essa migração for planejada.

## Fontes
- [shadcn/ui CLI docs](https://ui.shadcn.com/docs/cli) — lista de comandos e flags (init, add, apply, preset, search, view, docs, info, build, migrate, eject); consultada.
- [components.json docs](https://ui.shadcn.com/docs/components-json) — campos, opções imutáveis, config do Tailwind v4 em branco, registries; consultada.
- [Theming docs](https://ui.shadcn.com/docs/theming) — convenção de variáveis CSS, OKLCH, `@theme inline`, modo escuro, cores base; consultada.
- [Registry getting started](https://ui.shadcn.com/docs/registry/getting-started) e [registry-item.json](https://ui.shadcn.com/docs/registry/registry-item-json) — `registry.json`, tipos de item, `build`, targets, `cssVars`, dependências; consultadas.
- [Next.js installation](https://ui.shadcn.com/docs/installation/next) — `init -t next`, adicionar componentes; consultada.
- [Field component docs](https://ui.shadcn.com/docs/components/radix/field) — família Field e `data-invalid`/`aria-invalid`; consultada.
- [shadcn-ui/ui skills/shadcn](https://github.com/shadcn-ui/ui/tree/main/skills/shadcn) (MIT, clone local `/home/claude/repos/shadcn-ui_ui`) — regras de estilo, formulários, composição e ícones, adaptadas. Pergunta em aberto: a skill local menciona uma base `ui-sdk` e partes `--only` de preset; `ui-sdk` não aparece na página pública do CLI consultada (bases listadas ali: base, radix, aria), então não é recomendada aqui.

---

# Referência: `references/registry-and-theming.md` (tema e registries próprios)

Leia ao mudar o tema, adicionar cores ou publicar seus componentes. Verificado na documentação do ui.shadcn.com (theming, registry, registry-item.json) na época da escrita; confira o `--help` para as flags.

## Tema com variáveis CSS
- Com `tailwind.cssVariables: true`, toda cor é um par: `--nome` para a superfície e `--nome-foreground` para texto ou ícones sobre ela (`--primary` / `--primary-foreground`). Outros tokens: `--background`, `--foreground`, `--card`, `--muted`, `--accent`, `--destructive`, `--border`, `--input`, `--ring`, `--radius`, `--chart-1..5`, `--sidebar-*`.
- Os padrões são escritos em OKLCH (`--primary: oklch(0.205 0 0)`): luminosidade de 0 a 1, croma, matiz. Edite-os no CSS indicado em `tailwind.css`, em `:root` para claro e `.dark` para escuro.
- Adicionar cor própria (Tailwind v4): defina `--warning` e `--warning-foreground` em `:root` e `.dark`, depois exponha dentro de `@theme inline { --color-warning: var(--warning); --color-warning-foreground: var(--warning-foreground); }`. Os utilitários `bg-warning` e `text-warning-foreground` passam a funcionar. No Tailwind v3 estenda as cores do `tailwind.config`.
- Raio: `--radius` comanda a escala (`--radius-sm` a `--radius-4xl` no bloco `@theme inline`).
- Modo escuro: a classe `.dark` num elemento raiz; no Next.js use `next-themes` com `attribute="class"`.
- Cores base no init: neutral, stone, zinc, mauve, olive, mist, taupe. Fixas depois do init.
- `--no-css-variables` no init usa utilitários inline (`bg-zinc-950`); não recomendado, e não reversível sem reinstalar componentes.
- Contraste: confira todo par primeiro plano/fundo contra WCAG 2.2 AA (texto 4,5:1; texto grande e partes de UI 3:1; veja `design-ui`) depois de editar tokens. Mudar só `--primary` pode quebrar `--primary-foreground`.
- Aplicar um registro de design: leia o `DESIGN.md` (veja `design-ui`), mapeie seus papéis de cor para estas variáveis, fixe raio, fontes e alturas de controle, e então reestilize os componentes editando as variantes `cva` de uma vez.

## Presets
Um preset é um código ou nome que agrupa estilo, cor base, tema, fontes e ícones. Monte um em ui.shadcn.com (página create), depois `init --preset <código>` num projeto novo ou `apply <código>` num existente. `preset resolve` mostra o que o projeto usa agora; `preset decode <código>` mostra um código recebido. Códigos de preset não codificam a base: passe `--base` ao aplicar num diretório temporário.

## Criar um registry
1. Crie `registry.json` na raiz com `name`, `homepage` e `items`. Registries grandes podem usar `include` para apontar para `registry.json` aninhados (caminhos relativos ao arquivo que declara).
2. Cada item: `name`, `type`, `title`, `description`, `files` (`path` mais `type`; `target` quando necessário), opcionais `dependencies`, `devDependencies`, `registryDependencies`, `cssVars` (`theme`, `light`, `dark`), `css`, `envVars`, `docs`.
3. Tipos de item: `registry:ui`, `registry:component`, `registry:block`, `registry:hook`, `registry:lib`, `registry:page`, `registry:file`, `registry:style`, `registry:theme`, `registry:font`, `registry:base`, `registry:item`. `target` é obrigatório para `registry:page` e `registry:file`; placeholders como `@ui/`, `@components/`, `@lib/`, `@hooks/` mapeiam para os aliases do usuário; `~` é a raiz do projeto.
4. `registryDependencies` aceitam nomes simples do shadcn (`button`), `@namespace/nome`, `owner/repo/nome` (fixe com `#tag` ou SHA completo para reprodutibilidade), URLs completas e arquivos relativos.
5. Build: `npx shadcn@latest build` grava JSON em `public/r` (mude com `-o`). Sirva de forma estática (o Next.js serve `public/r/<nome>.json`) ou dinâmica com route handlers.
6. Teste a partir de um projeto consumidor: `npx shadcn@latest add http://localhost:3000/r/button.json`. Namespaces: `shadcn registry add @acme=http://localhost:3000/r/{name}.json`, depois `add @acme/button`; ou configure `registries` no `components.json`.
7. `envVars` servem só para exemplos de desenvolvimento e nunca sobrescrevem variáveis existentes; nunca ponha segredos de produção em itens de registry.
8. Publicar um registry numa URL pública é um lançamento: mostre a lista de itens e a URL de destino e peça confirmação antes.
