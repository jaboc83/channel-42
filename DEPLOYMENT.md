# GitHub Pages deployment

## Primary hosting

- Shared public source: https://github.com/jaboc83/channel-42
- Publishing branch: `main`
- Publishing source: GitHub Actions
- Published project URL: https://jaboc83.github.io/channel-42/
- Intended custom domain: https://news.moening.org/

As of December 19, 2026, GitHub Pages has successfully published multiple revisions of `main`. GitHub deploys automatically after a push or pull request merge to `main`; no manual ChatGPT Sites publication is necessary. The custom domain's verification, DNS and HTTPS status must be confirmed separately in GitHub Pages before treating it as live. Domain changes are managed by the owner.

## Workflows and build

[.github/workflows/pages.yml](.github/workflows/pages.yml) triggers on:

- Every push to `main`, including pull request merges and documentation-only changes.
- Once daily at 11:23 UTC (5:23 AM CST or 6:23 AM CDT).
- Manual dispatch via [Actions → Channel 42 Pages](https://github.com/jaboc83/channel-42/actions/workflows/pages.yml).

Scheduled runs are best-effort. GitHub may disable schedules after 60 days of repository inactivity; monitor Actions and the visible snapshot date.

Pages uses Node 24 and npm with the committed lockfile. The build runs:

```sh
npm ci
npm run typecheck
npm test
npm run build:pages
npm run snapshot:pages
```

Vite generates the static app and same-origin data files in `dist/pages`. The build uploads this directory as a Pages artifact. A successful build is required before the official Pages deploy action publishes the artifact to the `github-pages` environment, using `pages: write` and `id-token: write` permissions. No application secrets or request-time services are required.

[.github/workflows/validate.yml](.github/workflows/validate.yml) checks pull requests to and pushes to `main`, including the Worker and static Pages builds. Review checks before merging. Snapshot generation is part of the Pages workflow, not ordinary PR validation.

## Refresh behavior

The daily build collects public news, events, Food and Shops snapshots. Social media is not included. The browser loads same-origin static data; preferences and read history stay on-device. There is no runtime backend on Pages. Curated cards and legislative briefs require reviewed source changes via pull requests; a scheduled build does not edit or fact-check them. See [docs/bill-briefs.md](docs/bill-briefs.md).

## Verify a deployment or refresh manually

1. Open [Actions → Channel 42 Pages](https://github.com/jaboc83/channel-42/actions/workflows/pages.yml).
2. Verify the intended `main` commit and successful build and deploy jobs.
3. Open the URL reported by the deployment environment and check the news snapshot date, Events filters and calendar links, Explore/Representatives assets, and official links on Government.
4. Once GitHub confirms domain settings, DNS and HTTPS, verify the same checks at the custom domain.
5. For a manual refresh, choose **Run workflow** on `main`; verify the subsequent run.

## Failure and recovery

A failed build or unusable core news snapshot prevents publication and leaves the existing Pages deployment in place. Inspect the failed step and report the exact error. Resolve source problems through reviewed changes or rerun a transient failure. To restore a previous implementation, revert the offending changes through a reviewed commit on `main` and let Pages publish normally; do not force-push.

Keep all privacy protections in [README.md](README.md): no accounts, analytics, visitor identifiers, trackers, advertising, third-party embeds or remotely stored read history. Fetch public data at build time, do not forward visitor data or preferences, and do not invent unavailable headlines.

## Legacy Sites recovery (explicit owner request only)

The prior ChatGPT Sites deployment is separate and is not published by PR merges. Do not use it for routine releases or change its domain settings without explicit owner authorization. If explicitly requested, pin the intended GitHub revision, install dependencies, run TypeScript, tests and the Worker production build, and use the existing Sites project and its supported publication procedure. The public manifest intentionally omits the hosted project ID; restore only this app's verified existing Sites project identity in the release checkout. Never copy another project's identity, credentials or checkpoints. Preserve the existing deployment on validation failure and verify the resulting URL and revision after publication.
