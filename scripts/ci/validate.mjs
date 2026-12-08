#!/usr/bin/env node
// forja repository validator. Keeps skills, agents, rules, hooks, docs and the registry connected.
// Uso: node scripts/ci/validate.mjs [skills|agents|rules|hooks|docs ...] [--strict]
//   --strict  warnings also fail (used in CI)
// Exit 1 on any error.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { parseFrontmatter, splitFrontmatter } from "../lib/frontmatter.mjs";
import { validate } from "../lib/schema.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const args = process.argv.slice(2);
const strict = args.includes("--strict");
const only = args.filter((a) => !a.startsWith("--"));
const errors = [];
const warnings = [];
const err = (area, msg) => errors.push(`[${area}] ${msg}`);
const warn = (area, msg) => warnings.push(`[${area}] ${msg}`);

const read = (p) => readFileSync(join(ROOT, p), "utf8").replace(/\r\n/g, "\n");
const json = (p) => JSON.parse(read(p));
const dirs = (p) => readdirSync(join(ROOT, p)).filter((d) => statSync(join(ROOT, p, d)).isDirectory()).sort();
const files = (p, ext) => (existsSync(join(ROOT, p)) ? readdirSync(join(ROOT, p)).filter((f) => f.endsWith(ext)).sort() : []);

const plugin = json(".claude-plugin/plugin.json");
const skillNames = dirs("skills");
const agentNames = files("agents", ".md").filter((f) => f !== "README.md").map((f) => f.replace(/\.md$/, ""));
const ruleSets = dirs("rules");
const hooksMeta = json("hooks/hooks.metadata.json").hooks;

// Token budgets (see docs/custos.md). Raising them needs a reason in the CHANGELOG.
const BUDGET = { visibleSkillDescriptions: 18000, agentDescriptions: 4500, commonRules: 9000, skillBodyChars: 24000 };

function checkSkills() {
  const schema = json("schemas/skill.schema.json");
  let visible = 0;
  for (const name of skillNames) {
    const p = `skills/${name}/SKILL.md`;
    if (!existsSync(join(ROOT, p))) {
      err("skills", `${name}: falta SKILL.md`);
      continue;
    }
    const text = read(p);
    const { data, body, error } = parseFrontmatter(text);
    if (error) {
      err("skills", `${p}: front matter inválido (${error})`);
      continue;
    }
    for (const e of validate(data, schema)) err("skills", `${p}: ${e}`);
    if (data.name !== name) err("skills", `${p}: name "${data.name}" difere da pasta "${name}"`);
    if (data["disable-model-invocation"] === true) {
      if (!/Command-only/.test(data.description || "")) err("skills", `${p}: skill só por comando deve dizer "Command-only." na descrição`);
    } else visible += (data.description || "").length;
    if (text.length > BUDGET.skillBodyChars) err("skills", `${p}: ${text.length} caracteres (orçamento ${BUDGET.skillBodyChars}); mova detalhes para references/`);
    if (data.metadata?.["forja-version"] !== plugin.version) err("skills", `${p}: forja-version ${data.metadata?.["forja-version"]} ≠ plugin ${plugin.version}`);
    const lines = text.split("\n").length;
    if (lines > 500) err("skills", `${p}: ${lines} linhas (máximo 500; mova detalhes para references/)`);
    else if (lines > 380) warn("skills", `${p}: ${lines} linhas (alvo ≤ 350)`);
    for (const h of ["## When to use", "## Handoffs", "## Sources"]) if (!body.includes(h)) warn("skills", `${p}: sem a seção "${h}"`);
    if (/^## Review checklist/m.test(body)) warn("skills", `${p}: o checklist de revisão deve ficar em references/revisao-e-plano.md (economia de contexto)`);
    if (!existsSync(join(ROOT, "pt-br", `${name}.md`))) err("skills", `${name}: falta a versão de leitura pt-br/${name}.md`);
    for (const m of text.matchAll(/(?:(?:\.\.\/|skills\/)?([\w-]+)\/)?references\/([\w.-]+\.md)/g)) {
      const owner = m[1] && skillNames.includes(m[1]) ? m[1] : name;
      const anywhere = () => skillNames.some((s) => existsSync(join(ROOT, "skills", s, "references", m[2])));
      if (!existsSync(join(ROOT, "skills", owner, "references", m[2])) && !anywhere()) err("skills", `${p}: cita references/${m[2]}, que não existe em nenhuma skill`);
    }
  }
  if (visible > BUDGET.visibleSkillDescriptions) err("skills", `descrições visíveis somam ${visible} caracteres (orçamento ${BUDGET.visibleSkillDescriptions})`);
}

function checkAgents() {
  const schema = json("schemas/agent.schema.json");
  let total = 0;
  const listed = (plugin.agents || []).map((a) => a.replace(/^\.\/agents\//, "").replace(/\.md$/, ""));
  if (plugin.agents) {
    for (const a of agentNames) if (!listed.includes(a)) err("agents", `agents/${a}.md não está na lista "agents" do plugin.json`);
    for (const a of listed) if (!agentNames.includes(a)) err("agents", `plugin.json lista agents/${a}.md, que não existe`);
  }
  for (const name of agentNames) {
    const p = `agents/${name}.md`;
    const { data, body, error } = parseFrontmatter(read(p));
    if (error) {
      err("agents", `${p}: front matter inválido (${error})`);
      continue;
    }
    for (const e of validate(data, schema)) err("agents", `${p}: ${e}`);
    if (data.name !== name) err("agents", `${p}: name "${data.name}" difere do arquivo`);
    total += (data.description || "").length;
    if (body.trim().split("\n").length < 5) err("agents", `${p}: corpo curto demais`);
    for (const m of body.matchAll(/`([a-z]+(?:-[a-z]+)*)` skill/g)) if (!skillNames.includes(m[1])) err("agents", `${p}: cita a skill \`${m[1]}\`, que não existe`);
    if (/\b(Write|Edit)\b/.test(data.tools || "") && /never edit|does not edit|não edita|read-only/i.test(data.description)) warn("agents", `${p}: diz que não edita mas tem Write/Edit`);
  }
  if (total > BUDGET.agentDescriptions) err("agents", `descrições dos agentes somam ${total} caracteres (orçamento ${BUDGET.agentDescriptions})`);
}

function checkRules() {
  const schema = json("schemas/rule.schema.json");
  for (const set of ruleSets) {
    const list = files(`rules/${set}`, ".md");
    if (!list.length) err("rules", `rules/${set}: vazio`);
    for (const f of list) {
      const p = `rules/${set}/${f}`;
      const text = read(p);
      const { raw, body } = splitFrontmatter(text);
      if (set === "common") {
        if (raw !== null) err("rules", `${p}: regras common não têm front matter (sempre carregadas)`);
      } else {
        const { data, error } = parseFrontmatter(text);
        if (error) err("rules", `${p}: precisa de front matter com paths (${error})`);
        else for (const e of validate(data, schema)) err("rules", `${p}: ${e}`);
        if (!/^> Extends `\.\.\//m.test(body)) warn("rules", `${p}: sem a linha "> Extends \`../...\`"`);
      }
      if (!/^# .+/m.test(body)) err("rules", `${p}: sem título "# "`);
      for (const m of body.matchAll(/`\.\.\/([\w-]+)\/([\w-]+\.md)`/g)) if (!existsSync(join(ROOT, "rules", m[1], m[2]))) err("rules", `${p}: cita ../${m[1]}/${m[2]}, que não existe`);
      for (const m of body.matchAll(/(?:Skills?|Skill): ([^.\n]+)/g)) {
        for (const s of m[1].matchAll(/`([a-z-]+)`/g)) if (!skillNames.includes(s[1])) err("rules", `${p}: cita a skill \`${s[1]}\`, que não existe`);
      }
      for (const m of body.matchAll(/agents?:? `([a-z-]+)`/gi)) if (!agentNames.includes(m[1])) err("rules", `${p}: cita o agente \`${m[1]}\`, que não existe`);
      const lines = text.split("\n").length;
      if (lines > 120) warn("rules", `${p}: ${lines} linhas (regras custam contexto; alvo ≤ 100)`);
    }
    if (!existsSync(join(ROOT, "pt-br", "regras", `${set}.md`))) err("rules", `rules/${set}: falta pt-br/regras/${set}.md`);
  }
  const commonChars = files("rules/common", ".md").reduce((n, f) => n + read(`rules/common/${f}`).length, 0);
  if (commonChars > BUDGET.commonRules) err("rules", `rules/common soma ${commonChars} caracteres (sempre carregadas; orçamento ${BUDGET.commonRules})`);
}

function checkHooks() {
  const hooksJson = json("hooks/hooks.json");
  const metaSchema = json("schemas/hooks-metadata.schema.json");
  for (const e of validate(json("hooks/hooks.metadata.json"), metaSchema)) err("hooks", `hooks.metadata.json: ${e}`);
  const wired = [];
  for (const [event, entries] of Object.entries(hooksJson.hooks || {})) {
    for (const entry of entries) {
      for (const h of entry.hooks || []) {
        const m = String(h.command || "").match(/hooks\/([\w-]+\.mjs)/);
        if (!m) {
          err("hooks", `${event}: comando sem script de hooks/: ${h.command}`);
          continue;
        }
        wired.push({ event, script: `hooks/${m[1]}` });
        if (!existsSync(join(ROOT, "hooks", m[1]))) err("hooks", `${event}: hooks/${m[1]} não existe`);
        if (!/\$\{CLAUDE_PLUGIN_ROOT\}/.test(h.command)) err("hooks", `${event}: use \${CLAUDE_PLUGIN_ROOT} em ${h.command}`);
      }
    }
  }
  const ids = new Set();
  for (const h of hooksMeta) {
    if (ids.has(h.id)) err("hooks", `id duplicado: ${h.id}`);
    ids.add(h.id);
    if (!wired.some((w) => w.script === h.script && w.event === h.event)) err("hooks", `${h.id}: ${h.script} não está ligado em ${h.event} no hooks.json`);
    const src = existsSync(join(ROOT, h.script)) ? read(h.script) : "";
    if (src && !src.includes(`"${h.id}"`)) err("hooks", `${h.script}: não chama hookEnabled("${h.id}", ...)`);
  }
  for (const w of wired) if (!hooksMeta.some((h) => h.script === w.script)) err("hooks", `${w.script} está no hooks.json mas não no hooks.metadata.json`);
  for (const f of [...files("hooks", ".mjs").map((f) => `hooks/${f}`), ...files("hooks/lib", ".mjs").map((f) => `hooks/lib/${f}`)]) {
    const r = spawnSync(process.execPath, ["--check", join(ROOT, f)], { encoding: "utf8" });
    if (r.status !== 0) err("hooks", `${f}: erro de sintaxe ${r.stderr.split("\n")[0]}`);
  }
}

function checkDocs() {
  // Registry ↔ skills
  const registry = read("skills/diretor/references/registry.md");
  for (const s of skillNames) if (s !== "diretor" && !new RegExp(`(^|[|\\s\`,])${s}([|\\s\`,]|$)`, "m").test(registry)) err("docs", `registry.md não lista a skill ${s}`);
  for (const m of registry.matchAll(/^\| ([a-z-]+) \| (?:department|tool) \|/gm)) if (!skillNames.includes(m[1])) err("docs", `registry.md lista ${m[1]}, que não existe em skills/`);
  // Catalog ↔ components, in both languages
  for (const cat of ["docs/catalogo.md", "docs/catalogo.en.md"]) {
    if (!existsSync(join(ROOT, cat))) {
      err("docs", `falta ${cat}`);
      continue;
    }
    const text = read(cat);
    for (const s of skillNames) if (!text.includes(`\`${s}\``)) err("docs", `${cat} não cita a skill \`${s}\``);
    for (const a of agentNames) if (!text.includes(`\`${a}\``)) err("docs", `${cat} não cita o agente \`${a}\``);
    for (const r of ruleSets) if (!text.includes(`\`${r}\``)) err("docs", `${cat} não cita o conjunto de regras \`${r}\``);
    for (const h of hooksMeta) if (!text.includes(`\`${h.id}\``)) err("docs", `${cat} não cita o hook \`${h.id}\``);
  }
  // Every PT doc has its EN twin
  const TWINS = { "autoria.md": "AUTHORING.md" };
  const docs = files("docs", ".md").filter((f) => !f.endsWith(".en.md") && !/^[A-Z]/.test(f));
  for (const d of docs) {
    const twin = TWINS[d] || d.replace(/\.md$/, ".en.md");
    if (!existsSync(join(ROOT, "docs", twin))) err("docs", `docs/${d} sem versão em inglês docs/${twin}`);
  }
  if (!existsSync(join(ROOT, "CHANGELOG.en.md"))) err("docs", "falta CHANGELOG.en.md");
  if (!existsSync(join(ROOT, "README.en.md"))) err("docs", "falta README.en.md");
  // Relative links in human docs resolve
  const human = ["README.md", "README.en.md", "CHANGELOG.md", "CHANGELOG.en.md", "CREDITS.md", ...files("docs", ".md").map((f) => `docs/${f}`), ...files("rules", ".md").map((f) => `rules/${f}`), ...["skills/README.md", "agents/README.markdown", "hooks/README.md", "scripts/README.md", "schemas/README.md", "tests/README.md", "templates/README.md", "pt-br/README.md"]];
  for (const p of human.filter((h) => existsSync(join(ROOT, h)))) {
    const text = read(p).replace(/```[\s\S]*?```/g, "");
    for (const m of text.matchAll(/\]\(([^)\s#]+)(?:#[^)]*)?\)/g)) {
      const target = m[1];
      if (/^(https?:|mailto:)/.test(target)) continue;
      if (!existsSync(resolve(join(ROOT, dirname(p)), target))) err("docs", `${p}: link quebrado → ${target}`);
    }
  }
  // Versions
  const changelog = existsSync(join(ROOT, "CHANGELOG.md")) ? read("CHANGELOG.md") : "";
  if (!changelog.includes(`## ${plugin.version}`)) err("docs", `CHANGELOG.md sem a seção ## ${plugin.version}`);
  const market = json(".claude-plugin/marketplace.json");
  if (!market.plugins?.some((p) => p.name === plugin.name)) err("docs", "marketplace.json não lista o plugin");
}

const checks = { skills: checkSkills, agents: checkAgents, rules: checkRules, hooks: checkHooks, docs: checkDocs };
for (const [name, fn] of Object.entries(checks)) if (!only.length || only.includes(name)) fn();

for (const w of warnings) console.log(`⚠ ${w}`);
for (const e of errors) console.log(`✖ ${e}`);
const summary = `forja validate: ${errors.length} erro(s), ${warnings.length} aviso(s) · ${skillNames.length} skills · ${agentNames.length} agentes · ${ruleSets.length} conjuntos de regras · ${hooksMeta.length} hooks`;
console.log(errors.length || (strict && warnings.length) ? `\n✖ ${summary}` : `\n✔ ${summary}`);
process.exit(errors.length || (strict && warnings.length) ? 1 : 0);


