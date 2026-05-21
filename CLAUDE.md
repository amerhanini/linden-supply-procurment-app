# CLAUDE.md — Linden Supply project guide

This file is loaded automatically at the start of every Claude Code session in this repo. It is the single source of truth for what this codebase is, how it's structured, and how Claude should behave inside it.

If you (Claude) and this file ever disagree, this file wins. If this file and the code ever disagree, the code wins — and update this file.

---

## What this project is, in one paragraph

Linden Supply is a procurement operating system for real estate developers who source building materials direct from overseas manufacturers (primarily Turkey and China) into the US. It replaces middlemen with a vetted-factory catalog, calculates Total Landed Cost (FOB + freight + tariffs + customs + drayage) per supplier per SKU, runs RFQ → quote-leveling → PO → in-transit → delivered pipelines, holds compliance docs in one vault, and warns the developer about overseas calendar and port risk. The first customer is the parent firm building 77 University Avenue in Newark, NJ.

See [PRD.md](./PRD.md) for problem statement, personas, and roadmap. See [SESSION.md](./SESSION.md) for the latest session's decisions and handoff.

---

## Working with this codebase — the rules Claude must follow

### Procurement rules (these come from the project instructions and are non-negotiable)

1. **Direct manufacturers only.** If you encounter a supplier in code, sample data, or documentation that is a trading company / wholesaler / agent, flag it. Never seed or recommend one.
2. **US + NJ code compliance is a hard gate, not a nice-to-have.** Every SKU schema, every supplier vetting flow, every PO precondition must enforce the cert table below.
3. **Always reason in Total Landed Cost, never FOB.** Any UI that surfaces price without FOB → TLC decomposition is a bug. Any code that compares two offerings using FOB alone is a bug.
4. **Surface overseas calendar risk by default.** Chinese New Year, Ramadan, US holidays, Port Newark congestion windows. The Risk Alerts panel on Dashboard already exists — extend it, don't replace it.
5. **Tariff math is layered.** A China-origin steel offering carries Section 301 (China) + Section 232 (steel) simultaneously. A China-origin porcelain tile carries Section 301 + AD/CVD (~350%, which is why we don't import CN tile). Model maximums and let users override down with a documented HTS code.
6. **Port of Entry defaults to Newark-Elizabeth, NJ.** Drayage and dwell-time assumptions follow.

### Engineering rules

7. **No mocked auth in committed code.** Local dev gets a seeded OWNER user via a feature flag, not a "skip auth" toggle.
8. **No FOB or landed-cost numbers in tests using floating-point equality.** Use a money library or integer cents; round half-up at the display layer.
9. **Every AI-assisted patch ends with a verification checklist.** Hallucinated success in a prior session is what triggered the rewrite to this stack. Patches without route reachability + entity existence checks do not merge.
10. **Vendor sees only their own data.** Any new query against `SupplierOffering`, `Supplier`, `RFQ`, or `ComplianceDoc` must include a vendor-scoping clause when called by a VENDOR role. Add a test the first time.
11. **Audit log is automatic, not opt-in.** Hook into the ORM/data layer so CREATE/UPDATE/DELETE on `SKU`, `SupplierOffering`, `Supplier`, `User` all write `AuditLog` rows without each call site remembering.
12. **The `published` flag on SKU controls vendor-visible catalog.** A SKU is a draft until it has at least one ACTIVE SupplierOffering with attached cert files. Codify this rule, don't trust humans to remember.

### Style and process

13. **Branches:** `feat/`, `fix/`, `chore/`, `refactor/`. PRs reference a roadmap item from PRD.md ("Closes 1.4").
14. **Commits:** imperative, short, scoped. `feat(admin): add tariff defaults page` not `added a page`.
15. **Tests:** add at least one happy-path test per route, one role-gate test per role-restricted route, one TLC-math test per tariff combination.
16. **Never edit files in `node_modules/`, `dist/`, or `.next/`.**

---

## Stack and structure

> **State at handoff (2026-05-21):** code lives in BASE44 (React, BASE44's component library). Export to GitHub + standalone React/Vite stack is in progress. Some of what's below is the *target* structure for the post-export repo, not what's there today.

### Target stack (post-export)

- **Framework:** React 18 + Vite (or Next.js 14 App Router if SSR for SEO becomes important)
- **Styling:** Tailwind CSS, lucide-react icons (already used in BASE44)
- **State / data fetching:** TanStack Query
- **Forms:** React Hook Form + Zod schemas
- **Routing:** React Router 6 (Vite) or Next.js App Router
- **Auth:** Clerk (recommended) or self-hosted NextAuth — decision pending (PRD §6 open question)
- **Database:** Postgres — Supabase or Neon (decision pending)
- **ORM:** Prisma
- **Email:** Resend (transactional: verification, password reset, supplier compliance requests)
- **File storage:** S3-compatible (Supabase storage or AWS S3)
- **Hosting:** Vercel (default)
- **Background jobs:** Inngest or Vercel Cron (compliance re-collection sweeps, USTR/CBP tariff scrape)
- **Testing:** Vitest + Playwright for E2E role-gate tests

### Target repo layout

```
linden-supply/
├── CLAUDE.md
├── PRD.md
├── SESSION.md
├── BASE44_Patch_v3_Full_Rebuild.md      # reference — original spec
├── README.md                             # human-facing setup
├── .env.example
├── package.json
├── prisma/
│   ├── schema.prisma                     # SKU, SupplierOffering, LandedCost, AuditLog, User, Supplier, RFQ, Project, ComplianceDoc
│   └── seed.ts                           # 21 SKUs from 77 University analysis
├── src/
│   ├── app/                              # routes (Next.js) or src/routes/ (Vite)
│   │   ├── (public)/                     # marketing, /, /how-it-works, /trades, /about, /contact
│   │   ├── (auth)/                       # /login, /signup, /verify-email, /forgot-password, /reset-password
│   │   ├── dashboard/                    # role-gated: OWNER/ADMIN/INTERNAL
│   │   ├── catalog/                      # any authenticated user; vendor sees published only
│   │   ├── admin/                        # role-gated: OWNER/ADMIN
│   │   │   ├── catalog/                  # CRUD
│   │   │   ├── users/                    # invite, role edit, audit
│   │   │   ├── tariffs/                  # editable defaults
│   │   │   ├── imports/                  # CSV bulk
│   │   │   └── audit-log/                # reverse-chronological
│   │   └── supplier/                     # tokenized public upload for cert re-collection
│   ├── components/
│   │   ├── ui/                           # primitives (button, input, card, drawer, table)
│   │   ├── layout/                       # PublicNav, DashboardLayout, AdminLayout
│   │   └── domain/                       # SkuCard, TLCBreakdown, ComplianceRow, RiskAlerts
│   ├── lib/
│   │   ├── auth.ts                       # session, RoleGuard
│   │   ├── tariffs.ts                    # Section 301 / 232 / AD-CVD lookup
│   │   ├── landed-cost.ts                # the TLC calculator (pure function)
│   │   ├── audit.ts                      # writeAuditLog hook
│   │   └── email.ts                      # Resend wrappers
│   ├── server/                           # API routes / server actions
│   └── styles/
├── tests/
│   ├── unit/                             # tariffs, landed-cost
│   ├── integration/                      # API + DB
│   └── e2e/                              # role gates, signup → verify → dashboard
└── .github/workflows/
    ├── ci.yml                            # lint + typecheck + test
    └── deploy.yml                        # push to Vercel
```

### Where things go (rule of thumb)

- **Pure functions** (TLC math, tariff lookup, cert validation) → `src/lib/`
- **DB access** → server-only files; never imported into client components
- **Role checks** → always at the route layer via RoleGuard; never duplicated inline in components
- **Domain components** that render SKUs / suppliers / RFQs → `src/components/domain/`

---

## Data model

The four core entities. Field-level schema lives in `prisma/schema.prisma` once the export lands; the spec lives in [BASE44_Patch_v3_Full_Rebuild.md § Section 1](./BASE44_Patch_v3_Full_Rebuild.md).

```
User ─┬─< Supplier (vendor's home company; nullable for staff)
      ├─< RFQ (creator)
      └─< AuditLog (actor)

Project ─< RFQ ─< RFQItem >─ SKU
                              │
SKU ─< SupplierOffering >─ Supplier
        │
        └─< LandedCost (1:1 computed)

Supplier ─< ComplianceDoc (COI, W-9, License, ISO, etc.)
```

### TLC formula (the load-bearing piece)

```
landed_unit_cost =
    fob_price
  + ocean_freight_per_unit
  + (fob_price * (duty_pct + section_301_pct + section_232_pct + ad_cvd_pct) / 100)
  + clearance_per_unit
  + drayage_per_unit
```

Section 301 auto-applies when `origin_country == 'CN'`. Section 232 auto-applies when `trade ∈ {Steel, Structural, Cladding (aluminum)}`. AD/CVD lookup is per HTS code; the seed list ships with porcelain tile from China at 350% to make the do-not-import case explicit.

### Roles and what each can do

| Action | OWNER | ADMIN | INTERNAL | VENDOR |
|:--|:-:|:-:|:-:|:-:|
| View Dashboard | ✓ | ✓ | ✓ | ✗ |
| View Catalog (published) | ✓ | ✓ | ✓ | ✓ |
| Edit Catalog | ✓ | ✓ | ✓ | own SKUs only |
| View Suppliers | ✓ | ✓ | ✓ | self |
| Edit Suppliers | ✓ | ✓ | ✗ | ✗ |
| Create RFQ | ✓ | ✓ | ✓ | ✗ |
| Respond to RFQ | ✗ | ✗ | ✗ | own RFQs |
| `/admin/*` | ✓ | ✓ | ✗ | ✗ |
| Invite users | ✓ | ✓ | ✗ | ✗ |
| Promote to OWNER/ADMIN | ✓ | ✗ | ✗ | ✗ |
| Promote to INTERNAL/VENDOR | ✓ | ✓ | ✗ | ✗ |
| Edit tariff defaults | ✓ | ✓ | ✗ | ✗ |

Default role on self-signup: VENDOR. Internal staff are invited, never self-serve.

---

## Trade-specific certification table

The mandatory cert per trade. This is a copy-paste of the procurement playbook — keep it in sync with the project instructions, the SKU validation logic, and any RFQ template.

| Trade | Required certs | Body / standard | Why mandatory |
|:--|:--|:--|:--|
| Steel / Framing / Rebar | ASTM A615/A706/A992/A500 + Mill Test Reports (MTRs) + AWS D1.1 welding | ASTM, AWS | NJ structural inspector rejects placement without MTRs |
| Plumbing fixtures | UPC or cUPC + NSF 61 (lead-free) + NSF 372 (lead content ≤0.25%) | IAPMO, NSF | NJ plumbing code; lead = liability |
| Electrical / LED / HVAC | UL Listed or ETL Certified; LED also DLC | UL, ETL, DLC | NEC + NJ electrical code; CE-only is rejected |
| Fire-rated doors | UL 10C positive-pressure | NFPA 80, UL 10C | Fire marshal inspection; standard fire rating is insufficient |
| Windows (residential) | NFRC Label (U≤0.36, SHGC≤0.25), AAMA 101 | NFRC, AAMA | IECC 2021 energy code; checked at rough-in |
| Aluminum cladding | AAMA 2605 coating + ASTM B209 | AAMA, ASTM | Coating warranty (10 yr); facade failure liability |
| LVT / Resilient flooring | ASTM F1700 + FloorScore + CA 01350 | ASTM, SCS Global | Low-VOC / DCA occupancy compliance |
| Carpet tile | FloorScore + CRI Green Label Plus | SCS, CRI | Indoor air quality |
| Porcelain / ceramic tile | ISO 13006 + ASTM C648 + Radiation Class A | ISO, ASTM | Structural integrity + radiation safety |
| PTAC / HVAC units | UL 1995 + AHRI 310/380 + 208V/60Hz | UL, AHRI | Voltage mismatch = startup failure |
| Polyiso insulation | ASTM C1289 + FM 4450 (if insurer requires) | ASTM, FM | R-value verification |
| EPDM roofing | ASTM D4637 + FM Approved (if insurer requires) | ASTM, FM | Roof warranty |
| LED lighting | UL 1598 + DLC + ETL | UL, ETL, DLC | DLC = utility rebate eligibility + listed equipment |

If a SKU is missing one of these certs for its trade, the validation layer blocks `published = true`.

---

## Domain glossary

**Incoterms**
- **FOB (Free On Board):** seller to port of origin; buyer takes it from there. Default and preferred.
- **EXW (Ex Works):** seller at factory door; buyer arranges everything. Riskier, sometimes cheaper.
- **CIF (Cost, Insurance, Freight):** seller pays to destination port; insurance included; risk transfers at origin port.
- **DDP (Delivered Duty Paid):** seller covers everything to buyer's door. Hands-off but opaque on margin.
- **DAP (Delivered At Place):** seller delivers to named place; buyer handles import duties.

**Tariffs / customs**
- **Section 301:** China-origin punitive tariffs, HTS-code specific.
- **Section 232:** Steel (25%) and aluminum (10%) tariffs, all origins.
- **Section 122:** Balance-of-payments authority (rarely used).
- **AD/CVD:** Antidumping and Countervailing Duty — product- and country-specific; sometimes >100%. Porcelain tile from China is the canonical example at ~350%.
- **HTS code:** 10-digit Harmonized Tariff Schedule code; wrong code = wrong duty = customs penalty.
- **ISF (10+2):** Importer Security Filing, due 24 hrs before cargo loads at origin.
- **POD:** Port of Discharge (for Linden, almost always Newark-Elizabeth).
- **Drayage:** trucking from the port to the jobsite or warehouse.

**Materials shorthand**
- **WF / HSS:** Wide-Flange / Hollow Structural Section steel.
- **PTAC:** Packaged Terminal Air Conditioner (the in-wall units in hotels/apartments).
- **LVT:** Luxury Vinyl Tile.
- **CPT / CT / PCT:** Carpet Tile / Ceramic Tile / Porcelain Ceramic Tile.
- **HM door:** Hollow Metal door.
- **MTR:** Mill Test Report.
- **COI:** Certificate of Insurance.
- **MOQ:** Minimum Order Quantity.
- **FCL:** Full Container Load.

**Project / suppliers we already track**
- **77 University Avenue, Newark NJ** — the first project; 134-unit multifamily; source for the seed catalog.
- **Anatolian Door Systems** (Kayseri, Turkey) — vetted; doors.
- **Jiangsu Steel Framing Co.** (Wuxi, China) — vetted; steel.
- **Foshan Ceramic & Tile Works** (Foshan, China) — vetted; tile. *Note:* China-origin tile carries AD/CVD ~350% so this supplier is on file but we don't actually import tile from them; Turkey is the play for tile.

---

## Common commands (target, post-export)

```bash
pnpm install                              # deps
pnpm dev                                  # local dev server on :5173 (Vite) or :3000 (Next)
pnpm test                                 # vitest
pnpm test:e2e                             # playwright
pnpm lint                                 # eslint + prettier check
pnpm typecheck                            # tsc --noEmit
pnpm db:push                              # prisma db push to local
pnpm db:migrate                           # prisma migrate dev
pnpm db:seed                              # seeds 21 SKUs + 3 suppliers + Amer as OWNER
pnpm build                                # production build
```

Local environment requires `.env.local` based on `.env.example`. Never commit `.env.local`.

---

## Skills Claude should reach for in this repo

- **product-management:write-spec** — turning a roadmap item from PRD.md into a PR-ready spec.
- **product-tracking-skills:product-tracking-instrument-new-feature** — when a feature ships, update the tracking plan.
- **operations:risk-assessment** — for any feature that touches money, customs, or compliance.
- **legal:review-contract** — for supplier MSAs, NDAs, and PO templates.
- **brand-voice:enforce-voice** — for marketing copy, RFQ emails to factories, and supplier compliance request emails.
- **searchfit-seo:seo-audit** + **searchfit-seo:on-page-seo** — for the public marketing site once we're past bug fixes.
- **data:explore-data** — for the seed data and any imported supplier datasets.

---

## What "done" looks like for each PRD roadmap item

A pull request for any roadmap item from PRD.md must:

1. Link the PRD item in the description (`Closes 1.4`).
2. Update `CLAUDE.md` if it changes the data model, roles, conventions, or commands.
3. Update `SESSION.md` with what changed and what's next.
4. Include a verification block in the PR description with the routes touched and the role-gate tests added.
5. Pass `pnpm lint && pnpm typecheck && pnpm test`.
6. For any AI-assisted commit: include the prompt that produced the change in the PR description.

---

## Things Claude should NEVER do in this repo

- Generate SKU data without certs for the trade (the validation layer will block publish, but the data should be clean at insert time).
- Recommend a Chinese-origin SKU without surfacing Section 301 in the TLC.
- Recommend porcelain tile from China without surfacing AD/CVD ~350%.
- Suggest bypassing email verification "for now."
- Suggest disabling RoleGuard in production "for debugging."
- Bring back the silent-Google-SSO behavior from the BASE44 starting point.
- Refer to a non-vetted supplier as "vetted" in seed data or UI copy.
- Quote landed cost with floating-point math at the display layer (`$1,234.56789012`).
- Hardcode `Port Newark-Elizabeth` in calculations as if no other port could ever apply (it's the *default*, not the only option — Phase 3 may add Houston, LA, Savannah).
