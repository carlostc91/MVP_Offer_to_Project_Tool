# API layer

This folder is the **single place** where the app talks to “storage” (offers, projects, files).

- **Current:** `index.ts` re-exports from `../store` and `../fileStore` (localStorage).
- **For SharePoint:** Implement the same interface in `sharePoint.ts` (see `sharePoint.stub.ts`), then in `index.ts` export from `./sharePoint` instead of `../store` and `../fileStore`.

No UI code should import from `store` or `fileStore` directly; use `api` (e.g. `import { getOffers, createOffer } from '../api'`).
