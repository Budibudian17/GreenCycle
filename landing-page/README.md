# MAC — Digital Marketing Agency Landing Page

MAC is a clean, modern landing page template for digital marketing, SEO and creative agencies. It is built with
[Astro](https://astro.build), [Hummingbird UI](https://hummingbirdui.com) and [Tailwind CSS](https://tailwindcss.com).

## Features

- **Landing page**: hero with stats, about and "How we work" video, filterable case-study slider, testimonials,
  FAQ accordion, blog/services cards, call to action and footer.
- **404 page** in the same style.
- **Fully responsive**, from phones to wide screens.
- **Fast**: static output, optimized responsive images (`astro:assets`), almost no JavaScript.
- **Interactive**: dropdown navigation, mobile menu, video modal, case-study filter with drag-to-scroll,
  testimonial slider, FAQ accordion, scroll reveal (respects reduced motion).
- **Easy to customize**: all content lives in one data file, and the look is driven by Hummingbird theme variables.

## Quick start

Requires Node.js 20.19+ (or 22.12+) and pnpm (npm or yarn also work).

For Astro syntax highlighting and editor support in VS Code, install the recommended **Astro** extension
(`astro-build.astro-vscode`) when prompted.

```bash
pnpm install
pnpm dev        # http://localhost:4321
pnpm build      # static site in dist/
pnpm preview    # preview the production build
```

Upload the contents of `dist/` to any static host (Netlify, Vercel, GitHub Pages, S3, your own server …).

When deploying this repository to Vercel, the root `vercel.json` builds this Astro project from `landing-page/` and
serves `landing-page/dist/` from the site root, so the landing page is shown at `/`.

## Quick editing guide

- **Hero headline, description, buttons, and hero photo**: `src/components/Hero.astro`
- **Site title, navigation, brands, case studies, testimonials, FAQs, and posts**: `src/data/site.ts`
- **Colors, typography, and shared styles**: `src/styles/global.css`
- **Landing page photos**: `src/assets/photos/`. If you change a filename, update its import in `src/data/site.ts` or the relevant component.
- **Backgrounds and logos**: `public/images/`
- **Admin dashboard template**: `../dashboard-template/`; its main colors and styles are in `../dashboard-template/assets/css/main.css`
- **Older HTML demo**: `../prototype/`. These files are kept for reference and are not the Vercel landing page.

## Dashboard prototype flow

The dashboard source is `../dashboard-template/`; its deployable copy is `public/dashboard/`, so keep the two in sync
when editing dashboard pages. They use browser `localStorage` for shared demo data. Admins add collector names and
usernames on the **Data Pengepul** page, then select a registered collector when assigning an approved deposit. Admins
also configure per-kilogram rates on **Harga Sampah**; Nasabah select a priced category, and the collector enters
actual weight while the system calculates the deposit amount. The rate is snapshotted when the collector confirms
the pickup, and Admin verifies the amount at the warehouse before it is credited. A collector signs in with their
registered username to see assigned pickups. Nasabah and Pengepul can edit their own profile; Admin uses the existing
admin profile page. Profile names are associated with the login username and reused on later logins.
This is a same-browser prototype, not shared storage or password-based authentication across devices.

Withdrawals remain a separate request from deposits: the balance is only credited after a collector records the
pickup and Admin confirms the deposit at the warehouse. Users can request a withdrawal from that credited balance.
Deposit photos are optional; the prototype accepts one JPG/PNG/WebP image up to 5 MB and compresses it to at most
180 KB before storing it in `localStorage` for Admin review.
The pickup schedule uses the Spark Admin Flatpickr calendar with Indonesian labels and a 24-hour time selector.
It defaults to today, marks the current day, and disables past dates.

Do not edit `dist/`, `.astro/`, or `node_modules/` directly; they are generated build output or dependencies.

## Project structure

```
public/images/           backgrounds, logo, brand logos (served as-is)
src/
  assets/photos/         photos — resized and converted to WebP at build time
  components/            one component per section (Header, Hero, About, CaseStudies, …) + Icon, Logo
  data/site.ts           all text content: navigation, cases, testimonials, FAQs, posts, footer, video URL
  data/icons.ts          SVG icons (Lucide + Font Awesome)
  layouts/Layout.astro   page shell: <head>, header, footer, scripts
  pages/                 index.astro, 404.astro
  scripts/main.ts        small interactions (reveal, video, case filter/slider, testimonials)
  styles/global.css      theme (colors, font, buttons, accordion, …)
```

## Customizing

- **Content**: edit `src/data/site.ts`. Case studies, testimonials, FAQs and posts are plain arrays — add or remove
  items and the page follows.
- **Video**: set `video` in `src/data/site.ts` to your YouTube embed URL.
- **Colors and font**: change the variables in the `@theme` block of `src/styles/global.css`, e.g.
  `--color-primary` (the lime green), `--text-color-default`, `--background-color-default`, `--font-sans`.
  Every component picks them up.
- **Components**: buttons, dropdowns, accordion and modal are Hummingbird components, re-styled through their
  CSS variables in `global.css`. See the [Hummingbird docs](https://hummingbirdui.com/docs) for all options.
- **Icons**: add an icon's SVG markup to `src/data/icons.ts`, then use `<Icon name="…" />`.
- **Photos**: replace the files in `src/assets/photos/` (keep the names or update the imports in `site.ts`).

## Credits

- Design by Shahab Aslam Paracha
- [Hummingbird UI](https://hummingbirdui.com) — MIT
- [Astro](https://astro.build) — MIT
- [Tailwind CSS](https://tailwindcss.com) — MIT
- [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) — SIL Open Font License
- Icons: [Lucide](https://lucide.dev) — ISC, [Font Awesome Free](https://fontawesome.com) — CC BY 4.0
- Photos: [Unsplash](https://unsplash.com) — Unsplash License (photos by Unsplash contributors:
  `1600880292203-757bb62b4baf`, `1522071820081-009f0129c71c`, `1559028012-481c04fa702d`, `1551288049-bebda4e38f71`,
  `1586717791821-3f44a563fa4c`, `1561070791-2526d30994b5`, `1581291518857-4e27b48ff24e`, `1460925895917-afdab827c52f`,
  `1438761681033-6461ffad8d80`, `1494790108377-be9c29b29330`, `1500648767791-00dcc994a43e`,
  `1507003211169-0a1dd7228f2d`, `1534528741775-53994a69daeb`, `1472099645785-5658abf4ff4e`)

Made with ♥ by [ThemeWagon](https://themewagon.com).

## License

MIT — see [LICENSE](LICENSE).
