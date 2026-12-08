#!/usr/bin/env node
// forja pre-compact (PreCompact: manual, auto). Profile standard.
//
// Before Claude Code compacts the conversation:
//   1. saves a small snapshot of the working state to .forja/compactacao.md (branch, last commits,
//      changed files, active forja changes), so nothing important depends on the summary alone;
//   2. prints compaction instructions (plain stdout becomes extra instructions for the summary)
//      telling the summarizer what must survive: the active change, failing commands, decisions.
// Never blocks compaction. Add .forja/ to .gitignore (the sessao skill does it).

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { stdout } from "node:process";
import { hookEnabled, readInput, quit } from "./lib/runtime.mjs";
import { listChanges, formatChanges } from "../scripts/lib/changes.mjs";
import { findProjectRoot } from "../scripts/lib/stack.mjs";

if (!hookEnabled("pre-compact", "standard")) quit();
const input = (await readInput()) || {};
const root = findProjectRoot(input.cwd || process.cwd());

const instructions = [
  "Ao resumir, preserve sem parafrasear: o objetivo atual do usuário; a mudança forja ativa (nome e tarefa em andamento);",
  "comandos que falharam e a mensagem de erro exata; decisões tomadas e o motivo; arquivos alterados e o que falta neles;",
  "o próximo passo combinado. Descarte explorações que não levaram a nada.",
];

if (root) {
  const git = (args) => {
    const r = spawnSync("git", args, { cwd: root, encoding: "utf8", windowsHide: true });
    return r.status === 0 ? r.stdout.trim() : "";
  };
  const changes = listChanges(root);
  const snapshot = [
    `# Retrato antes da compactação — ${new Date().toISOString()}`,
    "",
    `Gatilho: ${input.trigger || "desconhecido"} · Branch: ${git(["branch", "--show-current"]) || "?"}`,
    "",
    "## Últimos commits",
    "```text",
    git(["log", "--oneline", "-n", "5"]) || "(sem git)",
    "```",
    "## Arquivos alterados (git status)",
    "```text",
    git(["status", "--short"]).split("\n").slice(0, 40).join("\n") || "(nada)",
    "```",
    "## Mudanças forja ativas",
    changes.length ? formatChanges(changes) : "(nenhuma)",
    "",
    "Gerado pelo hook forja pre-compact. Para uma nota completa de sessão use a skill sessao salvar.",
    "",
  ].join("\n");
  try {
    mkdirSync(join(root, ".forja"), { recursive: true });
    writeFileSync(join(root, ".forja", "compactacao.md"), snapshot);
    instructions.push("Um retrato do estado foi salvo em .forja/compactacao.md; mencione esse arquivo no resumo.");
  } catch {}
  if (changes.length) instructions.push(`Mudanças forja ativas: ${changes.map((c) => `${c.name} (${c.done}/${c.total})`).join(", ")}.`);
}

stdout.write(instructions.join(" "));
process.exit(0);
