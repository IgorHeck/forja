import { test } from "node:test";
import assert from "node:assert/strict";
import { parseFrontmatter } from "../scripts/lib/frontmatter.mjs";
import { validate } from "../scripts/lib/schema.mjs";
import { findSecrets, findDebug, isProtectedConfig, isRealEnvFile, isLockfile, checkCommitSubject } from "../scripts/lib/patterns.mjs";
import { detectStack, ruleSetsFor } from "../scripts/lib/stack.mjs";
import { listChanges } from "../scripts/lib/changes.mjs";
import { project } from "./helpers.mjs";

test("frontmatter: nested maps, lists, quoted strings", () => {
  const { data, body } = parseFrontmatter('---\nname: x\ndescription: "a: b"\nmetadata:\n  department: qualidade\n  forja-version: "0.2.0"\npaths:\n  - "**/*.java"\n  - "**/pom.xml"\ntags: [a, b]\n---\n# Body\n');
  assert.equal(data.name, "x");
  assert.equal(data.description, "a: b");
  assert.equal(data.metadata.department, "qualidade");
  assert.deepEqual(data.paths, ["**/*.java", "**/pom.xml"]);
  assert.deepEqual(data.tags, ["a", "b"]);
  assert.match(body, /# Body/);
});

test("frontmatter: missing block is reported", () => {
  assert.equal(parseFrontmatter("# no front matter").error, "missing front matter");
});

test("schema: required, enum, pattern, additionalProperties", () => {
  const schema = { type: "object", required: ["a"], additionalProperties: false, properties: { a: { type: "string", pattern: "^x" }, b: { enum: [1, 2] } } };
  assert.deepEqual(validate({ a: "xy" }, schema), []);
  assert.equal(validate({}, schema).length, 1);
  assert.equal(validate({ a: "y", b: 3, c: 1 }, schema).length, 3);
});

test("patterns: secrets block, placeholders do not", () => {
  const key = "ghp_" + "a".repeat(36);
  assert.equal(findSecrets(`token = "${key}"`)[0].level, "block");
  assert.equal(findSecrets('password = "changeme123"').length, 0);
  assert.equal(findSecrets('senha: "${DB_SENHA}"').length, 0);
  assert.equal(findSecrets('password = "Xk29!mPq77zz"')[0].level, "warn");
  assert.equal(findSecrets("postgres://app:s3cr3tP4ss@db:5432/x")[0].id, "connection-string");
  assert.equal(findSecrets("postgres://user:password@localhost/x").length, 0);
});

test("patterns: debug leftovers per language, exempt paths", () => {
  assert.equal(findDebug("src/a.ts", "console.log(1)").length, 1);
  assert.equal(findDebug("src/a.ts", "// console.log(1)").length, 0);
  assert.equal(findDebug("src/a.test.ts", "console.log(1)").length, 0);
  assert.equal(findDebug("src/main/java/A.java", "System.out.println(x);").length, 1);
  assert.equal(findDebug("app/views.py", "breakpoint()").length, 1);
  assert.equal(findDebug("README.md", "console.log(1)").length, 0);
});

test("patterns: protected configs, env files, lockfiles, commit subjects", () => {
  assert.ok(isProtectedConfig("a/.eslintrc.json"));
  assert.ok(isProtectedConfig("eslint.config.mjs"));
  assert.ok(isProtectedConfig("config/checkstyle-rules.xml"));
  assert.ok(!isProtectedConfig("vite.config.ts"));
  assert.ok(!isProtectedConfig("tsconfig.json"));
  assert.ok(isRealEnvFile(".env.production"));
  assert.ok(!isRealEnvFile(".env.example"));
  assert.ok(isLockfile("frontend/package-lock.json"));
  assert.deepEqual(checkCommitSubject("feat(agenda): adiciona lembrete"), []);
  assert.equal(checkCommitSubject("ajusta coisas.").length, 2);
});

test("stack: monorepo with Spring backend and Angular frontend", () => {
  const dir = project({
    "backend/pom.xml": "<project><parent><artifactId>spring-boot-starter-parent</artifactId></parent><plugin>jacoco</plugin></project>",
    "backend/src/main/resources/db/migration/V1__init.sql": "create table x();",
    "frontend/package.json": JSON.stringify({ dependencies: { "@angular/core": "^19.0.0" }, devDependencies: { typescript: "5.6" } }),
  });
  const s = detectStack(dir);
  assert.deepEqual(s.languages, ["java", "sql", "typescript", "web"]);
  assert.ok(s.frameworks.includes("spring-boot") && s.frameworks.includes("angular"));
  assert.deepEqual(ruleSetsFor(s).sort(), ["angular", "common", "java", "sql", "typescript", "web"]);
});

test("stack: python, go and .NET markers", () => {
  const dir = project({ "pyproject.toml": "[project]\ndependencies=['fastapi','pytest']", "svc/go.mod": "module x", "api/Api.csproj": "<Project Sdk=\"Microsoft.NET.Sdk.Web\"/>" });
  const s = detectStack(dir);
  assert.ok(["python", "golang", "csharp"].every((l) => s.languages.includes(l)));
  assert.ok(s.frameworks.includes("fastapi") && s.frameworks.includes("aspnetcore"));
});

test("changes: progress and rigor from files; archive ignored", () => {
  const dir = project({
    "forja/changes/a/tasks.md": "- [x] 1\n- [X] 2\n- [ ] 3\n",
    "forja/changes/a/proposal.md": "**Rigor:** completo",
    "forja/changes/arquivo/old/tasks.md": "- [ ] x",
  });
  const [c, ...rest] = listChanges(dir);
  assert.equal(rest.length, 0);
  assert.equal(c.name, "a");
  assert.equal(c.done, 2);
  assert.equal(c.total, 3);
  assert.equal(c.rigor, "completo");
});
