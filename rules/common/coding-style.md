# Coding style (all languages)

Always loaded. Language rules in `../<language>/` refine it and win on conflict.

- Smallest code that solves today's need (skill `enxuto`): no abstraction before a second real caller, no option for a value that never varies.
- Match the repository: naming, layout, error handling and test style already there beat personal taste.
- Prefer immutable data and pure functions where natural (Java, Go, C# idioms may differ).
- Functions under ~50 lines, nesting under 4 (early returns), files under ~400 lines (800 max), organized by feature; named constants, no magic values.
- Never swallow errors; handle where something can be done, otherwise propagate with context; generic messages to users, details only in server logs; timeouts on network, file and database calls.
- Validate every external input at the boundary with a schema; never trust tenant or user ids sent by the client.
- Names say what things are; comments say why, never what.
- Before "done": no debug output, no commented-out code, no TODO without an issue; formatter and linter pass without weakening their config; run `verificar` (`scripts/forja-check.mjs`) and report real output.
- Answer directly: no preamble, no restating the request, tables over paragraphs; code, commands and errors always exact. Depth follows the spending level (`baixo` telegraphic, `alto` complete).
