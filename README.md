# TYGOS Hospitality Management System

منظومة تايجوس المتكاملة لإدارة المطاعم والكافيهات والفنادق والمنشآت السياحية (7 باقات مترابطة + دعم 5 لغات بواجهة عربية افتراضية RTL).

## Local Development (`localhost`)

```bash
npm install
npm run dev
```

The application serves on **http://localhost:3000** (`0.0.0.0:3000`).

## Environment Variables (GitHub & Hosting)

Copy `.env.example` to `.env.local` when running locally or deploying to your hosting provider:

- `VITE_DEV_PORT`: Default `3000`
- `VITE_APP_PUBLIC_URL`: Public origin for QR menus and shareable landing links (`http://localhost:3000` locally, or your production domain when deployed; defaults automatically to `window.location.origin` if unset)
- `VITE_APP_STAGE`: Current foundation stage (`phase2-foundation` — local/in-memory state; Phase 3 will bind a real database)

## Production Build

```bash
npm run lint
npm run build
```

Generated static assets are output to `dist/`.

## Core Modules & Packages

1. **سفرة QR (`sofra_qr`)** — Digital guest menu, 75+ visual themes, table/take-away/delivery ordering, waiter calls, and Sanfor El-Shatoor guest assistant.
2. **POS والصالة KDS (`pos_service`)** — Cashier terminal, held orders, numpad/multi-tender checkout, floor tables, Captain & Host screens, and 4-stage Kitchen KDS.
3. **تكاليفي (`takalifi`)** — Standard BOM recipes, multi-warehouse stock, purchasing & supplier tracking, waste & variance control.
4. **حساباتي (`hisabati`)** — Automated financial accounting, cost centers, VAT tax returns & e-invoicing.
5. **HR & CRM (`hr_crm`)** — Staff shifts, payroll separation, guest loyalty profiles & team chat.
6. **ERP الشامل (`erp_full`)** — Full cross-branch operations, transfers & multi-role audit governance.
7. **أونرز (`owners_ai`)** — Owner executive diagnostics, profit variance simulator & Tigo live assistant.
