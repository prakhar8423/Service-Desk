# PLAN

## APP
- Name: Service Desk
- An IT Service Management (ITSM) operations console where support agents triage and
  work incidents, fulfill service requests from a catalog, track assets (CMDB), and
  maintain a knowledge base — all against live SLA clocks.
- Target users: IT support agents / service-desk technicians (primary) and the
  service-desk lead who monitors queue health and SLA breaches (secondary).
- Primary device: desktop (dense, data-heavy console). Responsive down to tablet;
  usable but compacted on mobile.

## FEATURES

1. **Operational dashboard**
   Landing overview of the whole operation. Shows summary stat tiles (Open incidents,
   Unassigned, SLA at risk, Resolved today), a priority-mix donut, a 14-day
   created-vs-resolved bar/line chart, an "SLA health" breakdown, a "My queue" mini
   list, and a live activity feed of recent events.
   *Acceptance:* every tile derives its number from the seed data; charts render from
   real aggregates; clicking a stat tile navigates to Incidents pre-filtered
   (e.g. "Unassigned" → assignee = none). Loading shows skeletons, never a spinner
   over content.

2. **Incident queue (list)**
   A dense, sortable, filterable table of incidents. Columns: ID, priority, subject,
   requester, assignee, status, SLA remaining (live countdown chip that turns amber
   <2h and red when breached), category, updated. Filter bar: status, priority,
   assignee, category, and a text search over ID/subject/requester. Quick tabs:
   All / My queue / Unassigned / Breached. Bulk-select to reassign or change status.
   *Acceptance:* filters and search combine (AND) and update the count; sorting works
   on every column; SLA chip color is computed from due time vs now; empty filtered
   result shows a purposeful empty state with a "clear filters" action.

3. **Incident detail**
   Full record for one incident: header (ID, subject, priority, status, SLA chip),
   two-column layout — left = description, threaded activity timeline (comments,
   status changes, assignment changes, worklog), and a reply/worklog composer; right =
   properties panel (status, priority, assignee, category, requester, related asset,
   created/updated, linked KB articles). Actions: change status, reassign, set
   priority, resolve (with resolution note), reopen.
   *Acceptance:* changing any property appends a typed entry to the timeline and
   updates the record; resolving requires a resolution note; a toast confirms each
   action; the record persists across reloads.

4. **Service catalog**
   Browsable grid of request types grouped by category (Hardware, Access, Software,
   Onboarding, Other). Each catalog item has an icon, title, short description, and
   target fulfillment SLA. Selecting one opens a request form (dynamic fields per
   item, e.g. laptop model, access system, start date) that creates a Service Request.
   *Acceptance:* categories filter the grid; submitting a valid form creates a request
   visible in Requests; required-field validation blocks submit with inline errors.

5. **Service requests**
   Table of submitted service requests with an approval workflow. Columns: ID, item,
   requester, stage (Submitted → Pending approval → Approved/Rejected → Fulfilled),
   approver, SLA, created. Detail drawer shows the submitted fields, an approve/reject
   action (with reason), and a fulfillment step.
   *Acceptance:* approving advances the stage and records approver + timestamp;
   rejecting requires a reason; stage transitions are one-directional and reflected in
   the table.

6. **Assets / CMDB**
   Inventory of configuration items (laptops, monitors, servers, licenses, phones).
   Table with type, name/tag, owner, status (In use / In stock / In repair /
   Retired), location, purchase date, warranty end. Detail view shows specs, the
   assigned owner, and incidents linked to that asset.
   *Acceptance:* filter by type and status; search by name/tag/owner; asset detail
   lists related incidents pulled from the incident data; warranty-expired assets are
   flagged.

7. **Knowledge base**
   Searchable list of help articles with category chips and full-text search over
   title/body/tags. Article view renders the body (headings, steps, code), shows
   author, updated date, view count, and "helpful" votes. Agents can attach an article
   to an incident from the incident detail.
   *Acceptance:* search filters instantly; categories filter the list; an article page
   is reachable by route; empty search shows a "no articles match" state.

8. **Global search & command palette**
   A ⌘K palette to jump to any incident, request, asset, or article and to run quick
   actions (New incident, Go to dashboard).
   *Acceptance:* opens on ⌘K / Ctrl-K; typing filters across entity types; Enter
   navigates to the selected result.

9. **Cross-cutting UI states**
   Every data view implements loading (Skeleton) → error (retry) → empty (teaching
   empty state) → data. Priority and status use consistent color-coded badges
   everywhere they appear.

## SCREENS
- **/login** — sign-in page (see AUTH).
- **/** — Dashboard: stat tiles, charts, My queue, activity feed. Empty state (fresh
  install): "No activity yet — create your first incident."
- **/incidents** — Incident queue table with filter bar and quick tabs. Empty: "No
  incidents match these filters" + clear-filters.
- **/incidents/:id** — Incident detail with timeline + properties. Missing id → "This
  incident doesn't exist" with back-to-queue.
- **/catalog** — Service catalog grid grouped by category.
- **/catalog/:itemId** — Request form for a catalog item.
- **/requests** — Service requests table + approval drawer. Empty: "No service
  requests yet — browse the catalog."
- **/assets** — CMDB table with filters. Empty: "No assets recorded yet."
- **/assets/:id** — Asset detail with specs + related incidents.
- **/kb** — Knowledge base list + search. Empty search state.
- **/kb/:id** — Article view.
- **App shell** — persistent left sidebar (Dashboard, Incidents, Catalog, Requests,
  Assets, Knowledge Base), top bar with global search trigger, theme toggle, and
  current-agent avatar/menu.

## DATA MODEL & STATE
PERSISTENCE: local — all data lives in the browser via localStorage, managed through a
zustand store and exposed to components through data hooks in `src/data/`. Seed data
loads on first run and persists across reloads; a "reset demo data" action restores it.

AUTH: login — the app has agents, assignment, roles, and per-agent queues, so it is
private. The builder builds the template `/login` route; the signed-in agent is the
"current user" used for My queue and assignment defaults.

Entities (localStorage shapes; seed counts noted):
- **Agent** (~6): id, name, email, avatarInitials, role ("agent" | "lead"), team.
- **Incident** (~24): id (e.g. INC-1042), subject, description, priority
  ("critical" | "high" | "medium" | "low"), status ("new" | "open" | "in_progress" |
  "pending" | "resolved" | "closed"), requesterName, requesterEmail, assigneeId | null,
  category ("network" | "hardware" | "software" | "access" | "email" | "other"),
  relatedAssetId | null, createdAt, updatedAt, slaDueAt, resolutionNote | null,
  timeline: TimelineEntry[], linkedArticleIds: string[].
- **TimelineEntry**: id, type ("comment" | "status_change" | "assignment" |
  "priority_change" | "worklog" | "created" | "resolved"), authorId, body, meta
  (from/to values), createdAt.
- **CatalogItem** (~10): id, title, description, category ("hardware" | "access" |
  "software" | "onboarding" | "other"), icon, slaHours, fields: FormField[].
- **FormField**: key, label, type ("text" | "select" | "date" | "textarea"), required,
  options?.
- **ServiceRequest** (~14): id (REQ-###), catalogItemId, requesterName, values (keyed
  by field), stage ("submitted" | "pending_approval" | "approved" | "rejected" |
  "fulfilled"), approverId | null, rejectionReason | null, createdAt, slaDueAt.
- **Asset** (~20): id (e.g. AST-204), type ("laptop" | "monitor" | "server" |
  "license" | "phone" | "peripheral"), name, tag, ownerId | null, status ("in_use" |
  "in_stock" | "in_repair" | "retired"), location, purchaseDate, warrantyEnd, specs
  (key/value).
- **Article** (~12): id, title, body (markdown-ish), category, tags: string[],
  authorId, updatedAt, views, helpful, notHelpful.

Seed data must be realistic and plentiful: mixed priorities/statuses, a spread of
`slaDueAt` values so some are healthy, some at-risk (<2h), and some breached; dates
spread across the last 30 days; assignees distributed across agents so "My queue",
"Unassigned", and workload charts all look alive.

UI state (zustand, not persisted with data): active filters, selected rows, open
dialogs/drawers, command-palette open state, theme.

## COMPONENTS (shadcn/ui)
- Layout/nav: Sidebar, Separator, Avatar, DropdownMenu, Tooltip, Button, Toggle
  (theme), Command (⌘K palette), Dialog, Sheet (drawers).
- Data: Table, Badge (priority/status/SLA/stage), Tabs (queue quick tabs), Input +
  Select + Popover (filter bar), Checkbox (bulk select), Pagination.
- Detail/forms: Card, Textarea, Label, Form fields, Calendar/date input, Alert
  (resolution/rejection), Progress (SLA/fulfillment).
- Feedback: Skeleton (loading), Sonner toasts, Alert (errors/empty guidance).
- Charts: recharts (donut for priority mix, bar/line for created-vs-resolved, stacked
  bar for SLA health) using `var(--chart-1..5)`.

## DESIGN SYSTEM

**Color mode:** Dark. Scene: an agent works incidents through an 8-hour shift in a
dim operations room, scanning queues and live SLA countdowns; dark reduces eye strain
over the session and lets priority/SLA color read as signal, not decoration. The app
still ships a light token set for the toggle.

**Color strategy:** Committed-leaning-restrained. A deep blue-tinted near-black surface
is the canvas; cobalt primary carries all interaction (buttons, links, active nav,
focus, selection); amber is the reserved attention/SLA-urgency accent; conventional
green/amber/red carry status semantics. Color is dosed as signal — the queue is calm
until something needs attention.

**Palette (OKLCH, dark default):**
- background `oklch(0.16 0.008 250)`, card/popover `oklch(0.19 0.009 250)`,
  sidebar `oklch(0.13 0.008 250)` (recedes below content).
- foreground `oklch(0.95 0.006 250)`, muted-foreground `oklch(0.70 0.016 250)`
  (≥4.5:1 on background).
- primary (cobalt) `oklch(0.68 0.14 235)`, primary-foreground `oklch(0.15 0.01 250)`.
- accent (amber) `oklch(0.78 0.14 70)`, accent-foreground `oklch(0.20 0.04 70)`.
- destructive `oklch(0.64 0.20 25)`; border/input `oklch(0.28 0.012 250)`; ring = primary.
- Neutrals carry ~0.008–0.012 chroma toward hue 250 for cohesion — never pure gray,
  never pure `#000`/`#fff`.
- Light set mirrors these on a pure-white `oklch(1 0 0)` bg with a darker cobalt
  primary `oklch(0.54 0.15 235)` for AA. Full token values in `theme.json`.

**Semantic mapping (status/priority badges, consistent everywhere):**
- Priority: critical → destructive red; high → amber; medium → cobalt; low → muted.
- Incident status: new/open → cobalt; in_progress → amber; pending → violet
  (chart-4); resolved/closed → green (chart-5).
- SLA chip: healthy → muted/green; at-risk (<2h) → amber; breached → destructive.
- Request stage: submitted/pending → amber; approved/fulfilled → green; rejected → red.

**Chart ramp:** deliberate multi-hue sequence — chart-1 cobalt 235, chart-2 teal 190,
chart-3 amber 68, chart-4 violet 300, chart-5 green 150 (not five tints of one hue).

**Fonts:** Archivo (grotesque) for headings, nav labels, table headers, and stat
numbers — its mechanical, slightly-condensed character suits an ops console. Public
Sans (humanist workhorse) for body, table cells, and dense data — highly legible at
small sizes. Paired on a grotesque × humanist contrast axis; neither is a generic
default. Fixed rem type scale (~1.2 ratio), not fluid.

**Contrast:** body text ≥4.5:1, large/bold ≥3:1 on every surface. Filled cobalt/amber
chips use their committed foregrounds; badge text verified AA on each fill. No muted
gray on tinted near-white.

**Layout:** persistent left sidebar (collapses to icons on tablet, drawer on mobile) +
top bar. Content is dense but rhythmic — tables are the primary surface; cards used only
where grouping earns it (never nested). Dark mode swaps tokens via the `.dark` class,
not per-component overrides.

**Corner radius:** `0.25rem` (crisp) — an ops console reads as precise instrument, not
soft consumer app; tight corners on tables, chips, inputs, and buttons.

**Motion:** 150–250ms, ease-out; motion conveys state (row select, drawer open, SLA
chip change, toast), never decorative page-load choreography. Respects
`prefers-reduced-motion`.

Avoids AI tells: no purple gradients, no cream/sand body bg, no gradient text, no
colored side-stripe borders on cards, no ghost-card (1px border + wide shadow).

## NOTES
- Resolved ambiguities (user answered "no preference" to all): primary user =
  IT support agent; v1 scope = incidents + service catalog/requests + assets(CMDB) +
  knowledge base + dashboard; persistence = local (localStorage); auth = login.
- Non-goals for v1: a separate end-user self-service portal, real email ingestion,
  real-time multi-user sync, change-management workflows beyond the request approval
  step, and reporting export. The data model leaves room to add these later.
- SLA countdowns are computed client-side from `slaDueAt` vs the current time; a "reset
  demo data" control restores the seed so the demo always looks alive.
- Guidelines substitution note for the builder: any "npm/pnpm add" intent is satisfied
  with `bun add` (platform uses bun); do not scaffold or run a dev server.
