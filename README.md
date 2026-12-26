# Bloomnote

[Write a note](https://bloomnote.aidenjang.com) and Bloomnote turns its details into an illustrated
garden. Send the link when you’re ready. The recipient can open each flower, read your note and grow
a garden in reply. Neither person needs an account.

**Anyone with the link can read the garden**, even before a scheduled reveal. Gemini receives the
note to design the flowers. Removing a garden from your library leaves its link working.
See [privacy](https://bloomnote.aidenjang.com/privacy) and [backups](ARCHITECTURE.md#library-backups).

Sign-in is optional. You can keep sent gardens on your device and choose which ones to
save to the account shown in your library. During the [session rollout](DEPLOY.md#session-rollout),
the isolated sign-out control applies to Bloomnote. A separate Accounts confirmation covers all
linked apps in this browser.

## Run locally

Use Node 22 and `pnpm` 9.15.0.

```sh
nvm use
corepack enable
pnpm install --frozen-lockfile
pnpm run build
pnpm run dev:api
```

In another terminal, run `pnpm run dev:web` and open [localhost:32100](http://localhost:32100).
Vite proxies API requests to the Worker on port 32200. For live generation, set `GEMINI_API_KEY`
in the untracked `packages/api/.dev.vars`. Optional [Accounts](https://github.com/aiden-jang/auth)
integration uses port 34100.

## Verify

Stop local servers first. The browser tests start their own servers and stub Gemini.

```sh
pnpm --filter @bloomnote/web exec playwright install --with-deps chromium webkit
pnpm run verify
```

[Contributing](CONTRIBUTING.md) · [Architecture](ARCHITECTURE.md) · [Design](DESIGN.md) ·
[Analytics](docs/ANALYTICS.md) · [Deployment](DEPLOY.md) · [Security](.github/SECURITY.md) · [MIT](LICENSE)
