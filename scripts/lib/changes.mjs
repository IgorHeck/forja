// Reads the forja change folders (forja/changes/<name>/) from the file system.
// Used by the session-start hook, the pre-compact hook and scripts/forja-status.mjs.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const ARTIFACTS = ["proposal.md", "impact.md", "design.md", "tasks.md"];

export function listChanges(root) {
  const dir = join(root, "forja", "changes");
  if (!existsSync(dir)) return [];
  const out = [];
  for (const name of readdirSync(dir)) {
    if (name === "arquivo" || name === "archive" || name.startsWith(".")) continue;
    const p = join(dir, name);
    let st;
    try {
      st = statSync(p);
    } catch {
      continue;
    }
    if (!st.isDirectory()) continue;
    const artifacts = ARTIFACTS.filter((a) => existsSync(join(p, a)));
    if (existsSync(join(p, "specs"))) artifacts.push("specs/");
    let done = 0;
    let open = 0;
    let rigor = null;
    if (existsSync(join(p, "tasks.md"))) {
      const tasks = readFileSync(join(p, "tasks.md"), "utf8");
      done = (tasks.match(/^\s*- \[[xX]\]/gm) || []).length;
      open = (tasks.match(/^\s*- \[ \]/gm) || []).length;
    }
    if (existsSync(join(p, "proposal.md"))) {
      const m = readFileSync(join(p, "proposal.md"), "utf8").match(/rigor[^\n:]*:\s*\**\s*(leve|padrao|padrão|completo)/i);
      if (m) rigor = m[1].toLowerCase().replace("padrão", "padrao");
    }
    out.push({ name, artifacts, done, open, total: done + open, rigor, modified: st.mtime.toISOString() });
  }
  return out.sort((a, b) => b.modified.localeCompare(a.modified));
}

export function formatChanges(changes) {
  return changes
    .map((c) => {
      const progress = c.total ? `${c.done}/${c.total} tarefas` : "sem tasks.md";
      return `- ${c.name} — ${progress}${c.rigor ? ` · rigor ${c.rigor}` : ""} · artefatos: ${c.artifacts.join(", ") || "nenhum"}`;
    })
    .join("\n");
}
