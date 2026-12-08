import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { resolveLevel, taskLevelFromPrompt, normalizeLevel } from "../scripts/lib/nivel.mjs";
import { runHook, runScript, project, context } from "./helpers.mjs";

test("nivel: default is medio; precedence task > session > personal > project > env", () => {
  const dir = project({ "package.json": "{}" });
  assert.equal(resolveLevel(dir, {}).level, "medio");
  assert.equal(resolveLevel(dir, { FORJA_NIVEL: "alto" }).source, "usuário (FORJA_NIVEL)");
  mkdirSync(join(dir, "forja"), { recursive: true });
  writeFileSync(join(dir, "forja", "config.yaml"), "language: pt-BR\nnivel: baixo\n");
  assert.deepEqual([resolveLevel(dir, { FORJA_NIVEL: "alto" }).level, resolveLevel(dir, {}).source], ["baixo", "projeto"]);
  mkdirSync(join(dir, ".forja"), { recursive: true });
  writeFileSync(join(dir, ".forja", "nivel"), "alto\n");
  assert.equal(resolveLevel(dir, {}).source, "pessoal");
  writeFileSync(join(dir, ".forja", "nivel-sessao"), "medio\n");
  assert.equal(resolveLevel(dir, {}).level, "medio");
  assert.deepEqual([resolveLevel(dir, {}, "baixo").level, resolveLevel(dir, {}, "baixo").source], ["baixo", "tarefa"]);
});

test("nivel: task level from prompt text", () => {
  assert.equal(taskLevelFromPrompt("forja alto: revisa pagamentos"), "alto");
  assert.equal(taskLevelFromPrompt("forja médio corrige o filtro"), "medio");
  assert.equal(taskLevelFromPrompt("capricha nessa refatoração"), "alto");
  assert.equal(taskLevelFromPrompt("faz no barato esse ajuste"), "baixo");
  assert.equal(taskLevelFromPrompt("forja adiciona filtro"), null);
  assert.equal(normalizeLevel("Médio"), "medio");
  assert.equal(normalizeLevel("x"), null);
});

test("forja-nivel: sets project, personal and session levels", () => {
  const dir = project({ "package.json": "{}", "forja/config.yaml": "language: pt-BR\n" });
  runScript("scripts/forja-nivel.mjs", ["definir", "baixo", "--projeto-dir", dir]);
  assert.match(readFileSync(join(dir, "forja", "config.yaml"), "utf8"), /^nivel: baixo/m);
  assert.match(readFileSync(join(dir, "forja", "config.yaml"), "utf8"), /language: pt-BR/);
  runScript("scripts/forja-nivel.mjs", ["definir", "alto", "--sessao", "--projeto-dir", dir]);
  assert.equal(JSON.parse(runScript("scripts/forja-nivel.mjs", ["--json", "--projeto-dir", dir]).stdout).level, "alto");
  runScript("scripts/forja-nivel.mjs", ["limpar", "--sessao", "--projeto-dir", dir]);
  assert.equal(JSON.parse(runScript("scripts/forja-nivel.mjs", ["--json", "--projeto-dir", dir]).stdout).level, "baixo");
  assert.equal(runScript("scripts/forja-nivel.mjs", ["definir", "turbo", "--projeto-dir", dir]).code, 2);
});

test("forja-nivel: creates a minimal config when forja/ does not exist", () => {
  const dir = project({ "package.json": "{}" });
  runScript("scripts/forja-nivel.mjs", ["definir", "alto", "--projeto-dir", dir]);
  assert.match(readFileSync(join(dir, "forja", "config.yaml"), "utf8"), /nivel: alto/);
});

test("session-start: announces the level and drops a session level on a new conversation", () => {
  const dir = project({ "package.json": "{}", "forja/config.yaml": "nivel: baixo\n", ".forja/nivel-sessao": "alto\n" });
  const resumed = runHook("session-start.mjs", { cwd: dir, source: "resume" });
  assert.match(context(resumed), /Nível de gasto alto \(sessão\)/);
  const fresh = runHook("session-start.mjs", { cwd: dir, source: "startup" });
  assert.match(context(fresh), /Nível de gasto baixo \(projeto\)/);
  assert.ok(!existsSync(join(dir, ".forja", "nivel-sessao")));
});

test("router: carries the level and the per-task override", () => {
  const dir = project({ "package.json": "{}", "forja/config.yaml": "nivel: baixo\n" });
  assert.match(context(runHook("forja-router.mjs", { prompt: "forja adiciona filtro de data", cwd: dir })), /nível baixo/);
  const task = context(runHook("forja-router.mjs", { prompt: "forja alto: revisa a migração de pagamentos", cwd: dir }));
  assert.match(task, /nível alto \(só nesta tarefa\)/);
  assert.match(task, /revisa a migração de pagamentos/);
});

test("output-trim: trims test/build commands by level, keeps exit code, skips others", () => {
  const dir = project({ "package.json": "{}", "forja/config.yaml": "nivel: baixo\n" });
  const r = runHook("output-trim.mjs", { tool_name: "Bash", tool_input: { command: "./mvnw -B test" }, cwd: dir });
  assert.equal(r.json.hookSpecificOutput.updatedInput.command, "set -o pipefail; ( ./mvnw -B test ) 2>&1 | tail -n 40");
  const chain = runHook("output-trim.mjs", { tool_name: "Bash", tool_input: { command: "cd frontend && npm run test" }, cwd: "." });
  assert.match(chain.json.hookSpecificOutput.updatedInput.command, /tail -n 80$/);
  for (const command of ["npm test | grep FAIL", "npm run dev", "ls -la", "git status", "npm run build > build.log", "ng serve"]) {
    assert.equal(runHook("output-trim.mjs", { tool_name: "Bash", tool_input: { command }, cwd: "." }).stdout, "", command);
  }
  assert.equal(runHook("output-trim.mjs", { tool_name: "Bash", tool_input: { command: "npm test" } }, { FORJA_DISABLED_HOOKS: "output-trim" }).stdout, "");
});

test("forja-custo: fixed cost stays within budget", () => {
  const r = JSON.parse(runScript("scripts/forja-custo.mjs", ["--json"]).stdout);
  assert.ok(r.fixedTokensApprox < 8000, `fixed cost ${r.fixedTokensApprox} tokens`);
  assert.ok(r.skills.commandOnly >= 10);
});
