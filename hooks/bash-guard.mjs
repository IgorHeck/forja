#!/usr/bin/env node
// forja bash-guard (PreToolUse: Bash, PowerShell). Always-useful shell safety, ON by default.
//
//   minimal  · destructive commands outside git (rm -rf on /, ~ or the project root, DROP DATABASE,
//              terraform destroy, kubectl delete namespace, docker system prune -a ...) → ask
//            · `git commit` with a high-confidence secret in the staged diff → deny
//   standard · `git commit`: generic credentials and debug leftovers in the staged diff,
//              commit subject outside Conventional Commits → note for Claude (does not block)
//   strict   · the same findings ask for confirmation instead of only warning
//
// Risky git history commands are git-guard's job (hooks/git-guard.mjs), not this hook's.

import { spawnSync } from "node:child_process";
import { hookEnabled, atLeast, readInput, decide, addContext, quit, shellParts } from "./lib/runtime.mjs";
import { findSecrets, findDebug, checkCommitSubject } from "../scripts/lib/patterns.mjs";

if (!hookEnabled("bash-guard", "minimal")) quit();
const input = await readInput();
const command = input?.tool_input?.command;
if (!input || typeof command !== "string") quit();
const cwd = input.cwd || process.cwd();

const DESTRUCTIVE = [
  [/\brm\s+(?:-[a-zA-Z]*[rR][a-zA-Z]*f|-[a-zA-Z]*f[a-zA-Z]*[rR]|--recursive\s+--force|--force\s+--recursive)[a-zA-Z]*\s+(?:\/|~|\$HOME|\.|\*|\.\/\*)(?:\s|$)/, "apaga recursivamente a raiz, a pasta pessoal ou o projeto inteiro"],
  [/\bRemove-Item\b.*-Recurse\b.*(?:\s[A-Z]:\\\s*$|\s~|\s\$HOME|\s\.\s*$|\s\\\s*$)/i, "apaga recursivamente uma pasta raiz"],
  [/\b(?:DROP\s+(?:DATABASE|SCHEMA)|TRUNCATE\s+TABLE)\b/i, "apaga um banco, schema ou tabela inteira"],
  [/\bDELETE\s+FROM\s+[\w."`]+\s*(?:;|["']|$)/i, "DELETE sem WHERE apaga a tabela inteira"],
  [/\bterraform\s+(?:destroy|apply\s+.*-destroy)\b/, "destrói infraestrutura"],
  [/\bkubectl\s+delete\s+(?:ns|namespace|all|--all)\b/, "apaga recursos do cluster em massa"],
  [/\bdocker\s+(?:system|volume)\s+prune\b.*(?:-a|--all|--volumes|-f)/, "apaga imagens/volumes do Docker (dados locais de banco somem)"],
  [/\b(?:mkfs|dd\s+if=.*\s+of=\/dev\/)/, "sobrescreve um disco"],
  [/\bchmod\s+-R\s+777\b/, "abre permissão total recursiva"],
  [/\b(?:curl|wget)\b[^|]*\|\s*(?:sudo\s+)?(?:ba|z)?sh\b/, "executa um script baixado da internet sem ler"],
  [/\bnpm\s+publish\b|\bmvn\b.*\bdeploy\b|\bgradlew?\b.*\bpublish\b|\btwine\s+upload\b|\bdotnet\s+nuget\s+push\b/, "publica um pacote (não dá para despublicar com segurança)"],
];

const parts = shellParts(command);
const hits = [];
for (const part of parts) for (const [re, why] of DESTRUCTIVE) if (re.test(part)) hits.push(`${why}: \`${part.slice(0, 140)}\``);
if (hits.length) decide("ask", `forja bash-guard: ${hits.join(" | ")}. Mostre o comando exato e o que ele afeta, e confirme com o usuário.`);

// --- git commit checks ---------------------------------------------------------------
const commitPart = parts.find((p) => /\bgit\s+(?:-C\s+\S+\s+)?commit\b/.test(p));
if (!commitPart) quit();

function git(args) {
  const r = spawnSync("git", args, { cwd, encoding: "utf8", maxBuffer: 8 * 1024 * 1024 });
  return r.status === 0 ? r.stdout : "";
}

// `git commit -a` stages tracked changes at commit time: inspect the working tree too.
const all = /\s-[a-zA-Z]*a[a-zA-Z]*\b|--all\b/.test(commitPart);
const diff = git(["diff", "--cached", "-U0", "--no-color", "--diff-filter=ACMR"]) + (all ? git(["diff", "-U0", "--no-color", "--diff-filter=ACMR"]) : "");

const blocks = [];
const warns = [];
let file = "";
let added = [];
const flushFile = () => {
  if (!file || !added.length) return;
  const text = added.join("\n");
  for (const s of findSecrets(text)) (s.level === "block" ? blocks : warns).push(`${s.name} em ${file}`);
  for (const d of findDebug(file, text)) warns.push(`resto de depuração em ${file}: \`${d.text}\``);
};
for (const line of diff.split("\n")) {
  if (line.startsWith("+++ ")) {
    flushFile();
    file = line.slice(4).replace(/^b\//, "");
    added = [];
  } else if (line.startsWith("+") && !line.startsWith("+++")) added.push(line.slice(1));
}
flushFile();

if (blocks.length) {
  decide("deny", `forja bash-guard: commit bloqueado — segredo no diff: ${[...new Set(blocks)].join("; ")}. Remova o valor do arquivo, mova para variável de ambiente ou cofre (skill segredos-config) e, se ele já foi exposto, trate como vazado (rotacionar).`);
}

if (!atLeast("standard")) quit();

const msg = commitPart.match(/(?:-m|--message)[=\s]+(?:"((?:\\.|[^"\\])*)"|'([^']*)')/);
if (msg) {
  let subject = (msg[1] ?? msg[2] ?? "").trim();
  const heredoc = command.match(/<<-?\s*['"]?(\w+)['"]?\s*\n([\s\S]*?)\n\s*\1/);
  if (subject.startsWith("$(") && heredoc) subject = heredoc[2].split("\n").find((l) => l.trim()) || "";
  if (!subject.startsWith("$(")) for (const issue of checkCommitSubject(subject.split("\n")[0])) warns.push(`mensagem de commit ${issue}`);
}

if (!warns.length) quit();
const unique = [...new Set(warns)].slice(0, 12);
const text = `forja bash-guard: ${unique.join("; ")}.`;
if (atLeast("strict")) decide("ask", `${text} Confirme ou corrija antes de commitar.`);
addContext("PreToolUse", `${text} Corrija antes do commit se for engano (git-seguro, segredos-config); se for intencional, siga e diga ao usuário por quê.`);
