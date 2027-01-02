# IDEAVA

A clean, modular, and scalable web application built with **React**, **TypeScript**, and **Vite**.

## Project Structure

```text
IDEAVA1/
├── docs/                 # Architecture notes and phase documentation
├── public/               # Static public assets
├── src/
│   ├── components/
│   │   ├── layout/       # Shell layout components (header, main, footer)
│   │   └── ui/           # Reusable UI primitives
│   ├── config/           # Centralized app metadata and environment settings
│   ├── constants/        # Route definitions and shared constants
│   ├── hooks/            # Reusable React hooks
│   ├── pages/            # Route-level page components
│   ├── services/         # Storage, API, and external integrations
│   ├── styles/           # Global styles and design tokens
│   ├── types/            # Shared TypeScript interfaces and types
│   ├── utils/            # Pure helper utilities
│   ├── App.tsx           # Root application component
│   └── main.tsx          # Application entry point
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Scripts

```bash
npm install      # Install dependencies
npm run dev      # Start local dev server
npm run typecheck # Run TypeScript type checks
npm run build    # Type-check and build for production
npm run preview  # Preview the production bundle
```

## Development Phases

- **Phase 01:** Project initialization with clean, scalable folder structure.
- **Phase 02:** Premium modern UI with a 3D-inspired glassmorphic visual theme, ambient lighting, rotating CSS prism, and interactive tilt cards.
- **Phase 03:** Multi-stop aurora gradient backgrounds, reusable glassmorphism panel utilities, curated vibrant accent palette, and modern typography (`Space Grotesk`, `Plus Jakarta Sans`, `JetBrains Mono`).
- **Phase 04:** Professional glassmorphic Login page with email/password validation, Web Crypto PBKDF2-SHA256 hashing, brute-force lockout protection, expiring sessions, and authenticated header controls.
- **Phase 05:** Signup page with user registration, duplicate email detection, per-field input validation, live password strength meter, and seamless Login/Signup switching.
- **Phase 06:** Forgot Password and Reset Password flow with expiring SHA-256 hashed 6-digit recovery codes, live password strength validation, lockout clearing, and demo recovery code helper.
- **Phase 07:** Interactive Dashboard with timeframe-switching KPI cards (`7D`/`30D`/`90D`), hoverable Ideas vs. Milestones bar chart, project progress tracks, and filterable recent activity feed with live update logging.
- **Phase 08:** Responsive collapsible desktop sidebar, slide-out mobile drawer with backdrop, and fixed frosted-glass bottom navigation bar with smooth transitions.
- **Phase 09:** Editable User Profile page with validated personal details, bio counter, local avatar upload/preview/removal, and instant sync across the header and sidebar.
- **Phase 11:** Idea Submission page for publishing community project ideas with category/stage tags, live tag preview, search, sorting, upvoting, and owner deletion.
- **Phase 12:** Project Categories discovery page with interactive 3D category cards, live idea counts, search/scope/sort filters, and a selected category spotlight showing live ideas.
- **Phase 13:** Projects Directory and detailed Project Pages with SVG preview galleries, thumbnail switchers, full descriptions, objectives, tech stacks, team metadata, interactive milestone checklists, and adjacent project navigation.
- **Phase 14:** Smart Search & multi-facet filtering for community ideas with weighted relevance scoring, `#tag` and `author:name` query tokens, stage/vote/owner filters, clickable popular tags, match-reason badges, and safe token highlighting.

## Demo Login (Client-Side Auth)

| Email | Password |
| --- | --- |
| `demo@ideava.app` | `Ideava@2027` |
