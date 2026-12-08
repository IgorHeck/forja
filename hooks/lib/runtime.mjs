// Shared runtime for forja hooks: input reading, profile and per-hook switches, output helpers.
//
// Switches (set in the "env" block of settings.json, user or project):
//   FORJA_HOOKS=off                    turn every forja hook off
//   FORJA_HOOK_PROFILE=minimal|standard|strict   (default: standard)
//   FORJA_DISABLED_HOOKS=id,id         turn single hooks off (ids: router, git-guard, bash-guard,
//                                      edit-guard, output-trim, post-edit, session-start, pre-compact,
//                                      suggest-compact, stop-check)
// Each hook declares the lowest profile where it runs; see docs/hooks.md.

import { stdin, stdout, env } from "node:process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

export const PROFILES = { minimal: 1, standard: 2, strict: 3 };
const MAX_INPUT = 1024 * 1024;

export function profile() {
  const p = String(env.FORJA_HOOK_PROFILE || "standard").trim().toLowerCase();
  return PROFILES[p] ? p : "standard";
}

export function atLeast(level) {
  return PROFILES[profile()] >= PROFILES[level];
}

/** True when the hook `id` should run at the current profile. */
export function hookEnabled(id, minProfile = "standard") {
  if (String(env.FORJA_HOOKS || "on").toLowerCase() === "off") return false;
  const disabled = String(env.FORJA_DISABLED_HOOKS || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  if (disabled.includes(id)) return false;
  return atLeast(minProfile);
}

/** Reads the hook JSON from stdin (capped at 1 MB, gives up after 3 s of silence). */
export async function readInput() {
  return new Promise((resolve) => {
    let raw = "";
    let timer = setTimeout(done, 3000);
    function done() {
      clearTimeout(timer);
      try {
        resolve(JSON.parse(raw));
      } catch {
        resolve(null);
      }
    }
    stdin.setEncoding("utf8");
    stdin.on("data", (chunk) => {
      if (raw.length < MAX_INPUT) raw += chunk.slice(0, MAX_INPUT - raw.length);
      clearTimeout(timer);
      timer = setTimeout(done, 3000);
    });
    stdin.on("end", done);
    stdin.on("error", done);
  });
}

export function emit(obj) {
  stdout.write(JSON.stringify(obj));
  process.exit(0);
}

export function quit() {
  process.exit(0);
}

/** PreToolUse decision: "allow" | "deny" | "ask". */
export function decide(decision, reason) {
  emit({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: decision, permissionDecisionReason: reason } });
}

/** Adds context for Claude without blocking (PreToolUse, PostToolUse, UserPromptSubmit, SessionStart, Stop). */
export function addContext(event, text) {
  emit({ hookSpecificOutput: { hookEventName: event, additionalContext: text } });
}

/** A message shown to the user only (does not reach Claude). */
export function tellUser(text) {
  emit({ systemMessage: text });
}

/** Per-machine state folder for counters (kept outside the project). */
export function stateDir() {
  const base = env.CLAUDE_PLUGIN_DATA || join(tmpdir(), "forja-hooks");
  try {
    mkdirSync(base, { recursive: true });
  } catch {}
  return base;
}

/** Splits a shell command on separators so `cd x && git push -f` is still seen. */
export function shellParts(command) {
  return String(command || "")
    .split(/&&|\|\||;|\n|\|/)
    .map((s) => s.trim())
    .filter(Boolean);
}
