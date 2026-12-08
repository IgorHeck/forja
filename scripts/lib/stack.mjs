// Stack detection shared by the session-start hook, forja-regras, forja-check and forja-doctor.
// Reads only marker files (no network, no installs). Looks at the root and at first-level
// subfolders, so monorepos like backend/ (Spring) + frontend/ (Angular) are detected.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, basename } from "node:path";

const SKIP = new Set(["node_modules", ".git", "dist", "build", "target", "out", ".next", "vendor", "bin", "obj", ".venv", "venv", "coverage", ".forja", ".claude", ".idea", ".vscode"]);

function read(p) {
  try {
    return readFileSync(p, "utf8");
  } catch {
    return "";
  }
}

function list(dir) {
  try {
    return readdirSync(dir);
  } catch {
    return [];
  }
}

function isDir(p) {
  try {
    return statSync(p).isDirectory();
  } catch {
    return false;
  }
}

function detectModule(dir) {
  const found = { dir, languages: new Set(), frameworks: new Set(), tools: {} };
  const files = list(dir);
  const has = (f) => files.includes(f);

  if (has("package.json")) {
    let pkg = {};
    try {
      pkg = JSON.parse(read(join(dir, "package.json")));
    } catch {}
    const deps = { ...pkg.dependencies, ...pkg.devDependencies, ...pkg.peerDependencies };
    const dep = (n) => Object.prototype.hasOwnProperty.call(deps, n);
    found.languages.add(has("tsconfig.json") || dep("typescript") ? "typescript" : "javascript");
    if (dep("@angular/core")) found.frameworks.add("angular");
    if (dep("react")) found.frameworks.add("react");
    if (dep("next")) found.frameworks.add("nextjs");
    if (dep("vue")) found.frameworks.add("vue");
    if (dep("nuxt")) found.frameworks.add("nuxt");
    if (dep("@nestjs/core")) found.frameworks.add("nestjs");
    if (dep("express") || dep("fastify") || dep("hono")) found.frameworks.add("node-http");
    if (dep("prisma") || dep("@prisma/client")) found.frameworks.add("prisma");
    for (const t of ["vitest", "jest", "karma", "jasmine-core", "@playwright/test", "cypress", "mocha"]) if (dep(t)) found.frameworks.add(t.replace(/^@playwright\/test$/, "playwright").replace("jasmine-core", "jasmine"));
    found.tools.packageManager = has("pnpm-lock.yaml") ? "pnpm" : has("yarn.lock") ? "yarn" : has("bun.lockb") || has("bun.lock") ? "bun" : "npm";
    found.tools.scripts = pkg.scripts || {};
  }

  const gradle = files.find((f) => /^build\.gradle(\.kts)?$/.test(f));
  if (has("pom.xml") || gradle) {
    const build = read(join(dir, has("pom.xml") ? "pom.xml" : gradle));
    found.languages.add("java");
    if (/kotlin/i.test(build) || isDir(join(dir, "src", "main", "kotlin"))) found.languages.add("kotlin");
    if (/spring-boot/i.test(build)) found.frameworks.add("spring-boot");
    if (/quarkus/i.test(build)) found.frameworks.add("quarkus");
    if (/hibernate|spring-boot-starter-data-jpa|jakarta\.persistence/i.test(build)) found.frameworks.add("jpa");
    if (/mybatis/i.test(build)) found.frameworks.add("mybatis");
    if (/jacoco/i.test(build)) found.frameworks.add("jacoco");
    if (/checkstyle/i.test(build)) found.frameworks.add("checkstyle");
    if (/spotbugs/i.test(build)) found.frameworks.add("spotbugs");
    if (/testcontainers/i.test(build)) found.frameworks.add("testcontainers");
    found.tools.buildTool = has("pom.xml") ? "maven" : "gradle";
    found.tools.wrapper = has("mvnw") || has("gradlew");
    if (isDir(join(dir, "src", "main", "resources", "db", "migration"))) found.languages.add("sql");
  }

  if (has("pyproject.toml") || has("requirements.txt") || has("setup.py") || has("Pipfile")) {
    const meta = read(join(dir, "pyproject.toml")) + read(join(dir, "requirements.txt")) + read(join(dir, "Pipfile"));
    found.languages.add("python");
    if (/django/i.test(meta)) found.frameworks.add("django");
    if (/fastapi/i.test(meta)) found.frameworks.add("fastapi");
    if (/flask/i.test(meta)) found.frameworks.add("flask");
    if (/pytest/i.test(meta) || isDir(join(dir, "tests"))) found.frameworks.add("pytest");
    if (/\bruff\b/i.test(meta) || has("ruff.toml") || has(".ruff.toml")) found.frameworks.add("ruff");
    if (/\bmypy\b/i.test(meta)) found.frameworks.add("mypy");
    found.tools.packageManager = has("uv.lock") ? "uv" : has("poetry.lock") ? "poetry" : "pip";
  }

  if (has("go.mod")) {
    found.languages.add("golang");
    if (files.some((f) => /^\.golangci\./.test(f))) found.frameworks.add("golangci-lint");
  }

  if (files.some((f) => /\.(csproj|sln|fsproj)$/i.test(f))) {
    found.languages.add("csharp");
    const proj = files.filter((f) => /\.csproj$/i.test(f)).map((f) => read(join(dir, f))).join("\n");
    if (/Microsoft\.NET\.Sdk\.Web|AspNetCore/i.test(proj)) found.frameworks.add("aspnetcore");
    if (/EntityFrameworkCore/i.test(proj)) found.frameworks.add("efcore");
  }

  if (has("composer.json")) {
    found.languages.add("php");
    if (/laravel\/framework/.test(read(join(dir, "composer.json")))) found.frameworks.add("laravel");
  }

  for (const d of ["migrations", "migration", "db", "sql", "prisma", "alembic", "flyway", "liquibase"]) {
    if (isDir(join(dir, d))) found.languages.add("sql");
  }
  if (files.some((f) => /\.sql$/i.test(f))) found.languages.add("sql");

  const webFrameworks = ["angular", "react", "vue", "nuxt", "nextjs"];
  if (webFrameworks.some((f) => found.frameworks.has(f)) || has("index.html")) found.languages.add("web");

  return found;
}

/** Detects the stack of a project. Returns plain arrays so it can be printed as JSON. */
export function detectStack(root) {
  const modules = [];
  const top = detectModule(root);
  if (top.languages.size) modules.push(top);
  for (const name of list(root)) {
    if (SKIP.has(name) || name.startsWith(".")) continue;
    const p = join(root, name);
    if (!isDir(p)) continue;
    const m = detectModule(p);
    if (m.languages.size) modules.push(m);
  }
  const languages = new Set();
  const frameworks = new Set();
  for (const m of modules) {
    m.languages.forEach((l) => languages.add(l));
    m.frameworks.forEach((f) => frameworks.add(f));
  }
  return {
    root,
    languages: [...languages].sort(),
    frameworks: [...frameworks].sort(),
    modules: modules.map((m) => ({
      dir: m.dir === root ? "." : basename(m.dir),
      path: m.dir,
      languages: [...m.languages].sort(),
      frameworks: [...m.frameworks].sort(),
      tools: m.tools,
    })),
  };
}

// Which forja rule sets fit a detected stack. `common` is always included.
export function ruleSetsFor(stack) {
  const sets = new Set(["common"]);
  const L = new Set(stack.languages);
  const F = new Set(stack.frameworks);
  if (L.has("typescript") || L.has("javascript")) sets.add("typescript");
  if (L.has("java")) sets.add("java");
  if (L.has("kotlin")) sets.add("kotlin");
  if (L.has("python")) sets.add("python");
  if (L.has("golang")) sets.add("golang");
  if (L.has("csharp")) sets.add("csharp");
  if (L.has("php")) sets.add("php");
  if (L.has("sql")) sets.add("sql");
  if (L.has("web")) sets.add("web");
  if (F.has("angular")) sets.add("angular");
  if (F.has("react") || F.has("nextjs")) sets.add("react");
  if (F.has("vue") || F.has("nuxt")) sets.add("vue");
  return [...sets];
}

// Project root: nearest folder (up to 8 levels) with a project marker.
const MARKERS = [".git", "package.json", "pom.xml", "build.gradle", "build.gradle.kts", "pyproject.toml", "requirements.txt", "go.mod", "composer.json", "Cargo.toml", "forja"];

export function findProjectRoot(start) {
  let dir = start;
  for (let i = 0; i < 8 && dir; i++) {
    if (MARKERS.some((m) => existsSync(join(dir, m)))) return dir;
    const parent = join(dir, "..");
    if (parent === dir) break;
    dir = parent;
  }
  return null;
}
