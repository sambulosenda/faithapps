# FaithApps

A directory of Christian apps that shows what each one costs, what it collects and who it suits.

## Run it

```
npm install
npm run dev            # http://localhost:4321
npm test               # content rules
npm run check          # types
npm run build          # static site in dist/
npm run check:stores   # compare every app with today's store pages; add -- --write to save
```

The live site is https://faithapps.pages.dev, a Cloudflare Pages project called `faithapps`. Build it with `SITE_URL=https://faithapps.pages.dev npm run build`, then upload `dist/` with `npx wrangler pages deploy dist --project-name faithapps`. `SITE_URL` turns on canonical links and the sitemap.

## Add or change an app

Each app is one JSON file in `src/content/apps`. The file name is its address. `src/content.config.ts` defines the fields, and the build fails if one is missing or wrong.

1. Read the US App Store page and the Google Play page. Copy facts, not marketing claims.
2. Put the date you read each page in `apple.checked` and `play.checked`.
3. Write `verdict`, `goodFor` and `skipIf` from those facts. If you can't say who should skip it, don't list it yet.
4. Leave unknowns as unknown: `null`, `"unclear"` or `"unknown"`.
5. Save the app's store icon as `public/icons/<file name>.webp`, 192 pixels square.
6. Fill in `handsOn` only after using the app.

`tracks` is Apple's "Data Used to Track You". `linked` is "Data Linked to You". `play.shares` is Google's "Data shared with third parties", or `null` for none.

Church software and tools for app makers live in `src/content/tools`, one JSON file each, with the pages you read listed in `sources`. Topics and section text are in `src/lib/tools.ts`. Add `fees` to put a giving service in the cost table.

Picks for each need, and for groups such as new believers, are written by hand in `src/lib/guides.ts`. Extra search words for each need are in `src/lib/site.ts`.

## Messages from visitors

`/suggest` posts to `public/_worker.js`, which saves to a Cloudflare D1 database bound to the Pages project as `DB`. Create the table with `db/schema.sql`. Without the binding the form says the message did not send.
