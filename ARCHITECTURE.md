# Architecture

One Cloudflare Worker serves the React app and Hono API on the same origin. Cloudflare KV
stores gardens and library indexes. A Durable Object serializes rate and spending limits.
Gemini supplies flower designs. See [setup](README.md) and [deployment](DEPLOY.md).

## Browser and routes

`App.tsx` loads the recipient and sealed views eagerly so gift links open without a second
chunk request. The composer, library and legal pages load on demand. In production,
`lazyWithReload` retries a failed import by refreshing the page once. A ten-second session
storage cooldown prevents loops. Unavailable storage suppresses the reload.

- `/` opens the composer. `/r/:id` seeds a reply. A malformed reply ID opens a blank composer.
- `/g/:id` opens a gift. Missing links and network failures have separate states.
  `SealedView` checks the device clock against `unlockAt`. Anyone holding the link can
  read the garden through the API, regardless of the countdown.
- `/mine` opens the library. `/privacy` and `/terms` serve the legal pages.

## From note to garden

`useComposerDraft.ts` owns autosave, clear and undo. `useGardenDesign.ts` runs one cancellable
generation or reroll at a time. The browser posts the note to `/api/design-garden` and receives
progress and the result over a server-sent event stream.

`designGarden.ts` validates the note length, flattens names to one line and selects occasion
and mood guidance from known keys. It strips the fixed fence from user text before enclosing
the note in matching markers. The fixed instructions live in a separate system message.
Gemini must call `design_garden`. The schema and `validateGarden` in `prompt.ts` constrain
flower counts, geometry, colors and text. Senders still need to review the meanings.

`checkBudget` runs once per design request, before any provider retries. The per-IP burst
limit fails open during counter outages. The shared daily budget fails closed. Internal
retries can make multiple provider calls for one admitted request. Check provider quotas
separately before changing limits or running the live evaluation.

The browser saves the result through `POST /api/garden` before presenting its link.
The Worker accepts up to 16 KB with one to five renderable flowers. A valid stored garden
does not prove that Gemini generated it. A failed save keeps the draft. A failed reroll keeps
the previous gift. The sender preview in `ShareCard.tsx` reuses `RecipientView.tsx` without
recording recipient activity.

## Storage and accounts

Each garden has a permanent KV key `g:<id>`. Ordinary links use six random characters.
Reads are eventually consistent across edge locations. The link grants access, so avoid
putting IDs in logs or analytics. Private routes request no indexing. The Worker restricts
[analytics](docs/ANALYTICS.md) to known event names and categorical metadata.

Writing, opening, watering and sending feelings work anonymously. Response totals are capped
and device preferences remember local choices. They cannot establish unique visitors.

The Worker selects one sign-in protocol from the explicit `APP_SESSIONS` flag. In legacy mode it
uses the domain cookie for identity lookup with an app and SDK version label. Isolated mode reads
only the host-only `__Host-bloomnote-session` and checks it live through the private Accounts
binding. A missing flag, invalid configuration or outage blocks account access. A revoked session
stays signed out. The browser checks `/api/me` to decide which sign-in controls to show.

In isolated mode the person chooses sign-in, the SDK keeps the full return path on Bloomnote
and the browser takes only a short-lived handle to Accounts. On return the Worker checks state,
exchanges a single-use code over the private binding and redirects to the local page. The service
worker bypasses all auth paths. Local logout revokes only this app. Accounts asks for confirmation
before signing out all linked apps in this browser.

Protected routes return 401 for an absent session, 503 on outages and 409 if the live account
differs from the expected `X-Bloomnote-Account`. Sending still works when the account cannot
be confirmed. Bloomnote keeps the link on the device, then offers individual saves to the named
account via `/api/mine/claim`. A confirmed listing under that account clears the device copy.
Loading a library alone never adopts anonymous entries.

KV indexes under `sent:` and `recv:` keep summaries in their values and, when they fit, in
list metadata. Older entries use bounded fallback reads. Removing a library entry deletes
the indexes and leaves the original garden accessible.

`MyGardens.tsx` presents account and device collections through shared filtering and row controls.
`GardenRows.tsx` mounts 24 cards at a time; search, sorting, memories, backups and response summaries
still use the complete collection. Response lookups respect the API's 40-id limit and stop when
their library view is left. A failed batch preserves previously known counts rather than publishing
partial refresh totals.
`useAccountGardens.ts` owns loading, the removal Undo window and server confirmation. Failed
removals restore their rows and explain recovery. A removal affects both account indexes if the
same garden is in both collections; Undo restores both. Library share and image failures leave
selectable links and retry controls.
Pending removals flush on page navigation as well as component cleanup. The small DELETE uses
keepalive so leaving during the Undo window does not silently cancel the request.
`GardenLibraryHighlights.tsx` presents memories and response summaries. A failed account fetch is
an error with retry, never an empty collection.

## Sharing and exports

`imageCards.tsx` selects the export layout by flower art version. `MeadowImage.tsx` lays out clay
gardens, pressed flowers and link previews. `GardenDuetImage.tsx` pairs the original and reply.
They share the paper, typography and flower placement in `KeepsakePaper.tsx`. Earlier compositions
use the soil and dimensions in `imageCardPrimitives.tsx`. Each SVG carries its own assets so the
browser can safely rasterize it on a canvas.

`gardenImage.tsx` prewarms the square download and handles saving. The cache key includes the
occasion because sensitive gifts omit the bee. Only link previews have an upload budget. When
a browser produces an oversized PNG, `previewPng.ts` groups nearly identical adjacent colors
until the image fits the `MAX_OG_BYTES` limit shared with the Worker. The encoder
keeps the original dimensions and skips the upload if the image still exceeds the limit.

Gift wrap uses the existing garden link. The optional `wrap` parameter encodes paper,
ribbon, seal and cover. The Worker and recipient share the parser in `shared/giftWrap.ts`.
Plain or malformed links use the original envelope. Sealed previews use static artwork
generated at build time. Garden covers use the existing write-once preview. Neither
choice edits the stored garden. The editor keeps the garden ID in the URL fragment on
the library page and keeps the chat caption in memory.

The browser prepares the download ahead of the tap so native sharing can run within the
user gesture. A sender can upload the first PNG for an existing garden through
`/api/garden/:id/og`. The Worker checks the signature and size and refuses replacement.
Links without a saved preview fall back to the homepage image.

## Library backups

Choose **Your gardens → Backup & restore**. Export uses the signed-in account library or the
device’s sent list. Sign in to preview and restore copies with fresh links. Keep the file private.

`shared/backup.ts` validates the versioned JSON format and whitelists renderable content.
`backupRoutes.ts` resolves the session and verifies the browser’s expected account on every
request. `backup.ts` exports bounded ten-entry KV pages, including legacy index entries; missing
content fails the export instead of silently producing a partial file. Device-only exports read
the local sent list and fetch its complete gardens. The library chunk owns these tools, so gift
recipients do not download them.

`gardenBackup.ts` validates the entire file before any restore request. `backupVoices.ts` adds
optional IndexedDB audio, per-flower journal memories and device preferences only for exported
gardens. Journal entries retain their shelves and personal meanings, and recordings use each
flower’s journal key. Restores remap these to the copied garden on the device and preserve
existing memories on retry. Journal contents and voice bytes never enter restore requests. A
failed device write explains which already-created copy needs retrying. Source
files contain no account credentials, owner IDs or internal restore receipts. They do contain
secret notes and optional audio, so the UI asks the visitor to keep them private.

Restoration creates new twelve-character bearer-link IDs, labelled copies and account indexes;
it does not overwrite original gifts or claim their ownership. A hash of the target account,
exact file bytes and normalized entry produces a stable copy ID and private receipt. Repeating
the same file in the same account repairs missing indexes without duplicating gardens. Existing
response counts and voice recordings are preserved. KV writes are not a whole-file transaction:
a stopped restore can leave completed copies, and the UI offers continuation using the same file.
KV is still eventually consistent, so a fresh list can briefly lag completed writes.

The format caps files at 32 MB and 200 entries, garden content at 16 KB and voice clips at 2 MB.
A fail-closed Counters permit caps new restored gardens at 200 per service day; per-IP request
limits also apply. Export and restore do not use Gemini. Derived preview PNGs are regenerated,
not included. Only current library entries are exported; removed historical gifts and provider
recovery remain separate concerns.

## Offline storage and voice memories

The service worker caches only successful same-origin static responses. Fingerprinted assets
use immutable caching; stable resources revalidate online. Only the public homepage refreshes
the offline shell, so private garden metadata cannot replace it. APIs and private preview images
stay on the network. Offline app-shell access does not imply that a garden's data is available.

Optional voice memories stay in IndexedDB and are separate from shared gardens. New recordings
store their original audio bytes and MIME type rather than a Blob, which WebKit may reject.
Reads accept both formats without deleting or upgrading existing recordings. Same-origin
microphone permission is enabled by the production header; the browser still requires the
visitor's permission. Recording releases the input stream on stop, error, startup failure or the
recording cap. Closing the keepsake or filtering the active entry out of view cancels
recording or a pending microphone request and pauses playback. Storage reports success only after its transaction commits.
