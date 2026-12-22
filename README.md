# EventPulse

Event ticketing app: React + Vite, Firebase (Auth, Firestore, Storage, Hosting).

## Run it locally, without touching the real Firebase project

Needs Node and Java 21+ (for the Firebase emulators).

```bash
npm install
npm --prefix functions install
npm run emulators   # terminal 1
npm run seed        # terminal 2: demo accounts and events, see scripts/seed-emulator.mjs
npm run dev:local   # terminal 2
```

`npm run dev` uses the real project instead. `npm test` starts its own emulators, so stop `npm run emulators` first.

Emails are not really sent locally. Open http://127.0.0.1:4000/firestore and look in the `emails` collection.

## Deploy

Deploy the website and the rules together, because each needs the other:

```bash
npm run build
npx firebase deploy --only hosting,firestore
```

Emails are Cloud Functions (`functions/`) and need the Firebase Blaze plan and an SMTP account (Gmail app password, SendGrid, Mailgun, Resend...):

```bash
echo 'MAIL_FROM="EventPulse <you@example.com>"' > functions/.env
npx firebase functions:secrets:set SMTP_URL   # e.g. smtps://user%40gmail.com:app-password@smtp.gmail.com
npx firebase deploy --only functions
```

## Ticket data

| Collection | Document id | Notes |
| --- | --- | --- |
| `orders` | auto | One per checkout. Never changes after creation. |
| `tickets` | `TKT-XXXXX-XXXXX` | The id is the QR code content. `status`: `valid`, `used` or `cancelled`. |
| `waitlist` | `<ticketTypeId>_<uid>` | Queue order is `createdAt`. `status`: `waiting`, `notified` (with `claimUntil`) or `expired`. |
| `emails` | one key per email | Written by the functions, so nobody gets the same email twice. |

---

# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
