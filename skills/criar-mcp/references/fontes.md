# Building an MCP server — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [mcp-builder skill (anthropics/skills, Apache-2.0)](https://github.com/anthropics/skills/tree/main/skills/mcp-builder) — four-phase process, tool naming, pagination, annotations, evaluation method (10 questions), TypeScript v2 vs v1 guidance, quality checklist.
- [Build an MCP server (modelcontextprotocol.io)](https://modelcontextprotocol.io/docs/develop/build-server) — tools, resources, prompts; logging rule for stdio servers.
- [MCP authorization specification](https://modelcontextprotocol.io/specification/draft/basic/authorization) — optional, OAuth 2.1 based, Protected Resource Metadata, audience validation, 401/403, Bearer header only, stdio takes credentials from the environment.
- [MCP TypeScript SDK README](https://raw.githubusercontent.com/modelcontextprotocol/typescript-sdk/main/README.md) — `@modelcontextprotocol/server` is the current stable line; install and minimal server.
- [MCP Inspector docs](https://modelcontextprotocol.io/docs/tools/inspector) — web, `--cli` and `--tui` modes, secret storage warning.
- [Connect Claude Code to tools via MCP](https://code.claude.com/docs/en/mcp) — `claude mcp add`, scopes, `.mcp.json`, trust warning.
