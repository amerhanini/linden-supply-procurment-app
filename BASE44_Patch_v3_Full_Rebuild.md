# LINDEN SUPPLY — BASE44 PATCH PROMPT v3 (FULL REBUILD)

**Author:** Claude (procurement automation review)
**Date:** 2026-05-21
**Project:** linden-build-direct.base44.app (app id 6a0e08f29488d446070f4caa)
**Predecessor:** v2.1 patch (claimed shipped 35 min before this session — not visible on live site; verify and resume)

This file is two things at once:
1. A **handoff document** for Amer describing every change to be made and why.
2. The **literal prompt** to paste into the BASE44 AI chat panel to execute it.

The whole "PROMPT TO BASE44" section below is the part that gets pasted. Everything above it is context for the human.

---

## Why this patch exists

Audit findings (live site `linden-build-direct.base44.app`):

| Severity | Finding | Page |
|:--|:--|:--|
| 🔴 Critical | App is set to **Public** (`Require login to access` unchecked). Anyone with the URL can browse Dashboard, RFQ Tracker, Suppliers, Compliance, and Settings. | BASE44 Dashboard → Overview |
| 🔴 Critical | No branded login/signup screen. "Log In" silently triggers Google SSO with whatever Google session exists. No email/password, no signup form, no password reset, no email verification. | / and /dashboard |
| 🔴 Critical | "Role" in Profile Settings is a free-text input. No role-based access control. Vendors, internal staff, and the owner all see the same admin features. | /settings/profile |
| 🔴 Critical | Catalog is empty (0 products). The whole sourcing thesis lives in the catalog. | /catalog |
| 🔴 Critical | No `/admin` route exists for catalog CRUD, user management, or bulk import. | (missing) |
| 🟡 Bug | "Savings Delivered" / "Countries Sourced" / "Vetted Manufacturers" counter on landing page is wired to scroll position. "$6.00" is shown as a country count. | / |
| 🟡 Bug | Headline reads "20 Trades. One Platform." but only 10 trades render. | / |
| 🟡 Bug | Header is missing Log In / Sign Up CTAs in the hero. Only "Upload Plans" is shown. Uploading construction PDFs before signup is bad practice. | / |
| 🟡 Bug | Sign Out doesn't fully clear the session. Returns to home page but user remains logged in. | /dashboard |
| 🟡 Bug | Profile Settings fields don't auto-populate from the auth session (Full Name, Email, Role all blank). | /settings/profile |
| 🟡 Issue | 6 of 9 compliance docs across the 3 suppliers are EXPIRED. No re-collection workflow. All W-9s are missing. | /compliance |
| 🟢 Working | Dashboard KPIs, Risk Alerts (Chinese New Year 2027, Port Newark status), RFQ Tracker (3 RFQs), Procurement Board (7-lane Kanban), Suppliers (3 vetted with scorecards). | (various) |
| 🟢 Prior work | A v2.1 patch attempted Login/Catalog/AdminCatalog 35 min before this session — files claimed to be written but not visible on the deployed app. The patch instructs BASE44 to inspect, complete, and publish. | (chat history) |

---

## Strategic architecture (the part to read before running the patch)

### Data model — three new entities

**`SKU`** — what we buy (master catalog item)
- trade (enum: Architecture, Structural, Plumbing, Electrical, Mechanical, Finishes, Doors, Glazing, Roofing, HVAC, Lighting, Insulation, Cladding)
- internal_code (e.g., "CT-1", "WC-1", "LVT-1")
- description
- unit (SF, EA, SET, TON, LF, CY, GAL, SYS, BF)
- required_certs (string[])
- target_origin_country (string[])
- tier (enum: TIER_1, TIER_2, DO_NOT_IMPORT)
- estimated_savings_pct_low (number)
- estimated_savings_pct_high (number)
- priority (enum: URGENT, HIGH, MEDIUM, LOW)
- key_risks (text)
- spec_doc_url
- photos (file[])
- published (bool — drives whether it appears in the public-facing /catalog)
- created_by, updated_by, created_at, updated_at

**`SupplierOffering`** — a specific supplier's version of a SKU
- sku_id (ref SKU)
- supplier_id (ref Supplier)
- fob_price (number)
- currency (enum: USD, EUR, CNY, TRY)
- incoterm (enum: FOB, EXW, CIF, DDP, DAP)
- origin_port (string)
- moq (number)
- lead_time_days (number)
- cert_files (file[])
- origin_country (string)
- last_quoted_at (date)
- status (enum: ACTIVE, ARCHIVED, BLACKLISTED)

**`LandedCost`** — the TLC calculation per offering (auto-computed)
- offering_id (ref SupplierOffering)
- destination_port (default "Port Newark-Elizabeth")
- ocean_freight_per_unit (number)
- duty_pct (number — base HTS rate)
- section_301_pct (number — China-specific, default 0 if not China)
- section_232_pct (number — steel/aluminum, default 0)
- ad_cvd_pct (number — antidumping/countervailing, default 0)
- clearance_per_unit (number)
- drayage_per_unit (number)
- **landed_unit_cost** (computed: fob_price + ocean_freight + (fob_price × (duty_pct + section_301 + section_232 + ad_cvd)) + clearance + drayage)
- **savings_vs_domestic_pct** (computed: 1 − (landed / domestic_benchmark))
- domestic_benchmark_price (number, optional)

### User entity additions

Add to existing User:
- `role` (enum: OWNER, ADMIN, INTERNAL, VENDOR — default VENDOR for self-signup)
- `verified` (bool, default false)
- `invited_by` (string, optional)
- `company_name`, `phone`, `country` (string, optional)

### Role permission matrix

| Action | OWNER | ADMIN | INTERNAL | VENDOR |
|:--|:-:|:-:|:-:|:-:|
| View Dashboard | ✓ | ✓ | ✓ | ✗ |
| View Catalog (published only) | ✓ | ✓ | ✓ | ✓ |
| Edit Catalog | ✓ | ✓ | ✓ | own SKUs only |
| View Suppliers | ✓ | ✓ | ✓ | self only |
| Edit Suppliers | ✓ | ✓ | ✗ | ✗ |
| View RFQ Tracker | ✓ | ✓ | ✓ | own RFQs only |
| Create RFQ | ✓ | ✓ | ✓ | ✗ |
| View Compliance | ✓ | ✓ | ✓ | own docs only |
| Access `/admin/*` | ✓ | ✓ | ✗ | ✗ |
| Invite users | ✓ | ✓ | ✗ | ✗ |
| Change user roles | ✓ | only INTERNAL/VENDOR | ✗ | ✗ |
| App Settings (tariffs, integrations) | ✓ | ✓ | ✗ | ✗ |

### Routing changes

- `/` → public marketing (unchanged structure, bug fixes only)
- `/login`, `/signup`, `/forgot-password`, `/verify-email` → branded auth screens
- `/dashboard` and `/dashboard/*` → role-gated (OWNER/ADMIN/INTERNAL only)
- `/catalog` → role-gated for any authenticated user (vendors see published SKUs only)
- `/admin` → admin home, lists admin sub-pages
- `/admin/catalog` → catalog CRUD
- `/admin/users` → user/role management
- `/admin/audit-log` → audit log of all data changes
- `/admin/tariffs` → editable tariff defaults (Section 301, 232, AD/CVD by HTS code)
- `/admin/imports` → CSV bulk import for SKUs and Suppliers

### Seed data (from 77 University Import Analysis)

13 SKUs to insert at first run. Each one tied to the 3 existing suppliers where the trade aligns (Anatolian Door → fire-rated doors; Jiangsu Steel → rebar + structural steel; Foshan Ceramic → porcelain tile).

| Code | Trade | Description | Unit | Tier | Origin | Savings | Certs |
|:--|:--|:--|:--|:--|:--|:--|:--|
| CT-1 | Finishes | Porcelain Tile 8"×20" honed, Thunder Black | SF | TIER_1 | Turkey | 50–65% | ISO 13006, ASTM C648, Radiation Class A |
| PCT-3 | Finishes | Porcelain Tile 24"×12" matte beige | SF | TIER_1 | Turkey | 50–65% | ISO 13006, ASTM C648 |
| NSL-ICEONYX | Finishes | Natural Stone Look 12mm porcelain slab | SF | TIER_1 | Turkey | 50–65% | ISO 13006 |
| LVT-1 | Finishes | LVT Flooring residential plank | SF | TIER_1 | China | 40–60% | ASTM F1700, FloorScore, CA 01350 |
| LVT-2 | Finishes | LVT Flooring corridor commercial-grade | SF | TIER_1 | China | 40–60% | ASTM F1700, FloorScore |
| CPT-1 | Finishes | Carpet Tile Candlelit Grey | SF | TIER_2 | China | 30–40% | FloorScore, CRI Green Label Plus |
| CPT-2 | Finishes | Carpet Tile Artesian | SF | TIER_2 | China | 30–40% | FloorScore, CRI Green Label Plus |
| WC-1 | Plumbing | Water Closet, dual flush, floor-mounted | EA | TIER_1 | China | 50–70% | cUPC, NSF 61, NSF 372 |
| L-1 | Plumbing | Lavatory, vitreous china, wall-mount | EA | TIER_1 | China | 50–70% | cUPC, NSF 61, NSF 372 |
| SH/BT-1 | Plumbing | Shower/Bathtub combination | EA | TIER_1 | China | 50–70% | cUPC, NSF 61 |
| KS-1 | Plumbing | Kitchen Sink, stainless undermount | EA | TIER_1 | China | 50–70% | cUPC, NSF 61, NSF 372 |
| WIN-AL-134 | Glazing | Aluminum residential window, fixed/DH, NFRC labeled | EA | TIER_1 | Turkey | 45–55% | NFRC Label (U≤0.36, SHGC≤0.25), AAMA 101 |
| AL-1 | Cladding | Aluminum cladding panel 0.08", AAMA 2605 coating | SF | TIER_2 | China | 35–50% | ASTM B209, AAMA 2605 |
| LED-E600 | Lighting | LED light fixture, UL Listed, DLC | EA | TIER_1 | China | 30–50% | UL 1598, DLC, ETL |
| DOOR-AB-NR | Doors | HM Interior Door non-fire-rated | EA | TIER_2 | China | 30–45% | ANSI/BHMA A156 |
| DOOR-AB-FR | Doors | HM Interior Door 45/90 min fire-rated | EA | TIER_2 | China | 30–45% | UL 10C |
| REBAR-A615 | Structural | Rebar #3–#9, A615 Gr.60, with MTRs | TON | TIER_1 | Turkey | 25–35% | ASTM A615 Gr.60, A706, MTRs required |
| STEEL-WF | Structural | Wide-flange beams, HSS, angles, with MTRs | TON | TIER_2 | Turkey | 15–25% | ASTM A992, A500 Gr.C, A36, MTRs |
| PTAC-208V | HVAC | PTAC unit, 208V/60Hz, ~9k BTU | EA | TIER_2 | China | 20–35% | UL 1995, AHRI 310/380 |
| POLYISO-1IN | Insulation | Polyiso rigid insulation 1" R-6.5 | SF | TIER_2 | China | 30–40% | ASTM C1289 |
| EPDM-WHITE | Roofing | EPDM Roofing Membrane white, fully adhered | SF | TIER_2 | China/Turkey | 25–35% | ASTM D4637, FM Approved |

Plus 9 `DO_NOT_IMPORT` reference records (concrete, lumber, copper piping, fire alarm, electrical panels, elevators, generators, paint, sprinkler) so the admin can see and explain why each is sourced locally.

---

## PROMPT TO BASE44 (copy-paste this block into the BASE44 chat panel)

```
LINDEN SUPPLY — PATCH v3 (FULL REBUILD). This consolidates the unverified v2.1 patch and adds everything missing. Execute in the order shown. After each section, print a one-line confirmation so I can see progress. Do NOT skip publishing at the end.

═══════════════════════════════════════════════════
SECTION 0 — VERIFY PRIOR STATE (DO THIS FIRST)
═══════════════════════════════════════════════════

Before writing anything, list the contents of /pages, /entities, and /layout. Confirm whether the following files from the v2.1 patch exist on disk:
- pages/Login.jsx
- pages/Catalog.jsx
- pages/AdminCatalog.jsx
- entities/Product.json (or wherever entities live)

If any of these are MISSING, treat their tasks below as "WRITE FROM SCRATCH". If they EXIST, treat them as "READ AND COMPLETE — preserve any working code, extend it to meet the spec below". Print a one-line audit.

═══════════════════════════════════════════════════
SECTION 1 — DATA MODEL
═══════════════════════════════════════════════════

A) Update the existing User entity. Add fields:
   - role: enum [OWNER, ADMIN, INTERNAL, VENDOR], default VENDOR
   - verified: boolean, default false
   - invited_by: string, optional
   - company_name: string, optional
   - phone: string, optional
   - country: string, optional
Migrate any existing user record I logged in with (Amer Hanini, amerhanini@gmail.com) to role=OWNER, verified=true.

B) Create entity SKU with fields:
   - trade: enum [Architecture, Structural, Plumbing, Electrical, Mechanical, Finishes, Doors, Glazing, Roofing, HVAC, Lighting, Insulation, Cladding, Steel, Windows, Kitchens, Flooring]
   - internal_code: string, unique, required
   - description: text, required
   - unit: enum [SF, EA, SET, TON, LF, CY, GAL, SYS, BF, BOX, PALLET]
   - required_certs: string array
   - target_origin_country: string array
   - tier: enum [TIER_1, TIER_2, DO_NOT_IMPORT], default TIER_2
   - estimated_savings_pct_low: number
   - estimated_savings_pct_high: number
   - priority: enum [URGENT, HIGH, MEDIUM, LOW], default MEDIUM
   - key_risks: text
   - spec_doc_url: string
   - photos: file array
   - published: boolean, default false
   - created_by, updated_by: ref User
   - created_at, updated_at: timestamp

C) Create entity SupplierOffering with fields:
   - sku_id: ref SKU
   - supplier_id: ref Supplier
   - fob_price: number
   - currency: enum [USD, EUR, CNY, TRY], default USD
   - incoterm: enum [FOB, EXW, CIF, DDP, DAP], default FOB
   - origin_port: string
   - moq: number
   - lead_time_days: number
   - cert_files: file array
   - origin_country: string
   - last_quoted_at: date
   - status: enum [ACTIVE, ARCHIVED, BLACKLISTED], default ACTIVE

D) Create entity LandedCost with fields:
   - offering_id: ref SupplierOffering
   - destination_port: string, default "Port Newark-Elizabeth"
   - ocean_freight_per_unit: number
   - duty_pct: number
   - section_301_pct: number, default 0
   - section_232_pct: number, default 0
   - ad_cvd_pct: number, default 0
   - clearance_per_unit: number
   - drayage_per_unit: number
   - domestic_benchmark_price: number, optional
   - landed_unit_cost: COMPUTED = fob_price + ocean_freight_per_unit + (fob_price * (duty_pct + section_301_pct + section_232_pct + ad_cvd_pct) / 100) + clearance_per_unit + drayage_per_unit
   - savings_vs_domestic_pct: COMPUTED = (1 - (landed_unit_cost / domestic_benchmark_price)) * 100 when domestic_benchmark_price > 0

E) Create entity AuditLog with fields:
   - actor_id: ref User
   - actor_email: string (denormalized, snapshot)
   - entity_type: string (e.g., "SKU", "SupplierOffering", "User")
   - entity_id: string
   - action: enum [CREATE, UPDATE, DELETE, PUBLISH, UNPUBLISH, LOGIN, LOGOUT]
   - before: text (JSON snapshot)
   - after: text (JSON snapshot)
   - at: timestamp, default now()

Add a global hook so every CREATE/UPDATE/DELETE on SKU, SupplierOffering, LandedCost, Supplier, and User automatically writes an AuditLog row.

═══════════════════════════════════════════════════
SECTION 2 — AUTH + ROLES
═══════════════════════════════════════════════════

A) Build branded auth pages, all using the LINDEN SUPPLY logo, orange (#E0571B / similar to current brand) primary, black/grey neutrals, the same font as the marketing site:

   /login          — email + password, "Continue with Google" secondary, "Forgot password?" link, "New here? Create account" link
   /signup         — email, password, confirm password, full name, company name, "I am a..." dropdown (Real Estate Developer / GC / Architect / Supplier-Vendor / Other). On submit: send verification email, set role=VENDOR if "Supplier-Vendor" else INTERNAL, set verified=false.
   /verify-email   — "Check your email for the link" + resend button
   /forgot-password — email input, sends reset link
   /reset-password — new password + confirm

   All four screens use a split-screen layout: left half = form (white bg), right half = same construction hero image as marketing page with the LINDEN tagline overlay. Mobile collapses to single column.

B) Update AuthContext:
   - On signup: write User row with role + verified=false, fire verification email via BASE44 mail, redirect to /verify-email
   - On login: block if verified=false (show "Verify your email first — resend?")
   - On logout: clear session cookies, clear query cache, redirect to / (not back to current page)
   - Replace the silent Google-SSO-on-click behavior with an explicit route push to /login

C) Add a RoleGuard component. Wrap routes:
   - /dashboard/* → require role in [OWNER, ADMIN, INTERNAL]
   - /admin/* → require role in [OWNER, ADMIN]
   - /catalog → require any authenticated user (vendor sees published=true only)
   - All other authenticated routes inherit the dashboard guard

D) In BASE44 Dashboard, set "Require login to access" = TRUE for everything except /, /login, /signup, /forgot-password, /reset-password, /verify-email, /how-it-works, /trades, /about, /contact.

E) The "Role" field on /settings/profile must be READ-ONLY (display only). Role changes happen at /admin/users.

═══════════════════════════════════════════════════
SECTION 3 — CATALOG (PUBLIC-FACING READ PAGE)
═══════════════════════════════════════════════════

/catalog improvements:
- Replace the current empty-state with a working list bound to SKU entity where published=true
- Each card shows: photo (first or placeholder), internal_code, description, trade chip, tier badge (TIER_1 = orange, TIER_2 = blue), savings range pill ("40–60% savings"), origin country flag, primary cert chips
- Clicking a card opens a detail drawer with: full description, all certs, photos carousel, list of SupplierOfferings (only ACTIVE), Landed Cost per offering, "Request RFQ" button (creates an RFQ draft)
- Search bar searches code + description + certs
- Trade tabs filter; default "All" highlighted
- Show "X products" count above the grid
- Vendors only see SKUs published=true. Internal/Admin/Owner see all SKUs with a "Draft" badge on unpublished

═══════════════════════════════════════════════════
SECTION 4 — ADMIN PAGES
═══════════════════════════════════════════════════

A) /admin — landing tile grid linking to:
   - Catalog Management → /admin/catalog
   - User Management → /admin/users
   - Tariff Defaults → /admin/tariffs
   - Bulk Import → /admin/imports
   - Audit Log → /admin/audit-log
   Only visible to OWNER and ADMIN.

B) /admin/catalog
   - Searchable, filterable table of all SKUs (including unpublished)
   - Columns: code, description, trade, tier, priority, # offerings, # active suppliers, lowest landed cost, published toggle, actions (edit / archive)
   - "+ New SKU" opens a side drawer form
   - Bulk select with bulk-publish, bulk-archive, bulk-export-CSV
   - Each row expandable to inline-edit SupplierOfferings (add offering, edit price, attach cert files)
   - "TLC Calculator" button per offering: opens a modal showing FOB + Freight + Duty (with 301/232/AD-CVD toggles auto-populated by origin) + Clearance + Drayage = Landed Unit Cost, with savings vs. domestic benchmark

C) /admin/users
   - Table of all users with email, name, role, verified status, last login, company
   - "Invite User" button opens form (email, role, send invite)
   - Inline role edit (with OWNER-only ability to promote to OWNER/ADMIN; ADMIN can only set INTERNAL/VENDOR)
   - Resend verification, deactivate, delete user

D) /admin/tariffs
   - Editable defaults for Section 301 (China-origin), Section 232 (steel/aluminum), AD/CVD per trade
   - These defaults pre-populate LandedCost when a new offering is created

E) /admin/imports
   - Drag-and-drop CSV upload for SKU and Supplier
   - Template download link
   - Preview rows before commit, show validation errors per row

F) /admin/audit-log
   - Reverse-chronological table of AuditLog rows
   - Filters: actor, entity type, date range, action
   - "Export" → CSV

═══════════════════════════════════════════════════
SECTION 5 — PUBLIC MARKETING PAGE BUG FIXES
═══════════════════════════════════════════════════

On / (the marketing landing page):

A) Fix the broken stat counter. Currently the three numbers (Savings Delivered, Countries Sourced From, Vetted Manufacturers) are wired to scroll position and increment every scroll tick. They also share a `$` prefix component so "$6.00" appears as the country count.
   - Pull real numbers from entities: count(distinct SKU.origin_country where exists ActiveSupplierOffering), count(Supplier where status='Vetted'), sum(LandedCost.savings_vs_domestic) across closed RFQs.
   - If no real data yet, show static placeholder ("Real numbers populate as projects close") and only the savings field gets a `$`. Country and Manufacturers are plain integers.

B) Headline says "20 Trades. One Platform." but only 10 trades render. Change headline to "10 TRADES. ONE PLATFORM." (truthful) and add the missing trades when the catalog supports them — for now, just match the count to reality.

C) Hero header is missing Log In and Sign Up CTAs. Add both buttons in the top-right of the hero (visible from page load, not just on scroll):
   - Log In (text button)
   - Sign Up (orange primary, ghost variant)
   - Demote the existing "Upload Plans" CTA: remove from header, keep only in the body section. Anonymous plan uploads are a security/IP issue.

═══════════════════════════════════════════════════
SECTION 6 — SETTINGS EXPANSION
═══════════════════════════════════════════════════

/settings becomes a tabbed page:
- Profile (existing — but pre-populate Full Name, Email, Role from auth session; Role is read-only)
- Team → quick link to /admin/users (OWNER/ADMIN only)
- Tariffs → quick link to /admin/tariffs (OWNER/ADMIN only)
- Notifications → toggles for email-on-RFQ-response, email-on-supplier-doc-expired, email-on-PO-status-change
- Integrations → cards for Zoho Books/Inventory, Google Drive (connection status, "Connect" button — stub OK if integration not built yet)

═══════════════════════════════════════════════════
SECTION 7 — COMPLIANCE VAULT FIXES
═══════════════════════════════════════════════════

/compliance:
- Add "Request Update" action button per expired row
- Action: emails the supplier's primary contact a templated message ("Your [COI/W-9/License] for Linden Supply expired on [date]. Please upload the renewed document via this secure link: [link]")
- Generate a per-document upload link routed to a public /supplier/upload/[token] page that lets the supplier drop a file without logging in (token expires in 14 days)
- Auto-mark the doc as "Updated — Pending Review" when uploaded
- Add a weekly scheduled job: any doc expiring in <30 days auto-fires the same email

═══════════════════════════════════════════════════
SECTION 8 — DASHBOARD POLISH
═══════════════════════════════════════════════════

/dashboard:
- KPI cards: change "$0.00" placeholders to the real entity counts (active projects from Project entity, in-flight value from sum(SupplierOffering.fob_price * quantity) where Project status='active', estimated savings from sum(LandedCost.savings_vs_domestic_pct * fob_price))
- "Create Project" CTA must route to a real /projects/new form (currently button does nothing meaningful)

═══════════════════════════════════════════════════
SECTION 9 — SEED DATA
═══════════════════════════════════════════════════

Insert these 21 SKU rows after the data model is created. Set published=true on all TIER_1 rows; published=false on TIER_2; created_by = the OWNER user. Then create a SupplierOffering for each SKU linked to the most logical existing supplier:
- Foshan Ceramic & Tile Works → CT-1, PCT-3, NSL-ICEONYX (Foshan, China)
- Jiangsu Steel Framing Co. → REBAR-A615, STEEL-WF (Wuxi, China origin but treat as illustrative; in reality these are Turkey, leave fob_price null for now)
- Anatolian Door Systems → DOOR-AB-NR, DOOR-AB-FR (Kayseri, Turkey)
- Leave WC-1, L-1, SH/BT-1, KS-1, LVT-1, LVT-2, CPT-1, CPT-2, WIN-AL-134, AL-1, LED-E600, PTAC-208V, POLYISO-1IN, EPDM-WHITE with NO offering yet (so Amer can see how empty-state on a SKU looks).

Seed data full list:
[Use the table from the markdown handoff above — same 21 SKUs.]

═══════════════════════════════════════════════════
SECTION 10 — PUBLISH + REPORT
═══════════════════════════════════════════════════

After all the above is complete:
1. Run the BASE44 publish action.
2. Print a final report with one line per Section showing ✓ or ✗ and brief note (e.g., "Section 2.B ✓ AuthContext logout now clears query cache").
3. Print the URL paths that now exist so I can spot-check them.

DO NOT mark any section ✓ unless the actual file/entity exists and the route is reachable. Hallucinated success is worse than no progress.
```

---

## After BASE44 runs the patch

Verification checklist Claude will run (in this conversation):

1. Confirm "Require login to access" is ON in the Dashboard
2. Open `/login` in an incognito tab — must show branded screen, not silent Google SSO
3. Try `/dashboard` while signed out — must redirect to /login
4. Sign up a fresh test account — must hit /verify-email
5. Open `/catalog` as signed-in OWNER — should show 21 seeded SKUs
6. Open `/admin/catalog` — should show CRUD table
7. Open `/admin/users` — should show at least Amer with role=OWNER
8. Open `/admin/audit-log` — should show at minimum the seed data writes
9. Visit `/` — counter should not animate on scroll, header should show Log In / Sign Up
10. Visit `/compliance` — "Request Update" button must exist on expired rows

If any check fails, follow-up patches go through the same chat panel.

---

## Things explicitly NOT in this patch (queued for future)

- Real Zoho Books/Inventory bidirectional sync (only a stub "Connect" button this round)
- Real Google Drive sync for project plans (stub only)
- PDF AI takeoff actually working (the "AI Takeoff" hero promise — needs separate model integration)
- Multi-currency reporting on Dashboard (USD-only for now)
- Vendor self-service portal beyond the document upload link
- Mobile-native app

These are tracked here so they don't get lost.
