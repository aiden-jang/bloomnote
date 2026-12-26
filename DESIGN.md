# Bloomnote UI

The shared Flower Post styles come from the [Flower Post studies](docs/flower-post/README.md).
The picnic and moonlit treatments remain studies.

The writing desk, open letter and library use a continuous sage wash. Use the tokens in
`packages/web/src/index.css` and compose the sheet, stamp, primary and secondary styles from
`packages/web/src/components/FlowerPost.module.css`. The writing, growing and reading sheets
share a level ivory face and a skewed blush backing. Only the backing tilts so long notes stay in
the viewport horizontally. Print and forced colors strip the decoration. Press motion is opt-in
under the no-preference media query. The sender previews with a secondary control. Opening the
gift as a recipient and sharing it as a sender each get a filled control on their own screens.

Bloomnote pairs soft clay flowers with botanical stationery: warm ivory paper, deep forest-green
controls and restrained sage surroundings. Flower color carries the blush, lilac and golden accents.
Fraunces carries expressive headings, notes and signatures; DM Sans carries
controls. Sender-written notes remain distinct from generated flower meanings.

On desktop, the introduction and flowers sit to the left of the writing sheet. At 800px
and below, they form a compact row above it. The greeting puts the recipient above the note.
The optional sender name sits below it as a signature. A paper sheet holds these fields and the
secret-note disclosure. Editable fields stay at least 16px on phones, and the note remains inside
the opening viewport. Both lines of the headline use upright Fraunces.

Occasion, mood, scheduling and the garden forecast remain available below the sheet. The forecast
is a disclosure so it does not compete with writing or sending. The main action explains that
words become flowers and that sharing the link is a separate step. Draft recovery, Clear and Undo
retain their existing focus behavior. Writing has one described hint: an empty, unfocused note shows
the time-of-day invitation; focus or entered words show the occasion-aware helper. The character
count stays alongside it, and both suggestion controls retain generous touch targets.

The empty desk shows sample flowers around a terracotta pot. The samples disappear when a
draft begins. Addressing the note brings up a sprout. Any nonblank message produces the same
bud, even when the writer starts with the message. The stamp flower opens while generation
is underway. Cancelling brings the bud back and returns focus to the note immediately.
Clearing, undoing and restoring drafts all use
the current fields, with no separate plant state to save. The illustration reserves its space
beside the headline on phones so the letter stays put as the writer types.

The bee wears a petal hat on click, tap or keyboard activation. Sympathy and get-well notes
keep the pot and plant still and omit the face, bee and sparkles. Reduced motion shows each
pose immediately. As the garden grows, seeds settle, leaves unfurl and stems rise in a
small meadow. The bee visits the flower on the desk. As soon as the design arrives, the
chosen flowers replace the buds while the garden saves. Cancel and the original note
stay in place. A fast response can skip any of these poses.

The sender sees a blush envelope with a name tag, the saved flowers peeking out and
one of those flowers on the wax seal. Sympathy and get-well gifts use ivory paper and
skip the finishing flourish. The recipient's sealed packet keeps the flowers a surprise.
On desktop the packet sits beside the sharing controls. On phones it appears above them. Its inline
preview reuses the recipient view. Opening it reveals the saved garden, original note, optional
secret and meanings. A rewrap action restores focus to the packet. The ready heading receives focus after
generation. The growing and ready headings begin at the same height. Focus changes without
scrolling an already visible heading. The result panel crossfades in place, with a short entrance
fade where view transitions are unavailable and an immediate handoff under reduced motion.
Share garden is primary where native sharing is available. Elsewhere Copy link is primary.
The selectable URL, copy action and actual recipient link remain available in either case.
Gift wrap and image saving sit together above different flowers and make another.
Replacement flowers get their own link. A failed reroll restores the previous gift and link.

The sender preview does not record recipient visits, received-library entries, reactions or flower
journal edits. The sender's scheduled-gift screen displays its saved opening time with year and
timezone. The sender can preview the opening early. Scheduling controls the reveal. Anyone
with the link can still access the note and any secret before the opening time.

The recipient's sealed envelope has a name tag and a flower seal. The bee delivers ordinary
gifts in blush paper. The recipient sees the chosen flowers only once the flap opens.
Read the note now goes straight to the letter. Escape during opening does the same.
Opening with reduced motion or a sensitive occasion goes straight to the open garden.
The letter arrives with the meadow. Replaying the bloom leaves the letter and reactions in place.

On desktop the open meadow sits to the left of the letter, with flower meanings below
the meadow. On phones the garden leads, followed by the letter and meanings. A shortcut
on the paper frame leads to the full list, even when the note is long. Each row opens
the corresponding flower and closing it returns focus to that row. Flower geometry and growth, sway, bee,
watering, mood and time-of-day behavior remain in the live scene. Reduced motion and keyboard
focus remain available. Flower tools and their journal editor open in paper panels below the
meadow. Flower details and journal entries use static full-plant art. The journal keeps
counts hidden until the reader asks for them. A reader can change a flower's meaning and shelves
together. The entry stays visible until Save, even when the edit removes it from the active shelf.
Voice controls show elapsed recording time and remaining playback time.

The recipient heading addresses the recipient directly. The sender's note sits on a paper sheet,
with its signature, reading-size control, generated explanation and optional secret. Recipients can
send love, comfort, joy or a hug independently of watering. Confirmation waits for a saved
count for that feeling. The heart expands, the cloud closes its eyes, the star twinkles
and the bear hugs its heart. Returning to the garden keeps the receipt still.
Sympathy and get-well gardens offer love, comfort and a hug without joy or entrance motion.
Replying and sharing follow a quiet rule below the letter, with a filled main action and readable secondary tools. Opening the keepsake reveals
illustrated choices for saving a single garden or the pair, followed by copy, print, replay and the
private journal. The original note sits beside the reply form on desktop and above it on phones.
Both gardens opens a pair of facing pages that stack in reading order on narrow screens.
New reply links include the original note and flowers. They omit the original secret and
any earlier thread. The new writer can still tuck a separate secret into the reply.

Normal routes share the in-flow letter header with the wordmark, account controls and sound.
Desktop navigation links to writing and the garden library. On phones the wordmark returns
to writing and signed-in visitors keep a direct link to their gardens.
Controls wrap on narrow screens and long account names stay bounded. Shared wordmarks return
home. The crash page uses a static wordmark because the failed tree includes the account provider.

The garden library uses three columns on wide screens, two on tablets and one on phones.
Taped paper cards show a bouquet tied with ribbon, a date stamp and a pushpin. Received gardens
use lilac paper and the date they were kept. Scheduled gifts carry a sealed envelope and their
opening date. These arrangements use the list's color summaries without fetching complete
gardens. Each card keeps sharing in reach and groups image saving and removal under More actions.
Search and sorting precede the list. Recaps, backup and restore follow the gardens in reading and keyboard order.
Empty sent, received and device-only libraries share the potted seedling. Each has its own
copy and actions. Empty libraries do not mount a garden scene.

The Garden almanac and flower journal open directly from the library. The journal shares
its dated pressed flowers, shelves, voice memories and tally preference with the journal in
an open garden. The journal and its constellation map read only this device's memories.
The botanical calendar groups gardens by local send or receipt date. Seasonal postcards
lead with anniversaries, marked with a ribbon. Both views load the full note only for the
selected garden and skip gifts that are still sealed. Responses group sent gardens by gesture.
Each calendar month and its downloadable recap share a flower palette. A print includes
the month, year and artwork. Totals for gardens sent and responses received so far are opt-in.
Names, notes, garden links and journal entries stay off the print.

Gift wrap opens from the share screen or the sent collection. A Flower Post design carries
the same paper and motif to the sealed gift, story frame and postcard. Mix your own returns
to independent paper, ribbon and wax choices. The link holds either the design name or the
original three material digits, followed by the cover choice. A sealed preview uses shared
artwork tagged “For you.” The preview title still identifies the recipient.

The message preview pairs
a short caption with the wrapped link. A story shows the flowers against a choice of skies,
with the recipient’s name off by default. Printable postcards have separate controls for
names and a QR code. The code grants anyone who scans it access to the original garden,
including its note. The original message and secret stay off the printed card.

On wide screens the sealed envelope sits beside the exact local opening date, countdown
and calendar reminders. On phones the opening information follows the envelope. The
date includes the year and the countdown shows at most two units. Legal pages share the
letter header and pair a contents column with readable text on wide screens; they stack on
phones. Their legal prose remains unchanged.

Loading, missing gardens and connection failures use matching paper notices. Loading shows a
quiet placeholder; missing gardens point back to the full link; connection failures offer retry.

Dry humor belongs in supporting copy, never user-written notes, errors, dates, privacy or account
controls. Errors explain recovery and retain entered words. Reply-link failures offer retry;
image-export feedback belongs to the garden that started it. Installed-app updates keep the page
open until the visitor chooses to reload. UI captures use isolated fixtures and synthetic notes.

The composer leads with “A note. With flowers.” Supporting humor stays understated. Sympathy and
get-well copy stays gentle across moods; unknown occasions use neutral wording. Keep controls lowercase and action labels specific.
Preserve the sender’s spelling, capitalization and punctuation. Keep example text, generated
meanings and personal writing distinct.

## Soft flowers, green ink

The letter and meadow layout remains recognizable. New gardens use authored, dimensional SVG flowers:
layered dahlia, airy cosmos, seeded sunflower, cupped rose, hanging bluebell and clustered hydrangea.
Soft radial shading, curved stems and a small clay bee carry the material direction. Unknown flowers
keep their supplied names, meanings and colors, using a drawable fallback silhouette.

New flower art is versioned so original and botanical gifts keep their existing appearance.
Scene, specimen and export art share geometry and scoped paints. New square keepsakes and link
previews use the open meadow, while previous gifts retain their export compositions. Ivory letters
use a perforated stamp clear of the text-size control. Its bloom repeats in the wordmark and
stays separate from the saved garden artwork.
Archive swatch previews share the clay material without claiming to reproduce a complete saved garden.

Keep unmarked flowers on the original renderer, version 2 on botanical art and version 3
on clay. Backups and replies can contain multiple versions. Preserve each flower’s marker.

On ordinary clay gardens, the bee is a 44px keyboard-operable control. Tapping gives it a petal hat
and the aside “management.” for four seconds. It pauses in place while hovered, focused or wearing
the hat, then resumes its quiet flight. Reduced motion keeps it still and removes the hat entrance
animation. Sympathy and get-well gardens omit the bee; unrecognized occasions have no hat joke.
The interaction is local and temporary, with no saved status, upkeep or network write.

The writing desk follows the local calendar. Blossoms arrive in March, daisies in June,
leaves in September and berries in December. These details need no location permission.
The desk changes independently of saved gardens and their artwork.

## Public artwork

The pink flower in the wordmark repeats on a forest-green app icon and the site share card.
Edit `packages/web/public/favicon.svg` or `packages/web/public/og.svg`, then run
`pnpm --filter @bloomnote/web run gen-icons` or `pnpm --filter @bloomnote/web run gen-og`.
Commit the resulting PNGs. The install manifest references the desktop and phone images
in `packages/web/public/screenshots/`. Use synthetic notes and keep the dimensions in sync.
The Vite plugin generates gift-wrap previews from the parcel artwork during the build.
