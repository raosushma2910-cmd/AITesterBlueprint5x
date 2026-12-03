# CareerPilot Architecture

## Runtime

- React 18+ with Vite and TypeScript
- Tailwind CSS for design tokens and responsive layout
- IndexedDB through `idb` for browser-local persistence
- Feature modules with repositories beneath the UI
- Vitest and React Testing Library for unit/component tests
- Playwright for end-to-end tests

## Database

The IndexedDB database is named `career-pilot` and starts at schema version 1. It contains
separate stores for applications, companies, recruiters, interviews, follow-ups, reminders,
resumes, documents, offers, activities, goals, skills, career preparation, and settings.

Relationships use stable IDs. UI components must access IndexedDB only through database
repositories and services. Future migrations must remain additive or preserve existing data.

## Module Structure

- `src/app`: application shell, routing and providers
- `src/components`: shared layout, forms, charts and dialogs
- `src/features`: domain-specific modules
- `src/database`: schema, migrations and repositories
- `src/services`: validation, import/export, notifications and analytics
- `src/types`, `src/hooks`, `src/utils`: shared contracts and behavior
- `src/tests`: test setup and focused component tests
- `docs`: architecture and development progress
