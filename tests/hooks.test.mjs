import { test } from "node:test";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { runHook, project, initRepo, git, decision, context } from "./helpers.mjs";

const AWS = "AKIA" + "ABCDEFGHIJKLMNOP"; // split so this file is not itself a secret

test("router: 'forja' prefix asks for the diretor triage", () => {
  const r = runHook("forja-router.mjs", { prompt: "forja adiciona lembrete por WhatsApp", cwd: "." });
  assert.match(context(r), /forja:diretor/);
  assert.match(context(r), /adiciona lembrete por WhatsApp/);
});

test("router: FORJA_ROUTER=off and FORJA_HOOKS=off silence it", () => {
  assert.equal(runHook("forja-router.mjs", { prompt: "forja x" }, { FORJA_ROUTER: "off" }).stdout, "");
  assert.equal(runHook("forja-router.mjs", { prompt: "forja x" }, { FORJA_HOOKS: "off" }).stdout, "");
});

test("router: route check for /forja:<skill>", () => {
  const r = runHook("forja-router.mjs", { prompt: "/forja:tdd cria teste do agendamento", cwd: "." });
  assert.match(context(r), /route check/);
});

test("git-guard: off by default, asks in strict profile", () => {
  const payload = { tool_name: "Bash", tool_input: { command: "git push --force origin main" }, cwd: "." };
  assert.equal(runHook("git-guard.mjs", payload).stdout, "");
  assert.equal(decision(runHook("git-guard.mjs", payload, { FORJA_HOOK_PROFILE: "strict" })), "ask");
  assert.equal(decision(runHook("git-guard.mjs", payload, { FORJA_GIT_GUARD: "on" })), "ask");
  assert.equal(runHook("git-guard.mjs", payload, { FORJA_HOOK_PROFILE: "strict", FORJA_GIT_GUARD: "off" }).stdout, "");
});

test("bash-guard: destructive commands ask, ordinary ones pass", () => {
  assert.equal(decision(runHook("bash-guard.mjs", { tool_name: "Bash", tool_input: { command: "cd /tmp && rm -rf /" } })), "ask");
  assert.equal(decision(runHook("bash-guard.mjs", { tool_name: "Bash", tool_input: { command: 'psql -c "DROP DATABASE clinica"' } })), "ask");
  assert.equal(decision(runHook("bash-guard.mjs", { tool_name: "Bash", tool_input: { command: "terraform destroy" } })), "ask");
  assert.equal(runHook("bash-guard.mjs", { tool_name: "Bash", tool_input: { command: "rm -rf ./build && npm test" } }).stdout, "");
  assert.equal(runHook("bash-guard.mjs", { tool_name: "Bash", tool_input: { command: "DELETE FROM x WHERE id = 1" } }).stdout, "");
});

test("bash-guard: commit with a staged secret is denied", () => {
  const dir = project({ "src/config.ts": `export const key = "${AWS}";\n` });
  initRepo(dir);
  git(dir, "add", ".");
  const r = runHook("bash-guard.mjs", { tool_name: "Bash", tool_input: { command: 'git commit -m "feat: config"' }, cwd: dir });
  assert.equal(decision(r), "deny");
  assert.match(r.json.hookSpecificOutput.permissionDecisionReason, /AWS access key/);
});

test("bash-guard: debug leftovers and non-conventional subject only warn (standard) and ask (strict)", () => {
  const dir = project({ "src/agenda.service.ts": "export function f() {\n  console.log('x');\n}\n" });
  initRepo(dir);
  git(dir, "add", ".");
  const payload = { tool_name: "Bash", tool_input: { command: 'git commit -m "ajusta agenda"' }, cwd: dir };
  const std = runHook("bash-guard.mjs", payload);
  assert.equal(decision(std), undefined);
  assert.match(context(std), /depuração/);
  assert.match(context(std), /Conventional Commits/);
  assert.equal(decision(runHook("bash-guard.mjs", payload, { FORJA_HOOK_PROFILE: "strict" })), "ask");
  assert.equal(runHook("bash-guard.mjs", payload, { FORJA_HOOK_PROFILE: "minimal" }).stdout, "");
});

test("edit-guard: secret in content is denied, placeholder is not", () => {
  const deny = runHook("edit-guard.mjs", { tool_name: "Write", tool_input: { file_path: "src/a.ts", content: `const k = "${AWS}";` }, cwd: "." });
  assert.equal(decision(deny), "deny");
  const ok = runHook("edit-guard.mjs", { tool_name: "Write", tool_input: { file_path: "src/a.ts", content: 'const password = process.env.DB_PASSWORD;\nconst senha = "changeme";' }, cwd: "." });
  assert.equal(decision(ok), undefined);
});

test("edit-guard: real .env asks, .env.example passes", () => {
  assert.equal(decision(runHook("edit-guard.mjs", { tool_name: "Write", tool_input: { file_path: ".env", content: "A=1" }, cwd: "." })), "ask");
  assert.equal(runHook("edit-guard.mjs", { tool_name: "Write", tool_input: { file_path: ".env.example", content: "A=" }, cwd: "." }).stdout, "");
});

test("edit-guard: editing an existing lint config asks; creating one passes", () => {
  const dir = project({ ".eslintrc.json": "{}" });
  assert.equal(decision(runHook("edit-guard.mjs", { tool_name: "Edit", tool_input: { file_path: join(dir, ".eslintrc.json"), new_string: "{}" }, cwd: dir })), "ask");
  assert.equal(runHook("edit-guard.mjs", { tool_name: "Write", tool_input: { file_path: join(dir, "checkstyle.xml"), content: "<x/>" }, cwd: dir }).stdout, "");
});

test("post-edit: flags debug leftovers in app code but not in tests or scripts", () => {
  const app = runHook("post-edit.mjs", { tool_name: "Edit", tool_input: { file_path: "src/main/java/br/x/AgendaService.java", new_string: "e.printStackTrace();" }, cwd: "." });
  assert.match(context(app), /printStackTrace/);
  const testFile = runHook("post-edit.mjs", { tool_name: "Edit", tool_input: { file_path: "src/agenda.test.ts", new_string: "console.log(x)" }, cwd: "." });
  assert.equal(testFile.stdout, "");
  const script = runHook("post-edit.mjs", { tool_name: "Edit", tool_input: { file_path: "scripts/build.mjs", new_string: "console.log(x)" }, cwd: "." });
  assert.equal(script.stdout, "");
});

test("session-start: reports active changes and missing rules", () => {
  const dir = project({
    "package.json": JSON.stringify({ dependencies: { "@angular/core": "^19.0.0" } }),
    "forja/changes/add-lembrete/proposal.md": "# Proposta\nRigor: padrao\n",
    "forja/changes/add-lembrete/tasks.md": "## 1. X\n- [x] 1.1 a\n- [ ] 1.2 b\n",
  });
  initRepo(dir);
  const r = runHook("session-start.mjs", { cwd: dir, source: "startup" });
  const text = context(r);
  assert.match(text, /add-lembrete — 1\/2 tarefas/);
  assert.match(text, /angular/);
  assert.match(text, /regras instalar/);
});

test("pre-compact: writes the snapshot and prints instructions", () => {
  const dir = project({ "package.json": "{}" });
  initRepo(dir);
  const r = runHook("pre-compact.mjs", { cwd: dir, trigger: "auto" });
  assert.match(r.stdout, /preserve/);
  assert.match(r.stdout, /compactacao\.md/);
});

test("suggest-compact: reminds at the threshold only", () => {
  const env = { FORJA_COMPACT_AT: "10", FORJA_COMPACT_EVERY: "10", CLAUDE_PLUGIN_DATA: project({}) };
  const outs = [];
  for (let i = 0; i < 20; i++) outs.push(runHook("suggest-compact.mjs", { session_id: "s1", tool_name: "Read" }, env).stdout);
  const hits = outs.map((o, i) => (o ? i + 1 : 0)).filter(Boolean);
  assert.deepEqual(hits, [10, 20]);
});

test("stop-check: tells the user once about added debug code; honours stop_hook_active", () => {
  const dir = project({ "src/a.ts": "export const a = 1;\n" });
  initRepo(dir);
  git(dir, "add", ".");
  git(dir, "commit", "-q", "-m", "chore: init");
  writeFileSync(join(dir, "src/a.ts"), "export const a = 1;\nconsole.log(a);\n");
  const env = { CLAUDE_PLUGIN_DATA: project({}) };
  const first = runHook("stop-check.mjs", { cwd: dir, session_id: "s", stop_hook_active: false }, env);
  assert.match(first.json?.systemMessage || "", /depuração/);
  const second = runHook("stop-check.mjs", { cwd: dir, session_id: "s", stop_hook_active: false }, env);
  assert.equal(second.stdout, "");
  assert.equal(runHook("stop-check.mjs", { cwd: dir, session_id: "t", stop_hook_active: true }, env).stdout, "");
  const strict = runHook("stop-check.mjs", { cwd: dir, session_id: "u", stop_hook_active: false }, { ...env, FORJA_HOOK_PROFILE: "strict" });
  assert.equal(strict.json?.decision, "block");
});

test("FORJA_DISABLED_HOOKS turns single hooks off", () => {
  const r = runHook("bash-guard.mjs", { tool_name: "Bash", tool_input: { command: "rm -rf /" } }, { FORJA_DISABLED_HOOKS: "edit-guard, bash-guard" });
  assert.equal(r.stdout, "");
});
