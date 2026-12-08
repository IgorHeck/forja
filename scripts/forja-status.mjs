#!/usr/bin/env node
// forja-status: lists the forja changes in flight (forja/changes/<name>/) with task progress,
// artifacts and rigor, computed from the file system. Used by the mudanca skill (status).
// Uso: node scripts/forja-status.mjs [--projeto <dir>] [--json]

import { listChanges } from "./lib/changes.mjs";
import { findProjectRoot } from "./lib/stack.mjs";

const args = process.argv.slice(2);
const i = args.indexOf("--projeto");
const root = (i >= 0 && args[i + 1]) || findProjectRoot(process.cwd()) || process.cwd();
const changes = listChanges(root);

if (args.includes("--json")) {
  console.log(JSON.stringify({ root, changes }, null, 2));
} else if (!changes.length) {
  console.log(`Nenhuma mudança em andamento em ${root} (forja/changes/).`);
} else {
  console.log("| Mudança | Progresso | Rigor | Artefatos | Última alteração |\n| --- | --- | --- | --- | --- |");
  for (const c of changes) {
    const bar = c.total ? `${c.done}/${c.total} (${Math.round((100 * c.done) / c.total)}%)` : "sem tasks.md";
    console.log(`| ${c.name} | ${bar} | ${c.rigor || "—"} | ${c.artifacts.join(", ") || "—"} | ${c.modified.slice(0, 16).replace("T", " ")} |`);
  }
}
