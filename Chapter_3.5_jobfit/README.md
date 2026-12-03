# CareerPilot

CareerPilot is a local-first job-search management system that tracks applications,
follow-ups, interviews, recruiters, resumes, offers, analytics, goals, job descriptions,
and career preparation.

## Requirements

- Node.js 20 or newer
- npm
- A modern browser with IndexedDB support

## Local development

```powershell
npm.cmd install
npm.cmd run dev
```

Open `http://127.0.0.1:5173`.

## Validation

```powershell
npm.cmd run test
npm.cmd run lint
npm.cmd run build
npm.cmd run test:e2e
```

The unit/component suite uses Vitest and React Testing Library. The Playwright suite
checks navigation and responsive shell behavior.

## Data and privacy

CareerPilot stores data in IndexedDB in the current browser. Vercel hosts the frontend;
it does not store or synchronize IndexedDB data. Clearing browser site data can remove
records. Use Settings & Backup to maintain external JSON backups.

Browser notifications are supported only while the browser permits notifications and
the application is open. Closed-app push notifications are not implemented.

## Vercel deployment

1. Push this project repository to GitHub only after review.
2. In Vercel, import the repository.
3. Set the project root directory to `Chapter_3.5_jobfit`.
4. Use build command `npm run build`.
5. Use output directory `dist`.
6. Deploy. `vercel.json` provides the SPA routing fallback.

No environment variables or external API keys are required for the initial local-only
implementation.
