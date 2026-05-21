# Linden Supply — Product Requirements Document

**Owner:** Amer Hanini
**Last updated:** 2026-05-21
**Status:** Draft v1 — written at the point of migration from BASE44 to a GitHub repo + Claude Code workflow
**Companion docs:** [CLAUDE.md](./CLAUDE.md), [SESSION.md](./SESSION.md), [BASE44_Patch_v3_Full_Rebuild.md](./BASE44_Patch_v3_Full_Rebuild.md)

---

## 1. Problem statement

Mid-market real estate developers in the US — Linden Supply's initial customer is its own parent firm in Newark, NJ — pay 30–70% margins to middlemen on building materials that ship from the same overseas factories the middlemen source from. The 77 University Avenue project alone has ~$1.5M in identified savings across tile, LVT, fixtures, windows, doors, lighting, and structural steel, all of it locked up because:

- **Sourcing is a full-time job.** Vetting overseas factories, verifying US-relevant certifications (ASTM, AWS D1.1, UPC/cUPC, NSF 61, UL 10C, NFRC, AAMA 2605), reading mill test reports, and tracking Section 301/232/AD-CVD exposure is specialist work most developers don't have in-house.
- **Total Landed Cost is opaque.** Factory price ≠ usable comparison. Ocean freight, customs clearance, tariffs (which stack — Section 301 on China + AD/CVD on tile), and inland drayage to Port Newark must be modeled per SKU per supplier before "cheaper" means anything.
- **Compliance failure is project-killing.** A missing NFRC label or non-UL-listed LED fixture is rejected at site inspection. A missing mill test report is rejected at the port. Either failure resets a 6–10 week ocean container schedule.
- **Risk windows are invisible.** Chinese New Year (Jan 29–Feb 4 in 2025, ~Feb 17 in 2026), Ramadan, port congestion at Newark-Elizabeth, and supplier holidays cause 2–4 week schedule slips that domestic procurement managers don't model.
- **There is no system of record.** Spreadsheets and email get the work done once. They do not compound. Project 2 can't reuse Project 1's vetted supplier list, cert files, freight rates, or TLC formulas.

**What we're building:** a procurement operating system that automates plan takeoff, runs the RFQ → quote-leveling → PO → in-transit → delivered pipeline, calculates landed cost with tariffs included, holds vetted-supplier compliance docs in one vault, and warns the developer about overseas calendar risk — purpose-built for direct-from-manufacturer sourcing into the US.

**The strategic position:** "Buy your next building, not your supplier's markup."

---

## 2. Users and personas

| Persona | Role in system | What they need from the product |
|:--|:--|:--|
| **Amer / Owner-Developer** | OWNER | Trust the savings numbers. Know which factories are vetted. See risk windows before they bite. Approve final POs. |
| **Internal procurement / PM** | INTERNAL | Issue RFQs fast. Compare bids apples-to-apples on landed cost. Chase compliance docs. Update the procurement board. |
| **External admin / VA** | ADMIN | Manage the catalog, invite vendors, run bulk imports, generate reports — without seeing financial-decision authority. |
| **Vendor / overseas factory** | VENDOR | See only their own SKUs. Respond to RFQs. Upload renewed certifications when prompted. Never see other suppliers' pricing. |
| **(Future) GC / architect** | EXTERNAL_READONLY | View published catalog with specs and certifications. Cannot see pricing or supplier identity. |

The first three already need to work for 77 University to fund Phase 2. Vendor self-service is Phase 2. External read-only is Phase 3.

---

## 3. Current state (as of 2026-05-21)

Built and working on `linden-build-direct.base44.app` (BASE44 no-code, about to be exported):

- Marketing landing page (with bugs — see roadmap)
- Authenticated Dashboard with KPI placeholders + Risk Alerts panel (Chinese New Year 2027, Port Newark status)
- RFQ Tracker (3 RFQs across Doors / Steel / Flooring for 77 University)
- Procurement Board (7-lane Kanban: Needs RFQ → Awaiting Bids → Ready to Level → Awarded → PO Active → In Transit → Delivered)
- Suppliers screen with scorecards for 3 vetted suppliers (Anatolian Door Systems–Turkey, Jiangsu Steel Framing–China, Foshan Ceramic & Tile Works–China)
- Compliance Vault (showing 6 expired docs out of 9 — itself a problem)
- Profile Settings (basic, fields blank, role is free-text)

Built but NOT shipping correctly (a prior AI patch claimed completion but the live site doesn't reflect it):

- Branded `/login`, `/signup` screens
- `/catalog` populated
- `/admin/catalog` CRUD
- Auth-redirect and sign-out fixes
- `Product` entity

Missing entirely:

- Login-required gating (app is currently Public)
- Role-based access control
- `SKU` / `SupplierOffering` / `LandedCost` / `AuditLog` data model
- TLC calculator
- Admin pages beyond catalog (Users, Tariffs, Bulk Import, Audit Log)
- Compliance re-collection workflow
- Email verification + password reset
- Real seed data
- Mobile responsiveness pass
- Any test coverage

---

## 4. Feature roadmap

The roadmap is structured as **NOW (this quarter) / NEXT (next quarter) / LATER (someday-maybe)**, then a separate **Non-goals** section. Items in NOW are explicitly committed; items in NEXT are committed in principle but scope-flexible; items in LATER are aspirational.

### NOW — Q2 2026 (May–Aug)

Goal: ship a procurement OS that the Newark team can actually use to close 77 University savings, with auth that doesn't embarrass us in front of a customer.

| # | Feature | Owner | Acceptance criteria |
|:-:|:--|:--|:--|
| 1.1 | **Branded auth** — `/login`, `/signup`, `/verify-email`, `/forgot-password`, `/reset-password` | Eng | Anyone hitting `/dashboard` while unauthenticated is redirected to `/login`. Email verification is required before first dashboard view. Sign Out clears the session. |
| 1.2 | **Role-based access control** — OWNER / ADMIN / INTERNAL / VENDOR with the permission matrix in [CLAUDE.md](./CLAUDE.md) | Eng | Vendors cannot reach `/admin/*` or `/dashboard/*`. Roles are read-only on the Profile page and editable only at `/admin/users` by OWNER. |
| 1.3 | **`SKU` + `SupplierOffering` + `LandedCost` data model** with TLC computed field (FOB + freight + duty + Section 301 + Section 232 + AD/CVD + clearance + drayage) | Eng | Creating a new SupplierOffering against a SKU with a destination of Port Newark produces a landed unit cost without any manual math. Section 301 auto-applies on China-origin. AD/CVD auto-applies on tile. |
| 1.4 | **`/admin` hub** with Catalog Management, User Management, Audit Log, Tariff Defaults, Bulk Import | Eng | OWNER can complete a full SKU lifecycle (create → publish → add 2 supplier offerings → compare TLC → archive) without touching the developer console. |
| 1.5 | **Catalog seeded with 21 SKUs** from 77 University Import Analysis | Eng | Categories Architecture / Plumbing / Glazing / Cladding / Lighting / Doors / Structural / HVAC / Insulation / Roofing all represented. TIER_1 published; TIER_2 unpublished as drafts. |
| 1.6 | **Audit log** automatically writes on every CREATE/UPDATE/DELETE/PUBLISH/LOGIN/LOGOUT on SKU, SupplierOffering, Supplier, User | Eng | OWNER can answer "who changed the FOB price on WC-1 last Tuesday" in under 10 seconds via `/admin/audit-log`. |
| 1.7 | **Compliance re-collection workflow** — "Request Update" button emails the supplier a tokenized, login-free upload link with 14-day expiry | Eng | All 6 currently-expired docs can be re-collected with one click per row. New uploads land with status "Updated — Pending Review". |
| 1.8 | **Public marketing page bug fixes** — kill the scroll-driven counter, match "20 trades" headline to the 10 trades actually shown, add Log In / Sign Up CTAs to the hero | Eng | Stats pull from real entities (or stay static and truthful). No more "$6.00" appearing as a country count. |
| 1.9 | **Toggle "Require login to access" → ON** | Amer | The app stops being publicly browsable. Only `/`, auth screens, and marketing sub-pages are open. |
| 1.10 | **Export from BASE44 → GitHub repo → Claude Code workflow** | Amer + Eng | Repo has CLAUDE.md, PRD.md, SESSION.md committed. CI lints on push. |

### NEXT — Q3 2026 (Sep–Nov)

Goal: extend the OS from "Linden uses internally" to "vendors and a second project are live."

- **AI Plan Takeoff (real)** — upload architectural PDF, get a takeoff (door count, window schedule, fixture count, tile SF) into a project-scoped SKU list. The marketing page already promises this; today it's a vapor button.
- **Multi-project support** — `Project` entity becomes first-class; SKUs link to projects via `ProjectSKU` with quantities, target POD, container assignment. Dashboard KPIs aggregate across projects.
- **Vendor self-service portal** — vendors log in to upload SKUs and respond to RFQs. Only their own data is visible. RFQs route to vendors by trade.
- **Quote leveling** — when ≥2 SupplierOfferings exist for a SKU, the system normalizes incoterms (CIF → FOB equivalent) and renders side-by-side TLC. Recommends a winner with reasoning.
- **Container consolidation planner** — given a project's SKU list, suggests FCL container assignments by origin port (FCL-TR-01, FCL-CN-01 etc.) and flags wasted cube.
- **Zoho Books / Inventory two-way sync** — POs flow to Zoho on award; payments flow back; SKU master syncs with Zoho Inventory.
- **Risk Alerts engine** — automated cron that scans for: certs expiring <30 days, suppliers with <70% win rate, RFQs idle >7 days, calendar windows (CNY, Ramadan, US holidays, Port Newark congestion advisories), tariff rate changes from USTR/CBP.
- **Mobile responsive pass** on Dashboard, RFQ Tracker, Procurement Board.

### LATER — 2027 and beyond

- **External read-only catalog** for GCs and architects to browse cert-verified products without seeing supplier identity or pricing.
- **Multi-currency reporting** (CNY/TRY/EUR landed-cost reporting alongside USD).
- **In-app supplier discovery** — search overseas factories by trade + certification + export history, sourced from Trade Atlas, China Briefing, Alibaba Verified, etc.
- **PO + payment + L/C workflow** — generate POs, handle deposits, track letter of credit milestones.
- **Inspection integrations** — schedule third-party inspections (SGS, Bureau Veritas) directly from a SupplierOffering before container loading.
- **Customs broker connector** — auto-classify HTS codes, file ISF, surface broker fees.
- **Marketplace** — Linden Supply as a multi-developer platform (not just internal tool) where vetted developers tap a shared supplier base.

### Non-goals (explicitly out of scope)

- Designing buildings or replacing CAD/BIM tools
- General-purpose ERP — we will not try to be Zoho or NetSuite
- B2C selling
- Holding inventory ourselves (we are not a distributor)
- Replacing customs brokers, freight forwarders, or licensed installers
- Offering financial/tariff advice that requires a CPA, lawyer, or customs attorney

---

## 5. Success metrics

These are the numbers that decide whether the OS is working. They sit on the Dashboard and roll up into a monthly review.

| Metric | Definition | Target by end of Q3 2026 |
|:--|:--|:--|
| **Savings booked** | sum(domestic_benchmark − landed_unit_cost) × quantity_purchased across closed POs | ≥$1.0M (77 University target: $1.5M; conservative discount for execution slippage) |
| **Time-to-quote** | median hours from RFQ sent to first vendor response | ≤72 hours |
| **Quote response rate** | % of vendors that respond to an RFQ within 5 days | ≥70% |
| **TLC accuracy** | abs(predicted landed − actual landed at delivery) / actual | ≤8% |
| **Compliance freshness** | % of supplier docs (COI / W-9 / License) current and unexpired | ≥95% |
| **Risk events surfaced before impact** | count of calendar / port / cert risks flagged ≥14 days before they would have hit a project | track baseline this quarter |
| **Active SKUs** | count(SKU where published=true) | ≥75 by end of Q3 |
| **Vetted suppliers** | count(Supplier where status=Vetted AND has ≥1 active offering) | ≥20 |

---

## 6. Constraints, dependencies, and open questions

**Hard constraints**
- All materials must meet US and New Jersey building codes. Cert requirements per trade are in [CLAUDE.md](./CLAUDE.md) and are non-negotiable.
- Port of entry is Newark-Elizabeth, NJ. Lead times and drayage assume this.
- Filter out trading companies / wholesalers. Direct manufacturer only.
- Section 301, 232, and AD/CVD calculations must be conservative — model maximums and let users override down with documented HTS code.

**Dependencies before NOW can ship**
- BASE44 export must produce a runnable React/Vite codebase. If it produces a proprietary export that won't run outside BASE44, the migration plan needs a rewrite milestone (≈2 weeks).
- A transactional email provider (Postmark, Resend, or SendGrid) for verification + password reset + supplier compliance request emails.
- A storage backend for cert files (S3 or equivalent) — BASE44's file fields need to migrate.

**Open questions to resolve before locking Phase 2**
1. Database: do we stand up Postgres ourselves, or use a hosted layer (Supabase, Neon, PlanetScale)?
2. Auth: do we self-host (NextAuth + Postgres) or use Clerk / Auth0 / Stytch? Clerk is fastest; self-host gives us SAML for enterprise customers later.
3. Hosting: Vercel (fast, React-friendly) vs. Render vs. AWS. Vercel is the default unless the takeoff AI workload demands persistent compute.
4. AI takeoff: build on Anthropic / OpenAI vision models directly, or use a specialist like Togal.AI / Kreo? Buy-vs-build call.
5. Pricing model for Phase 3 marketplace — subscription, transaction take-rate, or both?

---

## 7. Risks and how we'll watch them

| Risk | Likelihood | Impact | Mitigation |
|:--|:-:|:-:|:--|
| BASE44 export produces unusable code | M | H | Spike test in week 1 of the migration. Fallback: rebuild on Next.js + Supabase using the existing UI as the visual reference. |
| Single-supplier dependency on a trade (e.g., only Foshan for tile) | H | M | Roadmap item 1.5 seeds 2+ suppliers per critical SKU by Q3. |
| Tariff regime change (new Section 301 list, retaliation tariffs) | H | H | Tariff Defaults page in `/admin/tariffs` is editable per HTS code. Run monthly USTR/CBP scrape (Phase 2). |
| Compliance miss on a shipped container (no MTR, no NFRC) | M | H | Re-collection workflow + pre-shipment cert verification gate on the SupplierOffering before status can move to "Approved for PO". |
| Vendor portal exposes data to wrong vendor | L | H | RoleGuard test coverage required for Phase 2 ship. Vendor sees only `where supplier_id = me.supplier_id`. |
| Hallucinated AI commits (the v2.1 pattern that triggered this rewrite) | M | M | Verification checklist in [CLAUDE.md](./CLAUDE.md) — every AI patch ends with a route reachability test and a `git diff` review before merge. |

---

## 8. Glossary

- **TLC (Total Landed Cost):** FOB + ocean freight + duty + Section 301 + Section 232 + AD/CVD + customs clearance + inland drayage, per unit at the destination port.
- **FOB (Free On Board):** seller delivers to port of origin; buyer takes freight + insurance + clearance from there. Preferred incoterm for control.
- **DDP (Delivered Duty Paid):** seller delivers to buyer's door, all-in. Hands-off but margin-opaque.
- **Section 301:** US tariffs on China-origin goods (rates vary by HTS code, often 7.5–25%, sometimes higher).
- **Section 232:** US tariffs on steel (25%) and aluminum (10%) regardless of origin.
- **AD/CVD:** Antidumping / Countervailing Duty — punitive tariffs on specific products (Chinese-origin porcelain tile carries ~350%, making CN tile non-viable).
- **MTR (Mill Test Report):** chemistry + tensile report on a steel heat. Required by NJ inspectors at placement.
- **HTS code:** Harmonized Tariff Schedule code — 10-digit classification that determines duty rate at customs.
- **Cert acronyms used heavily:** ASTM (materials), AWS D1.1 (welding), UPC/cUPC (plumbing), NSF 61 (potable water lead-free), UL 10C (fire-rated doors), NFRC (windows), AAMA 2605 (aluminum coatings), DLC (LED lighting energy compliance), FloorScore (low-VOC flooring), ISO 13006 (tile).

See [CLAUDE.md → Domain glossary](./CLAUDE.md) for the longer reference list.
