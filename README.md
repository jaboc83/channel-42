# Moening News

A standalone, local-first reader for Dakota County and the south Twin Cities metro. This is a separate project from Wolves and Friends; its architecture borrows that site's approach: Vinext/TypeScript, a Cloudflare Workers build for ChatGPT Sites, server-side source requests, device-only read history, and an explicitly published release.

## Develop

Use Node 22.13 or newer. Run `npm ci`, `npm run typecheck`, `npm test`, and `npm run build`. For local development use `npm run dev`.

- `lib/sources.ts`: supported publishers, calendar feeds, event and topic organization, and direct links.
- `lib/feed-model.ts`: read-only feed parsers for RSS, iCalendar, CivicPlus, and the DNR public news listing.
- `lib/brief-server.ts` and `app/api/brief/route.ts`: server-side feed fetching, deduplication, and short caching. The browser only calls the same origin. A failed source can use its last successful response temporarily; there are no invented or bundled headlines.
- `app/page.tsx`: local-first front page, topic views, month and agenda calendar, source directory, and device-only read history.
- Patch editions are direct links only. The app does not fetch, cache, or republish Patch content.

## Publish

Work from a separate Git repository and review changes in pull requests. Git pushes and PR merges do not publish the live Site. On explicit release, pin `main`, run dependency installation, TypeScript, tests, and production build, and use the Sites workflow to save and publish the resulting source revision and Worker bundle. The public GitHub manifest intentionally omits the hosted project ID. Restore this app's existing Sites project ID in the release checkout before packaging; never copy a different project's identity, credentials, or checkpoints.

Target: `https://news.moening.org`. Configure the custom hostname through Sites and install its supplied DNS records at the domain's DNS provider. Confirm DNS and HTTPS before declaring the domain live.

## Privacy

No accounts, analytics, visitor identifiers, advertising, trackers, third-party embeds, or remotely stored read history. Browser requests omit credentials and referrers. The feeds are fetched with fixed server-controlled URLs and headers; no visitor headers or preferences are forwarded. External links suppress the referrer. Public publishers and hosting infrastructure still process their own requests.
