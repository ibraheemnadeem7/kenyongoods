# KenyonGoods

A buy-and-sell marketplace for one college campus, live at [kenyongoods.com](https://kenyongoods.com). Students list
used books, furniture and dorm things, and a listing can drop in price on a schedule until it turns free, so things
get reused instead of thrown out at move-out.

Built with Next.js 16 (App Router), React 19, Tailwind CSS 4 and Supabase (Postgres, auth and row level security).

## What's in it

- **Books, All products and Free**, with a subject filter and search
- **Listings** with up to four photos, buy-now prices that stay firm or drop each night, or auctions
- **Messages** between buyer and seller, with a place-in-line for each item
- **Ratings** after a sale, profiles, blocking and reporting
- **Requested books**: students post the books they need and sellers answer
- **Our impact**: pounds kept out of the dumpster, by dorm
- Sign-up limited to one email domain, enforced in the database

## Run it locally

You need Node.js 20 or newer.

```
npm install
npm run dev:sample
```

Then open http://localhost:3000. `dev:sample` runs with built-in sample listings, messages and profiles saved in your
browser, so you don't need a database to look around.

### With your own Supabase project

1. Create a project at [supabase.com](https://supabase.com).
2. Run the files in `supabase/migrations/` in order, in the SQL editor.
3. Copy `.env.example` to `.env.local` and fill in your project's URL and publishable key.
4. `npm run dev`

Sign-up only accepts the email domain set in the migrations and in `src/lib/kenyon/options.ts`. Change both to use
another school's domain.

## Where things are

- `src/app/`: the pages. `src/app/v3/` is the main site (served at plain addresses by `src/proxy.ts`); `src/app/v2/`
  is the same site with a sidebar.
- `src/components/v10/`: the current design's components. Older folders hold earlier designs.
- `src/lib/`: data, price schedules, Supabase clients and helpers.
- `supabase/migrations/`: the database schema, policies and the nightly price job.

## License

The code is under the MIT License (see `LICENSE`). Third-party assets keep their own licenses: the avatars and
category drawings (`public/avatars`, `public/categories`) and Montserrat (`public/fonts/montserrat`) each have a
`LICENSE.txt` in their folder. The photos and illustrations in `public/v3/` and `public/impact/`, the logos, and the
"KenyonGoods" name are not covered by the MIT License; please use your own if you build on this. Sample listing
photos load from Unsplash under the Unsplash License.
