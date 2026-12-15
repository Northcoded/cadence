# Plugin architecture backlog

Visual freeze: preserve all current themes and layouts until the owner initiates the redesign. No feature deletion or storage ID changes without approval.

## P0 — Lifecycle
- [ ] Inventory setup, teardown, timers, listeners, workers, observers and pending requests.
- [ ] Add backwards-compatible scoped lifecycle API with cleanup, abort signals and generation guards.
- [ ] Migrate music-link, calendar, notify, island and other persistent integrations first.
- [ ] Test repeated enable/disable and Work/Life switches; verify no duplicate polling or stale callbacks.
- [ ] Verify latest server lifecycle regression tests in CI.

## P1 — Shared platform
- [ ] Scheduler cancellation, atomic preferences, bounded caches, backup restore tests.
- [ ] Treat account, datepick, accessibility, dashboard, island, notify, status and secure-phone as platform capabilities while retaining compatibility.
- [ ] Shared references for links, weblinks and zoho-link; retain existing data.
- [ ] Formalize Life Kit and shared service APIs.

## P2 — Consulting
- [ ] Connect calendar, calview, prep, importers, recap, chase, review, client-intel, templates, desk tickets and diagrams.
- [ ] Investigate Zoho Desk API sync; retain manual fallback. Consolidate zoho-tags, zoho-status and reference adapters.
- [ ] Preserve kanban and Harper; move invoice radar from fun-desk into consulting.

## P3 — Life and integrations
- [ ] Integrate Mailbox with inbox-scan; Request with watchlist; preserve music-link to CrateDigger.
- [ ] Connect family-hub, home-life, homeowner, kids, kitchen, camping, home-bits and routines without duplicating records.
- [ ] Preserve mindset done-list mode; share weather/outdoors context; modularize RSS; retain optional daily-bits and hockey.

## P4 — Personality and future redesign
- [ ] Preserve mural, intern, sheep, sand-jar; consolidate momentum, fun-desk and fun-games progress logic; reconsider haunted and urgency mechanics only with owner approval.
- [ ] Keep Havoc external; integrate havoc-fight, christmas and typing-fx through shared engine where suitable.
- [ ] Preserve all theme packs, brand, ambient and foil. Defer visual changes; later separate theme data and effect lifecycle.
- [ ] Preserve dbview and jobs; improve diagnostics and administration.

Review is feature-level, not exhaustive runtime verification. Direct main pushes, version bumps, green CI before stable promotion.

Lifecycle foundation and music-link migration implemented; remaining integrations and browser regression coverage pending.

Second migration: scoped background polling in weather, hockey, outdoors, Zoho status, calendar, system status and secure-phone. Partial migration only: remaining interactive callbacks, global state, notification/Island/RSS lifecycle and browser tests still pending.

Third pass: notification panel and service-worker listener cleanup, RSS scoped requests/timers and same-key deduplication, Cadence.pluginDiagnostics() for scoped resource counts. Existing audio playback deliberately preserved across rebuilds. Island global lifecycle and remaining legacy plugins still pending; diagnostics do not count unscoped resources.

## Connected Desk milestone
- Initial shared context provider API, client briefing and deterministic daily planning implemented.
- Remaining: calendar/ticket/notes providers, Mailbox authenticated contract, household providers, cross-app discovery, opt-in automation with deduplication, shared personality events. Do not treat these as shipped. Visual overhaul after owner review.

Connected providers added for calendar, support tickets, inbox import count, momentum and media count. These are local context adapters, not remote Mailbox/Request integrations. Household, automation and remote contracts remain pending.

Household renewal and bill-count context plus opt-in local daily planning reminder implemented. Reminder is browser-only, not a server scheduler; cross-device deduplication not guaranteed. Remote app contracts and full personality consolidation remain pending.

Read-only fixed-destination Mailbox count and Request health adapters added; deployment configuration and live validation required. No remote writes or authentication changes.

Scheduler preference validation and atomic persistence; preserve manual run requests during active jobs. Connected Desk now displays app status and playback, calendar filters expired events. Full server-side personal automation and live integration testing remain outstanding.

Opt-in server-wide daily planning push uses existing scheduler and push subscriptions, aggregate due counts only, after 8am server time, quiet hours respected. Delivery recorded after success; crash between delivery and persistence can repeat. Browser reminder disabled on enabling server mode on current space. Live delivery not verified.

0.51 consolidation: bounded suggested focus, Mailbox item titles/dates and Request queue counts from verified API contracts, optional CONNECTED_REQUEST_AUTHORIZATION server credential, daily push hour and last delivery status, Momentum context presentation. Remote data is read-only; Mailbox titles are visible to authenticated Desk users. Full personality unification, generic automation rules and live deployment validation remain pending.

0.51.1 adds shared Intern context and delivery-hour UI, plus focus regression coverage. Generic automation and personality lifecycle consolidation remain incomplete; visual work may proceed separately without deleting existing functionality.
