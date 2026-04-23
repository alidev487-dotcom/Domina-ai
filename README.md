# DominanceKit — SaaS App

AI-native category dominance for any business. Makes ChatGPT, Claude, and Perplexity recommend your business by automatically building hundreds of optimized content pages on your website.

---

## What This App Does

1. User signs up and answers 20 diagnostic questions about their business
2. Claude AI generates a complete 6-tier content strategy
3. AI agent publishes content to their website automatically
4. User monitors progress on a live dashboard

---

## Project Structure

```
dominance-saas/
├── app/
│   ├── page.tsx                        ← Landing page
│   ├── layout.tsx                      ← Root layout
│   ├── globals.css                     ← Global styles
│   ├── (auth)/
│   │   ├── sign-up/page.tsx            ← Sign up page
│   │   └── sign-in/page.tsx            ← Sign in page
│   ├── (dashboard)/
│   │   ├── onboarding/page.tsx         ← 20-question diagnostic
│   │   └── dashboard/page.tsx          ← Main dashboard
│   └── api/
│       └── generate-strategy/route.ts  ← Claude API integration
├── components/
│   └── landing/
│       ├── Navbar.tsx
│       ├── Hero.tsx
│       ├── HowItWorks.tsx
│       ├── Features.tsx
│       ├── Pricing.tsx
│       └── Footer.tsx
├── lib/
│   ├── questions.ts                    ← All 20 diagnostic questions
│   └── utils.ts                        ← Utility functions
├── .env.example                        ← Environment variable template
├── package.json
├── tailwind.config.ts
└── tsconfig.json
```

---

## Setup Instructions

### Step 1 — Install Node.js
Download and install from: https://nodejs.org (choose LTS version)

### Step 2 — Install dependencies
Open a terminal in this folder and run:
```bash
npm install
```

### Step 3 — Create your environment file
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

### Step 4 — Get your API keys and fill in `.env.local`

| Key | Where to get it |
|---|---|
| `ANTHROPIC_API_KEY` | https://console.anthropic.com → API Keys |
| `NEXT_PUBLIC_SUPABASE_URL` | https://supabase.com → Your project → Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Same as above |
| `STRIPE_SECRET_KEY` | https://dashboard.stripe.com/apikeys |

### Step 5 — Run the development server
```bash
npm run dev
```

Open http://localhost:3000 in your browser.

---

## Pages

| URL | What It Is |
|---|---|
| `/` | Landing page (sales page) |
| `/sign-up` | User registration |
| `/sign-in` | User login |
| `/onboarding` | 20-question diagnostic form |
| `/dashboard` | Main user dashboard |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Styling | Tailwind CSS |
| Language | TypeScript |
| AI | Anthropic Claude API |
| Database | Supabase (PostgreSQL) — to be connected |
| Payments | Stripe — to be connected |
| Hosting | Vercel (recommended) |

---

## Next Steps to Complete the App

1. **Connect Supabase** — store user accounts and strategy data in a real database
2. **Add real authentication** — use Clerk or Supabase Auth instead of the mock login
3. **Connect Stripe** — add subscription billing for the 3 pricing tiers
4. **Add Manus/agent integration** — connect to the content publishing agent
5. **Add email notifications** — send daily summaries via Resend or SendGrid
6. **Deploy to Vercel** — push to GitHub and connect to Vercel for live hosting

---

## Deployment (Vercel)

1. Push this folder to a GitHub repository
2. Go to https://vercel.com → New Project → Import your repo
3. Add your environment variables in Vercel's project settings
4. Deploy — Vercel handles everything automatically

---

## License
Private project. All rights reserved.
