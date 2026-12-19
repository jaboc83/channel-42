# Channel 42

A standalone, local-first reader for Dakota County and the south Twin Cities metro. Channel 42 is separate from Wolves & Friends. Its primary deployment is a static React/TypeScript GitHub Pages build with build-time source requests and device-only read history. The Vinext/Cloudflare Worker build remains available for local development and explicit legacy Sites recovery.

- GitHub Pages: https://jaboc83.github.io/channel-42/
- Intended custom domain: https://news.moening.org/ (verify GitHub Pages domain configuration, DNS and HTTPS before declaring the migration complete).

## Develop

Use Node 22.13 or newer. Run `npm ci`, `npm run typecheck`, `npm test`, and `npm run build`. For local development use `npm run dev`.

- `lib/sources.ts`: supported publishers, calendar feeds, event and topic organization, and direct links.
- `lib/feed-model.ts`: read-only feed parsers for RSS, iCalendar, CivicPlus, and the DNR public news listing.
- `lib/brief-server.ts` and `app/api/brief/route.ts`: server-side feed fetching, deduplication, and short caching. The browser only calls the same origin. A failed source can use its last successful response temporarily; there are no invented or bundled headlines.
- `app/page.tsx`: local-first front page, topic views, month and agenda calendar, source directory, and device-only read history.
- Patch editions are direct links only. The app does not fetch, cache, or republish Patch content.

## Publish

Work in [the shared GitHub repository](https://github.com/jaboc83/channel-42), open pull requests against `main`, and review the Validate checks before merging. Every push or pull request merge to `main` automatically builds and publishes GitHub Pages, including documentation-only changes. No manual Sites deployment is required. See [DEPLOYMENT.md](DEPLOYMENT.md) for build requirements, deployment verification, manual refresh and recovery.

The previous Sites deployment is a separate legacy host and is not updated by GitHub Actions. Only publish to Sites or change DNS/domain settings on explicit owner request.

## Privacy

No accounts, analytics, visitor identifiers, advertising, trackers, third-party embeds, or remotely stored read history. Browser requests omit credentials and referrers. The Pages build collects public feeds at build time using fixed source URLs and headers; the legacy Worker fetches feeds server-side. No visitor headers or preferences are forwarded. External links suppress the referrer. Public publishers and hosting infrastructure still process their own requests.

## Static GitHub Pages release (no runtime backend)

The Pages build uses the same reader and device-local preferences. GitHub Actions collects a dated news, events, Food and Shops snapshot during the build. A failed fetch batch with no usable news does not replace the previous deployment. Calendar links go to the original calendar service. Social media is not included in the Pages build. Curated cards and bill briefs still change through pull requests; scheduling the build does not review or rewrite them.

Run `npm run build:pages` and then `npm run snapshot:pages` on Node 24. Serve `dist/pages` with any static file server. This mode needs no secrets or request-time services. Relative asset URLs work on both a GitHub project subpath and a custom domain.

GitHub Pages is enabled and has successfully published from `main` via GitHub Actions. In [Actions → Channel 42 Pages](https://github.com/jaboc83/channel-42/actions/workflows/pages.yml), choose **Run workflow** on `main` for an on-demand refresh. It also runs on every push to `main` and once a day (11:23 UTC: 5:23 AM CST / 6:23 AM CDT, best effort). GitHub can disable scheduled workflows in public repositories after 60 days without repository activity; use Actions to re-enable the workflow if needed. The `github-pages` environment can retain the default branch restriction.

Verify the deployed Pages URL: news snapshot date, Events filters/calendar link, Explore/Representatives assets, and official links on Government. Once GitHub confirms the intended custom domain and HTTPS is available, verify the same checks there. Domain and DNS changes are managed by the owner; see the [GitHub Pages custom-domain instructions](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site). The existing Worker build remains available for explicit legacy-host recovery.
