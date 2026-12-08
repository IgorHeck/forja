# Launch video from the code — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [latent-spaces/brag (MIT)](https://github.com/latent-spaces/brag) — the `brag` and `brag-slim` skills read in full: creative laws, tones, option table, rubric, delivery steps, voice opt-in rule, vertical safe zone.
- [brag music licence note](https://github.com/latent-spaces/brag/blob/main/skills/brag/assets/music/README.md) — bundled music is CC BY 4.0 and separate from the MIT code.
- [HyperFrames (HeyGen, Apache-2.0)](https://github.com/heygen-com/hyperframes) — requirements (Node 22.19+, FFmpeg) and `init`, `preview`, `render` commands.
- [brag docs: other agents](https://github.com/latent-spaces/brag/blob/main/docs/other-agents.md) — how the skills are installed outside Claude Code.
- Open question: `npx hyperframes check` and `npx hyperframes tts` are used by the brag skill but the Hyperframes README did not document them; confirm with `--help`.
