# marketplace-backend (TypeScript)

This project was migrated from JavaScript to TypeScript.

Quick commands

Install dependencies:

```bash
npm install
```

Build (emit JS into `dist/`):

```bash
npm run build
```

Run the built app:

```bash
npm start
```

Run in development (restarts on change):

```bash
npm run dev
```

Notes

- Entry point (TS): `src/main.ts` — compiled to `dist/main.js`.
- Keep your environment variables set (STRIPE_SECRET_KEY, STRIPE_SUCCESS_REDIRECT_URL, STRIPE_CANCEL_REDIRECT_URL).
