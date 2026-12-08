#!/usr/bin/env node
// forja session-start (SessionStart: startup, resume, clear, compact). Profile minimal.
//
// Inside a project, adds a short note (max ~1000 chars):
//   · the spending level in force and what it allows (always: it must survive new conversations)
//   · active forja changes and their task progress (forja/changes/)
//   · a saved session note to resume (.forja/sessao.md, skill sessao)
//   · the detected stack and missing forja rule sets (skill regras) — only when rules are missing
// A session-only level (.forja/nivel-sessao) is dropped on a NEW conversation (startup, clear).
// Off: FORJA_DISABLED_HOOKS=session-start (or FORJA_HOOKS=off).

import { existsSync, readFileSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import { hookEnabled, readInput, addContext, quit } from "./lib/runtime.mjs";
import { listChanges, formatChanges } from "../scripts/lib/changes.mjs";
import { detectStack, ruleSetsFor, findProjectRoot } from "../scripts/lib/stack.mjs";
import { resolveLevel } from "../scripts/lib/nivel.mjs";

if (!hookEnabled("session-start", "minimal")) quit();
const input = (await readInput()) || {};
const root = findProjectRoot(input.cwd || process.cwd());
if (!root) quit();

if (["startup", "clear"].includes(input.source)) rmSync(join(root, ".forja", "nivel-sessao"), { force: true });

const { level, source, info } = resolveLevel(root);
const lines = [`Nível de gasto ${level} (${source}) — ${info.line}. Mudar: /forja:nivel; numa tarefa: "forja alto: ...".`];

const changes = listChanges(root);
if (changes.length) {
  lines.push(`Mudanças em andamento: ${changes.length} (continuar: "forja continua").`);
  lines.push(formatChanges(changes.slice(0, 3)));
}

const note = join(root, ".forja", "sessao.md");
if (existsSync(note) && input.source !== "compact") {
  const age = Math.round((Date.now() - statSync(note).mtimeMs) / 36e5);
  lines.push(`Nota de sessão salva há ~${age} h: se o usuário quiser continuar, skill sessao retomar.`);
}
if (input.source === "compact" && existsSync(join(root, ".forja", "compactacao.md"))) {
  lines.push("Contexto compactado; retrato anterior em .forja/compactacao.md.");
}

const stack = detectStack(root);
if (stack.languages.length) {
  const installed = new Set();
  for (const base of [join(root, ".claude", "rules", "forja"), join(homedir(), ".claude", "rules", "forja")]) {
    try {
      for (const s of JSON.parse(readFileSync(join(base, ".forja-regras.json"), "utf8")).sets || []) installed.add(s);
    } catch {}
  }
  const missing = ruleSetsFor(stack).filter((s) => !installed.has(s));
  if (missing.length) lines.push(`Stack ${stack.languages.join(", ")}: faltam regras ${missing.join(", ")}; sugira uma vez /forja:regras instalar.`);
}

let text = `forja: ${lines.join("\n")}`;
if (text.length > 1000) text = `${text.slice(0, 990)}…`;
addContext("SessionStart", text);
