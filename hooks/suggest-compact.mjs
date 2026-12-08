#!/usr/bin/env node
// forja suggest-compact (PostToolUse: any tool). Profile standard.
//
// Counts tool calls per session and, at FORJA_COMPACT_AT calls (default 80) and then every
// FORJA_COMPACT_EVERY calls (default 40), reminds Claude to suggest /compact at the next natural
// boundary (skill compacto). It only adds a note; it never compacts by itself.

import { existsSync, readFileSync, writeFileSync, readdirSync, statSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import { env } from "node:process";
import { hookEnabled, readInput, addContext, quit, stateDir } from "./lib/runtime.mjs";

if (!hookEnabled("suggest-compact", "standard")) quit();
const input = await readInput();
if (!input?.session_id) quit();

const first = Math.max(10, Number.parseInt(env.FORJA_COMPACT_AT || "80", 10) || 80);
const every = Math.max(10, Number.parseInt(env.FORJA_COMPACT_EVERY || "40", 10) || 40);
const dir = stateDir();
const file = join(dir, `calls-${String(input.session_id).replace(/[^\w-]/g, "")}.txt`);

let count = 0;
try {
  if (existsSync(file)) count = Number.parseInt(readFileSync(file, "utf8"), 10) || 0;
} catch {}
count += 1;
try {
  writeFileSync(file, String(count));
} catch {}

// Housekeeping: drop counters older than 7 days, at most once per 200 calls.
if (count % 200 === 1) {
  try {
    for (const f of readdirSync(dir)) {
      const p = join(dir, f);
      if (f.startsWith("calls-") && Date.now() - statSync(p).mtimeMs > 7 * 864e5) unlinkSync(p);
    }
  } catch {}
}

if (count < first || (count - first) % every !== 0) quit();
addContext(
  "PostToolUse",
  `forja: ${count} chamadas de ferramenta nesta sessão. Quando a etapa atual fechar (teste verde, plano aprovado, tarefa concluída) — nunca no meio de uma depuração — sugira ao usuário /compact com o que manter, ou salvar a sessão (skill sessao) e /clear. Veja a skill compacto.`
);
