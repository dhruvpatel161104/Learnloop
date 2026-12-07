# LearnLoop

LearnLoop is a local web app for keeping team guides and onboarding tasks in one place. I built it as an MSc IT project to practise web development, authentication, and persisting user data with SQLite.

## What it does

- Create a local account, sign in, and return to your saved workspace.
- Create, edit, and search knowledge-base articles.
- Add onboarding tasks and track completion.
- Use **Ask LearnLoop** to find matching saved guides by keyword.
- Optionally use Gemini to draft an article, then review and edit it before saving.

## Run locally

Requires Node.js 22.13.0 or later and npm. From this folder:

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:3000 and register with demo details. The app creates its SQLite database locally. Use sample data when trying it out.

### Optional AI article drafts

Copy `.env.example` to `.env.local`, set `GEMINI_API_KEY`, and restart the server. If needed, set `GEMINI_MODEL` to a model available to your account. Login, articles, keyword search and tasks do not require a Gemini key. Keep the key and generated database out of Git.

## Stack and structure

- Next.js, React, TypeScript and CSS
- Node.js and SQLite for accounts, sessions and workspace data
- `app/` for the interface and API routes
- `lib/local-db.ts` for local persistence

## Project status

This is the academic web prototype, designed for local development. Team invitations, role-based permissions and a mobile app are future improvements.
