#!/usr/bin/env node
// forja session-start (SessionStart: startup, resume, clear, compact). Profile minimal.
//
// Inside a project, adds a short note (max ~1500 chars) so a fresh session knows:
//   · active forja changes and their task progress (forja/changes/)
//   · a saved session note to resume (.forja/sessao.md, skill sessao)
//   · the detected stack and whether forja rules for it are installed (skill regras)
// Silent outside projects and when there is nothing useful to say.
// Off: FORJA_DISABLED_HOOKS=session-start (or FORJA_HOOKS=off).

import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import { hookEnabled, readInput, addContext, quit } from "./lib/runtime.mjs";
import { listChanges, formatChanges } from "../scripts/lib/changes.mjs";
import { detectStack, ruleSetsFor, findProjectRoot } from "../scripts/lib/stack.mjs";

if (!hookEnabled("session-start", "minimal")) quit();
const input = (await readInput()) || {};
const root = findProjectRoot(input.cwd || process.cwd());
if (!root) quit();

const lines = [];

const changes = listChanges(root);
if (changes.length) {
  lines.push(`Mudanças forja em andamento (${changes.length}):`);
  lines.push(formatChanges(changes.slice(0, 5)));
  if (changes.length > 5) lines.push(`- ... e mais ${changes.length - 5} (skill mudanca status)`);
  lines.push('Para seguir: "forja continua" (aplicar) ou /forja:mudanca status.');
}

const note = join(root, ".forja", "sessao.md");
if (existsSync(note)) {
  const age = Math.round((Date.now() - statSync(note).mtimeMs) / 36e5);
  const first = readFileSync(note, "utf8").split("\n").find((l) => l.trim()) || "";
  lines.push(`Há uma nota de sessão salva há ~${age} h (${first.replace(/^#\s*/, "").slice(0, 80)}). Se o usuário quiser continuar, use a skill sessao retomar.`);
}

const auto = join(root, ".forja", "compactacao.md");
if (input.source === "compact" && existsSync(auto)) {
  lines.push("O contexto acabou de ser compactado; o retrato salvo antes está em .forja/compactacao.md (leia se faltar contexto).");
}

const stack = detectStack(root);
if (stack.languages.length) {
  const wanted = ruleSetsFor(stack);
  const installed = new Set();
  for (const base of [join(root, ".claude", "rules", "forja"), join(homedir(), ".claude", "rules", "forja")]) {
    const manifest = join(base, ".forja-regras.json");
    if (!existsSync(manifest)) continue;
    try {
      for (const s of JSON.parse(readFileSync(manifest, "utf8")).sets || []) installed.add(s);
    } catch {}
  }
  const missing = wanted.filter((s) => !installed.has(s));
  const fw = stack.frameworks.filter((f) => ["angular", "react", "vue", "nextjs", "spring-boot", "quarkus", "nestjs", "django", "fastapi", "aspnetcore", "laravel"].includes(f));
  lines.push(`Stack detectada: ${stack.languages.join(", ")}${fw.length ? ` (${fw.join(", ")})` : ""}.`);
  if (missing.length && installed.size === 0) {
    lines.push(`Regras forja não instaladas neste projeto. Se o usuário for codar aqui, sugira uma vez: /forja:regras instalar (conjuntos: ${wanted.join(", ")}).`);
  } else if (missing.length) {
    lines.push(`Regras forja instaladas, faltando: ${missing.join(", ")} (/forja:regras instalar ${missing.join(" ")}).`);
  }
}

if (!lines.length) quit();
let text = `forja (início de sessão):\n${lines.join("\n")}`;
if (text.length > 1500) text = `${text.slice(0, 1480)}\n...`;
addContext("SessionStart", text);
