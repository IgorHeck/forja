#!/usr/bin/env node
// forja stop-check (Stop). Profile standard.
//
// When Claude finishes a reply, looks at the lines ADDED in the working tree (git diff -U0,
// tracked and staged files) for debug leftovers and high-confidence secrets.
//   standard · tells the user (systemMessage) — Claude is not interrupted
//   strict   · blocks the stop once so Claude cleans up (never loops: stop_hook_active is honoured)

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { hookEnabled, atLeast, readInput, emit, quit, stateDir } from "./lib/runtime.mjs";
import { findSecrets, findDebug } from "../scripts/lib/patterns.mjs";
import { findProjectRoot } from "../scripts/lib/stack.mjs";

if (!hookEnabled("stop-check", "standard")) quit();
const input = await readInput();
if (!input || input.stop_hook_active) quit();
const root = findProjectRoot(input.cwd || process.cwd());
if (!root) quit();

const r = spawnSync("git", ["diff", "HEAD", "-U0", "--no-color", "--diff-filter=ACMR"], { cwd: root, encoding: "utf8", maxBuffer: 16 * 1024 * 1024, windowsHide: true });
if (r.status !== 0 || !r.stdout) quit();

const findings = [];
let file = "";
let added = [];
const flush = () => {
  if (!file || !added.length) return;
  const text = added.join("\n");
  for (const s of findSecrets(text)) if (s.level === "block") findings.push(`${s.name} em ${file}`);
  for (const d of findDebug(file, text)) findings.push(`depuração em ${file}: ${d.text}`);
};
for (const line of r.stdout.split("\n")) {
  if (line.startsWith("+++ ")) {
    flush();
    file = line.slice(4).replace(/^b\//, "");
    added = [];
  } else if (line.startsWith("+") && !line.startsWith("+++")) added.push(line.slice(1));
}
flush();
if (!findings.length) quit();

const list = [...new Set(findings)].slice(0, 8);

// Say it once per distinct set of findings, not on every reply.
const seenFile = join(stateDir(), `stop-${String(input.session_id || "x").replace(/[^\w-]/g, "")}.txt`);
const signature = list.join("|");
try {
  if (existsSync(seenFile) && readFileSync(seenFile, "utf8") === signature) quit();
  writeFileSync(seenFile, signature);
} catch {}

if (atLeast("strict")) {
  emit({ decision: "block", reason: `forja stop-check: antes de encerrar, remova o que entrou por engano no código alterado: ${list.join("; ")}. Se algum item for intencional, diga ao usuário por quê.` });
}
emit({ systemMessage: `forja: o código alterado tem ${list.length} item(ns) a revisar antes do commit — ${list.join("; ")}` });
