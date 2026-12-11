# NutriFlow UI Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle every NutriFlow screen to the approved photo-led "Apple/Oura" direction, English-first, with plans shown as Basic / Pro / Max, without changing business logic.

**Architecture:** Replace the indigo/violet token set in `app/globals.css` with the approved tokens, restyle the shared UI primitives and app shell once, then restyle each page on top of them. Logic (API calls, quotas, PayPal, Gemini) stays untouched; only JSX structure, classes and copy change.

**Tech Stack:** Next.js 16.2.1 (Turbopack), React 19.2, Tailwind CSS 4, Jest + Testing Library, Playwright (Edge channel) for screenshots.

**Spec:** `docs/superpowers/specs/2026-12-08-nutriflow-redesign-design.md` · Visual reference: `docs/design/final/*.png`, source `docs/design/mockups-v2.html`.

## Global Constraints

- Read the relevant guide in `node_modules/next/dist/docs/` before touching any Next API (fonts, layout, metadata, images).
- Work on branch `pruebas`. **No commits unless Ángel asks**; each task ends with a checkpoint instead.
- Tokens (exact): bg `#FAFAF8`, sidebar/bg2 `#F1F2EE`, surface `#FFFFFF`, ink `#111512`, ink2 `#38403A`, muted `#6B726C`, line `#E4E6E1`, brand `#2E7D3A`, data `#22A6A6`, data2 `#8BC34A`.
- Font: Inter via `next/font/google`, `font-variant-numeric: tabular-nums` on all numbers. One family only.
- Radii: controls 10px, cards 14px, plan cards 18px; marketing buttons are pills (999px).
- Copy is English by default; every new string is added to both `en` and `es` in `lib/translations.ts`.
- Plan display names: Basic / Pro / Max. Internal ids stay `free` / `premium` / `pro` (DB, API, PayPal untouched). The words "Free"/"Gratis" never appear as a plan name.
- Login email placeholder: `you@example.com`.
- Forbidden: purple/indigo/violet, gradients behind text other than the hero photo veil, glows, orbs, `ParticlesBackground`, emoji in UI, invented stats ("50K+", "4.9★"), testimonials not supplied by Ángel.
- Motion: 150–200 ms ease-out, transform/opacity only, honor `prefers-reduced-motion`.
- Every interactive element has `:focus-visible` (2px brand ring); text contrast ≥ 4.5:1.
- Dark mode: the existing `.dark` toggle keeps working by mapping the same token names to dark values (bg `#0E1311`, surface `#151B18`, ink `#ECF1EE`, muted `#93A09A`, line `#26302B`, brand `#5FBF72`).

## Review Focus

1. Quota reached on Basic (15/15): coach input disabled with "Resets in Xh · Upgrade to Pro" — not a broken or blank composer.
2. Brand-new user with zero meals/workouts: dashboard, food log and history show an empty state with a next step, not `NaN` or empty tables.
3. Language switch to ES and reload: every restyled screen shows Spanish, nothing falls back to raw keys like `sub_feature_x`.
4. 390px width: no horizontal scroll on landing, dashboard tables, food log or plans; tab bar does not cover the last row.
5. API error (Gemini or DB down): coach and dashboard show a retry message instead of an infinite skeleton.

---

### Task 1: Design tokens, font and global cleanup

**Files:**
- Modify: `app/globals.css` (replace palette block at top, lines ~6–60, and any indigo/violet utilities)
- Modify: `app/layout.tsx` (Inter via `next/font/google`, `className` on `<html>`)
- Modify: every file importing `components/ui/ParticlesBackground` (remove usage; keep the file until Task 12 confirms no imports, then delete)

**Interfaces:**
- Produces: CSS variables `--bg --bg2 --surface --ink --ink2 --muted --line --brand --data --data2` and Tailwind 4 theme aliases `bg-bg bg-bg2 bg-surface text-ink text-ink2 text-muted border-line text-brand bg-brand` (via `@theme inline`), used by every later task.

- [ ] **Step 1:** Run `grep -rln "indigo\|violet\|ParticlesBackground" app components` and save the list to the scratchpad; this is the cleanup checklist for Tasks 4–12.
- [ ] **Step 2:** Replace the palette with the tokens from Global Constraints (light in `:root`, dark in `.dark`), expose them with `@theme inline`, set `body { background: var(--bg); color: var(--ink) }`, add the `:focus-visible` ring and the `prefers-reduced-motion` reset.
- [ ] **Step 3:** Load Inter in `app/layout.tsx` and remove other font imports.
- [ ] **Step 4:** Run `npm run type-check` → no errors. Open `http://localhost:3002` → page renders in Inter with no indigo.
- [ ] **Step 5:** Checkpoint.

### Task 2: English as the default language

**Files:**
- Modify: `context/LangContext.tsx:21-33` (remove browser-language detection; default `'en'`, still respect `localStorage['nf-lang']`)
- Test: `__tests__/LangContext.test.tsx`

**Interfaces:**
- Consumes: existing `LangProvider`, `useLang(): { lang, setLang }`.

- [ ] **Step 1: Write the failing tests**

```tsx
it('defaults to English even when the browser is Spanish', () => {
  Object.defineProperty(navigator, 'language', { value: 'es-MX', configurable: true });
  localStorage.clear();
  render(<LangProvider><Probe /></LangProvider>);   // Probe renders useLang().lang
  expect(screen.getByTestId('lang')).toHaveTextContent('en');
});
it('keeps a stored Spanish choice', () => {
  localStorage.setItem('nf-lang', 'es');
  render(<LangProvider><Probe /></LangProvider>);
  expect(screen.getByTestId('lang')).toHaveTextContent('es');
});
```

- [ ] **Step 2:** `npx jest __tests__/LangContext.test.tsx` → first test FAILS.
- [ ] **Step 3:** Remove the `navigator.language` branch.
- [ ] **Step 4:** Same command → PASS.
- [ ] **Step 5:** Checkpoint.

### Task 3: Plan names Basic / Pro / Max and real plan features

**Files:**
- Modify: `lib/translations.ts` (`sub_plan_free_name` → `'Basic'` / `'Basic'`, `sub_plan_premium_name` → `'Pro'`/`'Pro'`, `sub_plan_pro_name` → `'Max'`/`'Max'`; add `sub_feature_*` keys below)
- Modify: `config/constants.ts:15-17` (`name` fields → `'Basic' | 'Pro' | 'Max'`)
- Modify: `app/(dashboard)/subscription/page.tsx` feature arrays (they currently borrow unrelated keys such as `dash_no_weekly_data`)
- Test: `__tests__/plans.test.ts`

**Interfaces:**
- Produces: translation keys `sub_feature_food_tracking`, `sub_feature_chat_limit`, `sub_feature_exercise_tracking`, `sub_feature_history`, `sub_feature_chat_unlimited`, `sub_feature_photo_logging`, `sub_feature_no_ads`, `sub_feature_expert_articles`, `sub_feature_streaks`, `sub_feature_all_pro`, `sub_feature_ai_training`, `sub_feature_detailed_nutrition`, `sub_feature_wearables`, `sub_feature_unlimited_history`, `sub_feature_priority_support`. EN copy is exactly the feature list in `docs/design/final/final-6-planes_desktop.png`.

- [ ] **Step 1: Write the failing test**

```ts
import t from '@/lib/translations';
import { SUBSCRIPTION_PLANS } from '@/config/constants';
it('shows Basic/Pro/Max in both languages', () => {
  for (const l of ['en', 'es'] as const) {
    expect([t[l].sub_plan_free_name, t[l].sub_plan_premium_name, t[l].sub_plan_pro_name]).toEqual(['Basic', 'Pro', 'Max']);
  }
  expect(Object.values(SUBSCRIPTION_PLANS).map(p => p.name)).toEqual(['Basic', 'Pro', 'Max']);
});
it('never labels a plan Free/Gratis', () => {
  expect(JSON.stringify(t)).not.toMatch(/sub_plan_\w+_name":"(Free|Gratis|Gratuito)/);
});
```

- [ ] **Step 2:** `npx jest __tests__/plans.test.ts` → FAIL.
- [ ] **Step 3:** Apply the renames and new feature keys; point the three `features` arrays in `subscription/page.tsx` at the new keys.
- [ ] **Step 4:** Same command → PASS; `grep -rn "Premium\|Elite\|Essential\|Maximum" app components lib --include=*.tsx --include=*.ts` shows no user-facing plan label left.
- [ ] **Step 5:** Checkpoint.

### Task 4: UI primitives

**Files:**
- Modify: `components/ui/button.tsx`, `card.tsx`, `input.tsx`, `badge.tsx`, `progress.tsx`, `textarea.tsx`, `dialog.tsx`, `toast.tsx`, `loading.tsx`
- Test: `__tests__/components.test.tsx` (extend)

**Interfaces:**
- Produces: `Button` variants `primary` (brand bg), `secondary` (surface + line border), `ghost`, `link`; sizes `sm` 34px, `md` 40px, `lg` 44px; prop `pill?: boolean`. `Progress` prop `tone?: 'brand' | 'data' | 'data2'`. `Skeleton` export in `loading.tsx`. Keep existing exported names and props so callers compile.

- [ ] **Step 1:** Extend tests: `Button` with `variant="primary"` has class `bg-brand`; disabled button has `disabled` attribute and is not clickable; `Progress value={60}` renders `aria-valuenow="60"`.
- [ ] **Step 2:** `npx jest __tests__/components.test.tsx` → new cases FAIL.
- [ ] **Step 3:** Restyle with tokens only (no raw hex), add focus/active/disabled/loading states.
- [ ] **Step 4:** Tests PASS; `npm run type-check` clean.
- [ ] **Step 5:** Checkpoint.

### Task 5: App shell (sidebar, quota card, mobile tab bar)

**Files:**
- Modify: `components/layout/Sidebar.tsx`, `components/layout/DashboardLayout.tsx`, `components/layout/Navbar.tsx`, `components/ui/ThemeLangToggle.tsx`
- Create: `components/layout/MobileTabBar.tsx`
- Create: `components/layout/PlanQuotaCard.tsx`

**Interfaces:**
- Consumes: existing `useAuth()` user plan field and the chat-limit endpoint `GET /api/chat/limit` (read its response shape before use; do not change it).
- Produces: `<PlanQuotaCard />` (shows "Basic plan · 9/15", reset time, "Upgrade to Pro"; hidden for Pro/Max, which show "Pro plan · Unlimited coach"); `<MobileTabBar />` with tabs Today `/dashboard`, Meals `/food-log`, Coach `/chat`, Progress `/history`, Account `/profile`, visible below 768px.

- [ ] **Step 1:** Sidebar per `final-3-dashboard_desktop.png`: logo (`public/logos/isotipo en verde.png`, cropped), groups main + "Account", active item = white pill with 1px line border, `PlanQuotaCard` pinned bottom.
- [ ] **Step 2:** Below 768px hide the sidebar and render `MobileTabBar` fixed bottom with `padding-bottom: env(safe-area-inset-bottom)`; main content gets matching bottom padding (Review Focus 4).
- [ ] **Step 3:** Verify in the browser at 1280 and 390 on `/dashboard`; quota card matches `/api/chat/limit` values for a Basic test user.
- [ ] **Step 4:** Checkpoint.

### Task 6: Landing page

**Files:**
- Modify: `app/page.tsx` (rewrite JSX; keep any auth redirect logic)

- [ ] **Step 1:** Build per `final-1-landing_desktop.png` / `_movil.png`: full-bleed `public/auth-real-bg.png` via `next/image` (`priority`, `sizes="100vw"`), dark veil, nav (Product, AI Coach, Pricing; Sign in; Sign up), H1 "Eat with intention.", lead copy, CTAs "Get started" → `/register`, "See how it works" → `#features`, white "Today" card, 4-column feature strip, pricing section reusing Task 9's plan card.
- [ ] **Step 2:** Delete the stats/testimonial sections and every invented number.
- [ ] **Step 3:** Browser check 1280 and 390 (no horizontal scroll; hero text readable over photo); ES toggle translates all copy.
- [ ] **Step 4:** Checkpoint.

### Task 7: Auth screens

**Files:**
- Modify: `app/(auth)/login/page.tsx`, `register/page.tsx`, `forgot-password/page.tsx`, `reset-password/page.tsx`
- Create: `app/(auth)/AuthShell.tsx` (photo left / form right; photo hidden < 768px)

**Interfaces:**
- Produces: `<AuthShell title subtitle>{form}</AuthShell>`.

- [ ] **Step 1:** Wrap all four pages in `AuthShell` per `final-2-login_desktop.png`; email placeholder `you@example.com`; keep every handler, validation and redirect as is.
- [ ] **Step 2:** Error states: inline message under the field plus a top alert for server errors; submit shows loading and is disabled while pending.
- [ ] **Step 3:** In the browser, sign in with a wrong password → error shows; with a test account → lands on `/dashboard`. (Ángel signs in himself if only real accounts exist.)
- [ ] **Step 4:** Checkpoint.

### Task 8: Dashboard

**Files:**
- Modify: `app/(dashboard)/dashboard/page.tsx`, `components/features/WeeklyChart.tsx`

- [ ] **Step 1:** Layout per `final-3-dashboard_desktop.png`: header (date + "Good afternoon, {firstName}", Today/Week/Month segmented control if the data supports it, "Log a meal"), 4 KPIs (Calories, Protein, Exercise, Water) from the existing state (`caloriesConsumed`, `calorieGoal`, `protein`, `caloriesBurned`, `waterMl`), Today's meals table, coach preview card linking to `/chat`.
- [ ] **Step 2:** Empty state when no meals ("No meals yet today" + "Log a meal"); `Skeleton` while loading; retry message on fetch error (Review Focus 2, 5). Guard divisions so a 0 goal never renders `NaN`.
- [ ] **Step 3:** `WeeklyChart` restyled with `--data` bars, `--line` grid, dashed goal line.
- [ ] **Step 4:** Browser check 1280/390 with a test user with data and one without.
- [ ] **Step 5:** Checkpoint.

### Task 9: Subscription page

**Files:**
- Modify: `app/(dashboard)/subscription/page.tsx`, `app/(dashboard)/subscription/success/page.tsx`, `components/features/CheckoutModal.tsx`, `components/ui/paypal-checkout.tsx` (styles only)
- Create: `components/features/PlanCard.tsx`

**Interfaces:**
- Consumes: Task 3 keys and `SUBSCRIPTION_PLANS`.
- Produces: `<PlanCard planId="free"|"premium"|"pro" current={boolean} highlighted={boolean} onSelect />`, reused by the landing pricing section.

- [ ] **Step 1:** Build per `final-6-planes_desktop.png` (Pro highlighted with "Most popular"; current plan button reads "Current plan" and is disabled). PayPal flow and handlers unchanged.
- [ ] **Step 2:** Browser: open checkout for Pro in PayPal **sandbox only**; confirm the modal opens and closes. Do not complete a payment against live credentials.
- [ ] **Step 3:** Checkpoint.

### Task 10: Food log

**Files:**
- Modify: `app/(dashboard)/food-log/page.tsx` (1106 lines: restyle in place; split into `components/features/food-log/` only where a block exceeds ~150 lines)

- [ ] **Step 1:** Per `final-4-comidas_desktop.png`: meal tabs (Breakfast, Lunch, Snack, Dinner), search field, result rows (name, portion · protein · fat, kcal, round "+" button with `aria-label="Add {food}"`), right column with macro bars and per-meal totals; "Add from photo" stays gated by plan exactly as today.
- [ ] **Step 2:** States: no results ("No foods match '{q}'"), loading rows, add error toast.
- [ ] **Step 3:** Browser: search "pollo" in ES and "chicken" in EN, add an item, totals update; 390px has no horizontal scroll.
- [ ] **Step 4:** Checkpoint.

### Task 11: AI Coach (chat and AI agent)

**Files:**
- Modify: `app/(dashboard)/chat/page.tsx`, `app/(dashboard)/ai-agent/page.tsx`

- [ ] **Step 1:** Per `final-5-coach_desktop.png`: header with plan badge ("Basic · 9 of 15 messages"), context chips (Goal, Eaten, Protein, Exercise) from data the page already loads, user bubbles brand-green, assistant bubbles white with border, composer with reset hint and "Unlimited messages with Pro".
- [ ] **Step 2:** Quota reached: composer disabled, message "You've used 15 of 15 messages. Resets in {h} h." + "Upgrade to Pro" (Review Focus 1). Streaming/typing indicator uses opacity only. Error bubble with "Retry".
- [ ] **Step 3:** Browser: send one real message as a Basic test user → answer arrives and counter goes 9→10; simulate limit by reading `/api/chat/limit` at 15 → disabled state.
- [ ] **Step 4:** Checkpoint.

### Task 12: Remaining screens

**Files:**
- Modify: `app/(dashboard)/exercise`, `history`, `profile`, `settings`, `articles`, `articles/[slug]`, `onboarding` (+ `components/features/OnboardingWizard.tsx`), `contact`, `privacy`, `terms`, `app/(admin)/admin-elite-secure-portal/**`
- Delete: `components/ui/ParticlesBackground.tsx` once unused

- [ ] **Step 1:** Apply the shell, primitives and tokens; remove every hit from the Task 1 checklist; empty/loading/error states on each data block.
- [ ] **Step 2:** `grep -rn "indigo\|violet\|ParticlesBackground\|from-.*to-" app components` → no matches outside the hero veil.
- [ ] **Step 3:** Checkpoint.

### Task 13: Verification

- [ ] **Step 1:** `npm run type-check`, `npm run lint`, `npx jest` → all pass. `npm run build` → succeeds.
- [ ] **Step 2:** Screenshots at 1280 and 390 of every route (Playwright Edge script from `docs/design`), compare against `docs/design/final`; save to `docs/design/implemented/`.
- [ ] **Step 3:** Run `design:accessibility-review` on landing, login, dashboard, coach, plans; fix AA failures.
- [ ] **Step 4:** Run the `anti-ai-slop-webdesign` checklist; list removed patterns.
- [ ] **Step 5:** Feature smoke: Basic quota counts and blocks at 15; Pro shows unlimited; PayPal sandbox checkout opens; coach answers via Gemini; ES/EN switch persists after reload.
- [ ] **Step 6:** Report to Ángel with before/after images; commit only if he asks.

---

**Separate plan (not in this one):** new Supabase schema from scratch replacing the `mysql2` layer (auth, users, meals, exercise, chat quota, subscriptions). Needs Ángel's Supabase project credentials in `.env.local`.
