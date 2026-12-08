#!/usr/bin/env node
// forja-doctor: checks that forja is set up well for this machine and project, and says how to fix
// what is not. Read-only. Used by the ajuda and regras skills.
// Uso: node scripts/forja-doctor.mjs [--projeto <dir>] [--json] [--instalar-explore]
//   --instalar-explore  copies templates/agents/Explore.md to ~/.claude/agents/Explore.md (a Haiku
//                       Explore that replaces the built-in one, which runs on Opus on subscriptions).
//                       The only option that writes; it never overwrites an existing file.

import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { homedir } from "node:os";
import { fileURLToPath } from "node:url";
import { detectStack, ruleSetsFor, findProjectRoot } from "./lib/stack.mjs";
import { listChanges } from "./lib/changes.mjs";
import { resolveLevel } from "./lib/nivel.mjs";

const PLUGIN_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const i = args.indexOf("--projeto");
const project = (i >= 0 && args[i + 1]) || findProjectRoot(process.cwd());
const checks = [];
const add = (status, area, text, fix) => checks.push({ status, area, text, fix });

if (args.includes("--instalar-explore")) {
  const dest = join(homedir(), ".claude", "agents", "Explore.md");
  if (existsSync(dest)) {
    console.log(`Já existe ${dest}; nada foi alterado.`);
  } else {
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(join(PLUGIN_ROOT, "templates", "agents", "Explore.md"), dest);
    console.log(`Explore em Haiku instalado em ${dest}. Vale na próxima sessão; apague o arquivo para voltar ao padrão.`);
  }
  process.exit(0);
}

// Plugin and runtime
const plugin = JSON.parse(readFileSync(join(PLUGIN_ROOT, ".claude-plugin", "plugin.json"), "utf8"));
add("ok", "plugin", `forja ${plugin.version} em ${PLUGIN_ROOT}`);
const major = Number(process.versions.node.split(".")[0]);
add(major >= 18 ? "ok" : "erro", "node", `Node ${process.versions.node}`, major >= 18 ? undefined : "Instale Node 18 ou mais novo; os hooks da forja rodam em Node.");
const gitOk = spawnSync("git", ["--version"], { encoding: "utf8" }).status === 0;
add(gitOk ? "ok" : "aviso", "git", gitOk ? "git encontrado" : "git não encontrado", gitOk ? undefined : "Sem git, bash-guard, stop-check e forja-check perdem as checagens de diff.");

// Hook settings (as seen by this process; Claude Code passes settings.json env to hooks)
const env = process.env;
const profile = env.FORJA_HOOK_PROFILE || "standard";
add(["minimal", "standard", "strict"].includes(profile) ? "ok" : "aviso", "hooks", `perfil ${profile}${env.FORJA_HOOKS === "off" ? " · TODOS DESLIGADOS (FORJA_HOOKS=off)" : ""}${env.FORJA_DISABLED_HOOKS ? ` · desligados: ${env.FORJA_DISABLED_HOOKS}` : ""}`, ["minimal", "standard", "strict"].includes(profile) ? undefined : "FORJA_HOOK_PROFILE aceita minimal, standard ou strict.");
add("ok", "triagem", `FORJA_AUTO=${env.FORJA_AUTO || "on"} · FORJA_ROUTER=${env.FORJA_ROUTER || "on"} · FORJA_GIT_GUARD=${env.FORJA_GIT_GUARD || (profile === "strict" ? "on (strict)" : "off")}`);

// Project
if (!project) {
  add("aviso", "projeto", "fora de um projeto (sem .git, package.json, pom.xml...)", "Rode dentro da pasta do projeto ou passe --projeto <dir>.");
} else {
  const stack = detectStack(project);
  add(stack.languages.length ? "ok" : "aviso", "stack", `${project}: ${stack.languages.join(", ") || "nada detectado"}${stack.frameworks.length ? ` · ${stack.frameworks.join(", ")}` : ""}`);
  const lv = resolveLevel(project);
  add("ok", "nível", `${lv.level} (fonte: ${lv.source}) — ${lv.info.line}`);
  const wanted = ruleSetsFor(stack);
  const installed = new Set();
  let where = "";
  for (const base of [join(project, ".claude", "rules", "forja"), join(homedir(), ".claude", "rules", "forja")]) {
    const m = join(base, ".forja-regras.json");
    if (!existsSync(m)) continue;
    try {
      const man = JSON.parse(readFileSync(m, "utf8"));
      man.sets.forEach((s) => installed.add(s));
      where += `${base} (${man.version}) `;
      if (man.version !== plugin.version) add("aviso", "regras", `regras em ${base} são da versão ${man.version}`, "node scripts/forja-regras.mjs atualizar (ou /forja:regras atualizar)");
    } catch {}
  }
  const missing = wanted.filter((s) => !installed.has(s));
  add(missing.length ? "aviso" : "ok", "regras", installed.size ? `instaladas: ${[...installed].join(", ")} em ${where.trim()}` : "nenhuma regra forja instalada", missing.length ? `/forja:regras instalar ${missing.join(" ")}` : undefined);
  const hasForja = existsSync(join(project, "forja", "config.yaml"));
  add(hasForja ? "ok" : "info", "mudanças", hasForja ? `forja/config.yaml presente · ${listChanges(project).length} mudança(s) ativa(s)` : "sem pasta forja/ (criada por /forja:mudanca iniciar na primeira mudança)");
  const gi = existsSync(join(project, ".gitignore")) ? readFileSync(join(project, ".gitignore"), "utf8") : "";
  if (existsSync(join(project, ".forja"))) add(/^\/?\.forja\/?\s*$/m.test(gi) ? "ok" : "aviso", ".forja", ".forja/ guarda notas de sessão e retratos de compactação", /^\/?\.forja\/?\s*$/m.test(gi) ? undefined : "Adicione .forja/ ao .gitignore.");
  if (existsSync(join(project, ".env")) && !/^\/?\.env\s*$/m.test(gi) && !/^\.env\*?$/m.test(gi)) add("erro", "segredos", ".env existe e não está no .gitignore", "Adicione .env ao .gitignore e confira se ele já foi commitado (skill segredos-config).");
}

const explore = join(homedir(), ".claude", "agents", "Explore.md");
add(existsSync(explore) ? "ok" : "info", "explore", existsSync(explore) ? "Explore personalizado em ~/.claude/agents (verifique se usa haiku)" : "Explore embutido (roda no modelo da sessão; Opus na assinatura)", existsSync(explore) ? undefined : "Economia: node scripts/forja-doctor.mjs --instalar-explore");

const icon = { ok: "✔", aviso: "⚠", erro: "✖", info: "·" };
if (args.includes("--json")) console.log(JSON.stringify(checks, null, 2));
else {
  console.log("forja doctor\n");
  for (const c of checks) console.log(`${icon[c.status]} ${c.area.padEnd(9)} ${c.text}${c.fix ? `\n            → ${c.fix}` : ""}`);
}
process.exit(checks.some((c) => c.status === "erro") ? 1 : 0);
