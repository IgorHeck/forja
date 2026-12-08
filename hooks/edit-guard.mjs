#!/usr/bin/env node
// forja edit-guard (PreToolUse: Write, Edit, MultiEdit). ON by default.
//
//   minimal  · new content with a high-confidence secret (private key, cloud/API token) → deny
//            · writing a real .env file (not .env.example) → ask
//   standard · editing an EXISTING linter/formatter/static-analysis config → ask
//              (the classic way to make a check pass is to weaken the check; fix the code instead)
//            · generic hardcoded credential, hand-edited lockfile, hand-edited forja/specs/,
//              editing installed forja rules → note for Claude
//   strict   · the notes above ask for confirmation instead

import { existsSync } from "node:fs";
import { isAbsolute, join, relative } from "node:path";
import { hookEnabled, atLeast, readInput, decide, addContext, quit } from "./lib/runtime.mjs";
import { findSecrets, isProtectedConfig, isLockfile, isRealEnvFile } from "../scripts/lib/patterns.mjs";

if (!hookEnabled("edit-guard", "minimal")) quit();
const input = await readInput();
if (!input) quit();
const ti = input.tool_input || {};
const filePath = ti.file_path || ti.notebook_path || "";
if (!filePath) quit();
const cwd = input.cwd || process.cwd();
const abs = isAbsolute(filePath) ? filePath : join(cwd, filePath);
const rel = relative(cwd, abs).replace(/\\/g, "/");

const newText = [ti.content, ti.new_string, ...(Array.isArray(ti.edits) ? ti.edits.map((e) => e?.new_string) : [])]
  .filter((t) => typeof t === "string")
  .join("\n");

// 1. Secrets in what is being written.
const secrets = findSecrets(newText);
const hard = secrets.filter((s) => s.level === "block");
if (hard.length && !isRealEnvFile(abs)) {
  decide("deny", `forja edit-guard: o conteúdo para ${rel} contém ${[...new Set(hard.map((s) => s.name))].join(", ")}. Não grave segredos no código: use variável de ambiente ou cofre (skill segredos-config) e referencie pelo nome.`);
}

// 2. Real .env files hold live credentials.
if (isRealEnvFile(abs)) {
  decide("ask", `forja edit-guard: ${rel} é um arquivo de ambiente real (credenciais). Confirme com o usuário; confira que está no .gitignore. Para documentar variáveis, use .env.example sem valores.`);
}

if (!atLeast("standard")) quit();

// 3. Weakening a check instead of fixing the code.
if (isProtectedConfig(abs) && existsSync(abs)) {
  decide("ask", `forja edit-guard: ${rel} é configuração de lint/formatação/análise estática. Alterá-la para um erro sumir esconde o problema. Corrija o código; só altere a regra se o usuário pediu, mostrando a mudança e o motivo.`);
}

const notes = [];
if (secrets.some((s) => s.level === "warn")) notes.push(`possível credencial fixa no conteúdo de ${rel} (confira se é placeholder)`);
if (isLockfile(abs)) notes.push(`${rel} é lockfile: não edite à mão; rode o gerenciador de pacotes (npm/pnpm/yarn/mvn/pip/go) para regenerá-lo`);
if (/^forja\/specs\//.test(rel)) notes.push(`${rel} é spec consolidada: mudanças entram por uma mudança (forja/changes/<nome>/specs) e são aplicadas pelo arquivar`);
if (/^\.claude\/rules\/forja\//.test(rel)) notes.push(`${rel} é regra instalada pela forja: será marcada como modificada; para regras do projeto prefira .claude/rules/projeto/`);

if (!notes.length) quit();
const text = `forja edit-guard: ${notes.join("; ")}.`;
if (atLeast("strict")) decide("ask", text);
addContext("PreToolUse", text);
