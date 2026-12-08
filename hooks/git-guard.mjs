#!/usr/bin/env node
// forja git-guard: asks for confirmation before risky git commands.
// OFF by default. Turned on by FORJA_GIT_GUARD=on, or by the strict profile
// (FORJA_HOOK_PROFILE=strict). FORJA_GIT_GUARD=off keeps it off even in strict.
// It never blocks outright: it returns "ask", so you still decide.

import { stdout, env } from "node:process";
import { hookEnabled, readInput, shellParts } from "./lib/runtime.mjs";

const flag = (env.FORJA_GIT_GUARD || "").toLowerCase();
const on = flag === "on" ? hookEnabled("git-guard", "minimal") : flag !== "off" && hookEnabled("git-guard", "strict");
if (!on) process.exit(0);

const input = await readInput();
const command = input?.tool_input?.command;
if (!input || !["Bash", "PowerShell"].includes(input.tool_name) || typeof command !== "string") process.exit(0);

const parts = shellParts(command);

const rules = [
  [/\bgit\s+(?:-C\s+\S+\s+)?push\b.*(?:--force(?!-with-lease)\b|--force-with-lease\b|\s-f\b|\s-[a-zA-Z]*f[a-zA-Z]*\b)/, "force push rewrites remote history"],
  [/\bgit\s+(?:-C\s+\S+\s+)?push\b.*(?:--delete\b|\s:[\w./-]+)/, "deletes a remote branch"],
  [/\bgit\s+(?:-C\s+\S+\s+)?push\b.*\b(?:origin|upstream)\s+(?:HEAD:)?(?:main|master)\b/, "pushes straight to the main branch (use a pull request)"],
  [/\bgit\s+(?:-C\s+\S+\s+)?reset\s+--hard\b/, "reset --hard discards uncommitted work"],
  [/\bgit\s+(?:-C\s+\S+\s+)?clean\b.*\s-[a-zA-Z]*f/, "git clean -f deletes untracked files"],
  [/\bgit\s+(?:-C\s+\S+\s+)?checkout\s+(?:--\s+)?\.(?:\s|$)/, "checkout . discards working-tree changes"],
  [/\bgit\s+(?:-C\s+\S+\s+)?restore\b.*(?:\s\.(?:\s|$)|--worktree)/, "restore discards working-tree changes"],
  [/\bgit\s+(?:-C\s+\S+\s+)?branch\s+(?:-D\b|.*--delete\s+--force|.*-d\s+-f)/, "force-deletes a branch"],
  [/\bgit\s+(?:-C\s+\S+\s+)?(?:rebase|commit\s+--amend)\b/, "rewrites commit history; confirm the commits are not pushed"],
  [/\bgit\s+(?:-C\s+\S+\s+)?(?:filter-branch|filter-repo)\b/, "rewrites the whole history"],
  [/\bgit\s+(?:-C\s+\S+\s+)?stash\s+(?:drop|clear)\b/, "drops stashed work"],
  [/\bgit\s+(?:-C\s+\S+\s+)?(?:commit|push|merge)\b.*--no-verify\b/, "skips hooks and checks"],
  [/\bgit\s+(?:-C\s+\S+\s+)?reflog\s+(?:expire|delete)\b|\bgit\s+gc\b.*--prune=now/, "destroys recovery points"],
];

const hits = [];
for (const part of parts) {
  for (const [re, why] of rules) if (re.test(part)) hits.push(`${why}: ${part.slice(0, 160)}`);
}
if (hits.length === 0) process.exit(0);

stdout.write(
  JSON.stringify({
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: "ask",
      permissionDecisionReason: `forja git-guard: ${hits.join(" | ")}. Show the exact command and what it affects, then confirm.`,
    },
  })
);
