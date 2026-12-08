import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, appendFileSync } from "node:fs";
import { join } from "node:path";
import { runScript, project } from "./helpers.mjs";

const javaAngular = () =>
  project({
    "backend/pom.xml": "<project><parent><artifactId>spring-boot-starter-parent</artifactId></parent></project>",
    "frontend/package.json": JSON.stringify({ scripts: { build: "ng build", test: "ng test" }, dependencies: { "@angular/core": "^19.0.0" } }),
    "frontend/tsconfig.json": "{}",
  });

test("forja-regras: installs detected sets, preserves edits on update, removes", () => {
  const dir = javaAngular();
  const install = runScript("scripts/forja-regras.mjs", ["instalar", "--projeto", dir]);
  assert.equal(install.code, 0, install.stderr);
  const base = join(dir, ".claude", "rules", "forja");
  for (const f of ["common/security.md", "java/patterns.md", "angular/testing.md", "typescript/coding-style.md"]) assert.ok(existsSync(join(base, f)), f);
  assert.ok(!existsSync(join(base, "python")));
  const manifest = JSON.parse(readFileSync(join(base, ".forja-regras.json"), "utf8"));
  assert.ok(manifest.sets.includes("java") && manifest.sets.includes("angular"));

  appendFileSync(join(base, "java", "testing.md"), "\n- regra do projeto\n");
  const update = runScript("scripts/forja-regras.mjs", ["atualizar", "--projeto", dir]);
  assert.match(update.stdout, /preservados \(editados por você\): 1/);
  assert.match(readFileSync(join(base, "java", "testing.md"), "utf8"), /regra do projeto/);

  const status = runScript("scripts/forja-regras.mjs", ["status", "--projeto", dir, "--json"]);
  assert.deepEqual(JSON.parse(status.stdout).modified, ["java/testing.md"]);

  runScript("scripts/forja-regras.mjs", ["remover", "angular", "--projeto", dir]);
  assert.ok(!existsSync(join(base, "angular")));
  runScript("scripts/forja-regras.mjs", ["remover", "--projeto", dir, "--forcar"]);
  assert.ok(!existsSync(base));
});

test("forja-regras: unknown set fails clearly", () => {
  const r = runScript("scripts/forja-regras.mjs", ["instalar", "cobol", "--projeto", project({})]);
  assert.equal(r.code, 2);
  assert.match(r.stderr, /desconhecido/);
});

test("forja-check --simular: plans commands per module without running them", () => {
  const r = runScript("scripts/forja-check.mjs", ["--projeto", javaAngular(), "--simular", "--json"]);
  const out = JSON.parse(r.stdout);
  assert.equal(out.overall, "SIMULAÇÃO");
  const cmds = out.results.map((x) => `${x.phase}:${x.module || "-"}:${x.command}`);
  assert.ok(cmds.some((c) => /^build:backend:mvn/.test(c)));
  assert.ok(cmds.some((c) => /^testes:frontend:npm run test -- --watch=false/.test(c)));
  assert.ok(cmds.some((c) => /^tipos:backend:\(compilador no build\)/.test(c)));
});

test("forja-check: phases without commands are NÃO VERIFICADO, never PASSOU", () => {
  const r = runScript("scripts/forja-check.mjs", ["--projeto", project({ "README.md": "x" }), "--fases", "build,testes", "--json"]);
  const out = JSON.parse(r.stdout);
  assert.ok(out.results.every((x) => x.status === "NÃO VERIFICADO"));
  assert.equal(out.overall, "PASSOU PARCIAL");
});

test("forja-status and forja-doctor run", () => {
  const dir = project({ "package.json": "{}", "forja/changes/x/tasks.md": "- [ ] a" });
  assert.match(runScript("scripts/forja-status.mjs", ["--projeto", dir]).stdout, /\| x \| 0\/1/);
  const doc = runScript("scripts/forja-doctor.mjs", ["--projeto", dir, "--json"]);
  assert.ok(JSON.parse(doc.stdout).some((c) => c.area === "regras"));
});

test("repository validator passes", () => {
  const r = runScript("scripts/ci/validate.mjs");
  assert.equal(r.code, 0, r.stdout);
});
