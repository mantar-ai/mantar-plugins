# Releasing a new version (mantar.ai maintainers)

1. Change the skills, agents or tools under `plugins/mantar-code-guru/`.
2. Run every check; all must pass:
   `node --test coverage/coverage.test.mjs plugins/mantar-code-guru/scripts/*.test.mjs`
   and `claude plugin validate .`
3. Bump the version in two places, to the same value:
   `plugins/mantar-code-guru/.claude-plugin/plugin.json` (`version`) and
   `plugins/mantar-code-guru/bin/_env` (`MANTAR_CODE_VERSION`). A test fails
   if they differ; the other tests read the version from `_env`.
4. Add a section to `CHANGELOG.md`.
5. Commit, tag and push, then move `stable` to the release (Claude Code
   users follow `stable`):
   `git tag mantar-code-guru--vX.Y.Z && git push origin main --tags`
   `git push origin mantar-code-guru--vX.Y.Z^{commit}:refs/heads/stable`
6. Build the zip with `scripts/build-zip.sh` and upload it to mantar.ai.

Who gets it:
- Claude Code users with marketplace auto-update on get it at their next
  start; others with `claude plugin update mantar-code-guru@mantar-plugins`.
  Teams can enforce it with managed settings (`extraKnownMarketplaces`,
  `enabledPlugins`).
- Codex, Copilot, Cursor and Gemini CLI users get it through
  `mantar-code-update`: weekly when they chose auto, as a notice when they
  chose notify.
- Prompeteer Teammates: the agent card and its skills update through the
  Prompeteer release.
