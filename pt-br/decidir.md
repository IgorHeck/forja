> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/decidir/SKILL.md`; este texto nunca é carregado pelo Claude.

# Decidir e registrar (decidir)

**Descrição:** decide escolhas difíceis ou arriscadas (tecnologia, arquitetura, construir ou não) com um conselho de quatro vozes (pragmático, cético, usuário, manutenção), no mínimo duas opções reais com custo, risco e o que cada uma impede, um veredito de uma linha (seguir / esclarecer antes / parar) e, quando aceita, o registro: dentro de uma mudança do forja vai para "Decisões" do design.md (e vira registro MADR no arquivamento); fora de uma mudança, um ADR MADR em docs/adr/NNNN-titulo.md. Roda pelo agente mentor (Opus). Argumento: a pergunta. Não serve para escolhas rotineiras de resposta óbvia (faça logo), revisão de código (revisar) nem escolher um pacote (pesquisar-antes).

Para decisões caras de reverter ou realmente disputadas. Enquadra a pergunta, compara opções reais por quatro vozes, dá um veredito e registra uma decisão aceita como ADR, para que o motivo sobreviva. Foi feita para rodar no agente `mentor` (Opus); numa sessão normal, delegue ao agente em vez de decidir na própria sessão. Dentro de uma mudança do forja (`forja/changes/<nome>/`) a decisão aceita é escrita no `design.md` da mudança; o arquivamento depois a transforma em registro MADR.

## Quando usar
- Escolhas de tecnologia ou arquitetura (banco, fila, provedor de autenticação, monólito x serviços, ORM).
- Decisões de seguir ou parar: "vale a pena construir?"; lançar agora x polir; construir x comprar.
- Uma decisão sobre a qual a equipe vai perguntar daqui a seis meses ("por que fizemos assim?").
- O mesmo problema resistiu a três correções e a própria arquitetura está em dúvida.

**Não serve para:** escolhas de resposta óbvia ou custo baixo de reversão (decida e siga); escolher uma biblioteca para uma necessidade pequena (`pesquisar-antes`); revisar código (`revisar`); entrevistar uma ideia vaga (`interrogar`).

## Princípios
1. Decida só o que precisa ser decidido agora; adie o resto e diga isso.
2. Uma decisão sem pelo menos duas opções reais é uma justificativa, não uma decisão.
3. A discordância é o ponto: vozes separadas impedem que a primeira ideia vença por ancoragem.
4. Registre o porquê, não só o quê: contexto e trade-offs são o que o leitor futuro não tem.
5. O usuário decide; o conselho recomenda.

## Fluxo
1. **Enquadrar a pergunta** em uma frase: o que está sendo decidido, restrições, critério de sucesso, prazo, quem é afetado. Se vaga, faça uma pergunta de esclarecimento (estilo `interrogar`).
2. **Reunir evidências**: leia o código, as configurações, os ADRs existentes em `docs/adr/` e, onde os fatos estão velhos ou desconhecidos, a documentação oficial. Cite caminhos e URLs; marque o que não foi verificado.
3. **Listar 2 a 4 opções reais** (incluindo "não fazer nada / manter o atual" quando for real). Para cada: custo (tempo, dinheiro, complexidade), risco, o que impede depois, e o que a tornaria a escolha errada.
4. **Rodar o conselho**: quatro vozes com uma lente estrita cada. Dê a cada voz só a pergunta e o contexto compacto, não a conversa inteira, para evitar ancoragem.
   - Pragmático: velocidade de entrega, impacto no usuário, realidade operacional.
   - Cético: contesta a premissa, procura a opção mais simples, quebra suposições.
   - Voz do usuário: o que vivem as pessoas que usam o produto (equipe da clínica, pacientes, o dev de plantão).
   - Manutenção: custo de longo prazo, testabilidade, onboarding, aprisionamento, quem é acordado à noite.
5. **Sintetizar**: uma tabela de opções x critérios, os pontos em que as vozes discordam, o argumento mais forte contra a opção líder.
6. **Veredito em uma linha**: `Seguir: <opção>` / `Esclarecer antes: <o quê>` / `Parar: <motivo>`. Acrescente o que mudaria o veredito.
7. **Oferecer o ADR** se a decisão for difícil de reverter, surpreendente sem contexto e um trade-off real. Mostre o rascunho e espere a confirmação do usuário antes de gravar o arquivo.
8. **Depois de aceita, registre onde ela pertence** (veja Regras, Onde o resultado é escrito): dentro de uma mudança, uma Decisão em `forja/changes/<nome>/design.md`; fora de uma mudança, `docs/adr/NNNN-titulo.md` (próximo número, minúsculas com hífens) com status `accepted`, ligado da spec ou do plano que dependem dele.

## Regras
1. Nunca apresente uma única opção como decisão; se só existe uma, diga que é uma restrição, não uma escolha.
2. Toda opção declara custo, risco, o que ela impede e a condição em que está errada.
3. O veredito é exatamente um entre `Seguir`, `Esclarecer antes`, `Parar`, nas primeiras linhas da resposta, com uma recomendação e um motivo de uma linha.
4. Dê a recomendação e diga que evidência a mudaria.
5. Fatos precisam de fonte: cite arquivos, benchmarks ou páginas oficiais; rotule opiniões como opiniões; fatos desconhecidos viram perguntas em aberto.
6. Para fatos regulatórios brasileiros (LGPD, prontuário, prazos de guarda) use só fontes oficiais e marque o que não foi confirmado como pergunta em aberto.
7. Confira os ADRs existentes primeiro: não contradiga um aceito sem propor substituí-lo.
8. O formato do ADR é MADR 4.0.0: front matter `status`, `date` (AAAA-MM-DD), `decision-makers`; seções Context and Problem Statement, Decision Drivers, Considered Options, Decision Outcome (com Consequences e Confirmation), Pros and Cons of the Options, More Information. Arquivo `docs/adr/NNNN-titulo-com-hifens.md`. Se o projeto já tem uma convenção de ADR, siga-a.
9. Nunca apague nem reescreva um ADR aceito; escreva um novo que o substitua e atualize o status do antigo para `superseded by ADR-NNNN`.
10. Gravar o arquivo de ADR é uma mudança no projeto: mostre o rascunho e obtenha confirmação antes. Decisões que tocam produção, dinheiro, documentos legais ou exclusão de dados também exigem confirmação explícita antes de qualquer execução.
11. Escreva a resposta do conselho em português para o Igor, frases curtas, sem enchimento; mantenha identificadores e código inalterados.
12. Faça uma única rodada de conselho; se ela expuser fatos faltantes, devolva `Esclarecer antes` em vez de iterar sem fim.
13. Não use o conselho para correção ou revisão de código: ele serve para decisões sob ambiguidade.
14. Date todo ADR e nomeie quem decidiu; acrescente em `More Information` uma linha dizendo quando a decisão deve ser revista.

### Onde o resultado é escrito
15. Dentro de uma mudança do forja, anuncie "Usando a mudança: <nome>" e acrescente a decisão em `forja/changes/<nome>/design.md` sob `## Decisões` assim: escolha, por quê, alternativas consideradas (as opções rejeitadas pelo conselho), data e o que faria revê-la. Se o `design.md` ainda não existe, crie-o só se as regras de rigor exigirem design; senão acrescente uma linha em "Decisões em aberto" do `impact.md` marcada como decidida e avise o `planejar`. A escrita acontece depois que o usuário aceita.
16. No arquivamento, o `arquivar` transforma cada Decisão do `design.md` em registro MADR 4.0.0 `docs/decisoes/NNNN-titulo.md` (usando as regras de ADR desta skill); não escreva o MADR você mesmo durante a mudança, a menos que o usuário peça, para não haver duas cópias.
17. Fora de qualquer mudança (sem `forja/changes/<nome>/` em jogo), escreva o ADR direto na pasta de ADRs do projeto (`docs/decisoes/` se existir, senão `docs/adr/`), seguindo a convenção existente.
18. Se a decisão muda um requisito, avise o `especificar` (um delta MODIFIED) e, se muda tarefas, o `planejar`; nunca edite as specs daqui.

## Antipadrões
- Opções falsas: uma escolha real e dois espantalhos.
- Deixar a primeira voz (a sua) definir o enquadramento das outras.
- Decidir listando prós e contras sem veredito.
- Um ADR que registra a decisão mas não as alternativas rejeitadas nem as consequências.
- Escrever ADR para toda escolha pequena: só trade-offs reais, difíceis de reverter e surpreendentes.
- Editar um ADR antigo para combinar com o que depois foi feito, em vez de substituí-lo.

## Encaminhamentos
- `interrogar` — quando a própria pergunta não está clara.
- `pesquisar-antes` — evidências sobre pacotes e documentação existentes.
- `especificar`, `planejar` — consomem decisões aceitas; o `planejar` pode exigir uma rodada de `decidir` antes, e o resultado vai para "Decisões" do `design.md`.
- `arquivar` — converte as Decisões de uma mudança concluída em registros MADR em `docs/decisoes/`.
- `mudanca` — nomeia a mudança ativa quando a decisão é tomada dentro de uma.
- `modelar-banco`, `api-design`, `multi-tenant` — domínios típicos cujas grandes escolhas viram ADRs.
- `diretor` — o mentor consolida os setores pelo mesmo agente.

## Fontes
- [MADR 4.0.0](https://adr.github.io/madr/) e [seu template](https://github.com/adr/madr/blob/main/template/adr-template.md) — front matter, seções, nome de arquivo; template buscado e lido.
- [affaan-m/ECC council](https://github.com/affaan-m/ECC/tree/main/skills/council) (MIT) — vozes com lentes separadas, anti-ancoragem dando a cada uma só a pergunta e o contexto compacto; adaptado para Pragmático / Cético / Usuário / Manutenção.
- [addyosmani/agent-skills documentation-and-adrs](https://github.com/addyosmani/agent-skills) (MIT) — quando escrever um ADR, ciclo de vida (proposed, accepted, superseded), nunca apagar ADRs antigos, seguir a convenção existente.
- [mattpocock/skills domain-modeling](https://github.com/mattpocock/skills) (MIT) — oferecer ADR só se for difícil de reverter, surpreendente e um trade-off real.
- [github/spec-kit](https://github.com/github/spec-kit) (MIT) — a extensão embutida `assess` (avaliação de ideia que termina em veredito de seguir ou encerrar, listada em `extensions/catalog.json`): a ideia do veredito seguir-ou-parar, em redação própria.
