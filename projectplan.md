# VibeAgent – Project Plan

A planning app for vibe coders and app builders. Built with Next.js 15, Convex, Clerk, Google Gemini API (`gemini-2.0-flash`), and Firecrawl.

---

## Phase 0 — Bootstrap ✅
- [x] Scaffold Next.js 15 app (TypeScript, Tailwind, App Router)
- [x] Install all dependencies (Clerk, Convex, Google Gemini SDK, Firecrawl, dnd-kit, Radix UI, etc.)
- [x] Create `.env.local` template
- [x] Configure Google Fonts (Space Grotesk Medium + Work Sans Regular)
- [x] Extend Tailwind config (fonts, colours, shadows, border radius)

## Phase 1 — Foundation ✅
- [x] Clerk middleware (`middleware.ts`) — route protection
- [x] Root layout (`app/layout.tsx`) — ClerkProvider + ConvexClientProvider
- [x] Utility helpers (`lib/utils.ts`, `lib/gemini.ts`)
- [x] ConvexClientProvider component

## Phase 2 — Convex Backend ✅
- [x] `convex/schema.ts` — apps, prd, knowledge, releases, features, chatMessages
- [x] `convex/apps.ts` — createApp, getUserApps, getApp, updateStack
- [x] `convex/prd.ts` — getPrd, upsertPrd
- [x] `convex/knowledge.ts` — CRUD for knowledge docs
- [x] `convex/releases.ts` — createRelease, getReleases
- [x] `convex/features.ts` — createFeature, moveFeature, updateFeature, deleteFeature
- [x] `convex/chat.ts` — getChatMessages, addChatMessage, clearChatHistory

## Phase 3 — API Routes ✅
- [x] `app/api/chat/route.ts` — Gemini streaming chat with full project context
- [x] `app/api/extract/route.ts` — Stack extraction, feature extraction, quick create (pricing/market/persona), feature ideas
- [x] `app/api/scrape/route.ts` — Firecrawl URL scraping

## Phase 4 — UI Primitives ✅
- [x] Button, Input, Textarea, Label, Badge, Card, Dialog, DropdownMenu, Skeleton
- [x] MarkdownEditor wrapper (dynamic import, SSR-safe)

## Phase 5 — Auth Flow ✅
- [x] Sign-in page (`/sign-in`) with Clerk SignIn component
- [x] Sign-up page (`/sign-up`) with Clerk SignUp component
- [x] Welcome page — "Create new app" + "Import from GitHub (Coming Soon)"

## Phase 6 — New App Wizard ✅
- [x] Step 1: App name input
- [x] Step 2: App type selection (Web / Mobile / Desktop)
- [x] Step 3: Tech stack builder (6 categories, typeahead, tag pills, skippable)
- [x] StackFieldInput reusable component
- [x] On complete: calls `createApp` → redirects to `/app/[appId]/prd`

## Phase 7 — App Shell ✅
- [x] AppContext (React context providing appId + app data)
- [x] App layout (`app/(app)/app/[appId]/layout.tsx`) — TopNav + AIChatPanel + content
- [x] TabNav — Link-based tabs (PRD / Stack / Knowledge / Features), active state from pathname
- [x] AppSwitcher — dropdown to switch between apps or create new
- [x] AIChatPanel — collapsible left panel, streaming chat, full project context, Convex-persisted history

## Phase 8 — Content Pages ✅
- [x] PRD page — MarkdownEditor with 1500ms debounced auto-save, save indicator, download
- [x] Stack page — tag display, edit mode, Extract from PRD button (Gemini)
- [x] Knowledge page — quick create bar (pricing/market/persona via Gemini), grid, add from URL (Firecrawl), create from scratch
- [x] Knowledge doc editor — MarkdownEditor, auto-save, back button, download
- [x] Features page — Release View (DnD between releases) + Progress View (status groups)
  - [x] Create release dialog
  - [x] Add feature: "Feature Ideas" (Gemini generates 5) or "Create from scratch"
  - [x] Extract from PRD (populates features using Gemini)
  - [x] Drag-and-drop feature cards between releases (@dnd-kit)

---

## Next Steps / Backlog

### GitHub Import (Phase 9)
- [ ] GitHub OAuth integration
- [ ] Repository selection UI
- [ ] Codebase ingestion via GitHub API
- [ ] Auto-populate PRD and stack from repository analysis

### Enhancements
- [ ] Feature status inline editing (click badge to change status)
- [ ] Release rename / delete
- [ ] Knowledge doc search/filter
- [ ] PRD template library
- [ ] Export full project as zip (PRD + all knowledge docs)
- [ ] Shareable read-only project links
- [ ] Notification toasts (replace alert() calls)
- [ ] Mobile responsive shell layout
- [ ] Dark mode support

### Production Readiness
- [ ] Error boundaries on all pages
- [ ] Rate limiting on AI API routes
- [ ] Convex JWT provider setup documentation
- [ ] Environment variable validation on startup
- [ ] Deployment to Vercel

---

## Setup Instructions

### Prerequisites
- Node.js 18+
- Clerk account (Publishable Key + Secret Key)
- Convex account
- Google Gemini API key
- Firecrawl API key

### Getting Started
1. Fill in `.env.local` with your API keys
2. Run `npx convex dev` to initialise Convex (login with your Convex account)
3. In the Convex dashboard, add Clerk as a JWT provider (Issuer URL from Clerk dashboard)
4. Run `npm run dev`
5. Visit `http://localhost:3000/sign-in`
