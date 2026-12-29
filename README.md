# TAHDEEB Barber & Craft (تَهْذِيب)

تطبيق ويب فاخر ثنائي اللغة (**عربي RTL / إنجليزي LTR**) لحجز مواعيد صالون حلاقة رجالي مع عرض فوري للأوقات المتاحة والمشغولة، وافتتاحية شعار سينمائية لمقص الحلاقة النحاسي، وتجربة استخدام متكاملة على الجوال وسطح المكتب.

A luxury bilingual (**Arabic RTL / English LTR**) barbershop & men's grooming booking web application with real-time duration-aware slot availability, a kinetic brass shears logo intro, and native-grade mobile UX.

## Highlights

- **Kinetic Brass Shears Intro (`CinematicLogoIntro`)**: ~3.40s pure `#050505` animation featuring contour tracing, a weighted 12° harmonic snip, clipped razor-edge specular glint, `TAHDEEB` (`Cinzel`) + `تَهْذِيب` (`Amiri`) reveal, and pixel-locked flight into the header target (`data-intro-logo-target`). Use `?replayIntro=1` to replay anytime.
- **Smart Duration-Aware Booking Engine**: Multi-service selection, 14-day calendar, visibly distinct `Available`, `Selected`, `Booked`, `Break`, and `Too short` time slots, `"Any Available Barber"` merging, QR pass generation, `.ics` calendar export, and WhatsApp share.
- **Real-Time Slot Locking & Admin Schedule Control**: Confirming a booking locks the slot immediately; cancelling in **My Bookings** frees it instantly; **Admin Mode** toggles manual `Blocked` / `Break` slots live.
- **Mobile-First Polish**: Decluttered 44px touch header, opaque bottom sheets, unified single checkout bar that auto-hides while typing, auto-scroll to top on every step change, `16px` inputs to prevent iOS Safari auto-zoom, and full Dark / Light instant theme toggle.
- **Production-Ready Foundations**: WebP assets (90% smaller), lazy-loaded route splitting, History API routing (`/`, `/explore`, `/barbers`, `/book`, `/bookings`, `/admin`, `/privacy`, `/terms`, custom 404), cookie consent gate, honeypot + rate-limit form protection, OG/Twitter preview, favicons, `robots.txt`, and `sitemap.xml`.

## Tech Stack

- **React 19** + **TypeScript** + **Vite 6**
- **Tailwind CSS v4**
- **Framer Motion**
- **Lucide React**
- Local persistence via `localStorage` (Supabase-ready TypeScript data layer)

## Run Locally

```bash
git clone https://github.com/abod6911/tahdeeb-barbershop.git
cd tahdeeb-barbershop
npm install
npm run dev
```

To build for production:

```bash
npm run build
```

## Environment Variables

Copy `.env.example` to `.env.local` if connecting optional analytics, Cloudflare Turnstile, or Supabase later. No secrets are required to run locally.
