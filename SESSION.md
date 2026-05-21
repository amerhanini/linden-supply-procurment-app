# SESSION.md — Linden Supply

A running log of working sessions. The current entry is at the top. Older entries push down. Each entry captures the goal, findings, decisions, and the explicit handoff to whoever (or whatever) picks up next.

---

## 2026-05-21 — Audit of BASE44 build + decision to migrate to GitHub + Claude Code

**Participants:** Amer (owner), Claude (Cowork mode)
**Duration:** ~1 working session
**Goal at the start:** "Review the current BASE44 build, fix login/signup, build the admin/catalog page."
**Goal at the end:** Migrate the codebase out of BASE44 to GitHub and continue building in Claude Code, with a written PRD + CLAUDE.md + this session log as the handoff.

### What was inspected (live)

Walked every page of `linden-build-direct.base44.app` while signed in via Chrome MCP. Also entered the BASE44 builder at `app.base44.com/apps/6a0e08f29488d446070f4caa` and reviewed the previous AI-session chat history.

### Findings (critical to less critical)

1. **App is publicly accessible.** The BASE44 Dashboard shows `Require login to access` is unchecked. Anyone with the URL can browse `/dashboard`, `/dashboard/rfqs`, `/dashboard/suppliers`, `/dashboard/compliance`, `/settings/profile` without ever signing in. One toggle fix.
2. **No branded auth.** Clicking "Log In" silently triggers Google SSO with whatever Google session exists in the browser. There is no email/password screen, no signup form, no password reset, no email verification, no role capture on signup. The "auth is broken" complaint that opened this session was actually "auth does not exist as a product surface."
3. **No role-based access.** The `Role` field on Profile Settings is a free-text input. Vendors, internal staff, and the owner would all see the same admin features.
4. **Catalog is empty (0 products).** Filter chips for trades exist (Steel, Doors, Windows, HVAC, Plumbing, Electrical, Flooring, Kitchens, Glazing, Roofing) but no entity or admin to populate them.
5. **A prior AI session in BASE44 (~35 min before this audit) claims it shipped a "v2.1 patch"** that added: branded Login/Register, `/catalog`, `/admin/catalog`, `Product` entity, plus four auth-related fixes. None of these are visible on the live site. The most plausible cause is the patch wasn't published — but it could also be hallucinated success. This was the pattern that made us decide to leave BASE44.
6. **Public marketing page bugs.** Scroll-driven counter shows `$1,184,560 → $1,594,600` and a `$6.00` country count — both fake (animation tied to scroll). Headline says "20 Trades. One Platform." but only 10 trades render. No Log In / Sign Up CTAs in the hero header (only Upload Plans, which encourages anonymous PDF uploads — bad).
7. **Compliance Vault has 6 of 9 docs expired.** All 3 suppliers have expired COI + License (Aug 2025 / Mar 2026). All W-9s missing. No re-collection workflow.
8. **Profile Settings doesn't auto-populate.** Email, name, role all empty even when signed in.

### Strengths worth preserving

- Dashboard with KPI cards + Risk Alerts panel (Chinese New Year 2027 warning, Port Newark normal-ops status). The Risk Alerts UX is genuinely good and worth keeping verbatim.
- RFQ Tracker with 3 RFQs for 77 University (Doors closed, Steel sent, Flooring draft).
- Procurement Board — 7-lane Kanban (Needs RFQ → Awaiting Bids → Ready to Level → Awarded / PO Pending → PO Active → In Transit → Delivered). Lane progression mirrors how the work actually happens.
- Suppliers page with scorecards (Response Rate, Win Rate, On-Time %, Quality %) for 3 vetted suppliers — Anatolian Door (Turkey), Jiangsu Steel (China), Foshan Ceramic (China).

### Source data harvested

Read the linked Google Sheet `77UNIV_Import_Analysis-INTERNAL TRACKING` (file ID `1dPIQGc4GB1T0TYU_e8BByz_8L35H9vaKfztlcb1aI98`). Extracted 21 seedable SKUs spanning Architecture / Plumbing / Glazing / Cladding / Lighting / Doors / Structural / HVAC / Insulation / Roofing, with tier (TIER_1 / TIER_2 / DO_NOT_IMPORT), savings range, required certifications, target origin country, and key risks. Also pulled the 4-container FCL consolidation plan (FCL-TR-01, TR-02, CN-01, CN-02, CN-03) and the 15-item action register. All of this informs the catalog seed and the data model.

### Decisions made this session

1. **Migrate off BASE44 → GitHub + Claude Code.** Reason: the v2.1 ghost-patch incident made it clear that committing significant work behind BASE44's opaque AI builder is risky. We want git history, code review, tests, and reproducible CI.
2. **Stack target (subject to confirmation in week 1 of migration):** React/Vite or Next.js, Tailwind, Prisma + Postgres (Supabase or Neon), Clerk for auth (recommended), Resend for email, Vercel for hosting. Open questions are tracked in [PRD.md §6](./PRD.md).
3. **Data model committed:** `SKU` + `SupplierOffering` + `LandedCost` (computed TLC) + `AuditLog`, plus role fields on `User`. Full schema lives in [BASE44_Patch_v3_Full_Rebuild.md § Section 1](./BASE44_Patch_v3_Full_Rebuild.md) and the summary is in [CLAUDE.md → Data model](./CLAUDE.md).
4. **Four roles:** OWNER, ADMIN, INTERNAL, VENDOR. Default for self-signup is VENDOR. Permission matrix locked — see CLAUDE.md.
5. **TLC formula committed:** `fob + freight + (fob × (duty + 301 + 232 + ADCVD)/100) + clearance + drayage`. Section 301 auto-applies on China origin; Section 232 on steel/aluminum; AD/CVD per HTS code (porcelain tile from China = ~350%, model accordingly).
6. **Seed catalog committed:** 21 SKUs from 77 University, with TIER_1 published and TIER_2 as drafts. Existing suppliers (Anatolian, Jiangsu, Foshan) get pre-wired SupplierOfferings where their trade matches.
7. **Defer Phase 2 items explicitly:** vendor self-service portal, real AI plan takeoff, Zoho sync, container consolidation planner, multi-currency reporting, USTR/CBP tariff auto-scrape — all in NEXT (Q3 2026), not NOW.

### Deliverables produced this session

All saved to `/Users/amerhanini/Documents/Claude/Projects/Linden Supply/`:

- **PRD.md** — Problem statement, personas, current state, NOW/NEXT/LATER roadmap, success metrics, risks, glossary.
- **CLAUDE.md** — Single source of truth for any future Claude Code session in the repo: procurement + engineering rules, target stack/structure, data model summary, role matrix, cert table, glossary, commands, what to never do.
- **SESSION.md** — This file.
- **BASE44_Patch_v3_Full_Rebuild.md** — The original comprehensive patch prompt we drafted before deciding to migrate. Keep it as the reference spec for the rebuild; many of its sections become tickets in Phase 1.

### What was NOT done this session (and why)

- The BASE44 Patch v3 prompt was never pasted into the BASE44 AI chat. Reason: mid-session we decided to migrate off BASE44 entirely. Running the patch in-place would have wasted the work — the rebuild will happen on the new stack instead.
- The `Require login to access` toggle was NOT flipped. The live BASE44 app is still publicly browsable until either (a) the migration completes and we sunset the BASE44 URL, or (b) Amer flips the toggle manually in BASE44 Dashboard → Overview → App Visibility as an interim measure.
- No code was written. No commits. No PR. This session was audit + decision + handoff documentation only.

### Handoff — what whoever picks this up next should do, in order

1. **(Amer, manual)** Decide on the stack open questions in [PRD.md §6](./PRD.md): hosting (Vercel?), database (Supabase vs Neon), auth (Clerk vs self-host). Block on this; everything downstream branches on those choices.
2. **(Amer, manual)** In BASE44 Dashboard → Overview, flip `Require login to access` to ON as an interim security measure while the migration is in progress. This is one click and removes the public exposure today.
3. **(Amer, manual)** Export the BASE44 project. Options:
   - In the BASE44 editor, look for an "Export" or "Download Code" action (Code tab in the project Dashboard). If present, download as a ZIP and `git init` it.
   - If no export exists, treat the BASE44 build as a *visual reference only* and start a fresh Next.js or Vite repo using the spec in [BASE44_Patch_v3_Full_Rebuild.md](./BASE44_Patch_v3_Full_Rebuild.md). Mirror the existing UI screenshots while building.
4. **(Amer, manual)** Create a GitHub repo `linden-supply`. Push the exported code (or the empty scaffold) and commit these four files: PRD.md, CLAUDE.md, SESSION.md, BASE44_Patch_v3_Full_Rebuild.md.
5. **(Claude Code, first session)** Read CLAUDE.md and PRD.md in that order. Confirm understanding by listing the four entities, the four roles, and the TLC formula back to Amer. Then start a new SESSION.md entry above this one.
6. **(Claude Code, first session)** Spike the schema. Write `prisma/schema.prisma` for User / Supplier / SKU / SupplierOffering / LandedCost / AuditLog / ComplianceDoc / RFQ / Project. Run `prisma db push` against a local Postgres. Verify the TLC computed field works.
7. **(Claude Code, second session)** Implement auth (PRD item 1.1). Branded `/login`, `/signup`, `/verify-email`, `/forgot-password`, `/reset-password`. Wire RoleGuard. First E2E test: anonymous user hits `/dashboard` → redirected to `/login`.
8. **(Claude Code, ongoing)** Walk down the PRD §4 NOW list in order: 1.3 data model, 1.4 admin hub, 1.5 seed, 1.6 audit log, 1.7 compliance workflow, 1.8 public-page bug fixes, then ship.

### Open risks at handoff

- **BASE44 export quality unknown.** If the export produces a proprietary or unbuildable artifact, the migration becomes a 2-week rewrite using the existing UI as a visual reference. Spike this in week 1.
- **The 3 existing suppliers** have all-expired compliance. Phase 1 ship needs the re-collection workflow operational OR a manual cert refresh done outside the app before any of those suppliers can receive a real PO.
- **77 University SKU quantities** are marked "per plan" in the source sheet. The roadmap depends on these numbers being firmed up before RFQs can be issued for real dollars (Action #1 in the 77UNIV sheet's action register). This is on Amer + Architect, not on Claude.
- **Cert demand on Tier 1 imports.** Per the 77UNIV sheet, several Tier 1 items (porcelain tile, LVT, windows, bathroom fixtures, LED) have ⚠️ flagged urgent cert demands. These need to be in the SKU validation logic from day one.

### Tone, preferences, and working agreements observed

- Amer prefers tables for comparison data.
- Amer prefers action-oriented endings ("Next Steps" checklists with explicit owners).
- Amer is a senior multi-disciplinary operator (entrepreneur, real estate developer, filmmaker) — speak densely, skip beginner explanations.
- Project instructions specify: no walls of text, use tables for supplier/quote comparisons, surface red flags actively, demand certifications upfront.
- The "trust but verify" lesson from this session is now in CLAUDE.md as a hard rule: AI-assisted patches must end with a verification checklist before merge.

---

## Template for future session entries (copy below this line, fill in, push older entries down)

```
## YYYY-MM-DD — One-line goal

**Participants:**
**Duration:**
**Goal at the start:**
**Goal at the end:**

### What was done
-

### Decisions made
-

### Deliverables
-

### Open questions / blockers
-

### Handoff to next session
1.
2.
```
