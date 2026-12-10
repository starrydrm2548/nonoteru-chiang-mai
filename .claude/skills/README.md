# Project skills

Third-party Claude Code skills vendored into this repo so every session on this
project (cloud or local Claude Code) can use them. Each was read before adding.

| Skill | Source (commit) | License | What was left out |
|---|---|---|---|
| `ponytail` | github.com/DietrichGebert/ponytail @ 7820327 | MIT | Plugin hooks/statusline (only `SKILL.md` kept) |
| `impeccable` | github.com/pbakaus/impeccable @ 6b31da1 | Apache-2.0 | `scripts/` launcher (downloads and runs a binary). The skill falls back to reading PRODUCT.md/DESIGN.md when the launcher is missing. |
| `ui-ux-pro-max` | github.com/nextlevelbuilder/ui-ux-pro-max-skill @ 7a2be25 | MIT | `scripts/tests/`, `scripts/validate_data.py`. Kept scripts are stdlib-only Python that search the local CSVs (no network, no subprocess). |

To update, re-copy from the source repo and re-review the diff.
