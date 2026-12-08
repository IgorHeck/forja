#!/usr/bin/env node
// forja post-edit (PostToolUse: Write, Edit, MultiEdit). Profile standard.
//
//   standard · debug leftovers in the text just written (console.log, System.out.println,
//              printStackTrace, breakpoint(), var_dump ...) → note for Claude
//   format   · FORJA_FORMAT=on (or profile strict): runs the project's own formatter on the file
//              when it is installed and configured (prettier, biome, ruff/black, gofmt,
//              google-java-format). Never installs anything.
//   types    · FORJA_TYPECHECK=on: `tsc --noEmit` on the TypeScript project, errors of this file only
//
// Formatter and type-check failures never block: the edit already happened.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, extname, isAbsolute, join, relative } from "node:path";
import { spawnSync } from "node:child_process";
import { env } from "node:process";
import { hookEnabled, atLeast, readInput, addContext, quit } from "./lib/runtime.mjs";
import { findDebug } from "../scripts/lib/patterns.mjs";

if (!hookEnabled("post-edit", "standard")) quit();
const input = await readInput();
if (!input) quit();
const ti = input.tool_input || {};
const filePath = ti.file_path || "";
if (!filePath) quit();
const cwd = input.cwd || process.cwd();
const abs = isAbsolute(filePath) ? filePath : join(cwd, filePath);
const rel = relative(cwd, abs).replace(/\\/g, "/");
const ext = extname(abs).toLowerCase();
const notes = [];

const written = [ti.content, ti.new_string, ...(Array.isArray(ti.edits) ? ti.edits.map((e) => e?.new_string) : [])]
  .filter((t) => typeof t === "string")
  .join("\n");
const debug = findDebug(abs, written);
if (debug.length) notes.push(`resto de depuração em ${rel}: ${debug.slice(0, 3).map((d) => `\`${d.text}\``).join(", ")} — remova ou troque pelo logger do projeto`);

const isWin = process.platform === "win32";
function run(cmd, args, dir, timeout = 20000) {
  return spawnSync(cmd, args, { cwd: dir, encoding: "utf8", timeout, shell: isWin, windowsHide: true });
}
function upFind(start, names) {
  let dir = start;
  for (let i = 0; i < 12; i++) {
    for (const n of names) if (existsSync(join(dir, n))) return dir;
    const parent = dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
  return null;
}
function localBin(root, name) {
  const p = join(root, "node_modules", ".bin", isWin ? `${name}.cmd` : name);
  return existsSync(p) ? p : null;
}
function onPath(name) {
  const r = spawnSync(isWin ? "where" : "which", [name], { encoding: "utf8", windowsHide: true });
  return r.status === 0;
}

const formatOn = String(env.FORJA_FORMAT || "").toLowerCase() === "on" || (String(env.FORJA_FORMAT || "").toLowerCase() !== "off" && atLeast("strict"));
if (formatOn && existsSync(abs)) {
  let result = null;
  if ([".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs", ".json", ".css", ".scss", ".html", ".vue", ".md", ".yml", ".yaml"].includes(ext)) {
    const root = upFind(dirname(abs), ["package.json"]);
    if (root) {
      const files = readdirSync(root);
      const pkg = (() => {
        try {
          return JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
        } catch {
          return {};
        }
      })();
      const biome = localBin(root, "biome");
      const prettier = localBin(root, "prettier");
      if (biome && files.some((f) => /^biome\.jsonc?$/.test(f))) result = ["biome", run(biome, ["format", "--write", abs], root)];
      else if (prettier && (files.some((f) => /prettier/.test(f)) || pkg.prettier)) result = ["prettier", run(prettier, ["--write", "--log-level", "warn", abs], root)];
    }
  } else if (ext === ".py") {
    const root = upFind(dirname(abs), ["pyproject.toml", "ruff.toml", ".ruff.toml", "setup.cfg"]) || cwd;
    if (onPath("ruff")) result = ["ruff format", run("ruff", ["format", abs], root)];
    else if (onPath("black")) result = ["black", run("black", ["-q", abs], root)];
  } else if (ext === ".go" && onPath("gofmt")) {
    result = ["gofmt", run("gofmt", ["-w", abs], dirname(abs))];
  } else if (ext === ".java" && onPath("google-java-format")) {
    result = ["google-java-format", run("google-java-format", ["--replace", abs], dirname(abs))];
  }
  if (result && result[1].status !== 0) {
    notes.push(`${result[0]} falhou em ${rel}: ${(result[1].stderr || result[1].stdout || "").trim().split("\n").slice(0, 3).join(" ")}`);
  }
}

if (String(env.FORJA_TYPECHECK || "").toLowerCase() === "on" && [".ts", ".tsx", ".mts", ".cts"].includes(ext)) {
  const root = upFind(dirname(abs), ["tsconfig.json"]);
  const tsc = root && (localBin(root, "tsc") || localBin(upFind(root, ["package.json"]) || root, "tsc"));
  if (tsc) {
    const r = run(tsc, ["--noEmit", "--pretty", "false", "-p", root], root, 90000);
    const base = abs.split(/[\\/]/).pop();
    const mine = (r.stdout || "").split("\n").filter((l) => l.includes(base) && /error TS\d+/.test(l));
    if (mine.length) notes.push(`tsc acusa ${mine.length} erro(s) em ${rel}: ${mine.slice(0, 3).map((l) => l.replace(/^.*?\(/, "(")).join(" | ")}`);
  }
}

if (!notes.length) quit();
addContext("PostToolUse", `forja post-edit: ${notes.join(". ")}.`);
