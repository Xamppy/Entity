# Entity — Full Project Context for LLM Handoff

> **Last updated**: March 11, 2026
> **Build status**: `npm run build` passes — 0 TypeScript errors, 10 routes compiled
> **Stage**: MVP functional — all core pipeline built, auth & tests pending

---

## 1. What Is Entity?

Entity is a **SaaS platform for Generative Engine Optimization (GEO) and Answer Engine Optimization (AEO)**. It answers one question for businesses: *"How likely is it that ChatGPT, Perplexity, or Gemini will cite your website when answering questions about your industry?"*

The platform:

1. **Crawls** a target URL with Playwright (headless Chromium)
2. **Extracts** technical signals: Schema.org markup, heading hierarchy, robots.txt bot compliance, INP performance, content readability, author/E-E-A-T signals
3. **Scores** the page with two algorithms: AI Readiness (0-100 composite) and LLM Readability (0-100)
4. **Generates business insights** using Google Gemini 2.0 Flash — the AI acts as a GEO/AEO business consultant (not a technical auditor), speaking in plain business Spanish
5. **Presents results** in a cinematic dark dashboard with animated charts, severity-coded findings, and "Quick Win" prioritization

The key differentiator: Entity doesn't just flag technical issues — it explains *why* each issue reduces the probability of being cited by AI engines, and prioritizes fixes by business impact.

---

## 2. Tech Stack (Exact Versions)

| Layer | Technology | Version |
|-------|-----------|---------|
| Framework | Next.js (App Router + Turbopack) | 15.2.4 |
| Language | TypeScript (strict mode) | 5.7+ |
| Database | PostgreSQL + Prisma ORM | PG 16, Prisma 6.5 |
| Workflows | Inngest | 3.30 |
| Crawler | Playwright | 1.58 |
| AI | Google Gemini 2.0 Flash via Vercel AI SDK | ai 4.3, @ai-sdk/google 1.2 |
| Email | Resend + React Email | resend 4.2, @react-email/components 1.0.9 |
| UI Framework | shadcn/ui (Radix primitives + CVA) | Manual components |
| Styling | Tailwind CSS | 3.4 |
| Animations | Framer Motion | 12.6 |
| Charts | Recharts | 2.15 |
| Icons | Lucide React | 0.474 |
| State | Zustand (client-side only) | 5.0 |
| Validation | Zod | 3.24 |
| Package Manager | npm (NOT pnpm) | — |
| Deploy | Docker Compose (4 services) | — |

---

## 3. Architecture Overview

### 3.1 Data Flow

```
User clicks "New Audit"
      │
      ▼
Server Action: startAudit()
      │ Creates Audit record (PENDING)
      │ Dispatches Inngest event: "audit/crawl.requested"
      ▼
┌─────────────────────────────────────────────────┐
│ Inngest Pipeline (3 steps, each with retries)   │
│                                                 │
│  Step 1: audit.crawl                            │
│    → Playwright crawls URL                      │
│    → Extracts Schema.org, robots.txt, headings, │
│      content, INP, author info                  │
│    → Saves PageAudit record                     │
│    → Dispatches: "audit/analyze.requested"      │
│                                                 │
│  Step 2: audit.analyze                          │
│    → Calculates AI Readiness score (0-100)      │
│    → Calculates LLM Readability score (0-100)   │
│    → Updates Audit record with scores           │
│    → Dispatches: "audit/insights.requested"     │
│                                                 │
│  Step 3: audit.generate-insights                │
│    → Sends crawl data to Gemini 2.0 Flash       │
│    → AI generates 3-10 business insights        │
│    → Saves AuditInsight records                 │
│    → Marks Audit as COMPLETED                   │
│    → Sends notification email                   │
└─────────────────────────────────────────────────┘
      │
      ▼
Dashboard displays results:
  - Score radials (AI Readiness + LLM Readability)
  - Technical metrics (INP, Schema, Bot Compliance)
  - AI Summary with glow border
  - Expandable findings with severity + Quick Win tags
```

### 3.2 Page Architecture Pattern

Every dashboard page follows a strict Server/Client split:

```
Server Component (page.tsx)              Client Component (*-view.tsx)
┌─────────────────────────┐              ┌──────────────────────────┐
│ - Calls server actions   │    data     │ - "use client" directive  │
│ - safeAction() fallback  │  ───────►   │ - Framer Motion animations│
│ - Transforms Prisma data │    props    │ - Recharts charts         │
│ - Uses demo data if no DB│             │ - Interactive accordions  │
└─────────────────────────┘              └──────────────────────────┘
```

The `safeAction()` utility wraps every server action call:

```typescript
export async function safeAction<T>(action: () => Promise<T>, fallback: T): Promise<T> {
  try { return await action() } catch { return fallback }
}
```

This means the entire dashboard renders beautifully with comprehensive demo data even when the database is not running. Every page has a `DEMO_*` constant with realistic sample data.

### 3.3 Pages and Their Components

| Route | Server Component | Client View Component | Data Sources |
|-------|-----------------|----------------------|--------------|
| `/dashboard` | `(dashboard)/dashboard/page.tsx` | `dashboard-view.tsx` | getSites, getRecentAudits, getQuickWins, getInsightStats |
| `/dashboard/sites` | `(dashboard)/dashboard/sites/page.tsx` | `sites-view.tsx` | getSites |
| `/dashboard/audits` | `(dashboard)/dashboard/audits/page.tsx` | `audits-view.tsx` | getRecentAudits |
| `/dashboard/audits/[id]` | `(dashboard)/dashboard/audits/[id]/page.tsx` | `audit-detail-view.tsx` | getAudit(id) |
| `/dashboard/insights` | `(dashboard)/dashboard/insights/page.tsx` | `insights-view.tsx` | getQuickWins, getInsightStats |
| `/dashboard/settings` | N/A (client component) | Direct `"use client"` | None (placeholder) |

---

## 4. Database Schema

10 models across 3 domains, with 6 enums:

### Models

**Multi-tenant Core:**
- `Organization` — name, slug, plan (FREE/PRO/ENTERPRISE)
- `User` — email, name, role (OWNER/ADMIN/MEMBER), belongs to Organization
- `Account`, `Session`, `VerificationToken` — Auth.js compatible (not yet wired up)

**Audit Domain:**
- `Site` — url, name, domain, soft-deletable (deletedAt), belongs to Organization
- `Audit` — status (6 states), composite scores, belongs to Site
- `PageAudit` — all technical crawl data for one URL (headings, schema, robots, INP, author, content, meta)
- `AuditInsight` — AI-generated business insight with severity, category, quick-win flag, time estimate

### Enums
- `Plan`: FREE, PRO, ENTERPRISE
- `UserRole`: OWNER, ADMIN, MEMBER
- `AuditStatus`: PENDING, CRAWLING, ANALYZING, GENERATING_INSIGHTS, COMPLETED, FAILED
- `InsightSeverity`: critical, warning, opportunity
- `InsightCategory`: llm_readability, schema_markup, robots_compliance, content_structure, performance, author_authority
- `AIVisibilityImpact`: high, medium, low

### Key Indexes
- `Organization.slug`, `User.email`, `User.organizationId`
- `Site.organizationId`, `Site.domain`, `Site.deletedAt`
- `Audit.siteId`, `Audit.status`, `Audit.createdAt`
- `PageAudit.auditId`, `PageAudit.url`
- `AuditInsight.auditId`, `AuditInsight.severity`, `AuditInsight.isQuickWin`

---

## 5. Crawler Engine

The crawler (`src/crawler/`) uses Playwright headless Chromium with Docker-optimized flags.

### Extractors (run in parallel via `crawlPage()`)

| Extractor | File | What It Does |
|-----------|------|-------------|
| `robots.ts` | `extractors/robots.ts` | Fetches robots.txt and checks access for 7 AI bots (GPTBot, OAI-SearchBot, ClaudeBot, Anthropic-AI, Google-Extended, PerplexityBot, Applebot-Extended) |
| `schema.ts` | `extractors/schema.ts` | Parses all `<script type="application/ld+json">` blocks, detects Schema.org types, checks for ProfilePage and Author schemas, extracts author E-E-A-T info + social profiles |
| `content.ts` | `extractors/content.ts` | Builds heading hierarchy tree, validates H1 presence, calculates word count, Flesch-Kincaid readability grade, detects FAQ/HowTo content, extracts meta description |
| `performance.ts` | `extractors/performance.ts` | Measures INP (Interaction to Next Paint) using PerformanceObserver API with multiple samples, P75 aggregation, and Docker CPU variance detection for reliability flagging |

### Analyzers

| Analyzer | File | Algorithm |
|----------|------|-----------|
| `ai-readiness.ts` | `analyzers/ai-readiness.ts` | 0-100 composite: Heading Hierarchy (25pts) + Schema.org (25pts) + Content Structure (20pts) + Readability (15pts) + Meta Quality (15pts) |
| `llm-readability.ts` | `analyzers/llm-readability.ts` | 0-100 score measuring how easily an LLM can parse and understand the page content |

### Docker Considerations for INP

The Playwright crawler container requires special resource allocation for accurate INP measurement:
- **1GB RAM minimum** — prevents Chromium OOM crashes and false INP positives
- **`--ipc=host`** — required for Chromium shared memory stability in Docker
- **Dedicated CPU core** — reduces timing jitter in performance measurements
- Multiple samples with **P75 aggregation** — smooths out container resource variability
- **`inpIsReliable` flag** — warns when CPU constraints may have inflated the measurement

---

## 6. AI Engine

**File**: `src/lib/ai.ts`

Uses Vercel AI SDK's `generateObject()` (NOT `generateText()`) with Google Gemini 2.0 Flash for structured JSON output validated against a Zod schema.

### System Prompt (Spanish)

The AI is instructed to act as a **senior GEO/AEO business consultant** — not a technical auditor. Rules:
- No technical jargon (say "Las IAs no pueden identificar tus servicios" instead of "Missing JSON-LD script")
- Focus on WHY — how each issue affects the probability of being cited by ChatGPT, Perplexity, or Gemini
- Identify Quick Wins (changes under 1 hour with high impact)
- Respond ONLY in structured JSON format
- 2026 context: traditional organic traffic has declined, the real value is being the data source that LLMs recommend

### Output Schema (Zod-validated)

```typescript
InsightsResponseSchema = z.object({
  insights: z.array(InsightSchema).min(3).max(10),  // 3-10 prioritized findings
  summary: z.string(),                               // 2-3 sentence executive summary
  aiReadinessVerdict: z.enum(["not-ready", "needs-work", "good", "excellent"]),
  quickWinsCount: z.number(),
  estimatedTotalImprovementTime: z.string(),          // e.g. "4-6 horas"
})

InsightSchema = z.object({
  title: z.string(),           // Business-oriented title
  description: z.string(),     // Why this matters (business language)
  impact: z.string(),          // How it affects AI citation probability
  action: z.string(),          // Specific action to take
  severity: z.enum(["critical", "warning", "opportunity"]),
  category: z.enum(["llm-readability", "schema-markup", "robots-compliance", "content-structure", "performance", "author-authority"]),
  isQuickWin: z.boolean(),
  estimatedTimeMinutes: z.number().min(5).max(480),
  aiVisibilityImpact: z.enum(["high", "medium", "low"]),
})
```

---

## 7. Inngest Workflows

**Files**: `src/inngest/`

### Functions

| Function | Event | Retries | Description |
|----------|-------|---------|-------------|
| `audit.crawl` | `audit/crawl.requested` | 3 | Crawls URL with Playwright, saves PageAudit, dispatches analyze |
| `audit.analyze` | `audit/analyze.requested` | 2 | Calculates AI Readiness + LLM Readability scores, updates Audit |
| `audit.generate-insights` | `audit/insights.requested` | 2 | Sends data to Gemini, saves AuditInsight records, marks COMPLETED |
| `email.weekly-digest` | Cron: `0 9 * * 1` | 3 | Monday 9 AM — sends org-wide stats email via Resend |

### Error Handling
Every function has an `onFailure` handler that:
1. Casts `event.data` via `Record<string, unknown>` (Inngest type constraint)
2. Updates the Audit status to `FAILED` with the error message

### Category Mapping (Zod → Prisma)
The AI outputs kebab-case categories (`"llm-readability"`), but the Prisma enum uses snake_case (`llm_readability`). A `categoryMap` in `audit.generate-insights.ts` converts between them:

```typescript
const categoryMap: Record<string, InsightCategory> = {
  "llm-readability": "llm_readability",
  "schema-markup": "schema_markup",
  "robots-compliance": "robots_compliance",
  "content-structure": "content_structure",
  "performance": "performance",
  "author-authority": "author_authority",
}
```

---

## 8. Frontend Design System — "Observatory"

### Philosophy
"Minimalismo Accionable" — dark cinematic data intelligence. A consultant should understand site health in under 5 seconds. AI-generated content has distinctive styling (animated glow borders) so users always know what came from intelligence vs. raw data.

### Color Tokens (Tailwind)

| Token | Hex | Usage |
|-------|-----|-------|
| `canvas` | `#09090b` | Page background |
| `canvas-subtle` | `#0f0f12` | Card backgrounds |
| `canvas-muted` | `#18181b` | Hover states |
| `canvas-raised` | `#1e1e22` | Elevated surfaces |
| `ink` | `#fafaf9` | Primary text |
| `ink-muted` | `#a1a1aa` | Secondary text |
| `ink-faint` | `#52525b` | Tertiary text, labels |
| `ink-ghost` | `#3f3f46` | Borders, dividers |
| `emerald` | `#34d399` | Success, good scores |
| `amber` | `#fbbf24` | Warnings, medium scores |
| `rose` | `#fb7185` | Danger, critical issues |
| `iris` | `#a78bfa` | AI/accent, opportunities |

Each accent color also has `-dim` (dark background tint) and `-glow` (rgba for subtle backgrounds).

### Typography

| Role | Font | Usage |
|------|------|-------|
| Display/Headings | Instrument Serif | Page titles, large numbers, score displays |
| Body/UI | Geist Sans | Body text, labels, buttons |
| Code | Geist Mono | Technical values |

### CSS Classes (globals.css)

| Class | Description |
|-------|-------------|
| `.ai-glow-border` | Animated mesh gradient border (purple → green → gold cycling) for primary AI content |
| `.ai-glow-border-static` | Subtle static gradient border for secondary AI elements |
| `.metric-card` | Dark glass card with blur backdrop, subtle border, hover glow |
| `.noise-overlay` | Film-grain SVG texture overlay for depth |
| `.score-ring-glow` | Drop shadow filter for score SVG rings |
| `.shimmer-loading` | Animated shimmer for loading placeholders |
| `.stagger-1` through `.stagger-6` | Sequential animation delay classes |

### UI Components (shadcn/ui)

7 primitives in `src/components/ui/`:

| Component | Base | Variants |
|-----------|------|----------|
| `Button` | CVA + Radix Slot | default, primary (emerald), destructive, outline, ghost, link × 5 sizes |
| `Badge` | CVA | default, success (emerald), warning (amber), danger (rose), ai (iris), outline |
| `Accordion` | Radix Accordion | Animated open/close with chevron rotation |
| `Progress` | Radix Progress | Emerald indicator on dark track |
| `Tooltip` | Radix Tooltip | Dark popover with ink-ghost border |
| `ScrollArea` | Radix ScrollArea | Custom dark scrollbar |
| `Separator` | Radix Separator | ink-ghost divider |

### Dashboard Components

13 components in `src/components/dashboard/`:

| Component | File | Description |
|-----------|------|-------------|
| `Sidebar` | `sidebar.tsx` | Collapsible desktop sidebar (Framer Motion) + mobile slide-out drawer. Tooltip labels when collapsed. |
| `OrgSwitcher` | `org-switcher.tsx` | Organization dropdown with plan badges (FREE/PRO/ENTERPRISE) |
| `ScoreRadial` | `score-radial.tsx` | Animated SVG radial gauge. Color-coded (emerald/amber/orange/rose by score threshold). Shows score, max, label, verdict. |
| `TrendChart` | `trend-chart.tsx` | Recharts AreaChart for score history over time. Emerald gradient fill. |
| `CategoryRadar` | `category-radar.tsx` | Recharts RadarChart showing 5 scoring categories as a spider chart. |
| `QuickWinsGrid` | `quick-wins.tsx` | Bento grid of quick win cards with impact badges, time estimates, category labels |
| `ActivityFeed` | `activity-feed.tsx` | Recent audit activity list with status icons (spinning for in-progress), score display, badges |
| `AuditProgressStepper` | `audit-progress.tsx` | Vertical stepper (Crawling → Analyzing → AI Insights → Saving) with Framer Motion transitions |
| `DashboardView` | `dashboard-view.tsx` | Main dashboard client component: score radial + breakdown bars + mini stats + charts + quick wins + activity feed |
| `SitesView` | `sites-view.tsx` | Sites list with cards showing domain, last audit score, status |
| `AuditsView` | `audits-view.tsx` | Audits list with status badges, scores, timestamps |
| `InsightsView` | `insights-view.tsx` | All insights across sites with severity icons, impact labels, Quick Win badges, time estimates |
| `AuditDetailView` | `audit-detail-view.tsx` | Full audit detail: dual score radials, 4 technical metric cards (INP, LLM Readability, Schema Coverage, Bot Compliance), AI summary with glow border, expandable findings accordion |

---

## 9. Server Actions

**Files**: `src/actions/`

### site.actions.ts
- `createSite(input)` — validates URL + name with Zod, creates Site record
- `getSites()` — returns all non-deleted sites for the current org
- `deleteSite(id)` — soft delete (sets `deletedAt`)

### audit.actions.ts
- `startAudit(siteId)` — creates Audit (PENDING), dispatches Inngest `audit/crawl.requested` event
- `getAudit(id)` — returns audit with pageAudits and insights (for detail page)
- `getRecentAudits(limit)` — returns latest audits across all sites for the org
- `getAuditHistory(siteId)` — returns all audits for a specific site

### insight.actions.ts
- `getAuditInsights(auditId)` — returns all insights for an audit
- `getQuickWins(limit)` — returns quick-win insights across all sites, sorted by impact
- `getInsightStats()` — aggregate counts: total, critical, quick wins

---

## 10. Email Templates

**Files**: `src/emails/`

Built with React Email + `@react-email/components`. Uses `pixelBasedPreset` for Tailwind since email clients don't support rem units.

| Template | Trigger | Content |
|----------|---------|---------|
| `audit-complete.tsx` | After audit pipeline completes | AI Readiness score, LLM Readability score, top 3 quick wins, link to full report |
| `weekly-digest.tsx` | Cron Monday 9 AM | Organization stats: sites monitored, audits run, average score change, critical findings count |

**Known fix**: Numbers interpolated in `<Preview>` must be wrapped with `String()` due to `ReactNode & string` type constraint.

---

## 11. State Management (Zustand)

**Files**: `src/stores/`

Only used for client-side UI state — never for server data.

| Store | File | State |
|-------|------|-------|
| `useUIStore` | `ui.store.ts` | `sidebarOpen: boolean`, `theme: "light" \| "dark" \| "system"` — persisted to localStorage |
| `useOrgStore` | `org.store.ts` | `selectedOrgId: string` — for the organization switcher |

---

## 12. Infrastructure

### Docker Compose (4 services)

| Service | Image/Build | Resources | Notes |
|---------|-------------|-----------|-------|
| `db` | `postgres:16-alpine` | Default | Healthcheck with `pg_isready` |
| `app` | Build from `Dockerfile` (not yet created) | 512MB RAM | Next.js production server |
| `crawler` | Build from `Dockerfile.crawler` | 1GB RAM, 1 CPU core, `ipc: host` | Playwright with Docker-optimized Chromium flags |
| `inngest` | `inngest/inngest:latest` | Default | Dev server only (profile: `dev`) |

### Environment Variables (from .env.example)

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `AUTH_SECRET` | Yes (prod) | NextAuth.js secret |
| `INNGEST_EVENT_KEY` | Yes | Inngest event key |
| `INNGEST_SIGNING_KEY` | Yes | Inngest signing key |
| `GEMINI_API_KEY` | Yes | Google AI Studio API key |
| `RESEND_API_KEY` | Yes | Resend email API key |
| `EMAIL_FROM` | Yes | Verified sender address |
| `NEXT_PUBLIC_APP_URL` | Yes | App URL for links in emails |

---

## 13. Known Technical Discoveries (Pitfalls to Avoid)

These are bugs/issues that were already resolved. **Do NOT re-introduce them:**

1. **`@radix-ui/react-badge` does not exist on npm** — Badge is a pure Tailwind component using CVA, not a Radix primitive
2. **Route group `(dashboard)` does not add a URL segment** — Pages live under `(dashboard)/dashboard/` so URLs map to `/dashboard/*`
3. **Vercel AI SDK structured output**: Use `generateObject()`, NOT `generateText()` with `Output.object` — the latter has type errors
4. **Inngest client constructor**: Do NOT pass `schemas: new Map()` — it causes type errors. Just use `new Inngest({ id: "entity" })`
5. **Inngest `onFailure` event typing**: Cast `event.data` through `Record<string, unknown>` to access fields like `auditId`
6. **Prisma enum vs Zod enum naming**: `InsightCategory` Prisma enum uses snake_case (`llm_readability`), Zod uses kebab-case (`llm-readability`) — there's a `categoryMap` to convert
7. **PerformanceEventTiming TypeScript**: TS lib types lack `interactionId` and `durationThreshold` — fixed with `declare global` augmentations in `performance.ts`
8. **React Email `<Preview>` numbers**: Must wrap with `String()` because of `ReactNode & string` constraint
9. **Prisma JSON field assignment**: `Record<string, unknown>[]` is not assignable to `InputJsonValue` — use `JSON.parse(JSON.stringify(data))` to convert
10. **INP measurement in Docker**: Needs ≥1GB RAM, `--ipc=host`, multiple samples with P75 aggregation, and container CPU variance detection
11. **`autoprefixer` required**: Must be installed as devDependency for PostCSS/Tailwind to work during `next build`
12. **`AuditActivity.status` type**: The activity feed type must include `GENERATING_INSIGHTS` in addition to the other 5 audit statuses

---

## 14. Build Output

```
Route (app)                                 Size  First Load JS
┌ ○ /                                      140 B         101 kB
├ ○ /_not-found                            986 B         102 kB
├ ƒ /api/inngest                           140 B         101 kB
├ ○ /dashboard                            116 kB         268 kB
├ ○ /dashboard/audits                    2.69 kB         154 kB
├ ƒ /dashboard/audits/[id]               9.05 kB         167 kB
├ ○ /dashboard/insights                  2.84 kB         155 kB
├ ○ /dashboard/settings                  4.76 kB         154 kB
└ ○ /dashboard/sites                     4.09 kB         156 kB

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand
```

- `npx tsc --noEmit` → 0 errors
- `npm run build` → successful, 10 routes
- Total shared JS: 101 kB (React + framework)
- Dashboard page is the largest at 116 kB (includes Recharts)
- Audit detail is 9.05 kB (dynamic route)

---

## 15. What's NOT Done Yet

| Item | Priority | Notes |
|------|----------|-------|
| **Real authentication** | High | `auth.ts` is a mock returning a hardcoded dev session. NextAuth.js is not configured. No login/register pages exist. |
| **Tests** | High | Vitest and Playwright are in package.json scripts but zero test files exist. |
| **App Dockerfile** | Medium | Only `Dockerfile.crawler` exists. Need a main `Dockerfile` for the Next.js app. |
| **Settings page** | Medium | Renders a static "Coming Soon" placeholder. |
| **Real score breakdown** | Medium | Dashboard uses demo data for the score breakdown bars and radar chart even when real audit data is available. Need to calculate from actual PageAudit data. |
| **Suspense boundaries** | Low | No loading states or error boundaries on any pages. |
| **Empty states** | Low | Views always fall back to demo data. No designed "no data yet" states. |
| **Database seeding** | Low | `db:seed` script exists but no `prisma/seed.ts` file. |
| **Rate limiting** | Low | No rate limiting on audit creation or API routes. |

---

## 16. File-by-File Reference

### Root Configuration
| File | Purpose |
|------|---------|
| `package.json` | Dependencies (npm). Key: no `@radix-ui/react-badge`, has `autoprefixer` in devDeps |
| `tsconfig.json` | Strict mode, `@/*` path alias to `./src/*` |
| `tailwind.config.ts` | Observatory theme tokens, accordion keyframes, mesh-shift animation |
| `postcss.config.js` | Tailwind + autoprefixer |
| `next.config.ts` | Next.js 15 config (experimental typedRoutes) |
| `docker-compose.yml` | 4 services: db, app, crawler, inngest |
| `Dockerfile.crawler` | Playwright container with Chromium + resource allocation |
| `.env.example` | All required environment variables with descriptions |

### Prisma
| File | Purpose |
|------|---------|
| `prisma/schema.prisma` | 10 models, 6 enums, optimized indexes (284 lines) |

### Types
| File | Key Exports |
|------|-------------|
| `src/types/index.ts` | `InsightSchema`, `InsightsResponseSchema`, `PageCrawlData`, `AIBotCompliance`, `HeadingNode`, `SchemaOrgType`, `AuthorInfo`, `INPMetrics`, `AuditStatus` |

### Library
| File | Key Exports |
|------|-------------|
| `src/lib/db.ts` | `db` — Prisma client singleton |
| `src/lib/auth.ts` | `auth()`, `requireAuth()` — mock session for dev |
| `src/lib/ai.ts` | `generateInsights(crawlData)` — Gemini 2.0 Flash structured output |
| `src/lib/utils.ts` | `cn()` — Tailwind class merger, `safeAction()` — graceful fallback |

### Crawler
| File | Key Exports |
|------|-------------|
| `src/crawler/browser.ts` | `crawlPage(url)` — orchestrates all extractors, `getBrowser()` — shared instance |
| `src/crawler/extractors/robots.ts` | `parseRobotsTxt(url)` — 7 AI bot compliance check |
| `src/crawler/extractors/schema.ts` | `extractSchemaOrg(page)` — JSON-LD + Author/ProfilePage |
| `src/crawler/extractors/content.ts` | `extractContent(page)` — headings, readability, FAQ/HowTo |
| `src/crawler/extractors/performance.ts` | `measureINP(page)` — Docker-aware INP measurement |
| `src/crawler/analyzers/ai-readiness.ts` | `calculateAIReadinessScore(data)` — 0-100 composite |
| `src/crawler/analyzers/llm-readability.ts` | `calculateLLMReadability(data)` — 0-100 parsability |

### Inngest
| File | Key Exports |
|------|-------------|
| `src/inngest/client.ts` | `inngest` — Inngest client instance |
| `src/inngest/index.ts` | Re-exports all functions for the serve handler |
| `src/inngest/functions/audit.crawl.ts` | `auditCrawl` — Step 1: Playwright crawl |
| `src/inngest/functions/audit.analyze.ts` | `auditAnalyze` — Step 2: Score calculation |
| `src/inngest/functions/audit.generate-insights.ts` | `auditGenerateInsights` — Step 3: Gemini AI |
| `src/inngest/functions/email.weekly-digest.ts` | `emailWeeklyDigest` — Monday cron |

### Server Actions
| File | Key Exports |
|------|-------------|
| `src/actions/site.actions.ts` | `createSite()`, `getSites()`, `deleteSite()` |
| `src/actions/audit.actions.ts` | `startAudit()`, `getAudit()`, `getRecentAudits()`, `getAuditHistory()` |
| `src/actions/insight.actions.ts` | `getAuditInsights()`, `getQuickWins()`, `getInsightStats()` |

### Email Templates
| File | Description |
|------|-------------|
| `src/emails/audit-complete.tsx` | Post-audit notification with scores and quick wins |
| `src/emails/weekly-digest.tsx` | Monday org-wide stats digest |

### Zustand Stores
| File | Key Exports |
|------|-------------|
| `src/stores/ui.store.ts` | `useUIStore` — sidebar open/close, theme preference (persisted) |
| `src/stores/org.store.ts` | `useOrgStore` — selected organization ID |

### App Routes
| File | Type | Description |
|------|------|-------------|
| `src/app/layout.tsx` | Server | Root layout: dark class, Instrument Serif font, Geist font |
| `src/app/page.tsx` | Server | Redirects to `/dashboard` |
| `src/app/globals.css` | CSS | Observatory design system (ai-glow-border, metric-card, noise-overlay) |
| `src/app/api/inngest/route.ts` | API | Inngest webhook handler (serve) |
| `src/app/(dashboard)/layout.tsx` | Server | Dashboard shell: sidebar + main content area |
| `src/app/(dashboard)/page.tsx` | Server | Redirects to `/dashboard` |
| `src/app/(dashboard)/dashboard/page.tsx` | Server | Dashboard home — fetches data → DashboardView |
| `src/app/(dashboard)/dashboard/sites/page.tsx` | Server | Sites list — fetches → SitesView |
| `src/app/(dashboard)/dashboard/audits/page.tsx` | Server | Audits list — fetches → AuditsView |
| `src/app/(dashboard)/dashboard/audits/[id]/page.tsx` | Server | Audit detail — fetches → AuditDetailView |
| `src/app/(dashboard)/dashboard/insights/page.tsx` | Server | Insights — fetches → InsightsView |
| `src/app/(dashboard)/dashboard/settings/page.tsx` | Client | Static placeholder |

### UI Components
| File | Component | Notes |
|------|-----------|-------|
| `src/components/ui/button.tsx` | `Button` | CVA: default, primary, destructive, outline, ghost, link |
| `src/components/ui/badge.tsx` | `Badge` | CVA: default, success, warning, danger, ai, outline |
| `src/components/ui/accordion.tsx` | `Accordion`, `AccordionItem`, `AccordionTrigger`, `AccordionContent` | Radix |
| `src/components/ui/progress.tsx` | `Progress` | Radix |
| `src/components/ui/tooltip.tsx` | `Tooltip`, `TooltipTrigger`, `TooltipContent`, `TooltipProvider` | Radix |
| `src/components/ui/scroll-area.tsx` | `ScrollArea`, `ScrollBar` | Radix |
| `src/components/ui/separator.tsx` | `Separator` | Radix |

### Dashboard Components
| File | Component | Props |
|------|-----------|-------|
| `src/components/dashboard/sidebar.tsx` | `Sidebar` | Nav links, collapsible, mobile drawer |
| `src/components/dashboard/org-switcher.tsx` | `OrgSwitcher` | Organization selection with plan badges |
| `src/components/dashboard/score-radial.tsx` | `ScoreRadial` | `score, maxScore, size, strokeWidth, label` |
| `src/components/dashboard/trend-chart.tsx` | `TrendChart` | `data: Array<{date, score, label}>` |
| `src/components/dashboard/category-radar.tsx` | `CategoryRadar` | `data: Array<{category, score, fullMark}>` |
| `src/components/dashboard/quick-wins.tsx` | `QuickWinsGrid` | `wins: Array<{id, title, description, estimatedMinutes, impact, category, site}>` |
| `src/components/dashboard/activity-feed.tsx` | `ActivityFeed` | `activities: AuditActivity[]` (exported type) |
| `src/components/dashboard/audit-progress.tsx` | `AuditProgressStepper` | `currentStep, failed` |
| `src/components/dashboard/dashboard-view.tsx` | `DashboardView` | Full dashboard data props |
| `src/components/dashboard/sites-view.tsx` | `SitesView` | Sites array |
| `src/components/dashboard/audits-view.tsx` | `AuditsView` | Audits array |
| `src/components/dashboard/insights-view.tsx` | `InsightsView` | `insights: InsightItem[]` |
| `src/components/dashboard/audit-detail-view.tsx` | `AuditDetailView` | `audit: AuditDetailData` (exported type) |

---

## 17. Development Commands

```bash
npm run dev               # Next.js dev server (Turbopack)
npm run build             # Production build
npm run start             # Start production server
npm run typecheck         # npx tsc --noEmit

npm run db:push           # Push schema to DB (development)
npm run db:migrate        # Create migration
npm run db:studio         # Open Prisma Studio
npm run db:seed           # Run seeds

npm run inngest:dev       # Start Inngest dev server

npm test                  # Vitest
npm run test:unit         # Vitest run
npm run test:e2e          # Playwright test
npm run test:coverage     # Vitest + coverage
```
