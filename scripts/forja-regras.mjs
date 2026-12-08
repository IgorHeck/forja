#!/usr/bin/env node
// forja-regras: installs the forja rule sets (rules/<set>/*.md) into Claude Code's rules folder.
// Plugins cannot ship rules, so they are copied: project → <projeto>/.claude/rules/forja/,
// user → ~/.claude/rules/forja/. A manifest (.forja-regras.json) records the hash of every file
// so updates never overwrite a file the user edited (unless --forcar).
//
// Uso:
//   node scripts/forja-regras.mjs detectar                  stack detectada e conjuntos sugeridos
//   node scripts/forja-regras.mjs listar                    conjuntos disponíveis
//   node scripts/forja-regras.mjs instalar [conjuntos...]   sem conjuntos = os detectados (+ common)
//   node scripts/forja-regras.mjs atualizar                 reinstala os conjuntos do manifesto
//   node scripts/forja-regras.mjs remover [conjuntos...]    sem conjuntos = todos
//   node scripts/forja-regras.mjs status                    instalado, modificado, faltando
// Opções: --usuario (instala em ~/.claude/rules/forja) · --projeto <dir> · --forcar · --simular · --json

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { homedir } from "node:os";
import { fileURLToPath } from "node:url";
import { detectStack, ruleSetsFor, findProjectRoot } from "./lib/stack.mjs";

const PLUGIN_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const RULES_SRC = join(PLUGIN_ROOT, "rules");
const VERSION = JSON.parse(readFileSync(join(PLUGIN_ROOT, ".claude-plugin", "plugin.json"), "utf8")).version;

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith("--")));
const opt = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const positional = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--projeto");
const cmd = positional[0] || "status";
const requested = positional.slice(1).flatMap((s) => s.split(",")).map((s) => s.trim().toLowerCase()).filter(Boolean);

const projectDir = opt("--projeto") || findProjectRoot(process.cwd()) || process.cwd();
const target = flags.has("--usuario") ? join(homedir(), ".claude", "rules", "forja") : join(projectDir, ".claude", "rules", "forja");
const manifestPath = join(target, ".forja-regras.json");
const dry = flags.has("--simular");
const force = flags.has("--forcar");
const asJson = flags.has("--json");

const sha = (text) => createHash("sha256").update(text).digest("hex").slice(0, 16);

function availableSets() {
  return readdirSync(RULES_SRC)
    .filter((d) => statSync(join(RULES_SRC, d)).isDirectory())
    .map((d) => {
      const files = readdirSync(join(RULES_SRC, d)).filter((f) => f.endsWith(".md")).sort();
      const first = readFileSync(join(RULES_SRC, d, files[0] || ""), "utf8");
      const title = (first.match(/^#\s+(.+)$/m) || [])[1] || d;
      return { set: d, files, title };
    });
}

function readManifest() {
  try {
    return JSON.parse(readFileSync(manifestPath, "utf8"));
  } catch {
    return { version: null, sets: [], files: {} };
  }
}

function writeManifest(m) {
  if (dry) return;
  mkdirSync(target, { recursive: true });
  writeFileSync(manifestPath, `${JSON.stringify(m, null, 2)}\n`);
}

function out(obj, text) {
  if (asJson) console.log(JSON.stringify(obj, null, 2));
  else console.log(text);
}

const sets = availableSets();
const known = new Set(sets.map((s) => s.set));

function validateSets(list) {
  const bad = list.filter((s) => !known.has(s));
  if (bad.length) {
    console.error(`Conjunto(s) desconhecido(s): ${bad.join(", ")}. Disponíveis: ${[...known].join(", ")}`);
    process.exit(2);
  }
}

function install(list) {
  validateSets(list);
  if (!list.includes("common")) list.unshift("common");
  const manifest = readManifest();
  const report = { target, written: [], unchanged: [], skipped: [] };
  for (const set of list) {
    for (const file of sets.find((s) => s.set === set).files) {
      const rel = `${set}/${file}`;
      const src = readFileSync(join(RULES_SRC, set, file), "utf8");
      const dest = join(target, set, file);
      if (existsSync(dest)) {
        const current = readFileSync(dest, "utf8");
        if (sha(current) === sha(src)) {
          report.unchanged.push(rel);
          manifest.files[rel] = sha(src);
          continue;
        }
        const recorded = manifest.files[rel];
        if (recorded && sha(current) !== recorded && !force) {
          report.skipped.push(rel);
          continue;
        }
      }
      if (!dry) {
        mkdirSync(dirname(dest), { recursive: true });
        writeFileSync(dest, src);
      }
      manifest.files[rel] = sha(src);
      report.written.push(rel);
    }
  }
  manifest.version = VERSION;
  manifest.sets = [...new Set([...(manifest.sets || []), ...list])].sort();
  manifest.updated = new Date().toISOString();
  writeManifest(manifest);
  const lines = [
    `${dry ? "[simulação] " : ""}Regras forja ${VERSION} em ${target}`,
    `Conjuntos: ${manifest.sets.join(", ")}`,
    `Gravados: ${report.written.length} · iguais: ${report.unchanged.length} · preservados (editados por você): ${report.skipped.length}`,
  ];
  if (report.skipped.length) lines.push(`Preservados: ${report.skipped.join(", ")} (use --forcar para sobrescrever)`);
  lines.push("As regras valem a partir da próxima sessão (ou após /clear). Regras de linguagem só carregam quando Claude mexe em arquivos daquele tipo.");
  out(report, lines.join("\n"));
}

function remove(list) {
  const manifest = readManifest();
  const toRemove = list.length ? list : [...(manifest.sets || [])];
  validateSets(toRemove);
  const removed = [];
  const kept = [];
  for (const set of toRemove) {
    for (const rel of Object.keys(manifest.files).filter((r) => r.startsWith(`${set}/`))) {
      const p = join(target, rel);
      if (existsSync(p) && sha(readFileSync(p, "utf8")) !== manifest.files[rel] && !force) {
        kept.push(rel);
        continue;
      }
      if (!dry) rmSync(p, { force: true });
      delete manifest.files[rel];
      removed.push(rel);
    }
    if (!dry && existsSync(join(target, set)) && readdirSync(join(target, set)).length === 0) rmSync(join(target, set), { recursive: true });
  }
  manifest.sets = (manifest.sets || []).filter((s) => !toRemove.includes(s) || kept.some((k) => k.startsWith(`${s}/`)));
  if (manifest.sets.length === 0 && !dry) rmSync(target, { recursive: true, force: true });
  else writeManifest(manifest);
  out({ removed, kept }, `Removidos: ${removed.length}${kept.length ? ` · mantidos por terem sido editados: ${kept.join(", ")} (use --forcar)` : ""}`);
}

function status() {
  const manifest = readManifest();
  const stack = detectStack(projectDir);
  const wanted = ruleSetsFor(stack);
  const modified = Object.entries(manifest.files || {})
    .filter(([rel, h]) => existsSync(join(target, rel)) && sha(readFileSync(join(target, rel), "utf8")) !== h)
    .map(([rel]) => rel);
  const missingFiles = Object.keys(manifest.files || {}).filter((rel) => !existsSync(join(target, rel)));
  const missingSets = wanted.filter((s) => !(manifest.sets || []).includes(s));
  const outdated = manifest.version && manifest.version !== VERSION;
  const res = { target, installedVersion: manifest.version, pluginVersion: VERSION, sets: manifest.sets || [], detected: stack.languages, suggested: wanted, missingSets, modified, missingFiles, outdated };
  const lines = [
    `Destino: ${target}`,
    `Instalado: ${manifest.version ? `versão ${manifest.version} · ${res.sets.join(", ")}` : "nada"}`,
    `Stack detectada em ${projectDir}: ${stack.languages.join(", ") || "nenhuma"}`,
    `Sugeridos: ${wanted.join(", ")}`,
  ];
  if (missingSets.length) lines.push(`Faltando: ${missingSets.join(", ")} → node scripts/forja-regras.mjs instalar ${missingSets.join(" ")}`);
  if (outdated) lines.push(`Desatualizado: instalado ${manifest.version}, plugin ${VERSION} → atualizar`);
  if (modified.length) lines.push(`Editados por você (preservados em atualizações): ${modified.join(", ")}`);
  if (missingFiles.length) lines.push(`Apagados do destino: ${missingFiles.join(", ")}`);
  out(res, lines.join("\n"));
}

switch (cmd) {
  case "detectar": {
    const stack = detectStack(projectDir);
    out({ ...stack, suggested: ruleSetsFor(stack) }, [
      `Projeto: ${projectDir}`,
      ...stack.modules.map((m) => `- ${m.dir}: ${m.languages.join(", ")}${m.frameworks.length ? ` · ${m.frameworks.join(", ")}` : ""}`),
      `Conjuntos sugeridos: ${ruleSetsFor(stack).join(", ")}`,
    ].join("\n"));
    break;
  }
  case "listar":
    out(sets, sets.map((s) => `${s.set.padEnd(11)} ${s.files.length} arquivo(s) — ${s.title}`).join("\n"));
    break;
  case "instalar":
    install(requested.length ? requested : ruleSetsFor(detectStack(projectDir)));
    break;
  case "atualizar": {
    const m = readManifest();
    if (!m.sets?.length) {
      console.error("Nada instalado em " + target + ". Use: instalar");
      process.exit(1);
    }
    install([...m.sets]);
    break;
  }
  case "remover":
    remove(requested);
    break;
  case "status":
    status();
    break;
  default:
    console.error(`Comando desconhecido: ${cmd}. Use detectar | listar | instalar | atualizar | remover | status`);
    process.exit(2);
}


