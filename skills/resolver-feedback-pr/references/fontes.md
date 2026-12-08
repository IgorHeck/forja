# Resolver feedback de PR — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [gh pr view manual](https://cli.github.com/manual/gh_pr_view) — `--comments`, `--json` fields (reviews, comments, reviewDecision, latestReviews).
- [gh pr edit manual](https://cli.github.com/manual/gh_pr_edit) — `--add-reviewer` also re-requests a review.
- [GitHub REST: pull request review comments](https://docs.github.com/en/rest/pulls/comments) — listing comments, `in_reply_to_id`, the replies endpoint, pagination limits.
- [GitHub Docs: commenting on a pull request](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/reviewing-changes-in-pull-requests/commenting-on-a-pull-request) — resolving conversations, who can resolve, out-of-scope feedback to an issue.
- [Superpowers: receiving-code-review](https://raw.githubusercontent.com/obra/superpowers/main/skills/receiving-code-review/SKILL.md) — verify first, no performative agreement, push back with reasons, implementation order, reply in threads.
- Every compound engineering's resolve-pr-feedback — mentioned in the brief; the page was not fetched. GraphQL `reviewThreads` field names are from general knowledge and flagged for verification.
