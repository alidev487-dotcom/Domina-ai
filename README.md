# DominanceKit

A web app that turns a 20-question business questionnaire into a content strategy with the Claude API, then writes pages and publishes them to the user's website (WordPress, Ghost or a webhook).

## Tech stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, Firebase Authentication, Cloud Firestore, Claude API.

## Setup

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in the values. The comments say where to find each one.
3. In the Firebase console, turn on Email/Password sign-in and create a Firestore database.
4. Deploy the database rules: `npx firebase-tools deploy --only firestore:rules --project <project-id>`
5. `npm run dev`, then open http://localhost:3000

Run the tests with `npm test` (Node.js 24.12 or newer).

## API routes

All routes need a Firebase ID token in the `Authorization: Bearer` header.

| Route | What it does |
|---|---|
| `POST /api/generate-strategy` | Creates a strategy from the answers (1 per user in 24 hours) |
| `POST /api/generate-page-content` | Writes one page (20 per user in 24 hours) |
| `GET, POST /api/connection` | Reads or saves the website connection |
| `POST /api/test-connection` | Tests website credentials |
| `POST /api/publish-page` | Publishes a page to the saved website |

## Security

- **Sign-in:** the server verifies the ID token and takes the user id from it, never from the request body.
- **Website credentials:** encrypted with AES-256-GCM on the server and never sent back to the browser.
- **Requests to user websites:** only public HTTPS addresses. Private networks and cloud metadata addresses are blocked when the connection is made, and redirects are not followed.
- **Rate limits:** stored in Firestore, so they survive restarts and are shared by all server instances.
- **Database rules:** `firestore.rules` limits each user to their own data. Users cannot change their own plan or read stored credentials.

## Not done yet

- Payments: the pricing page is a design only, and plans are changed by hand in Firestore.
- Email verification at sign-up.
