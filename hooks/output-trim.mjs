#!/usr/bin/env node
// forja output-trim (PreToolUse: Bash). Profile standard.
//
// Test and build commands print thousands of lines (Maven, Gradle, Karma, Jest, pytest...).
// All of it would enter Claude's context. This hook rewrites the command so only the LAST N
// lines come back (failures and summaries are printed at the end), keeping the real exit code
// (set -o pipefail). N depends on the spending level: baixo 40 · medio 80 · alto 200.
//
// Not touched: commands that already pipe or redirect, watch modes, anything that is not a
// test/build/lint/typecheck runner. Need the full log? FORJA_DISABLED_HOOKS=output-trim, or
// ask Claude to write it to a file (`... > build.log`) and grep it.

import { env } from "node:process";
import { hookEnabled, readInput, emit, quit } from "./lib/runtime.mjs";
import { findProjectRoot } from "../scripts/lib/stack.mjs";
import { resolveLevel } from "../scripts/lib/nivel.mjs";

if (!hookEnabled("output-trim", "standard")) quit();
const input = await readInput();
const command = input?.tool_input?.command;
if (!input || input.tool_name !== "Bash" || typeof command !== "string") quit();

const cmd = command.trim();
if (/[|>]|\btail\b|\bhead\b|--watch\b|\bwatch\b|\b(?:dev|serve|start)\b(?!\S)/.test(cmd) || cmd.includes("\n")) quit();

const RUNNERS = [
  /^(?:\.\/)?(?:mvnw?|mvnw\.cmd)\b.*\b(?:test|verify|install|package|compile|check)\b/,
  /^(?:\.\/)?(?:gradlew?|gradlew\.bat)\b.*\b(?:test|check|build|assemble|compile\w*)\b/,
  /^(?:npm|pnpm|yarn|bun)\s+(?:run\s+)?(?:test|build|lint|typecheck|type-check|check|e2e)(?::[\w-]+)?\b/,
  /^npx\s+(?:--no-install\s+)?(?:vitest|jest|tsc|ng\s+(?:test|build|lint)|eslint|playwright\s+test|cypress\s+run)\b/,
  /^ng\s+(?:test|build|lint)\b/,
  /^(?:python3?\s+-m\s+)?(?:pytest|mypy|ruff\s+check)\b/,
  /^go\s+(?:test|build|vet)\b/,
  /^golangci-lint\s+run\b/,
  /^dotnet\s+(?:test|build)\b/,
  /^cargo\s+(?:test|build|clippy)\b/,
  /^(?:vendor\/bin\/)?(?:phpunit|phpstan)\b/,
];
// Allow "cd dir && <runner>" chains: every part must be cd or a runner.
const parts = cmd.split(/\s*&&\s*/);
const isRunner = (p) => RUNNERS.some((re) => re.test(p.trim()));
if (!parts.some(isRunner) || !parts.every((p) => /^cd\s+\S+$/.test(p.trim()) || isRunner(p))) quit();

const root = findProjectRoot(input.cwd || process.cwd());
const { info, level } = resolveLevel(root, env);
const n = Number.parseInt(env.FORJA_TRIM_LINES || "", 10) || info.trimLines;

emit({
  hookSpecificOutput: {
    hookEventName: "PreToolUse",
    updatedInput: { ...input.tool_input, command: `set -o pipefail; ( ${cmd} ) 2>&1 | tail -n ${n}` },
    additionalContext: `forja output-trim: saída limitada às últimas ${n} linhas (nível ${level}); o código de saída é o real. Para o log completo, redirecione para um arquivo e use grep.`,
  },
});
