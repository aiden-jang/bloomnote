# Analytics

bloomnote.aidenjang.com reports aggregate traffic and a small closed set of actions to Cloudflare
Analytics Engine's existing `aidenjang_events` dataset. No additional provider is used.

Bloomnote’s Content Security Policy blocks the automatic URL beacon. Page views go to
`/api/analytics` and product actions go to `/api/event`. Both requests omit credentials and
referrers. Payloads exclude URLs, query strings, fragments, garden links,
record/account IDs, notes, names, location or form values. GPC and Do Not Track suppress
browser events. Local development and preview hosts do not report.

For page views the Worker checks the origin, allows at most 256 bytes, rejects extra fields and unknown
categories, and uses a separate 60/minute per-IP edge limiter. IPs are used for abuse
control, never written to the analytics dataset. Missing bindings and telemetry failures
do not break product operations. Browser counters are best effort, not unique-user or
account counts; do not present them as retention or exact billing data.

- Page categories: composer, garden, mine, other, privacy, terms.
- Existing garden generation, opens, blooms, replies, downloads, sharing and reshare events
  remain on `/api/event`, bounded to 2 KiB. Names and metadata values are closed allowlists
  in `analytics/schema.ts` and `analytics/meta.ts`, shared by browser and Worker.
  Reshares are accepted, and selected occasion categories are retained. No note or name is logged.

Dataset columns: `index1/blob1` app, `blob2` event, `blob3` fixed page category for
`page_view`, `blob4` empty, `double1` count. Existing app-specific product events keep
their established columns. Use `SUM(_sample_interval * double1)` for sampled totals.

```sql
SELECT blob1 AS app, blob2 AS event, blob3 AS category,
       SUM(_sample_interval * double1) AS events
FROM aidenjang_events
WHERE timestamp >= NOW() - INTERVAL '7' DAY
GROUP BY app, event, category
ORDER BY app, events DESC
```

Cloudflare dashboard → Storage & databases → Analytics Engine → `aidenjang_events`
→ Studio. Filter `blob1` to `bloomnote`. Browser-only events remain affected by blockers
and offline use.

## Comparing releases

Run this comparison a week after rollout. The two windows cover the same
weekdays. Adjust both intervals together for a different window length.
The most recent week has `after_release` set to true.

```sql
SELECT blob2 AS event,
       timestamp >= NOW() - INTERVAL '7' DAY AS after_release,
       SUM(_sample_interval * double1) AS events
FROM aidenjang_events
WHERE blob1 = 'bloomnote'
  AND timestamp >= NOW() - INTERVAL '14' DAY
  AND timestamp < NOW()
  AND blob2 IN ('garden_generated', 'share_link_copied', 'share_link_shared',
                'garden_opened', 'garden_bloomed', 'garden_reshared', 'reply_started')
GROUP BY event, after_release
ORDER BY event, after_release
```

Compare each event separately. A copy or share action cannot confirm delivery,
and a reply start cannot confirm a sent reply. Repeated visits count again.
The aggregate counts cannot link a sender to a recipient.
