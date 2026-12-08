---
name: criar-mcp
description: "Guides building an MCP (Model Context Protocol) server that connects Claude to an API or service: research the API, design a small set of clearly named tools, implement in TypeScript with the official SDK (or Python), choose stdio for local or Streamable HTTP for remote, handle auth (API keys in env for stdio, OAuth 2.1 bearer validation for HTTP), return actionable errors, paginate, test with the MCP Inspector and with 10 realistic evaluation questions, then register it in Claude Code. Argument: <service or API the server should connect>. Triggers: \"criar um servidor MCP\", \"conectar o Claude a uma API\", \"MCP para o meu sistema\", \"build an MCP server\", \"MCP server for this API\", \"expose my API to Claude\". Not for: writing a skill (escrever-skill), designing a public REST API (api-design)."
license: MIT
metadata:
  role: tool
  department: processo
  argument-hint: "<service or API to connect>"
  forja-version: "0.2.0"
---

# Building an MCP server

An MCP server lets Claude (or any MCP client) use a service through tools. The quality of the server is measured by whether a model can finish real tasks with it, not by how many endpoints it wraps.

## When to use
- The user wants Claude to read or act on an API or system of theirs (their clinic SaaS, an internal service, a SaaS tool without an official server).
- An existing MCP server must be reviewed, tested or migrated to the current SDK.

**Not for:** reusable instructions without a live connection (`escrever-skill`), designing the HTTP API itself (`api-design`), a one-off script that calls an API once, and connecting an existing published server (that is `claude mcp add`; see Rule 18). Betha systems are covered by the separate `betha` plugin.

## Core principles
1. **Tasks, not endpoints.** Design tools around what a model needs to accomplish. Cover the API broadly where it is simple, and add a few workflow tools where several calls are always combined.
2. **Few, well-named tools beat many clever ones.** Names, descriptions and parameter text are the model's only manual.
3. **Errors are instructions.** An error should tell the model what to do next.
4. **Small outputs.** Paginate, filter, cap response size; the context window is the scarce resource.
5. **Least privilege.** Start read-only; every write tool is declared and gated.
6. **Test with questions a person would ask**, then fix the tools, not the questions.

## Workflow
1. **Understand the service.** Read its API docs: endpoints, auth, rate limits, data model. Ask the user which 3-5 tasks matter most. Result: a task list and the API calls behind each.
2. **Read the protocol and SDK docs** (Rule 1, Rule 2). Result: transport and SDK version chosen and written down.
3. **Design the tool list** (Rules 5-10) in a table: name, purpose, inputs, output, read-only or not. Show it to the user before coding. Result: approved tool table.
4. **Scaffold** the project: `src/index.ts` (server factory and transport), `src/api.ts` (client, errors), `src/tools/`, constants. Result: it builds.
5. **Implement** the shared pieces first (API client with timeout and auth, error mapper, pagination helper), then each tool. Result: each tool callable.
6. **Build and inspect.** `npm run build`, then the MCP Inspector (Rule 14). Result: every tool listed with correct schema and annotations, each exercised once.
7. **Evaluate.** Write 10 realistic, read-only questions with verifiable answers, run a model against the server, read where it struggled (Rule 15). Result: tools renamed or reshaped; evaluation file saved.
8. **Secure and document.** Walk the security rules (Rules 11-13); write a README with install, env vars, tools and examples. Result: no secret in the repository.
9. **Register in Claude Code** (Rule 18) after showing the user the exact command and the scope. Result: the server shows up and one real call works.

## Rules

### Choices
1. Pick the transport from where the server runs: stdio for a local process started by the client; Streamable HTTP for a remote or multi-client server (stateless JSON responses are the simpler default to scale). Do not build on the deprecated SSE transport.
2. Language and SDK: TypeScript is the default (strong SDK, typing, linting). The official TypeScript SDK has two lines: v2 (`@modelcontextprotocol/server`, the current stable release) and v1 (`@modelcontextprotocol/sdk`, bug and security fixes only). Use v2 for a new server. If a project already depends on v1, say so once, offer the official codemod (`npx @modelcontextprotocol/codemod@latest v1-to-v2 .`), and continue on v1 unless the user agrees to migrate. Never mix imports from the two. Read the SDK README and the docs index before writing code; examples online are often v1.
3. Python (FastMCP) is a good choice when the service already has a Python client; the same rules apply.
4. Name the server `{service}-mcp-server` (TypeScript) or `{service}_mcp` (Python), without version numbers.

### Tool design
5. Tool names: snake_case, service prefix, verb first (`clinic_list_appointments`, `clinic_create_appointment`), because the server will sit next to others.
6. Each tool does one thing, has a `title`, a description that says what it does and when to use it, and input schemas validated with Zod (TypeScript) or Pydantic (Python), with constraints and a `.describe()` on every field. Reject unknown arguments where it matters.
7. Set annotations honestly on every tool: `readOnlyHint`, `destructiveHint`, `idempotentHint`, `openWorldHint`. They are hints for clients, not security.
8. List and search tools take `limit` (default 20-50) and `offset` or a cursor, and return `has_more` and the next offset. Cap the response (a character limit, for example 25,000) by returning fewer items and saying so.
9. Support a concise and a detailed output where records are large; prefer human-readable names next to ids; return structured content with a text copy for clients that read only text.
10. Error messages say what failed and the next step: "Appointment not found. Use clinic_list_appointments to see valid ids." Never return stack traces or internal hostnames; log them server-side.

### Security and auth
11. stdio servers must not write protocol-breaking text to stdout; log to stderr. Credentials come from environment variables supplied by the client configuration, never from code or from the repository; validate their presence at startup with a clear message. The MCP specification says stdio servers should read credentials from the environment, not run the HTTP authorization flow.
12. HTTP servers exposed beyond localhost must authenticate every request. The MCP authorization specification (optional, for HTTP transports) is built on OAuth 2.1: the server acts as a resource server, publishes Protected Resource Metadata (RFC 9728), validates that each access token was issued for this server (audience, RFC 8707 resource), rejects invalid or expired tokens with 401 and insufficient scope with 403, accepts tokens only in the `Authorization: Bearer` header (never in the query string), and never passes a client's token on to another service. With the TypeScript SDK use its bearer-auth middleware and token-verifier hook rather than hand-rolling it. Bind local HTTP servers to `127.0.0.1` and validate the `Host` and `Origin` headers (DNS rebinding protection).
13. Validate every input: sanitize file paths (no traversal), check URLs and identifiers, limit sizes, never build shell commands from tool arguments. Treat text returned by the upstream API as untrusted content, since it can carry prompt injection. Write tools that change data, send messages, charge money or delete must be separate, annotated, and described so the client asks the user to confirm; keep the first version read-only. A server that touches patient or customer data needs the `lgpd` and `seguranca` review before any non-local use.

### Testing and delivery
14. Test with the MCP Inspector (`npx @modelcontextprotocol/inspector node path/to/server/index.js`; needs a recent Node, see its docs; `--cli` mode lists tools with `--method tools/list` for scripts and CI). Call every tool with valid, invalid and empty input. The Inspector stores OAuth tokens and `env:` values in the OS keychain or, without one, an unencrypted file: do not use real production secrets in shared machines.
15. Evaluation: write 10 questions that are independent, read-only, realistic, need several tool calls, have one verifiable answer, and will not change over time; solve them yourself first to confirm the answers; run a model with the server and read the transcripts for wrong tool picks and wasted calls. Save them as an XML or JSON file in the repository.
16. Quality gate before release: build passes, strict types, no `any`, no duplicated code, timeouts on every upstream call, cancellation passed through where the SDK provides it, README accurate.
17. Do not publish the package or deploy the server anywhere without showing the user the target, the credentials it needs and who can reach it, and getting explicit confirmation.
18. Register locally with Claude Code: `claude mcp add --transport http <name> <url>` for a remote server, or `claude mcp add --env KEY=value --transport stdio <name> -- <command> [args]` for a local one (the `--` separates Claude's options from the server's command). Scopes: `local` (default, only you in this project), `project` (written to `.mcp.json`, shared through version control, with an approval prompt), `user` (all your projects). Show the user the command and scope first; never commit a secret into `.mcp.json` (use `${VAR}` expansion). Only connect servers you trust: external content can carry prompt injection.
19. Windows: whether `npx`-based servers need a `cmd /c` wrapper in the Claude Code configuration is not confirmed in the pages read; check the Claude Code MCP page before documenting it.

## Anti-patterns
- One tool per endpoint with raw JSON responses of 100 KB.
- Generic names (`search`, `get`) that collide with other servers.
- Errors like "400 Bad Request" with no hint.
- A write tool that is not annotated and not described as dangerous.
- Credentials in code, in `.mcp.json` or in tool arguments.
- Logging to stdout in a stdio server.
- Skipping evaluation: the first real use by a model finds what unit tests never will.
- Passing a user's token through to a third-party API (confused deputy).

## Handoffs
- `api-design`: if the API behind the server is yours and has gaps (pagination, error shape) that hurt the tools.
- `integracoes-webhooks`: the upstream calls and retries.
- `segredos-config`: how keys and tokens are stored and rotated.
- `seguranca`, `lgpd`: review for servers that expose sensitive data.
- `testar-webapp`, `verificar`: testing the finished server.
- `escrever-skill`: a skill that tells Claude when and how to use the server's tools.

## Sources
- [mcp-builder skill (anthropics/skills, Apache-2.0)](https://github.com/anthropics/skills/tree/main/skills/mcp-builder) — four-phase process, tool naming, pagination, annotations, evaluation method (10 questions), TypeScript v2 vs v1 guidance, quality checklist.
- [Build an MCP server (modelcontextprotocol.io)](https://modelcontextprotocol.io/docs/develop/build-server) — tools, resources, prompts; logging rule for stdio servers.
- [MCP authorization specification](https://modelcontextprotocol.io/specification/draft/basic/authorization) — optional, OAuth 2.1 based, Protected Resource Metadata, audience validation, 401/403, Bearer header only, stdio takes credentials from the environment.
- [MCP TypeScript SDK README](https://raw.githubusercontent.com/modelcontextprotocol/typescript-sdk/main/README.md) — `@modelcontextprotocol/server` is the current stable line; install and minimal server.
- [MCP Inspector docs](https://modelcontextprotocol.io/docs/tools/inspector) — web, `--cli` and `--tui` modes, secret storage warning.
- [Connect Claude Code to tools via MCP](https://code.claude.com/docs/en/mcp) — `claude mcp add`, scopes, `.mcp.json`, trust warning.
