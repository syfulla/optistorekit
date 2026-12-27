# OptiStoreKit

A reusable, zero-cost customer record, eye prescription, and WhatsApp/SMS messaging portal for optical stores—built with **React 18**, **TypeScript**, **Vite 5**, and **Google Firebase**.

## Features
- **Multi-Store Ready:** Configure store name, tagline, phone, address, and default country code via `.env` without editing source code.
- **Customer & Prescription History:** Store `OD`/`OS` (`SPH`, `CYL`, `AXIS`, `ADD`), `PD`, notes, order status, and multiple eye tests per customer with duplicate phone detection.
- **\$0 WhatsApp & SMS Messaging:** Generate editable messages from templates (*Eye Test Summary*, *Glasses Ready*, *6-Month Checkup Reminder*) and send via `wa.me` or `sms:` links.
- **Print & Export:** Print/save PDF prescription cards and export all customer records to CSV.
- **Cloud Sync + Demo Mode:** Works offline in `localStorage` out of the box, or connects to **Google Firebase** (Auth + Firestore) for multi-device cloud sync and staff login.

## Quick Start
```bash
npm install
cp .env.example .env
npm run dev
```

## Scripts
- `npm run dev` — Start local dev server
- `npm test` — Run Vitest unit & component tests
- `npm run typecheck` — Run strict TypeScript check (`tsc --noEmit`)
- `npm run build` — Typecheck and build production bundle (`dist/`)

## Environment Variables (`.env`)
| Variable | Description | Default |
| --- | --- | --- |
| `VITE_STORE_NAME` | Store display name | `OptiStoreKit` |
| `VITE_STORE_TAGLINE` | Header subtitle | `Customer Records & Eye Care Messaging` |
| `VITE_STORE_PHONE` | Store phone (shown on print cards & messages) | `""` |
| `VITE_STORE_ADDRESS` | Store address (shown on print cards & messages) | `""` |
| `VITE_DEFAULT_COUNTRY_CODE` | Country code prepended to 10-digit numbers | `91` |
| `VITE_FIREBASE_*` | Firebase Web App config keys | `""` |

See [FIREBASE_SETUP.md](./FIREBASE_SETUP.md) for the 5-minute Google Firebase setup guide.
