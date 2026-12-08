#!/usr/bin/env node
// forja router: UserPromptSubmit hook that makes the `diretor` skill fire on its own.
//
// Behaviour (decided by the first matching rule):
//   1. Prompt starts with the word "forja"  -> always: run the diretor in triage mode.
//   2. Prompt is a "/forja:<skill>" command -> the diretor checks that skill is the right one
//                                              and adds the other skills the request needs.
//   3. Anything else, inside a project      -> auto-triage hint (can be switched off).
//
// Env (set in the "env" block of settings.json):
//   FORJA_AUTO=off     only rule 1 and 2 (no hint on ordinary prompts)
//   FORJA_AUTO=prefix  same as off for ordinary prompts; kept as an explicit name
//   FORJA_ROUTER=off   disable this hook completely
//
// The hook only ADDS a short note to the conversation; it never blocks or rewrites the prompt.

import { stdout, env, cwd } from "node:process";
import { existsSync } from "node:fs";
import { dirname, join, parse } from "node:path";
import { hookEnabled, readInput } from "./lib/runtime.mjs";

// FORJA_ROUTER=off is kept for compatibility; FORJA_DISABLED_HOOKS=router and FORJA_HOOKS=off also work.
const mode = (env.FORJA_ROUTER || "on").toLowerCase();
if (mode === "off" || !hookEnabled("router", "minimal")) process.exit(0);

const input = await readInput();
if (!input) process.exit(0);

const prompt = typeof input?.prompt === "string" ? input.prompt.trim() : "";
if (!prompt) process.exit(0);

function emit(text) {
  stdout.write(
    JSON.stringify({
      hookSpecificOutput: { hookEventName: "UserPromptSubmit", additionalContext: text },
    })
  );
  process.exit(0);
}

// Rule 1: the word "forja" at the start (also "forja:" or "forja,").
if (/^forja(?![\w-])[\s:,.-]*/i.test(prompt)) {
  const rest = prompt.replace(/^forja(?![\w-])[\s:,.-]*/i, "").trim();
  emit(
    `forja: the user started the message with "forja". Invoke the forja:diretor skill now (Skill tool) in triage mode and follow it. The request is: ${rest || "(empty: ask what they want)"}. Do not start the work before the triage line is shown.`
  );
}

// Rule 2: an explicit forja slash command.
const slash = prompt.match(/^\/forja:([a-z0-9-]+)/i);
if (slash) {
  const name = slash[1].toLowerCase();
  if (name === "diretor") process.exit(0);
  emit(
    `forja: the user chose the skill "${name}". Before doing the work, use the diretor "route check" (one line): does "${name}" fit this request, and do other forja skills also need to run (for example impact, security, data, docs)? If another skill fits better, say so and use it. If more are needed, run them in the right order. Tell the user which skills you used and why, in one line.`
  );
}

// Rule 3: ordinary prompt, auto-triage.
const auto = (env.FORJA_AUTO || "on").toLowerCase();
if (auto === "off" || auto === "prefix") process.exit(0);

// Skip very short messages ("ok", "sim", "continua") and slash commands of other plugins.
if (prompt.length < 15 || prompt.startsWith("/")) process.exit(0);

// Only inside a project: look for a marker in the working directory or its parents.
const markers = [".git", "package.json", "pyproject.toml", "requirements.txt", "go.mod", "pom.xml", "build.gradle", "build.gradle.kts", "composer.json", "Gemfile", "Cargo.toml", "forja", "docs"];
let dir = input.cwd || cwd();
const root = parse(dir).root;
let inProject = false;
for (let i = 0; i < 6 && dir && dir !== root; i++) {
  if (markers.some((m) => existsSync(join(dir, m)))) {
    inProject = true;
    break;
  }
  dir = dirname(dir);
}
if (!inProject) process.exit(0);

emit(
  "forja auto-triage is on. If this request asks to build, change, fix, review, plan, document, test, secure or release something in this project, invoke the forja:diretor skill in triage mode FIRST (Skill tool); it decides which forja skills to use and runs them. If the message is only a question, chat or a trivial one-line edit, ignore this note. When forja skills are used, say in one line which ones and why."
);
