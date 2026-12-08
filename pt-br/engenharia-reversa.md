> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/engenharia-reversa/SKILL.md`; este texto nunca é carregado pelo Claude.

# Engenharia reversa (opcional)

Para a pergunta rara que só o artefato entregue consegue responder: o que este binário, app Electron ou pacote realmente faz, contém ou chama, quando não há código-fonte. O resultado são achados apoiados em evidência, com os limites declarados, nunca uma cópia do programa de outra pessoa.

## Quando usar
- Você precisa entender ou verificar um programa que é seu ou que pode examinar legalmente e o código-fonte falta ou não é confiável: um build perdido, um binário de fornecedor com o qual precisa integrar (interoperabilidade), um arquivo suspeito em um incidente, a exposição do seu próprio app publicado (o que vai dentro dele).
- Uma afirmação depende do artefato entregue, não de um repositório: diferenças entre versões, segredos ou endpoints embutidos no seu próprio pacote, quais bibliotecas um pacote contém.

**Não serve para:** qualquer código que você consiga simplesmente ler (`auditar-repo`, `explorador`); revisão de segurança de código que você tem (`seguranca`); quebra de proteção, geradores de chave, burla de licença ou DRM, trapaça em jogos, quebra de autenticação em sistemas que você não pode testar, reprodução de código ou recursos protegidos de concorrente, fuga das políticas de uso de provedores de IA. Recuse isso e diga por quê. Os sistemas da Betha e suas fórmulas BFC/Groovy não são alvos desta skill: use o plugin `betha`, separado, e a documentação do próprio cliente.

## Princípios centrais
1. **Permissão primeiro.** Ter o arquivo, ou ele ser público, não é permissão. Sem direito claro de analisar, sem análise.
2. **Código-fonte vence engenharia reversa.** Se o código, a documentação ou o fornecedor respondem à pergunta, use-os.
3. **Pergunta primeiro.** Declare a pergunta que a análise deve responder; pare quando ela for respondida. Não mapeie o programa inteiro.
4. **Evidência e limites.** Cada achado cita de onde veio (arquivo, deslocamento, string, função) e diz o que se desconhece. A saída de um descompilador é uma hipótese, não um fato.
5. **Estático antes de dinâmico.** Ler é mais seguro do que executar. Executar código desconhecido exige uma máquina isolada e aprovação explícita.
6. **Resultados não são licença.** Um relatório de análise ou uma saída descompilada não dá direitos sobre o programa original.

## Fluxo de trabalho
1. **Portão de autorização (Regras 1-4).** Pergunte: de quem é o software, qual o propósito, que permissão existe. Registre a resposta em uma linha no topo das anotações. Resultado: seguir, ou recusar com um motivo.
2. **Escrever a pergunta.** Uma frase ("Quais endpoints o instalador chama?", "Este build contém a nossa chave de API?"). Resultado: um critério de parada.
3. **Tentar os caminhos baratos.** Procure código-fonte, símbolos, um changelog, a documentação do fornecedor, uma SBOM publicada. Resultado: ou a pergunta foi respondida, ou a lacuna foi confirmada.
4. **Classificar o alvo.** Tipo e estrutura do arquivo: árvore ASAR ou JavaScript extraída, arquivo APK/MSIX/NuGet/VSIX, PE/ELF/Mach-O nativo, assembly .NET, WebAssembly, imagem de firmware. Resultado: o caminho da Regra 8.
5. **Conectar as ferramentas só se necessário (Regras 9-11).** Resultado: ferramentas disponíveis, ou uma alternativa documentada.
6. **Analisar de forma estática**, começando pela ferramenta mais estreita, resumos antes de detalhes. Resultado: lista de evidências.
7. **Observação em execução só com aprovação (Regra 13).** Resultado: um cenário gravado, não uma sessão aberta.
8. **Relatar.** Achados, cada um com evidência e confiança; o que não deu para determinar; a declaração de permissão; o que não pode ser reutilizado. Resultado: um documento curto que o usuário pode guardar.

## Regras

### Limites legais e éticos
1. Prossiga apenas para software que o usuário possui ou escreveu, ou que tem permissão por escrito para analisar, ou para fins lícitos como pesquisa de segurança autorizada, análise de malware e de incidentes, interoperabilidade, depuração, auditoria ou preservação de software. Na dúvida, pergunte; se ainda houver dúvida, pare.
2. Nunca ajude a: burlar DRM, verificações de licença, ativação ou anti-cheat; criar trapaças de jogos ou adulterar serviços online; contornar autenticação, proteção contra bots ou controles de acesso em sistemas que o usuário não está autorizado a testar; copiar software proprietário ou reproduzir seu código e recursos protegidos; fugir das políticas de uso de provedores de IA; revender ou compartilhar contas ou acesso a APIs.
3. Brasil: o software é protegido por direito autoral pela Lei 9.609/1998. O artigo 6º lista atos que não são ofensa: uma única cópia de salvaguarda de uma cópia adquirida legitimamente; citação parcial para fins didáticos, identificados o programa e o titular; semelhança imposta pela função, por normas técnicas ou por limitação de formas alternativas de expressão; e a integração de um programa a um sistema aplicativo ou operacional, tecnicamente indispensável às necessidades do usuário, para uso exclusivo de quem a promoveu. Violar os direitos do titular é crime pelo artigo 12 (detenção de seis meses a dois anos, ou multa, com pena maior para reprodução com fins comerciais). Se a descompilação para interoperabilidade é coberta por essas exceções é uma questão em aberto: consulte um advogado antes de analisar software de terceiros para fim comercial e confira os termos da licença (EULA) e qualquer contrato que você tenha assinado.
4. Autorização para inspecionar um arquivo não é autorização para executá-lo, interceptar tráfego, alterar um dispositivo ou interagir com o serviço de outra parte. Obtenha cada uma separadamente.
5. Trate os resultados como confidenciais: tráfego capturado, credenciais, dados pessoais e strings recuperadas podem ser sensíveis (`lgpd`). Nunca cole segredos achados em um binário em conversas, issues ou commits; relate apenas a existência e a localização.

### Método
6. Escreva o critério de parada antes da primeira chamada de ferramenta e mantenha a investigação dentro dele.
7. Prefira ferramentas que devolvam evidência com limitações. Relate "não observado" como ausência neste arquivo, nunca como prova de que algo não existe.
8. Roteamento por alvo (nomes de ferramentas do REA quando o servidor está conectado): árvore ASAR ou JavaScript, `analyze_javascript_application`; arquivos e pacotes, `open_binary` e depois `inspect_artifact` (comece pela visão de resumo em inventários grandes); código nativo, é preciso um provedor de disassembler (veja a Regra 10); assemblies .NET, `inspect_managed_artifact`; pacotes Android, `inspect_android_package`; exposição do seu próprio app publicado, `audit_release_exposure`. Leia a lista de ferramentas do servidor conectado em vez de presumir esses nomes.
9. O REA ("Reverse Engineer Anything", `morluto/rea`, MIT) é um servidor MCP. Instalar uma skill não o registra. A instalação é `npx rea-agents setup`, executada em um diretório confiável fora do projeto analisado; exige Node.js (22.x a partir da 22.23.4, 24.x a partir da 24.22.1 ou 26.12.1+, segundo a documentação dele) e npm. A instalação altera a configuração do agente: mostre o plano de instalação e aplique só depois de o usuário concordar, depois peça que reinicie o agente. Ela nunca instala Node, Java, Ghidra, IDA, JADX ou similares.
10. O disassembly nativo precisa de um provedor que o usuário já tenha (Hopper, Ghidra, IDA, Kuna). Ferramentas comerciais precisam ser licenciadas legitimamente pelo usuário; nunca sugira cópias crackeadas, chaves compartilhadas ou ativações burladas. A análise de JavaScript e Electron não precisa de provedor nativo.
11. Alternativa sem MCP para uma árvore JavaScript ou ASAR: `npx -y rea-agents@latest analyze-javascript-application /caminho/absoluto/do/app --json` (use caminhos absolutos; execute em um diretório fora do alvo). Leia a evidência, as limitações e as incógnitas retornadas com o mesmo cuidado.
12. Passe sempre caminhos absolutos do alvo e mantenha o alvo somente leitura; copie-o para uma pasta de rascunho se as ferramentas escrevem ao lado.
13. Execute, anexe-se a ou instrumente um alvo só quando o usuário aprovar essa ação específica e o alvo rodar em uma VM ou contêiner descartável, sem credenciais reais e sem rede, ou com uma política de rede que o usuário escolheu. Executáveis desconhecidos são malware até prova em contrário.
14. Verifique conclusões importantes de uma segunda forma (outra ferramenta, um hash, uma string em dois lugares) antes de o usuário agir com base nelas.

### Relatório
15. Use esta estrutura: pergunta; declaração de permissão; alvo (nome, versão, SHA-256 do arquivo); método (ferramentas e versões); achados, cada um com evidência, confiança (alta, média, baixa) e limitação; incógnitas; próximo passo recomendado. Mantenha em menos de duas páginas.

## Anti-padrões
- "Está nos releases do GitHub, então vale tudo": público não é permitido.
- Analisar tudo para ver o que há; sem pergunta, sem ponto de parada.
- Confiar na saída do descompilador como se fosse o código original.
- Executar um binário suspeito na máquina do dia a dia.
- Reconstruir a funcionalidade de um concorrente a partir do binário dele: isso é cópia, não interoperabilidade.
- Colar chaves ou dados pessoais recuperados na conversa.

## Encaminhamentos
- `seguranca`: achados sobre a exposição do seu próprio app (segredos no pacote, endurecimento fraco) viram correções.
- `segredos-config`: um segredo achado dentro de um build significa rotacioná-lo e corrigir como ele é injetado.
- `lgpd`: dados pessoais capturados e retenção dos artefatos da análise.
- `incidentes`: malware ou comprometimento achado durante a análise.
- `pesquisar-antes`: procure documentação oficial, um SDK ou uma API antes de fazer engenharia reversa.
- `auditar-repo`: quando o código-fonte estiver disponível afinal.

## Fontes
- [morluto/rea (MIT)](https://github.com/morluto/rea) — a skill `reverse-engineer-anything` (roteamento por alvo, regras de conexão, alternativa de CLI para JavaScript) e o README (o que analisa, `npx rea-agents setup`).
- [DISCLAIMER.md do REA](https://github.com/morluto/rea/blob/main/DISCLAIMER.md) — lista de uso lícito, o que o REA não apoia, avisos de execução e de dispositivos, licenciamento de ferramentas comerciais, resultados não concedem direitos.
- [Alvos suportados e requisitos do REA](https://github.com/morluto/rea/blob/main/docs/reference/supported-targets.md) — faixas de versão do Node.js e requisitos por alvo.
- [Lei 9.609/1998 (programa de computador), Planalto](https://www.planalto.gov.br/ccivil_03/leis/l9609.htm) — exceções do artigo 6º e pena do artigo 12.
- Questão em aberto: se a descompilação para interoperabilidade é lícita na lei brasileira em um caso concreto; não respondida aqui, encaminhe a um advogado.
