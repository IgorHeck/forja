#!/usr/bin/env node
// forja-custo: estimates forja's context cost, so it can be measured and kept low.
//
//   Fixed cost (every message): descriptions of model-invocable skills + agent descriptions
//                               + rules/common (when installed). Command-only skills cost 0.
//   On demand: the SKILL.md body when a skill is used (it then stays for the session), the
//              language rules when matching files are touched, references/ only when read.
//
// Estimates use ~4 characters per token. They are NOT live numbers: for the real session use
// /context and /usage in Claude Code.
// Uso: node scripts/forja-custo.mjs [--json] [--top 10]

import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseFrontmatter } from "./lib/frontmatter.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const topN = Number(args[args.indexOf("--top") + 1]) || 10;
const tok = (chars) => Math.round(chars / 4);
const size = (p) => statSync(p).size;

const skills = readdirSync(join(ROOT, "skills")).filter((name) => existsSync(join(ROOT, "skills", name, "SKILL.md"))).map((name) => {
  const p = join(ROOT, "skills", name, "SKILL.md");
  const text = readFileSync(p, "utf8");
  const { data } = parseFrontmatter(text);
  const refs = existsSync(join(ROOT, "skills", name, "references")) ? readdirSync(join(ROOT, "skills", name, "references")).reduce((a, f) => a + size(join(ROOT, "skills", name, "references", f)), 0) : 0;
  return { name, commandOnly: data?.["disable-model-invocation"] === true, desc: (data?.description || "").length, body: text.length, refs };
});
const agents = readdirSync(join(ROOT, "agents")).filter((f) => f.endsWith(".md")).map((f) => {
  const { data } = parseFrontmatter(readFileSync(join(ROOT, "agents", f), "utf8"));
  return { name: f.replace(/\.md$/, ""), desc: (data?.description || "").length, model: data?.model, effort: data?.effort, maxTurns: data?.maxTurns };
});
const ruleDir = (set) => readdirSync(join(ROOT, "rules", set)).reduce((a, f) => a + size(join(ROOT, "rules", set, f)), 0);
const ruleSets = readdirSync(join(ROOT, "rules")).filter((d) => statSync(join(ROOT, "rules", d)).isDirectory()).map((set) => ({ set, chars: ruleDir(set) }));

const fixed = {
  skillDescriptions: skills.filter((s) => !s.commandOnly).reduce((a, s) => a + s.desc, 0),
  agentDescriptions: agents.reduce((a, s) => a + s.desc, 0),
  commonRules: ruleSets.find((r) => r.set === "common")?.chars || 0,
};
const fixedTotal = Object.values(fixed).reduce((a, b) => a + b, 0);
const report = {
  fixedChars: fixed,
  fixedTokensApprox: tok(fixedTotal),
  skills: { total: skills.length, commandOnly: skills.filter((s) => s.commandOnly).length },
  heaviestBodies: [...skills].sort((a, b) => b.body - a.body).slice(0, topN).map((s) => ({ skill: s.name, tokensWhenUsed: tok(s.body) })),
  languageRules: ruleSets.filter((r) => r.set !== "common").map((r) => ({ set: r.set, tokensWhenLoaded: tok(r.chars) })),
  agentsByModel: agents.reduce((acc, a) => ((acc[a.model] = (acc[a.model] || 0) + 1), acc), {}),
};

if (args.includes("--json")) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("forja — custo de contexto estimado (~4 caracteres por token)\n");
  console.log(`Fixo por mensagem: ~${report.fixedTokensApprox.toLocaleString("pt-BR")} tokens`);
  console.log(`  descrições de skills visíveis  ${tok(fixed.skillDescriptions).toLocaleString("pt-BR")}  (${report.skills.total} skills, ${report.skills.commandOnly} só por comando = 0)`);
  console.log(`  descrições de agentes          ${tok(fixed.agentDescriptions).toLocaleString("pt-BR")}`);
  console.log(`  regras common (se instaladas)  ${tok(fixed.commonRules).toLocaleString("pt-BR")}`);
  console.log(`\nSob demanda — corpo da skill quando usada (fica na sessão): maiores ${topN}`);
  for (const s of report.heaviestBodies) console.log(`  ${s.skill.padEnd(24)} ~${s.tokensWhenUsed.toLocaleString("pt-BR")} tokens`);
  console.log("\nRegras de linguagem (só quando o Claude mexe naquele tipo de arquivo):");
  console.log("  " + report.languageRules.map((r) => `${r.set} ~${r.tokensWhenLoaded}`).join(" · "));
  console.log(`\nAgentes por modelo: ${Object.entries(report.agentsByModel).map(([m, n]) => `${m} ${n}`).join(" · ")}`);
  console.log("\nNúmeros reais da sessão: /context (janela) e /usage (tokens, custo, recomendações).");
}
