#!/usr/bin/env node
// forja-nivel: shows and sets the spending level (baixo | medio | alto) of a project.
//
// Uso:
//   node scripts/forja-nivel.mjs                      mostra o nível em vigor e de onde vem
//   node scripts/forja-nivel.mjs definir <nivel>      projeto: grava "nivel:" em forja/config.yaml (vai no git)
//   node scripts/forja-nivel.mjs definir <nivel> --pessoal   só você, neste projeto (.forja/nivel)
//   node scripts/forja-nivel.mjs definir <nivel> --sessao    só até a próxima conversa nova (.forja/nivel-sessao)
//   node scripts/forja-nivel.mjs limpar [--pessoal|--sessao|--projeto]
// Opções: --projeto-dir <dir> · --json

import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { LEVELS, LEVEL_INFO, normalizeLevel, resolveLevel } from "./lib/nivel.mjs";
import { findProjectRoot } from "./lib/stack.mjs";

const args = process.argv.slice(2);
const flag = (f) => args.includes(f);
const i = args.indexOf("--projeto-dir");
const root = (i >= 0 && args[i + 1]) || findProjectRoot(process.cwd()) || process.cwd();
const positional = args.filter((a, idx) => !a.startsWith("--") && args[idx - 1] !== "--projeto-dir");
const cmd = positional[0] || "mostrar";
const scope = flag("--sessao") ? "sessao" : flag("--pessoal") ? "pessoal" : "projeto";

function show() {
  const r = resolveLevel(root);
  if (flag("--json")) {
    console.log(JSON.stringify({ root, ...r, levels: LEVEL_INFO }, null, 2));
    return;
  }
  console.log(`Nível de gasto em vigor: ${r.level.toUpperCase()} (fonte: ${r.source})`);
  console.log(`Projeto: ${root}\n`);
  for (const l of LEVELS) console.log(`${l === r.level ? "▶" : " "} ${LEVEL_INFO[l].line}`);
  console.log("\nMudar: /forja:nivel <baixo|medio|alto> [--pessoal|--sessao] · numa tarefa: \"forja alto: ...\"");
}

function setProject(level) {
  const cfg = join(root, "forja", "config.yaml");
  if (existsSync(cfg)) {
    const text = readFileSync(cfg, "utf8");
    const next = /^nivel:.*$/m.test(text) ? text.replace(/^nivel:.*$/m, `nivel: ${level}`) : `nivel: ${level}            # gasto de tokens: baixo | medio | alto (/forja:nivel)\n${text}`;
    writeFileSync(cfg, next);
  } else {
    mkdirSync(join(root, "forja"), { recursive: true });
    writeFileSync(cfg, `# forja/config.yaml — complete o resto com /forja:mudanca iniciar\nnivel: ${level}            # gasto de tokens: baixo | medio | alto (/forja:nivel)\n`);
  }
  return cfg;
}

if (cmd === "mostrar") {
  show();
} else if (cmd === "definir") {
  const level = normalizeLevel(positional[1]);
  if (!level) {
    console.error(`Nível inválido: "${positional[1] || ""}". Use baixo, medio ou alto.`);
    process.exit(2);
  }
  let where;
  if (scope === "projeto") where = setProject(level);
  else {
    mkdirSync(join(root, ".forja"), { recursive: true });
    where = join(root, ".forja", scope === "sessao" ? "nivel-sessao" : "nivel");
    writeFileSync(where, `${level}\n`);
  }
  console.log(`Nível ${level.toUpperCase()} gravado (${scope}) em ${where}`);
  if (scope === "sessao") console.log("Vale até a próxima conversa nova ou /clear; depois volta ao nível do projeto.");
  if (scope === "pessoal") console.log("Só para você neste projeto (.forja/ fica fora do git).");
  if (scope === "projeto") console.log("Vale para todos que usam o repositório; faça commit do forja/config.yaml.");
  show();
} else if (cmd === "limpar") {
  const target = flag("--projeto") ? "projeto" : flag("--pessoal") ? "pessoal" : "sessao";
  if (target === "projeto") {
    const cfg = join(root, "forja", "config.yaml");
    if (existsSync(cfg)) writeFileSync(cfg, readFileSync(cfg, "utf8").replace(/^nivel:.*\n?/m, ""));
  } else rmSync(join(root, ".forja", target === "sessao" ? "nivel-sessao" : "nivel"), { force: true });
  console.log(`Nível (${target}) removido.`);
  show();
} else {
  console.error(`Comando desconhecido: ${cmd}. Use mostrar | definir <nivel> | limpar`);
  process.exit(2);
}
