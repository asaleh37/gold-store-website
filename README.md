# Al-Saadani Jewelry – Gold Store Website

A dark, gold-themed storefront built with React, Vite and TypeScript. Prices and item details come from a public Google Sheet, and product images come from a public Google Drive folder. The site refreshes prices automatically and includes a fullscreen presentation mode for displays.

## Setup

```bash
npm install
npm run dev      # local development
npm run build    # type-check + production build to dist/
npm run lint
```

1. Start from [docs/gold-store-template.xlsx](docs/gold-store-template.xlsx), which has two tabs:
   - **Items** – one row per item (columns below).
   - **Karat** – price per gram for each purity.
   Upload it to Google Drive and open it with Google Sheets (File → Save as Google Sheets). The app reads the Google Sheets version.
2. Share the Google Sheet as **Anyone with the link – Viewer**.
3. Put the sheet ID (from `/spreadsheets/d/<SHEET_ID>/edit`) into [src/config.ts](src/config.ts). Tab names are `SHEET_NAME` (`Items`) and `KARAT_SHEET_NAME` (`Karat`) there.
4. Share the Drive image folder as **Anyone with the link – Viewer**, then paste each image's share link (or its file ID) into the `image` column.

## Pricing

Each item's price is calculated as:

```
unit price per gram = karat price per gram (Karat tab) + extras
total price        = unit price per gram × weight_g
```

The karat price is looked up by the item's `karat` value in the Karat tab. If the karat is missing from that tab, or the item has no weight, the price shows "—".

## Sheet columns

**Items tab**

| Column | Required | Notes |
| --- | --- | --- |
| `id` | no | Defaults to the row number |
| `name_ar`, `name_en` | yes (one of them) | Missing language falls back to the other |
| `category` | no | `ring`, `necklace`, `bracelet`, `earring`, `coin`, `bar` (any other value is shown as typed) |
| `karat` | yes (for pricing) | Must match a `karat` value in the Karat tab, e.g. `21` |
| `weight_g` | yes (for pricing) | grams |
| `extras` | no | Added to the karat price per gram (same currency); empty means 0 |
| `currency` | no | defaults to `DEFAULT_CURRENCY` in `config.ts` |
| `description_ar`, `description_en` | no | |
| `image` | no | Drive share link or file ID |
| `available` | no | `no` hides the item; empty means shown |
| `featured` | no | `yes` adds a "Featured" badge |

**Karat tab**

| Column | Notes |
| --- | --- |
| `karat` | Purity, e.g. `24`, `21`, `18` |
| `price_per_gram` | Price of one gram of that purity |

Header names are matched case-insensitively, and spaces become underscores.

## Deployment (GitHub Pages)

The workflow in [.github/workflows/deploy.yml](.github/workflows/deploy.yml) lints, builds and deploys `dist/` on every push to `main`. In the repository settings, set **Pages → Source** to **GitHub Actions**.

## Assets

- `public/logo.png` – transparent-background logo used in the header and as the favicon.
- `logo.png` (project root) – the original logo file, kept as the source artwork.
