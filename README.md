# Innovator Race Cars — website (Version 1)

Marketing and content site for Innovator Race Cars. Static site built with
[Astro](https://astro.build), content stored as files in `src/content`, edited
through a browser admin at `/admin/`.

## Run it

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build
npm run cms        # local admin backend; then open http://localhost:4321/admin/
```

Requires Node 20 or newer.

## Structure

```
src/
  content.config.ts   content model (one schema per collection)
  content/            all editable content: one file per entry
    settings/site.json   phone, email, address, hours, social links
    pages/               editable copy for Home, About, Vault, Sponsor Us
    services/ projects/ videos/ courses/ events/ products/
    sponsors/ articles/ team/
  assets/brand/       logo files cut from the original artwork
  assets/uploads/     photos added through the admin (optimised at build)
  components/         reusable pieces (Photo, Tag, SiteForm, Field, cards…)
  layouts/Base.astro  page shell, SEO tags, header, footer
  pages/              one file per URL
  scripts/            forms.ts (validation/submit), cart.ts, filter.ts
  styles/global.css   design tokens and shared styles
public/admin/         Decap CMS (index.html + config.yml)
brand-source/         logo artwork: supplied orange logo and the original Illustrator file
```

## Editing content

Everything on the site comes from `src/content`. Two ways to edit:

1. **Admin** (`/admin/`): forms for every collection: pages, videos, projects,
   events, sponsors, products, articles, courses, team and site settings.
   Saving creates a commit in this repository and the host rebuilds the site.
2. **Directly**: edit the Markdown/JSON files.

### Sample content and placeholders

- Entries with `sample: true` show a "Sample" (or "Draft copy") label on the
  site. Switch it off, or delete the entry, when real content goes in.
- A photo slot with no image renders a labelled placeholder carrying its
  "brief" (what to shoot). Upload an image in the admin and it replaces it.
- The orange "Preview build" banner is controlled by
  `showPreviewNotice` in Site settings.

## Not yet configured

Nothing below is faked; each shows a "Not yet configured" note on the site.

| Feature | What is there now | What it needs |
| --- | --- | --- |
| Forms (contact, consultation, sponsorship, waitlists) | Full validation; refuses to pretend it sent | `PUBLIC_FORMS_ENDPOINT` in `.env` (Formspree, Basin, Netlify Forms, or own API). File uploads need a plan/endpoint that accepts attachments |
| Newsletter | Validated signup field | `PUBLIC_NEWSLETTER_ENDPOINT` (Mailchimp, Klaviyo, etc.) |
| Admin login in production | Works locally with `npm run cms` | GitHub OAuth app or Netlify Identity; set `backend` in `public/admin/config.yml` |
| Member login / the Vault | Waitlist form, disabled sign-in form | Auth provider + database (see below) |
| Courses | Catalog, course pages, lesson structure, disabled Enroll | Auth, payments, video hosting, progress tracking |
| Shop checkout | Catalog, product pages, working cart (browser storage), "send as order request" | Payment/commerce provider, prices, inventory |
| Members-only video | Access labels and filters | Video host with signed playback |

## Planned architecture for phase 2

The content model already carries the hooks: `access` on videos, articles and
courses; `externalProductId` and `priceCents` on products; `hostedVideoId` on
videos; modules and lessons on courses.

- **Accounts and database**: Supabase (Postgres + auth) or Clerk + Postgres.
  Tables: members, subscriptions, enrollments, lesson_progress, orders,
  inquiries.
- **Payments**: Stripe: Billing for monthly/annual Vault plans, Checkout for
  courses and merchandise; webhooks write to the database.
- **Video**: Mux or Vimeo for members-only playback.
- **Server side**: add an Astro adapter (Netlify/Vercel/Cloudflare) so
  `/vault`, `/login` and lesson pages render per request; public pages stay
  static.
- **Admin dashboard**: content stays in the CMS; orders, members and
  inquiries are managed in a protected `/dashboard` reading the database.

## Hosting

Any static host (Netlify, Vercel, Cloudflare Pages). Build command
`npm run build`, output `dist`. Set `SITE_URL` to the live domain.
