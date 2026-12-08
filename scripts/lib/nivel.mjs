// Spending level (nível de gasto): baixo | medio | alto.
// Resolution order (most specific wins):
//   task ("forja alto: ...")  >  session (.forja/nivel-sessao)  >  personal (.forja/nivel)
//   >  project (nivel: in forja/config.yaml)  >  FORJA_NIVEL env (user default)  >  medio
// Used by the session-start, forja-router and output-trim hooks and by scripts/forja-nivel.mjs.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const LEVELS = ["baixo", "medio", "alto"];

// What each level means. `line` goes into the hook notes (keep it short: it is sent often).
export const LEVEL_INFO = {
  baixo: {
    line: "baixo: rigor leve, no máximo 1 agente (Haiku/Sonnet), revisão única pelo agente geral, sem Opus, sem e2e/cobertura salvo pedido, respostas telegráficas",
    maxAgents: 1,
    trimLines: 40,
  },
  medio: {
    line: "medio: rigor leve na dúvida, até 3 setores no impacto, 1 revisor da stack (vários só em área sensível), Opus só no rigor completo, respostas diretas",
    maxAgents: 3,
    trimLines: 80,
  },
  alto: {
    line: "alto: rigor padrão na dúvida, até 6 setores, revisores por stack em paralelo + analista de testes, Opus para decisões críticas, e2e e cobertura no verificar",
    maxAgents: 6,
    trimLines: 200,
  },
};

export function normalizeLevel(value) {
  const v = String(value || "").trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  if (["baixo", "low", "barato", "economico", "minimo"].includes(v)) return "baixo";
  if (["medio", "medium", "normal", "padrao"].includes(v)) return "medio";
  if (["alto", "high", "maximo", "completo", "forca-total"].includes(v)) return "alto";
  return null;
}

function readLevelFile(path) {
  try {
    return normalizeLevel(readFileSync(path, "utf8").split("\n")[0]);
  } catch {
    return null;
  }
}

export function projectLevel(root) {
  const cfg = join(root, "forja", "config.yaml");
  if (!existsSync(cfg)) return null;
  const m = readFileSync(cfg, "utf8").match(/^nivel:\s*["']?([\w-]+)/m);
  return m ? normalizeLevel(m[1]) : null;
}

/** Returns { level, source, info } for a project root (root may be null outside projects). */
export function resolveLevel(root, env = process.env, taskLevel = null) {
  const candidates = [
    ["tarefa", normalizeLevel(taskLevel)],
    ["sessão", root ? readLevelFile(join(root, ".forja", "nivel-sessao")) : null],
    ["pessoal", root ? readLevelFile(join(root, ".forja", "nivel")) : null],
    ["projeto", root ? projectLevel(root) : null],
    ["usuário (FORJA_NIVEL)", normalizeLevel(env.FORJA_NIVEL)],
  ];
  for (const [source, level] of candidates) if (level) return { level, source, info: LEVEL_INFO[level] };
  return { level: "medio", source: "padrão da forja", info: LEVEL_INFO.medio };
}

/** Detects a per-task level in a prompt: "forja alto: ...", "nível baixo", "capricha", "faz no barato". */
export function taskLevelFromPrompt(prompt) {
  const p = String(prompt || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const prefix = p.match(/^forja\s+(baixo|medio|alto)\b/);
  if (prefix) return prefix[1];
  const explicit = p.match(/\bnivel\s+(baixo|medio|alto)\b/);
  if (explicit) return explicit[1];
  if (/\b(capricha|forca total|maximo cuidado|pode gastar|sem economia)\b/.test(p)) return "alto";
  if (/\b(no barato|economiza|gasta pouco|rapidinho|sem frescura)\b/.test(p)) return "baixo";
  return null;
}
