# EvSetu – EV Charging Marketplace

Dual-role (Host / Driver) EV charging marketplace built with **Next.js 16 (App Router)** and **TypeScript**.

🔗 **Live Demo**: [https://charge-mate-tau.vercel.app](https://charge-mate-tau.vercel.app)

---

### Features
- Real-time charger discovery using **Leaflet maps**
- Multi-step booking & host onboarding flows
- Charger reviews with Gemini-powered positive/negative sentiment classification
- Role-based dashboards (Host & Driver)
- Form handling with **React Hook Form + Zod** validation
- Image uploads via **ImageKit**
- Transactional emails with **Nodemailer**
- Client-side role-based access control + JWT auth sync
- Global state management with **Redux Toolkit + RTK Query**

### Tech Stack
- **Frontend**: Next.js 16, TypeScript, Tailwind CSS, Redux Toolkit
- **Forms & Validation**: React Hook Form, Zod
- **Maps**: Leaflet
- **Backend/DB**: Prisma, PostgreSQL (or your actual stack)
- **Auth**: JWT-based
- **Deployment**: Vercel

### Screenshots
(Add 3–4 good screenshots here later)

### Getting Started

Run `npx prisma migrate deploy` to apply database migrations. Set `GEMINI_API_KEY` in the server environment to enable sentiment analysis for reviews; the key must not use a `NEXT_PUBLIC_` prefix. Drivers can submit one review after a booking is marked completed; reviews and their AI sentiment appear on the charger details page.

Confirmed bookings are marked completed when a driver or host fetches bookings after the scheduled end time in India time. The driver and host dashboards refresh these bookings every minute, and the booking details page refreshes so the review form appears after completion. For background completion when nobody is viewing a dashboard, configure a scheduler to call `/api/cron/complete-bookings` with `Authorization: Bearer <CRON_SECRET>`. Vercel's every-minute cron frequency requires Pro or Enterprise. Same-day booking slots that have already started are hidden, and the API also rejects past start times.
