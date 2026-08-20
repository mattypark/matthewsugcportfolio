# matthew-kit

A media kit for brands. One link that answers *who is this, what does he make,
who watches it, and what can we buy* — and ends every path at
**"Contact for rates."** No pricing is published.

Standalone site. It links out to the portfolio; it does not share a repo or a
deployment with it.

## Running it

```bash
npm install
npm run dev        # http://localhost:3000
```

Works on a fresh clone with zero config. With no data on disk every figure
renders as a flagged placeholder and a banner says how many.

## Where the numbers come from

Every metric carries its source and the date it was captured. Three paths write
them, all driven from `/admin`:

| Source | Route | Notes |
|---|---|---|
| Live scrape | `GET /api/scrape` | TikTok and YouTube work. Instagram is login-walled; X is behind the paid API; LinkedIn is auth-walled. Each reports *why* it was skipped rather than failing quietly. |
| Manual entry | `POST /api/paste` | Numbers read off native analytics. Highest trust. |
| Screenshot | `POST /api/ingest` | Claude vision parses an analytics screenshot. Without `ANTHROPIC_API_KEY` the upload is still saved and the route says parsing was unavailable. |

`GET /api/provenance` returns every field with the source that won and its age.

### Which source wins

`manual` > `ingest` > `scrape` > `placeholder` — **except** a winner older than
30 days loses to a challenger captured within 7. A stale hand-entered number
misrepresents a growing account, and growth is what a brand is buying.
See `src/lib/resolve.ts`; the rule is covered by tests.

## Trust

A brand should never see an invented figure that looks real. Scraped values show
a synced date, self-reported values say so, and anything unmeasured renders in
red as a placeholder. `src/data/kit.ts` holds no fabricated partners, reviews,
or stats.

## Layout

Ports the grid from [bpowell.co](https://www.bpowell.co/) — 40px gutter with
full-bleed section backgrounds, a four-column masthead, and `col-3` label +
`col-9` content rows. Type differs: the reference's faces are licensed, so
display is Newsreader and working copy is Inter.

Hovering a work row floods the page to a warm tone, slides an arrow in ahead of
the title, and reveals the still — with no dimming of the other rows.

## Data on disk

`data/` is gitignored. Real follower counts stay on the machine that scraped
them and are never committed.

## Scripts

```bash
npm run dev     npm run build     npm start
npm test        npm run lint
```
