import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Runs a hook script with a JSON payload on stdin and a clean forja environment. */
export function runHook(name, payload, env = {}) {
  const clean = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("FORJA_")));
  const r = spawnSync(process.execPath, [join(ROOT, "hooks", name)], {
    input: JSON.stringify(payload),
    encoding: "utf8",
    env: { ...clean, CLAUDE_PLUGIN_DATA: tempDir("forja-state-"), ...env },
  });
  let json = null;
  try {
    json = r.stdout ? JSON.parse(r.stdout) : null;
  } catch {}
  return { code: r.status, stdout: r.stdout, stderr: r.stderr, json };
}

export function runScript(rel, args = [], opts = {}) {
  const r = spawnSync(process.execPath, [join(ROOT, rel), ...args], { encoding: "utf8", ...opts });
  return { code: r.status, stdout: r.stdout, stderr: r.stderr };
}

export function tempDir(prefix = "forja-test-") {
  return mkdtempSync(join(tmpdir(), prefix));
}

/** Creates files from a { "path": "content" } map inside a new temp dir. */
export function project(files) {
  const dir = tempDir();
  for (const [p, content] of Object.entries(files)) {
    const full = join(dir, p);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, content);
  }
  return dir;
}

export function git(dir, ...args) {
  return spawnSync("git", args, { cwd: dir, encoding: "utf8" });
}

export function initRepo(dir) {
  git(dir, "init", "-q");
  git(dir, "config", "user.email", "test@example.com");
  git(dir, "config", "user.name", "Test");
  git(dir, "config", "commit.gpgsign", "false");
}

export const decision = (res) => res.json?.hookSpecificOutput?.permissionDecision;
export const context = (res) => res.json?.hookSpecificOutput?.additionalContext || "";
