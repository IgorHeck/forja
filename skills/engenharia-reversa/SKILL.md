---
name: engenharia-reversa
description: "Analyzes software that has no source code available: native binaries, Electron/JavaScript apps (ASAR), packages (APK, MSIX, NuGet, VSIX), WebAssembly, firmware, with the optional REA MCP server (npx rea-agents), evidence first. LEGAL LIMITS: only for software the user owns, wrote, or has written permission to analyze, for security research, malware analysis, interoperability, debugging or preservation; never for piracy, cracking, bypassing licences or DRM, cheating, or copying protected code. Starts with an authorization check and a statement of the question; uses source code instead when it exists. Argument: <path or name of the target and the question>. Triggers: \"engenharia reversa\", \"analisar binário\", \"sem código-fonte\", \"o que esse app faz por dentro\", \"reverse engineer\", \"decompile\", \"analyze this Electron app\". Not for: reading a repository you have (auditar-repo), vulnerability review of your own code (seguranca)."
license: MIT
metadata:
  role: tool
  department: opcionais
  argument-hint: "<path or name of the target> <the question to answer>"
  forja-version: "0.1.0"
---

# Reverse engineering (optional)

For the rare question that only the shipped artifact can answer: what does this binary, Electron app or package actually do, contain or call, when no source is available. The output is evidence-backed findings, with limits stated, never a copy of someone else's program.

## When to use
- You need to understand or verify a program you own or may lawfully examine and its source is missing or untrusted: a lost build, a vendor binary you must integrate with (interoperability), a suspicious file in an incident, your own released app's exposure (what ships inside it).
- A claim depends on the shipped artifact, not on a repository: version differences, embedded secrets or endpoints in your own bundle, which libraries a package contains.

**Not for:** any code base you can simply read (`auditar-repo`, `explorador`); security review of code you hold (`seguranca`); cracking, keygens, licence or DRM bypass, game cheats, breaking authentication on systems you may not test, reproducing a competitor's protected code or assets, evading AI providers' usage policies. Decline these and say why. Betha systems and their BFC/Groovy formulas are not targets for this skill: use the separate `betha` plugin and the customer's own documentation.

## Core principles
1. **Permission first.** Possession of a file, or public availability, is not permission. No clear right to analyze, no analysis.
2. **Source beats reverse engineering.** If source, docs or the vendor can answer the question, use them.
3. **Question first.** State the question the analysis must answer; stop when it is answered. Do not map the whole program.
4. **Evidence and limits.** Every finding cites where it came from (file, offset, string, function) and says what is unknown. Decompiler output is a hypothesis, not a fact.
5. **Static before dynamic.** Reading is safer than running. Running unknown code needs an isolated machine and explicit approval.
6. **Results are not a licence.** An analysis report or decompiled output gives no rights to the original program.

## Workflow
1. **Authorization gate (Rules 1-4).** Ask: whose software is it, what is the purpose, what permission exists. Record the answer in one line at the top of the notes. Result: proceed, or decline with a reason.
2. **Write the question.** One sentence ("Which endpoints does the installer call?", "Does this build contain our API key?"). Result: a stopping criterion.
3. **Try the cheap paths.** Look for source, symbols, a changelog, vendor docs, a published SBOM. Result: either the question is answered or the gap is confirmed.
4. **Classify the target.** File type and layout: ASAR or extracted JavaScript tree, APK/MSIX/NuGet/VSIX archive, native PE/ELF/Mach-O, .NET assembly, WebAssembly, firmware image. Result: the route for Rule 8.
5. **Connect the tooling only if needed (Rules 9-11).** Result: tools available, or a documented fallback.
6. **Analyze statically**, narrowest tool first, summaries before details. Result: evidence list.
7. **Runtime observation only with approval (Rule 13).** Result: a recorded scenario, not an open-ended session.
8. **Report.** Findings, each with evidence and confidence; what could not be determined; the permission statement; what must not be reused. Result: a short document the user can keep.

## Rules

### Legal and ethical limits
1. Proceed only for software the user owns or wrote, or has written permission to analyze, or for lawful purposes such as security research with authorization, malware and incident analysis, interoperability, debugging, auditing or software preservation. When unsure, ask; when still unsure, stop.
2. Never help to: circumvent DRM, licence checks, activation or anti-cheat; build game cheats or tamper with online services; bypass authentication, bot protection or access controls on systems the user is not authorized to test; copy proprietary software or reproduce its protected code and assets; evade the usage policies of AI providers; resell or share accounts or API access.
3. Brazil: software is protected by copyright under Lei 9.609/1998. Article 6 lists acts that are not an offence: a single backup copy of a legitimately acquired copy; partial quotation for teaching with the program and holder identified; resemblance imposed by function, technical rules or limited alternative forms; and integration of a program into an application or operating system that is technically indispensable to the user, for the integrator's exclusive use. Violating the holder's rights is a crime under article 12 (detention of six months to two years, or a fine, higher for commercial reproduction). Whether decompiling for interoperability is covered by those exceptions is an open question: ask a lawyer before analyzing third-party software for a commercial purpose, and check the licence terms (EULA) and any contract you signed.
4. Authorization to inspect a file is not authorization to run it, intercept traffic, change a device or interact with another party's service. Get each separately.
5. Treat results as confidential: captured traffic, credentials, personal data and recovered strings may be sensitive (`lgpd`). Never paste secrets found in a binary into chats, issues or commits; report their existence and location only.

### Method
6. Write the stopping criterion before the first tool call, and keep the investigation inside it.
7. Prefer tools that return evidence with limitations. Report "not observed" as absence in this file, never as proof that something does not exist.
8. Routing by target (REA tool names where the server is connected): ASAR or JavaScript tree, `analyze_javascript_application`; archives and packages, `open_binary` then `inspect_artifact` (start with the summary view for big inventories); native code, a disassembler provider is required (see Rule 10); .NET assemblies, `inspect_managed_artifact`; Android packages, `inspect_android_package`; release exposure of your own shipped app, `audit_release_exposure`. Read the connected server's tool list instead of assuming these names.
9. REA ("Reverse Engineer Anything", `morluto/rea`, MIT) is an MCP server. Installing a skill does not register it. Setup is `npx rea-agents setup`, run from a trusted directory outside the project being analyzed; it needs Node.js (22.x from 22.23.4, 24.x from 24.22.1, or 26.12.1+, per its docs) and npm. Setup changes the agent's configuration: show the setup plan and apply it only after the user agrees, then ask them to restart the agent. It never installs Node, Java, Ghidra, IDA, JADX or similar.
10. Native disassembly needs a provider the user already has (Hopper, Ghidra, IDA, Kuna). Commercial tools must be legitimately licensed by the user; never suggest cracked copies, shared keys or bypassed activations. JavaScript and Electron analysis needs no native provider.
11. Fallback without MCP for a JavaScript or ASAR tree: `npx -y rea-agents@latest analyze-javascript-application /absolute/path/to/app --json` (use absolute paths; run from a directory outside the target). Read the returned evidence, limitations and unknowns with the same care.
12. Always pass absolute target paths and keep the target read-only; copy it to a scratch folder if tools write beside it.
13. Run, attach to or instrument a target only when the user approves that specific action and the target runs in a disposable VM or container with no real credentials and no network, or with a network policy the user chose. Unknown executables are malware until shown otherwise.
14. Verify consequential conclusions a second way (another tool, a hash, a string in two places) before the user acts on them.

### Reporting
15. Use this structure: question; permission statement; target (name, version, SHA-256 of the file); method (tools and versions); findings, each with evidence, confidence (high, medium, low) and limitation; unknowns; recommended next step. Keep it under two pages.

## Anti-patterns
- "It is on GitHub releases, so it is fair game": public is not permitted.
- Analyzing everything to see what is there; no question, no stopping point.
- Trusting decompiler output as if it were the original source.
- Running a suspicious binary on the daily-driver machine.
- Rebuilding a competitor's feature from its binary: that is copying, not interoperability.
- Pasting recovered keys or personal data into the conversation.

## Handoffs
- `seguranca`: findings about your own app's exposure (secrets in the bundle, weak hardening) become fixes.
- `segredos-config`: a secret found inside a build means rotate it and fix how it is injected.
- `lgpd`: captured personal data and retention of analysis artifacts.
- `incidentes`: malware or compromise found during analysis.
- `pesquisar-antes`: look for official documentation, an SDK or an API before reverse engineering.
- `auditar-repo`: when source is available after all.

## Sources
- [morluto/rea (MIT)](https://github.com/morluto/rea) — the `reverse-engineer-anything` skill (routing by target, connection rules, JavaScript CLI fallback) and README (what it analyzes, `npx rea-agents setup`).
- [REA DISCLAIMER.md](https://github.com/morluto/rea/blob/main/DISCLAIMER.md) — lawful-use list, what REA will not support, runtime and device warnings, commercial-tool licensing, results grant no rights.
- [REA supported targets and requirements](https://github.com/morluto/rea/blob/main/docs/reference/supported-targets.md) — Node.js version ranges and per-target requirements.
- [Lei 9.609/1998 (programa de computador), Planalto](https://www.planalto.gov.br/ccivil_03/leis/l9609.htm) — article 6 exceptions and article 12 penalty.
- Open question: whether decompilation for interoperability is lawful under Brazilian law for a given case; not answered here, refer to a lawyer.
