// Shared detection patterns used by the hooks (edit-guard, bash-guard, post-edit,
// stop-check) and by scripts/forja-check.mjs, so every gate agrees on what a secret
// or a debug leftover is.

// High-confidence secrets: a hit blocks.
export const SECRET_PATTERNS = [
  { id: "private-key", name: "private key", re: /-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP |ENCRYPTED )?PRIVATE KEY-----/ },
  { id: "aws-access-key", name: "AWS access key", re: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/ },
  { id: "github-token", name: "GitHub token", re: /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{22,})\b/ },
  { id: "anthropic-key", name: "Anthropic API key", re: /\bsk-ant-[A-Za-z0-9_-]{20,}/ },
  { id: "openai-key", name: "OpenAI API key", re: /\bsk-(?:proj-|svcacct-)?[A-Za-z0-9_-]{40,}/ },
  { id: "stripe-live", name: "Stripe live key", re: /\b[sr]k_live_[A-Za-z0-9]{20,}/ },
  { id: "slack-token", name: "Slack token", re: /\bxox[abposr]-[A-Za-z0-9-]{10,}/ },
  { id: "google-api-key", name: "Google API key", re: /\bAIza[0-9A-Za-z_-]{35}\b/ },
  { id: "npm-token", name: "npm token", re: /\bnpm_[A-Za-z0-9]{36}\b/ },
];

// Heuristic secrets: a hit warns (the value may be a placeholder).
export const GENERIC_SECRET_PATTERNS = [
  {
    id: "assigned-secret",
    name: "hardcoded credential",
    re: /(?:password|passwd|pwd|senha|secret|api[_-]?key|access[_-]?token|auth[_-]?token|client[_-]?secret)["']?\s*[:=]\s*["']([^"'\s]{8,})["']/i,
    group: 1,
  },
  {
    id: "connection-string",
    name: "connection string with password",
    re: /\b(?:postgres(?:ql)?|mysql|mariadb|mongodb(?:\+srv)?|redis|rediss|amqps?|sqlserver|jdbc:[a-z]+):\/\/[^:\s/@]+:([^@\s]+)@/i,
    group: 1,
  },
];

const PLACEHOLDER = /^(?:\$\{[^}]*\}|\{\{[^}]*\}\}|<[^>]*>|%[A-Z_]+%|\$[A-Z_][A-Z0-9_]*|process\.env\.\w+|env\(.*\)|.*(?:change[_-]?me|example|exemplo|placeholder|your[_-]|sua[_-]|seu[_-]|dummy|fake|teste?|sample|redacted|xxx|\*\*\*).*|password|senha|secret|postgres|root|admin|user|pass)$/i;

export function isPlaceholder(value) {
  return !value || PLACEHOLDER.test(value.trim());
}

/** Returns [{ id, name, level: "block"|"warn", line }] for the given text. */
export function findSecrets(text) {
  const hits = [];
  const lines = String(text || "").split("\n");
  lines.forEach((line, i) => {
    for (const p of SECRET_PATTERNS) if (p.re.test(line)) hits.push({ id: p.id, name: p.name, level: "block", line: i + 1 });
    for (const p of GENERIC_SECRET_PATTERNS) {
      const m = line.match(p.re);
      if (m && !isPlaceholder(m[p.group])) hits.push({ id: p.id, name: p.name, level: "warn", line: i + 1 });
    }
  });
  return hits;
}

const DEBUG_BY_EXT = [
  { exts: [".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs", ".vue", ".svelte"], res: [/\bconsole\.(?:log|debug|trace)\(/, /^\s*debugger\s*;?\s*$/] },
  { exts: [".java", ".kt", ".kts"], res: [/\bSystem\.(?:out|err)\.print/, /\.printStackTrace\(\s*\)/] },
  { exts: [".py"], res: [/\bbreakpoint\(\s*\)/, /\bpdb\.set_trace\(/, /\bipdb\.set_trace\(/] },
  { exts: [".go"], res: [/\bspew\.Dump\(/] },
  { exts: [".cs"], res: [/\bDebugger\.Break\(\s*\)/] },
  { exts: [".php"], res: [/\b(?:var_dump|print_r|dd|dump)\(/] },
  { exts: [".rb"], res: [/\bbinding\.pry\b/, /\bbyebug\b/] },
];

// Files where printing is legitimate (CLIs, scripts, tests, tooling).
const DEBUG_EXEMPT = /(?:^|[\\/])(?:scripts?|bin|cli|tools?|tests?|__tests__|spec|e2e|cypress|playwright|examples?|hooks)[\\/]|\.(?:test|spec|e2e|stories)\.[a-z]+$|(?:^|[\\/])(?:Main|Application|main)\.(?:java|kt|go)$/i;

export function debugPatternsFor(filePath) {
  const lower = String(filePath || "").toLowerCase();
  if (DEBUG_EXEMPT.test(lower)) return [];
  const entry = DEBUG_BY_EXT.find((e) => e.exts.some((x) => lower.endsWith(x)));
  return entry ? entry.res : [];
}

/** Returns [{ line, text }] of debug leftovers in `text` for a file path. */
export function findDebug(filePath, text) {
  const res = debugPatternsFor(filePath);
  if (!res.length) return [];
  const hits = [];
  String(text || "")
    .split("\n")
    .forEach((line, i) => {
      const t = line.trim();
      if (t.startsWith("//") || t.startsWith("#") || t.startsWith("*")) return;
      if (res.some((re) => re.test(line))) hits.push({ line: i + 1, text: t.slice(0, 120) });
    });
  return hits;
}

// Linter / formatter / static-analysis configs: editing an existing one to make a check pass
// is the classic way of hiding a problem instead of fixing it.
const PROTECTED_CONFIG = [
  /^\.?eslintrc(?:\.[a-z]+)?$/i, /^eslint\.config(?:\.[\w-]+)*\.(?:js|mjs|cjs|ts|mts|cts)$/i, /^\.eslintignore$/i,
  /^\.?prettierrc(?:\.[a-z]+)?$/i, /^prettier\.config(?:\.[\w-]+)*\.(?:js|mjs|cjs|ts)$/i, /^\.prettierignore$/i,
  /^\.?biome\.jsonc?$/i, /^\.?stylelintrc(?:\.[a-z]+)?$/i, /^stylelint\.config\.(?:js|mjs|cjs|ts)$/i, /^tslint\.json$/i,
  /^\.?ruff\.toml$/i, /^\.flake8$/i, /^\.pylintrc$/i, /^mypy\.ini$/i, /^\.mypy\.ini$/i,
  /^\.golangci\.(?:ya?ml|toml|json)$/i,
  /^checkstyle(?:[\w.-]*)\.xml$/i, /^(?:pmd|ruleset)(?:[\w.-]*)\.xml$/i, /^spotbugs(?:[\w.-]*)\.xml$/i, /^findbugs-exclude\.xml$/i,
  /^detekt(?:[\w.-]*)\.ya?ml$/i, /^\.editorconfig$/i, /^\.?markdownlint(?:[\w.-]*)$/i,
  /^phpstan(?:\.dist)?\.neon(?:\.dist)?$/i, /^\.php-cs-fixer(?:\.dist)?\.php$/i, /^phpcs\.xml(?:\.dist)?$/i,
  /^\.?stylecop\.json$/i, /^\.globalconfig$/i, /^sonar-project\.properties$/i,
];

export function isProtectedConfig(filePath) {
  const base = String(filePath || "").split(/[\\/]/).pop();
  return PROTECTED_CONFIG.some((re) => re.test(base));
}

export function isLockfile(filePath) {
  const base = String(filePath || "").split(/[\\/]/).pop();
  return /^(?:package-lock\.json|npm-shrinkwrap\.json|yarn\.lock|pnpm-lock\.yaml|bun\.lockb?|poetry\.lock|Pipfile\.lock|uv\.lock|composer\.lock|Gemfile\.lock|Cargo\.lock|go\.sum|packages\.lock\.json|gradle\.lockfile)$/.test(base);
}

export function isRealEnvFile(filePath) {
  const base = String(filePath || "").split(/[\\/]/).pop();
  return /^\.env(?:\.[\w-]+)?$/i.test(base) && !/\.(?:example|sample|template|dist|defaults?)$/i.test(base);
}

const CONVENTIONAL = /^(?:feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(?:\([\w./-]+\))?!?: \S/;

export function checkCommitSubject(subject) {
  const issues = [];
  const s = String(subject || "").trim();
  if (!s) return issues;
  if (!CONVENTIONAL.test(s)) issues.push("não segue Conventional Commits (`tipo(escopo): descrição`)");
  if (s.length > 72) issues.push(`assunto com ${s.length} caracteres (máximo 72)`);
  if (/\.$/.test(s)) issues.push("assunto termina com ponto");
  return issues;
}
