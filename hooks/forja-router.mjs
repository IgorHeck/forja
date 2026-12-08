#!/usr/bin/env node
// forja router: UserPromptSubmit hook that makes the `diretor` skill fire on its own.
//
// Behaviour (first matching rule):
//   1. Prompt starts with "forja" (optionally "forja baixo|medio|alto")  -> run the diretor triage.
//   2. Prompt is "/forja:<skill>"                                        -> route check.
//   3. Anything else inside a project                                    -> short auto-triage hint.
// Every note carries the spending level in force (scripts/lib/nivel.mjs), so the director
// sizes the work to it. Notes are kept short: this hook runs on every prompt.
//
// Env (settings.json "env"):
//   FORJA_AUTO=off|prefix   only rules 1 and 2
//   FORJA_ROUTER=off        disable this hook (same as FORJA_DISABLED_HOOKS=router)
//   FORJA_HOOKS=off         disable every forja hook

import { env } from "node:process";
import { hookEnabled, readInput, addContext, quit } from "./lib/runtime.mjs";
import { findProjectRoot } from "../scripts/lib/stack.mjs";
import { resolveLevel, taskLevelFromPrompt } from "../scripts/lib/nivel.mjs";

if ((env.FORJA_ROUTER || "on").toLowerCase() === "off" || !hookEnabled("router", "minimal")) quit();
const input = await readInput();
const prompt = typeof input?.prompt === "string" ? input.prompt.trim() : "";
if (!prompt) quit();

const root = findProjectRoot(input.cwd || process.cwd());
const task = taskLevelFromPrompt(prompt);
const { level, source } = resolveLevel(root, env, task);
const nivel = `nível ${level}${source === "tarefa" ? " (só nesta tarefa)" : ""}`;

// Rule 1: "forja ..." prefix (also "forja alto: ...").
const prefix = /^forja(?![\w-])(?:\s+(?:baixo|m[eé]dio|alto)\b)?[\s:,.-]*/i;
if (prefix.test(prompt)) {
  const rest = prompt.replace(prefix, "").trim();
  addContext("UserPromptSubmit", `forja: invoke forja:diretor (triagem) for: ${rest || "(empty: ask what they want)"} · ${nivel}. Show the triage line first.`);
}

// Rule 2: explicit forja slash command.
const slash = prompt.match(/^\/forja:([a-z0-9-]+)/i);
if (slash) {
  const name = slash[1].toLowerCase();
  if (["diretor", "nivel", "ajuda"].includes(name)) quit();
  addContext("UserPromptSubmit", `forja: route check for "${name}" (diretor rota): fits? companions needed? Say which skills run, in one line · ${nivel}.`);
}

// Rule 3: ordinary prompt, auto-triage hint.
const auto = (env.FORJA_AUTO || "on").toLowerCase();
if (auto === "off" || auto === "prefix" || !root) quit();
if (prompt.length < 15 || prompt.startsWith("/")) quit();

addContext("UserPromptSubmit", `forja: if this asks to build/change/fix/review/plan/test/release, run forja:diretor triagem first; skip for questions and trivial edits · ${nivel}.`);
