#!/usr/bin/env node
// forja-check: the verification loop of the `verificar` skill, as a script.
// Detects the stack of each module (root and first-level folders) and runs, in order:
//   build → tipos → lint → testes → segredos → depuração → diff
// with the project's own commands (npm/pnpm/yarn scripts, Maven/Gradle wrappers, pytest, go,
// dotnet, composer). A phase with no command is NÃO VERIFICADO, never PASSOU.
//
// Uso: node scripts/forja-check.mjs [--projeto <dir>] [--fases build,testes] [--simular]
//                                   [--json] [--continuar] [--cobertura]
//   --simular    só mostra os comandos que rodaria
//   --continuar  não para na primeira fase vermelha
//   --cobertura  roda os testes com cobertura quando o projeto tem como
// Saída: relatório em português (tabela), código 1 se alguma fase FALHOU.

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { detectStack, findProjectRoot } from "./lib/stack.mjs";
import { findSecrets, findDebug } from "./lib/patterns.mjs";

const args = process.argv.slice(2);
const flag = (f) => args.includes(f);
const opt = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const root = opt("--projeto") || findProjectRoot(process.cwd()) || process.cwd();
const only = opt("--fases")?.split(",").map((s) => s.trim());
const dry = flag("--simular");
const asJson = flag("--json");
const keepGoing = flag("--continuar");
const coverage = flag("--cobertura");
const isWin = process.platform === "win32";

const PHASES = ["build", "tipos", "lint", "testes", "segredos", "depuracao", "diff"];
const wants = (p) => !only || only.includes(p);

/** Commands per phase for one module. Each entry: { phase, cmd, cwd, label }. */
function commandsFor(mod) {
  const c = [];
  const L = new Set(mod.languages);
  const F = new Set(mod.frameworks);
  const t = mod.tools || {};
  const at = (phase, cmd) => c.push({ phase, cmd, cwd: mod.path, label: mod.dir });

  if (L.has("typescript") || L.has("javascript")) {
    const s = t.scripts || {};
    const pm = t.packageManager || "npm";
    const run = (name) => (pm === "npm" ? `npm run ${name}` : `${pm} run ${name}`);
    const hasScript = (...names) => names.find((n) => s[n]);
    const b = hasScript("build");
    if (b) at("build", run(b));
    const ty = hasScript("typecheck", "type-check", "check-types", "tsc");
    if (ty) at("tipos", run(ty));
    else if (L.has("typescript") && existsSync(join(mod.path, "tsconfig.json")) && !F.has("angular")) at("tipos", "npx --no-install tsc --noEmit");
    else if (F.has("angular") && b) c.push({ phase: "tipos", covered: "build", cwd: mod.path, label: mod.dir });
    const l = hasScript("lint");
    if (l) at("lint", run(l));
    const te = coverage ? hasScript("test:coverage", "coverage", "test:cov") || hasScript("test") : hasScript("test", "test:unit");
    if (te && !/no test specified/.test(s[te])) {
      let cmd = run(te);
      if (/\bng test\b/.test(s[te])) cmd += `${pm === "npm" ? " --" : ""} --watch=false${coverage ? " --code-coverage" : ""}`;
      else if (/\bvitest\b/.test(s[te]) && !/\brun\b/.test(s[te])) cmd += `${pm === "npm" ? " --" : ""} --run${coverage ? " --coverage" : ""}`;
      else if (/\bjest\b/.test(s[te]) && coverage) cmd += `${pm === "npm" ? " --" : ""} --coverage`;
      at("testes", cmd);
    }
  }

  if (L.has("java") || L.has("kotlin")) {
    c.push({ phase: "tipos", covered: "build", cwd: mod.path, label: mod.dir });
    if (t.buildTool === "maven") {
      const mvn = existsSync(join(mod.path, isWin ? "mvnw.cmd" : "mvnw")) ? (isWin ? "mvnw.cmd" : "./mvnw") : "mvn";
      at("build", `${mvn} -B -q -DskipTests compile`);
      if (F.has("checkstyle") || F.has("spotbugs")) at("lint", `${mvn} -B -q -DskipTests verify`);
      at("testes", `${mvn} -B -q ${coverage && F.has("jacoco") ? "verify" : "test"}`);
    } else if (t.buildTool === "gradle") {
      const gw = existsSync(join(mod.path, isWin ? "gradlew.bat" : "gradlew")) ? (isWin ? "gradlew.bat" : "./gradlew") : "gradle";
      at("build", `${gw} -q assemble`);
      at("lint", `${gw} -q check -x test`);
      at("testes", `${gw} -q test${coverage && F.has("jacoco") ? " jacocoTestReport" : ""}`);
    }
  }

  if (L.has("python")) {
    const py = isWin ? "python" : "python3";
    if (F.has("mypy")) at("tipos", `${py} -m mypy .`);
    if (F.has("ruff")) at("lint", "ruff check .");
    if (F.has("pytest")) at("testes", `${py} -m pytest -q${coverage ? " --cov --cov-report=term-missing" : ""}`);
  }

  if (L.has("golang")) {
    at("build", "go build ./...");
    at("tipos", "go vet ./...");
    if (F.has("golangci-lint")) at("lint", "golangci-lint run");
    at("testes", `go test ./...${coverage ? " -cover" : ""}`);
  }

  if (L.has("csharp")) {
    at("build", "dotnet build --nologo -v q");
    c.push({ phase: "tipos", covered: "build", cwd: mod.path, label: mod.dir });
    at("lint", "dotnet format --verify-no-changes");
    at("testes", `dotnet test --nologo -v q${coverage ? ' --collect:"XPlat Code Coverage"' : ""}`);
  }

  if (L.has("php") && existsSync(join(mod.path, "composer.json"))) {
    const comp = JSON.parse(readFileSync(join(mod.path, "composer.json"), "utf8"));
    if (existsSync(join(mod.path, "vendor", "bin", "phpstan"))) at("tipos", "vendor/bin/phpstan analyse --no-progress");
    if (comp.scripts?.test) at("testes", "composer test");
    else if (existsSync(join(mod.path, "vendor", "bin", "phpunit"))) at("testes", "vendor/bin/phpunit");
  }
  return c;
}

function sh(cmd, cwd) {
  const started = Date.now();
  const r = spawnSync(cmd, { cwd, shell: true, encoding: "utf8", env: { ...process.env, CI: "true", FORCE_COLOR: "0" }, maxBuffer: 64 * 1024 * 1024, windowsHide: true });
  const output = `${r.stdout || ""}${r.stderr || ""}`.trim();
  return { code: r.status ?? 1, output, ms: Date.now() - started };
}

function git(args) {
  const r = spawnSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 32 * 1024 * 1024, windowsHide: true });
  return r.status === 0 ? r.stdout : null;
}

function addedLinesByFile() {
  const diff = git(["diff", "HEAD", "-U0", "--no-color", "--diff-filter=ACMR"]);
  const files = new Map();
  if (diff === null) return null;
  let file = "";
  for (const line of diff.split("\n")) {
    if (line.startsWith("+++ ")) {
      file = line.slice(4).replace(/^b\//, "");
      files.set(file, []);
    } else if (line.startsWith("+") && !line.startsWith("+++") && file) files.get(file).push(line.slice(1));
  }
  for (const f of (git(["ls-files", "--others", "--exclude-standard"]) || "").split("\n").filter(Boolean)) {
    try {
      files.set(f, readFileSync(join(root, f), "utf8").split("\n"));
    } catch {}
  }
  return files;
}

const stack = detectStack(root);
const planned = stack.modules.flatMap(commandsFor).filter((c) => wants(c.phase));
const results = [];
let stop = false;

for (const phase of PHASES) {
  if (!wants(phase)) continue;
  if (["build", "tipos", "lint", "testes"].includes(phase)) {
    const cmds = planned.filter((c) => c.phase === phase);
    if (!cmds.length) {
      results.push({ phase, status: "NÃO VERIFICADO", command: "—", evidence: "nenhum comando no projeto para esta fase" });
      continue;
    }
    for (const c of cmds) {
      if (c.covered) {
        const b = results.find((r) => r.phase === c.covered && r.module === c.label);
        results.push({ phase, module: c.label, status: b ? b.status : "NÃO VERIFICADO", command: "(compilador no build)", evidence: b ? `coberto pelo build de ${c.label}` : "build não rodou" });
        continue;
      }
      if (stop || dry) {
        results.push({ phase, module: c.label, status: dry ? "SIMULADO" : "NÃO VERIFICADO", command: c.cmd, evidence: dry ? `rodaria em ${c.label}` : "fase anterior falhou" });
        continue;
      }
      const r = sh(c.cmd, c.cwd);
      const tail = r.output.split("\n").filter(Boolean).slice(-6).join(" ⏎ ").slice(0, 400);
      results.push({ phase, module: c.label, status: r.code === 0 ? "PASSOU" : "FALHOU", command: c.cmd, evidence: `exit ${r.code} · ${(r.ms / 1000).toFixed(1)} s${r.code ? ` · ${tail}` : ""}` });
      if (r.code !== 0 && !keepGoing && (phase === "build" || phase === "tipos")) stop = true;
    }
    continue;
  }
  if (dry) {
    results.push({ phase, status: "SIMULADO", command: "(interno)", evidence: "varredura do diff" });
    continue;
  }
  const files = addedLinesByFile();
  if (files === null) {
    results.push({ phase, status: "NÃO VERIFICADO", command: "git diff HEAD", evidence: "sem repositório git ou sem commits" });
    continue;
  }
  if (phase === "segredos") {
    const hits = [];
    for (const [f, lines] of files) for (const s of findSecrets(lines.join("\n"))) hits.push(`${s.name} (${s.level === "block" ? "alto" : "suspeito"}) em ${f}`);
    const high = hits.filter((h) => h.includes("(alto)"));
    results.push({ phase, status: high.length ? "FALHOU" : "PASSOU", command: "varredura do diff + não rastreados", evidence: hits.length ? hits.slice(0, 5).join("; ") : "nada encontrado" });
  } else if (phase === "depuracao") {
    const hits = [];
    for (const [f, lines] of files) for (const d of findDebug(f, lines.join("\n"))) hits.push(`${f}: ${d.text}`);
    results.push({ phase, status: hits.length ? "ATENÇÃO" : "PASSOU", command: "varredura do diff", evidence: hits.length ? hits.slice(0, 5).join("; ") : "nada encontrado" });
  } else if (phase === "diff") {
    const st = (git(["status", "--short"]) || "").split("\n").filter(Boolean);
    results.push({ phase, status: "INFO", command: "git status --short", evidence: `${st.length} arquivo(s) alterado(s)${st.length ? `: ${st.slice(0, 8).map((l) => l.slice(3)).join(", ")}` : ""}` });
  }
}

const failed = results.some((r) => r.status === "FALHOU");
const partial = results.some((r) => r.status === "NÃO VERIFICADO");
const overall = dry ? "SIMULAÇÃO" : failed ? "FALHOU" : partial ? "PASSOU PARCIAL" : "PASSOU";

if (asJson) {
  console.log(JSON.stringify({ root, overall, stack: { languages: stack.languages, frameworks: stack.frameworks }, results }, null, 2));
} else {
  const names = { build: "Build", tipos: "Tipos", lint: "Lint", testes: "Testes", segredos: "Segredos", depuracao: "Depuração", diff: "Diff" };
  const esc = (s) => String(s).replace(/\|/g, "\\|");
  console.log(`## verificar — relatório (forja-check)\n`);
  console.log(`**Resultado:** ${overall}  ·  projeto: \`${root}\`  ·  stack: ${stack.languages.join(", ") || "não detectada"}\n`);
  console.log("| Fase | Módulo | Comando | Resultado | Evidência |\n| --- | --- | --- | --- | --- |");
  for (const r of results) console.log(`| ${names[r.phase]} | ${r.module || "—"} | \`${esc(r.command)}\` | ${r.status} | ${esc(r.evidence)} |`);
  if (partial && !dry) console.log("\nFases NÃO VERIFICADO não contam como aprovadas: diga isso ao usuário e, se fizer sentido, rode o comando certo à mão.");
}
process.exit(failed ? 1 : 0);
