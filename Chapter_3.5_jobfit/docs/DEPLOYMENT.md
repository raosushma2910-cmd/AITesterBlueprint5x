# CareerPilot Deployment

## GitHub

CareerPilot has not been committed or pushed by this development session. Before
publishing, review `.gitignore`, secret files, generated `dist` output, and test artifacts.

Use a meaningful commit and push only when the repository owner explicitly requests it.

## Vercel

- Project root: `Chapter_3.5_jobfit`
- Framework preset: Vite
- Install command: `npm install`
- Build command: `npm run build`
- Output directory: `dist`
- SPA routing: configured by `vercel.json`

Vercel hosts static frontend assets and cannot access a user's browser IndexedDB.
Data does not synchronize between browsers or devices. Data recovery depends on external
JSON backups created in Settings & Backup.

## Browser limitations

- Clearing site data removes locally stored CareerPilot records.
- Storage quota and persistent-storage behavior vary by browser.
- Notifications require browser permission and do not provide closed-app push delivery
  without a service worker and approved push infrastructure.
