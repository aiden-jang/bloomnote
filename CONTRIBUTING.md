# Contributing to Bloomnote

Use Node 22 (`nvm use`) and the pinned version of pnpm. Install with `pnpm install --frozen-lockfile`.
The [README](README.md) covers the two local servers; [CONVENTIONS.md](CONVENTIONS.md) records the
project’s engineering rules and boundaries.

## Changes and verification

The owner may commit verified changes directly to `main`. Contributions can use a branch and a
pull request. Commit messages follow Conventional Commits without a scope:
`fix: keep the note after a failed save`, `refactor: separate garden layouts`, or `docs: clarify local setup`.
Run `pnpm run verify` before publishing the change. Local browser journeys own their servers,
so stop manually running development servers first.

Keep pure decisions in `packages/web/src/lib/` and test their actual boundary cases. Cover React
wiring and product journeys in Playwright. API tests use Cloudflare’s maintained Vitest plugin
and real local Worker bindings. Normal tests stub model calls and never spend Gemini quota.
Use `pnpm run verify:fast` for all checks except browser journeys. For prompt changes,
`pnpm --filter @bloomnote/api eval` calls Gemini directly. Check its budget before running it.

Prove a new guard or regression detects its target failure before trusting it. Restore temporary
mutations exactly. Check that scans found real files. Keep assertions, retries, timeouts, and
existing budgets meaningful; fix the failure rather than weakening the check.

Update affected documentation in the same change. Avoid live totals in prose; the checks report
them. Keep source files below the size ceiling and comments focused on constraints or traps that
a reader cannot see from the code.

## Product and data boundaries

Preserve the writing-first desk, distinct sender notes and generated meanings, reduced motion,
visible keyboard focus, and anonymous-first flow. Review narrow phones and intermediate widths,
loading, empty, error, and success states. Keep real notes out of visual fixtures and screenshots.

Garden links are access tokens. Do not expose one garden’s ID through another, or log notes,
names, garden IDs, or raw model output in product analytics. Account mutations require a valid
session. Keep atomic limits in the Durable Object and preserve the write-once link-preview image.

The repository automatically deploys verified updates to `main`. See [DEPLOY.md](DEPLOY.md) for
rollback and incident recovery. Report sensitive vulnerabilities privately through the
[security policy](.github/SECURITY.md), rather than a public issue.

## Review and artifacts

Use [the design guide](DESIGN.md) and disposable local fixtures. Never create production
gardens for tests. Keep screenshots, videos, traces and logs in ignored test output or a
temporary directory. The local capture script writes to `docs/ui-qa/` by default.

- Check that a new visitor can distinguish an example from their draft, generate a garden
  and share it as a separate action. Test a refused clipboard and a cancelled share.
- Open a gift by keyboard and touch, reveal a secret, reply and save a flower. Confirm the
  difference between a local keepsake and a synced library entry. Exercise undo, failed
  removal and an Accounts outage.
- Check focus, reduced motion, enlarged text and long names. On a physical phone, try the
  keyboard, sharing, saving, navigation and installed-app recovery. With permission, test
  microphone denial, recording limits, release and playback. Use a screen reader for
  labels, reveal progress and feedback. Report which device checks were unavailable.

The accessibility lint plugin uses the compatibility patch in `patches/` for the named
minimatch export. Keep its label checks enabled.
