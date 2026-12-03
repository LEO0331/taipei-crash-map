# Session Progress Log

## 2026-12-03 — feat-004 four-source Road Safety & Facilities expansion

Commit/push follow-up: extended the existing .gitattributes exact-byte rules to retained road-safety sources and generated road-safety JSON after Git staging exposed core.autocrlf normalization. Original source bytes, including mixed/CRLF endings and official trailing blank lines, are intentionally preserved. Verified staged CSV/catalogue hashes and generated JSON identity before publication.

Implemented the requested four datasets in a new bilingual lazy-loaded Road Safety & Facilities tab, integrated with direct navigation and Civic Explorer. Existing dashboard cards, chart blocks, filters and scrollable tables are reused. Monthly periods and A3 year ranges update cards/charts/tables together; camera precinct and pedestrian area/search filters update maps and inventories together. Each view exposes official source links, source-update semantics, acquisition time, actual coverage, counts and localized quality notes. Counts, persons, rates and A3 remain separate; existing A1/A2 map coverage is unchanged.

Acquired actual official source files on 2026-12-03; retained CSV bytes, catalogue HTML, SHA256 hashes and source metadata in data/raw/road-safety. Cameras: 143 records, source CSV updated 2026-11-25. Pedestrian signals: 398 named records, source updated 2026-10-07; 390 mapped, 8 retained table-only for missing coordinates, 6 wholly blank CSV rows ignored. Camera precinct labels are retained without inventing an administrative-district crosswalk. Monthly statistics: 224 contiguous observations, 2008-01 through 2026-08; source-update date 2026-11-16 is catalogue metadata, not a claim of CSV modification. A3: 11 annual records, 2015–2025; 2025 count 71,734, includes settled cases. New public JSON is 252,472 bytes and loads only on entering the new tab; successful/in-flight acquisition is reused across remounts. No dependencies or previous accident datasets changed.

Commands: npm run data:fetch:road-safety (reuses retained edition; append -- --refresh to reacquire), npm run data:build:road-safety (offline validated deterministic conversion). Invalid hashes, headers, numbers, scope, duplicate observations or coordinates fail before replacing the published JSON. Missing values stay null and missing months produce chart gaps. Fetch/build scripts, shared contracts, UI/hook/CSS, navigation/i18n, converter/UI/navigation tests, optional browser-check catalogue counts and first-load chunk patterns, bilingual READMEs and harness handoff were updated.

Verification: baseline root build and 132 tests/13 files passed. Final npm test: 147 tests/15 files passed. Final root and GITHUB_PAGES=true production builds, retained-source byte-identical rebuild, node --check public/sw.js and git diff --check passed. Ran build/test commands directly in PowerShell instead of init.sh's Bash wrapper; they are its two checks. Independent review found no remaining actionable correctness issues.

Real browser verification used the final production preview under /taipei-crash-map/: 1440x900 desktop and 375x812 mobile, zh/en navigation, monthly Jan–Aug 2026 selection (8 matching rows/cards/chart), A3 2025 selection (1 row/71,734), camera Neihu precinct (17 rows/17 markers), pedestrian Neihu selection (33 rows/32 markers/1 unmapped), all-signal counts (398/390/8), empty search and no document horizontal overflow. Screenshots visually inspected in the browser tool; none added to Git. Replaced the native month picker after browser evidence showed displayed values without a state update; period dropdowns now pass both UI regression and actual browser verification. Disabled animated programmatic map fitting after a rapid-unmount Leaflet transition error in the earlier development edition; final rapid switching produced no new runtime errors. An intermediate preview used the wrong base configuration and another overlapped an ongoing build; final checks used the correctly configured, completed Pages build.

Limits: no remote deployment, physical-device installation or new offline/browser-engine claim. Existing service-worker demand caching applies; no new precache downloads or worker-policy change. Earlier unrelated progress entries are historical. The requested expansion is complete; broader pre-existing feat-004 integrity work remains tracked in progress. Next: review the local diff and publish through the existing GitHub Pages workflow when requested.

## 2026-11-03 — feat-005 deployment test timeout

Fixed the release blocker in Actions run https://github.com/LEO0331/taipei-crash-map/actions/runs/41398029839 (main `73019e4`). The build job failed before building because the deterministic Neihu audit test took 6.186 seconds against Vitest's default 5-second timeout. It validates and parses all six retained source files twice; this is an offline integration workload, not a failed audit assertion. Added explicit bounded 30-second timeouts to the two real-source Neihu tests, consistent with existing bus rebuild integration tests. All assertions remain active; no global timeout, workflow, dependencies, runtime or generated-data changes.

Baseline and final Git Bash `./init.sh` passed: root build and **127 tests / 13 files**. Final GitHub Pages build (`GITHUB_PAGES=true npm run build`) passed. Git Bash required execution outside the sandbox after the restricted launch failed. Desktop/mobile browser and preview checks were skipped because only test timeout configuration changed, with no runtime or base-path edits. Files: tests/trafficCongestionSources.test.ts, progress.md, feature_list.json, session-handoff.md. User authorized commit/push to repair deployment; next: check the newly triggered Pages run. Broader feat-005 remains in progress.

## 2026-11-02 — feat-005 complete first-load optimization and publication

User authorized commit/push plus priorities 3/4. Continued the same first-load scope using the preceding session's verified baseline rather than repeating baseline init.sh before edits. `DeferredDashboard` keeps chart code/rendering deferred until the dashboard is within 160px of the viewport; once loaded it stays mounted. Explicit Hotspot Analysis renders immediately, and browsers without IntersectionObserver load normally. The two secondary hooks now activate on first reported-violations/appraisal tab entry and retain in-flight requests, results and errors across tab switches. No dependencies or generated data edits. Priorities 1/2 from the preceding entry are included in the same final changeset.

Final verification: Git Bash `./init.sh` passed root build and **127 tests / 13 files**; Pages build, SW/browser-script syntax and diff checks passed. New viewport suite covers pending/intersecting/retained charts, explicit analysis, unsupported observer and cleanup; eight secondary-hook cases cover no startup requests, tab activation, rapid switches, retained data and failures. Real Pages Chromium 1440x800 and 375x800 checks passed: early tile requests while JSON held, stable map, **no Dashboard/BarChart code or secondary JSON at startup**, charts load on scroll, each secondary tab fetches exactly two JSON files once, direct analysis renders, zh/en and no overflow/page errors. This defers the 351.2KB raw shared chart chunk (plus dashboard/helper chunks) and 101,765 raw bytes of secondary JSON from a below-fold initial visit. This is request evidence, not a public-host latency benchmark. Desktop deferred/mobile analysis screenshots visually inspected. Worker-enabled fresh visit likewise made no chart/secondary/large-detail requests; controlled-visit offline demand cache and map reload passed. Physical-device installation, remote deployment and immediate first-install offline readiness remain unverified; external basemap tiles remain outside the worker cache. Sandbox temp/Git metadata/network limits required approved unrestricted checks.

Optional reproducible browser check: `PLAYWRIGHT_MODULE=<existing playwright path> FIRST_LOAD_BASE_URL=<production preview base> node scripts/checkFirstLoad.cjs`; screenshots/report go to ignored `.omx/first-load-browser`. Changed runtime: App, AccidentMap, DeferredDashboard, two secondary hooks, sw.js. Added four regression suites total and optional browser script; updated feature/progress/handoff. Old Civic Explorer PR #12 is merged in `96bccb4`; created `codex/map-first-load` from current origin/main (same source tree) for this work. User-authorized commit/push follows verification; no automatic merge/deployment. Broader feat-005 release hygiene remains in progress. Next: review the pushed branch and measure public cold mobile loading after deployment.

## 2026-11-02 — feat-005 first-load map improvements

Implemented the two recommended priorities as one first-load bugfix. `public/sw.js` now precaches only the app scope, manifest, accident summary and hotspots; the 48,377,599 bytes of crash-detail accident/party JSON are no longer installation downloads. Existing network-first data caching retains datasets after demand requests. Cache v4 replaces v3, so existing v3 cached resources are cleared on activation and must be revisited for offline availability. `src/App.tsx` mounts the crash basemap before data resolves and retains the same instance on success/error. Dashboard remains gated on successful data. `src/components/AccidentMap.tsx` hides the record badge until a valid count is available, avoiding a false zero while loading or on error. No dependencies or generated data changed. Smaller eager secondary-data/chart work remains a separate follow-up.

Verification: final Git Bash `./init.sh` passed (root production build, 114 tests / 11 files); GitHub Pages build, `node --check public/sw.js` and `git diff --check` passed. New `tests/firstLoad.test.tsx` and `tests/serviceWorker.test.ts` add eight regressions for deferred data, stable map state, localized loading/failure, dashboard gating, scoped precache, demand caching/offline fallback and v3 cleanup under root/Pages paths. Initial sandbox Bash/browser networking restrictions were resolved with approved execution outside the sandbox.

Real Chromium Pages production checks at 1440 and 375 px held initial map JSON responses: tile requests started before release (35/17 requests across each check), map identity survived release and zoom, hotspots appeared, Chinese/English controls worked, no page errors or horizontal overflow. Loading-desktop and loaded-mobile screenshots visually inspected. Fresh worker install cached exactly four essentials and made no raw-accident/crash-detail requests. A demand-fetched crash-detail summary remained readable offline; visited map reload succeeded after an online worker-controlled visit completed caching app assets. An initial offline attempt before that controlled visit timed out; immediate first-install offline readiness is not claimed. Basemap tiles remain external and are not cached by this worker. Browser script/screenshots/report stay ignored in `.omx/first-load-browser` (script `.omx/check-first-load.cjs`). No public-host timings, remote deployment, physical-device install or all-browser checks claimed.

Files: App.tsx, AccidentMap.tsx, sw.js, two regression suites, feature_list.json, progress.md and session-handoff.md. This scoped fix is complete; feat-005 stays in progress for broader release hygiene. Next: review/deploy these changes and measure a cold mobile visit on the public host; optionally defer below-fold charts and secondary-tab fetches separately.

## 2026-11-02 — feat-008 Civic Explorer

Single review [Draft PR #12](https://github.com/LEO0331/taipei-crash-map/pull/12), implementation `a1266fe`, open/unmerged; manual merge only. Main advanced with upstream-only undici lockfile fix `092b211` during implementation; synchronized it as `2c82386`, repeated clean install/init.sh/full audit. Final audit0 (initial1high dev finding resolved upstream). A preview child held the native build binding during reinstall; stopping that identified task process resolved the lock. Initial bundle baseline remains `b2253fe`; upstream's dev-only fix does not change app assets.

Implemented one navigation-only feature on `codex/civic-explorer`, based on fetched main `b2253fe`. Default crashMap/hotspots and all eight original tab IDs/direct buttons retained. Five bilingual SVG hubs, optional lazy Explorer, searchable/mobile list, native focus/keyboard/reset/back/map-return, reduced motion, failed-chunk return path. Current workspace remains mounted while exploring; reveal resize handles hidden orientation changes. MIT-attributed geometry/CSS adapted from real-estate Explorer and Portfolio v3.0.1. No dependencies or analytical/data/source/export/PWA configuration changes.

Baseline99tests/7files; final106tests/9files. Clean lock install, final Git Bash init.sh, root/Pages builds, diff check, protected-file diff and SW syntax passed. Real production Chromium1440/375: zh/en, no overflow/errors, search/selection/Enter/Escape/focus, map DOM/local state/cluster mode/filter preservation, hidden resize/zoom, on-demand research requests, failed chunk recovery, original SW scope and offline reload of visited Explorer. Root additionally tests district/time/year. Initial sandbox temp/network failures resolved via approved unrestricted execution. npm audit production0; full audit existing1high dev undici. No auto-fix or lock change.

Root entry JS including shared runtime423153→426062 bytes (+2909); consistent gzip126846→128497. Optional Explorer5562JS+4903CSS (gzip2385+1440). Full measurements, mapping, component attribution, desktop/mobile screenshots, acceptance/limits in [delivery](docs/civic-explorer-delivery.md). Changed files: App.tsx/styles.css, new components/CivicExplorer.{tsx,css}, utils/explorer.ts, two regression test files, optional scripts/checkCivicExplorer.cjs, delivery/evidence/images, feature/progress/handoff. Status PASS_WITH_LIMITATIONS: remote deployment and physical install/other browsers not run; existing dev audit issue. Next step: review the single Draft PR and merge manually; never auto-merge.

## 2026-10-22 — feat-007 Policy #5 delivery

Review PR: https://github.com/LEO0331/taipei-crash-map/pull/9 — open, not merged. Implementation commit8a619fd. All430 staged original/reference/public artifact byte hashes matched before publication. GitHub connector creation returned403; the authorized signed-in browser created the single PR successfully. No automatic merge.

Resumed the interrupted bus feature on `codex/bus-network-service`, based on latest fetched main `5443ee5815deac968c228fd46954ec148c8e09ed` (PR #7/#8 merged). No Portfolio or dependency changes. Source feasibility was recorded before analytical implementation. [Complete delivery and 18-item acceptance matrix](docs/bus-service-delivery.md), [MVP](docs/bus-service-decision-mvp.zh-TW.md), [methodology](docs/bus-service-methodology.md), [source audit](docs/bus-service-source-audit.md) and [TDX/catalogue supplement](docs/bus-service-access-notes.md) record the final evidence.

Implemented an independent bilingual lazy tab, bounded source fetch/audit/build, immutable atomic manifests, strict byte/schema/source validation, native main/variant/operator/stop/direction resolution, preserved loop occurrences, selected-route point map, raw plus parsed published schedule evidence, quality tiers/capacity/balancing/sensitivity and safe JSON/CSV briefings. Keep historical performance and direction-specific timetable comparison disabled. Simplifications: reuse existing tabs, appUrl, Leaflet and dependencies; heavy joins stay offline; route detail is loaded only on selection, cache is bounded, map shows at most140 occurrences. Scenario changes preserve the selected map view. Existing accident, Neihu and service-worker domain code remains unchanged.

Actual retained edition `pto-bus-0b70f80504e5b952`: eight official production gzip files, 5,586,935 bytes, acquired2026-10-21T07:08:14.272Z–07:08:16.679Z. Raw800 Route rows become416 main routes/731 variants/773 distinct operator associations;27 identical association duplicates remain traceable. Stop posts28,826, locations5,376, raw path occurrences43,447;212 unresolved variant references retained in quality report. 1,241 quality candidates, tiers A163/B927/C151. Capacity5 gaps/balanced represent2/5 main routes; capacity10 represents5/10; unlimited identical set1241 across416. Broader inclusion adds0 in this actual edition. Published-direction and historical candidate eligibility0; missing history never means zero service.

Verification: npm ci passed (existing audit2 moderate vulnerabilities, no lock changes); full npm test and final Git Bash init.sh passed **99 tests /7 files**; root and GitHub Pages builds passed; Pages bus+Neihu integration **11/11** passed; node--check public/sw.js and whitespace checks passed. Scoped fetch validated retained inputs rather than fetching a new edition. Audit/build passed; two rebuilds gave identical manifestSHA256 `00c1f33198ef811a46bddc784119063b2ce3174c5dbe3224ba0b662098d02b7b`. Independent review caught malformed sequence input reaching publication; now rejected before replacing the last-good manifest. All reviewed P1/P2 issues resolved.

Production `/taipei-crash-map/` browser: existing accident summary167,550 and Neihu58 preserved; bus Chinese/English, selected route10132 outbound37 points and32 variant schedules, capacity controls and real balanced10 JSON/CSV verified. Download retained10 candidates/10 main routes/8 source hashes/evidence edition/historyfalse; console error log empty. Desktop width/scroll1265/1265; mobile375/375. Intentional screenshots in docs/images/bus-service-*.jpg. Parsed Sunday05:10→22:20 displayed beside raw0510/2220 without claiming actual execution or verified headway bounds.

Payload/performance: manifest83,384 +snapshot563,601bytes only after bus tab;416 selected-route details, referenced total28,239,649bytes+manifest. JS45.43kB/16.27kB gzip; CSS2.98kB/1.02kB gzip. Local balanced1241-candidate scenario10,000iterations mean0.3622ms. Local HTTP read/parse manifest32.8ms, snapshot11.2ms, route10132 4.4ms; not public-host guarantees. Git attributes preserve both raw and public integrity-pinned bytes across operating systems.

Remaining limits: cross-border network without district/population allocation, 212 unresolved variant references, timetable direction/calendar/holiday applicability and geometry age not fully accepted, no authenticated actual-event history or expected-executed denominator. Full physical-device PWA/offline lifecycle and all legacy controls were not manually replayed. This is inventory/documentation decision support, not verified service coverage or reliability. Next: publish one reviewable PR against main, never auto-merge; source traceability and limitations are candidate inputs for future Case Study007, which is not modified here.

## 2026-10-21 — PR #7 attachment acceptance follow-up

Compared the follow-up attachment with the implementation. Added the missing 18-section `docs/neihu-congestion-decision-mvp.zh-TW.md`, `docs/neihu-congestion-methodology.md`, and `docs/neihu-congestion-delivery.md`; the existing source audit now links them. Retained desktop/mobile screenshots intentionally under `docs/images/` for PR evidence. README files, feature evidence and handoff link the complete report; all historical entries remain intact.

Corrected the briefing's geographic scope sentence: the prior phrase "verified connecting corridors" overstated the research inventory, whose 58 device scopes are unverified. New JSON/CSV wording preserves that uncertainty; added a regression. No other runtime changes, dependencies, Portfolio edits or generated-data edits. Reused existing data/types/scenario functions rather than adding abstractions.

Actual recheck: npm ci passed (same existing 8 audit vulnerabilities); baseline harness 65 tests passed; after the regression, npm test and final Git Bash init.sh passed **66 tests / 4 files**. Root and GitHub Pages builds passed, Pages-base integration 5/5 passed, service-worker syntax and whitespace checks passed. Scoped fetch reused its checkpoint; audit and two builds passed, same snapshot SHA256. No new live feed acquisition claimed, and convert:accidents was not run.

Actual counts: 58 research devices, 31 distinct static LinkIDs, 27 unresolved mappings; quality eligible 58 (27 urgent/31 review), performance eligible 0. Quality capacity 5 selects VQ6WK40, VQKWL40, VRHT660, VSKTL00, V6140C0 across 3 corridors. Capacity 10 adds V6151C0, V6171C0, VPBTD70, VQRTE00, VNUNJ20 across 5 corridors. All selected directions/links unresolved; these are evidence-quality tasks, not slowdown grades. Accepted observation period and completeness remain unknown.

Production `/taipei-crash-map/` browser recheck: existing map summary 167,550 records; Chinese readiness and English mobile capacity-10 result; desktop width/scroll 1265/1265 and mobile 375/375; real JSON/CSV downloads retained six hashes, 10 selected/58 eligible, false performance availability and corrected geographic text. Snapshot 120,789 bytes; latest lazy JS gzip 17.49 kB. Remeasured local Node quality scenario 10,000 iterations mean 0.0105 ms; one local production snapshot read/parse 34.1 ms. These are local observations, not public-host guarantees.

Limitations remain documented: no qualified history, verified geographic boundary, accepted operational units/cadence, travel pairing or holiday calendar. Full physical-device PWA/offline lifecycle and manual navigation of all large legacy dashboards were not repeated; their code is unchanged. The [delivery report](docs/neihu-congestion-delivery.md) maps all 22 acceptance items to actual evidence and gated outcomes. Continue with review of the same open PR #7; do not merge automatically.

## 2026-10-21 — feat-006 Neihu Congestion Decision Support

Review PR: https://github.com/LEO0331/taipei-crash-map/pull/7 (open, not merged). Added `.gitattributes` to preserve original traffic-source bytes; all six staged Git blobs match manifest SHA256. Real production CSV download also passed. Git worktree was clean after the implementation commit.

Implemented on `codex/neihu-congestion-decision-support`. Source feasibility selects **readiness mode**. Six retained official payloads (1.71 MB) generate a 120,789-byte public snapshot: 58 research devices across seven named corridors. All study boundaries remain unverified; 31 devices have a single official link/direction and 27 preserve ambiguous mapping as unknown. No synthetic or operational observation rows are published. VD source B is stale (2024-11-14), lacks timezone/direction continuity, and excludes 2,195 lane records. Road speed is one unverified snapshot; travel-time/pairing feeds are empty/stale; authenticated TDX history was not acquired.

Changed files: App/i18n/styles navigation integration; new congestion dashboard, point map, scoped CSS and cached lazy hook; traffic types and two pure utility modules; four bounded source scripts; six retained payloads plus manifest; three public JSON files; three new test suites; source audit/plan; bilingual README, package scripts, feature tracking and handoff.

Simplifications: reuse tabs, lazy loading, Leaflet, static hosting and existing dependencies. Publish one compact readiness payload and keep history aggregation offline. Separate quality and performance objectives, use null for unknown coverage, preserve empty performance populations, and exclude ambiguous joins. Legacy accident conversion and service worker are unchanged.

Verification:

- `npm ci` passed without dependency/lockfile changes. Initial/final `./init.sh` passed using installed Git Bash (default WSL Bash denied). Final **65 tests / 4 files**, TypeScript and Vite build passed.
- `GITHUB_PAGES=true npm run build` passed; lazy module 51.80 kB / 17.44 kB gzip and CSS 3.38 kB / 1.04 kB gzip. Base-path integration tests passed.
- Scoped fetch reused retained acquisition; audit/build passed. Two rebuilds produced identical snapshot SHA256 `e54b852d17388683eddc16b46c930178451df4af78a4802663eaef579ccf3441`.
- `node --check public/sw.js` and `git diff --check` passed. No lint script exists; `tsc -b` supplies static type checking.
- Real desktop document width/scroll width 1265/1265 px (panel 1209), mobile 375/375 px (panel 355). Fixed inherited desktop double-column layout. Bilingual labels, corridor filters, quality capacity 5/10, disabled historical strategies and real JSON download verified. Download retained six hashes, snapshot identity, 10 selected candidates and unavailable performance.
- Independent review fixed publication validation, off-peak completeness sensitivity and HTTP-date Retry-After handling; no P1 findings.
- Local Node benchmark: 58-candidate quality scenario, 10,000 iterations, mean 0.0104 ms. One local production snapshot HTTP read: 37.5 ms, HTTP 200 under `/taipei-crash-map/data/neihu-congestion/snapshot.json`. These are local measurements, not public hosting targets.

Risks: no qualifying history, verified study boundary, holiday calendar, accepted flow/occupancy semantics or travel-time pairing. Future history requires fresh source review. Existing npm audit reports 8 vulnerabilities (3 moderate, 5 high); no dependency updates included. Existing PWA precache still includes large crash-detail files; no new eager precache entry. Large legacy crash-factor records were not re-downloaded. Screenshots and visual verdict are outside Git. Next: review one feature PR, without automatic merge.

## Current State

**Last Updated:** 2026-10-22 Asia/Taipei
**Active Feature:** feat-007 — complete, PR #9 awaiting review. PR #7/#8 are merged; older sections below retain historical session context.

## Status

### What's Done

- [x] Created the minimal harness artifacts with the harness-creator script.
- [x] Customized `AGENTS.md` for the Vite/React/Leaflet/PWA app.
- [x] Replaced placeholder feature entries with project-specific feature state.
- [x] Preserved existing source changes in `src/App.tsx` and `src/styles.css`.
- [x] Ran `./init.sh`; build and tests passed.
- [x] Completed whole-project code review and fixed concrete findings.
- [x] Changed the service worker to network-first for navigation/data requests and cache-first for static assets.
- [x] Fixed nearby geolocation radius persistence, error/status feedback, and marker clearing.
- [x] Added explicit `noopener noreferrer` to external Google Maps links.
- [x] Added `aria-pressed` to language, map mode, and year toggle buttons.
- [x] Ran whole-project anti-slop cleanup pass.
- [x] Removed non-null assertions from accident filtering/hour aggregation.
- [x] Simplified dashboard lazy-load fallback markup.
- [x] Normalized translation file indentation.
- [x] Replaced root DOM non-null assertion with an explicit startup error.
- [x] Added a regression test for malformed out-of-range accident hours.
- [x] Added compact `heatmap-points.json` first-load dataset.
- [x] Changed initial app data loading to fetch summary, hotspots, and heatmap points before full accident records.
- [x] Lazy-loads full `accidents.json` only for cluster mode, search/nearby filters, or dashboard visibility.
- [x] Updated service worker precache to use compact heatmap data instead of full raw accidents.
- [x] Added tests for compact heatmap point building, filtering, and tuple dataset encoding.
- [x] Restored dashboard column sizing after lazy loader wrapper made it appear too narrow.
- [x] Removed heatmap mode, heatmap data generation, and heatmap-only assets.
- [x] Changed default map mode to high-frequency hotspots.
- [x] Stopped dashboard from auto-fetching the full raw accident file on first entry.
- [x] Dashboard now renders initial cards/charts from `accident-summary.json` and hotspots.
- [x] Added offline fetch and conversion scripts for `臺北市死傷交通事故資料`.
- [x] Added `CrashDetailPartyRecord` and deduplicated `CrashDetailAccidentRecord` contracts.
- [x] Generated crash-detail static JSON from Taipei Open Data sample resource `83d6d29c-6801-41a2-95c6-47d551646db3`.
- [x] Added `事故特徵` / `Crash Factors` app tab with aggregate crash detail filters, summary cards, and charts.
- [x] Kept involved-party fields aggregated; no person-level detail is shown in map popups.

### What's In Progress

- [ ] Prepare commit or continue with the next feature.
  - Details: Current heatmap-removal and crash-detail dataset changes are uncommitted.
  - Blockers: None.

### What's Next

1. Review the first-load data diff.
2. Decide whether to commit this separately from cleanup/review work.
3. Continue with the next unfinished feature in `feature_list.json`.

## Blockers / Risks

- [ ] Generated data conversion is not part of the default harness check because it depends on CSV files in `/Users/Leo/Downloads`.
- [ ] Crash-detail public JSON generated from the sample API resource is large: party records ~28 MB and accident records ~19 MB before HTTP compression.
- [ ] UI changes still need browser checks when layout, map, or PWA behavior changes.
- [ ] Crash-detail source data contains official coded values for several factor fields (for example `車種`, `天候`, and `道路類別`) but this repository has no codebook. The localization audit preserves those raw values instead of guessing Chinese descriptions.

## Decisions Made

- **Use `AGENTS.md` as the root instruction file**: Codex and similar coding agents discover it automatically.
- **Keep `./init.sh` focused on build and tests**: These are deterministic and available from the repo without external source CSVs.
- **Track one active feature at a time**: The repo is small enough that heavier multi-agent ownership boundaries would add noise.

## Files Modified This Session

- `AGENTS.md` - Root agent startup and working rules.
- `feature_list.json` - Project-specific feature state.
- `progress.md` - Current status and evidence log.
- `session-handoff.md` - Restartable handoff template/status.
- `init.sh` - Standard verification script.

Existing uncommitted source files before harness work:

- `src/App.tsx` - Lazy-loaded dashboard implementation.
- `src/styles.css` - Responsive layout, heatmap, sticky-filter, and dashboard placeholder styling.

## Evidence of Completion

- [x] Harness verification: `./init.sh` passed on 2026-06-12 17:16 CST.
- [x] Build: `npm run build` succeeded; emitted separate dashboard chunk `Dashboard--FgZ2qW_.js`.
- [x] Tests: `npm test` passed 1 test file / 8 tests.
- [x] Code-review verification: `node --check public/sw.js`, `npm audit --audit-level=high`, `./init.sh`, and Playwright desktop/mobile smoke checks passed on 2026-06-12.
- [x] Cleanup verification: `npm test` after each cleanup pass; final `./init.sh`, `node --check public/sw.js`, and `npm audit --audit-level=high` passed on 2026-06-15.
- [x] First-load data verification: `./init.sh`, `node --check public/sw.js`, `npm audit --audit-level=high`, and Playwright network smoke checks passed on 2026-06-15. Initial data requests included `heatmap-points.json`, `accident-hotspots.json`, and `accident-summary.json`; `accidents.json` loaded only after switching to cluster mode.
- [x] Dashboard layout verification: `npm test`, `npm run build`, and Playwright desktop measurement passed on 2026-06-15. Map, dashboard slot, and dashboard all measured 994px wide at 1440px viewport.
- [x] Heatmap removal verification: `npm test`, `npm run build`, `node --check public/sw.js`, and Playwright smoke check passed on 2026-06-16. Initial map buttons are `高頻事故地點` and `群聚點位`; dashboard has no `Failed to fetch`; initial data requests are only `accident-summary.json` and `accident-hotspots.json`.
- [x] Crash-detail fetch verification: `npm run fetch:crash-details` passed on 2026-06-16; saved 23 pages / 22,762 rows from resource `83d6d29c-6801-41a2-95c6-47d551646db3` into `data/raw/crash-details`.
- [x] Crash-detail conversion verification: `npm run convert:crash-details` passed on 2026-06-16; converted 22,762 party rows, deduplicated 22,762 accident records, reported 0 missing coordinates and 2 coordinate outliers.
- [x] Crash-detail test/build verification: `npm test` passed 1 file / 14 tests and `npm run build` passed on 2026-06-16.
- [x] Crash Factors browser smoke: desktop and mobile checks passed on 2026-06-16. Tabs render as `事故地圖`, `熱點分析`, `事故特徵`, `資料說明`; first entry has no `Failed to fetch`; no horizontal overflow; Crash Factors loads 22,762 accident and 22,762 involved-party records.
- [x] Map basemap watermark fix: replaced the CARTO tile URL with keyless OpenStreetMap tiles and retained contributor attribution on 2026-08-31. `npm test` passed 18 tests, `npm run build` passed, and `git diff --check` passed. Browser smoke was skipped because the local Vite server could not start under the environment execution restriction.
- [x] Chinese localization audit: translated remaining visible/accessibility labels, loading and empty states, data-load errors, map attribution, chart count tooltips, missing-value fallbacks, and localized reconsideration search terms on 2026-08-31. `npm test` passed 18 tests, `npm run build` passed, and source scans found no remaining known hardcoded English UI labels. Browser smoke remains unavailable because the local Vite server could not start under the environment execution restriction.
- [x] Project-wide filtering audit: main accident filters now trigger detailed-record loading, rebuild filtered hotspot aggregates, and preserve empty results; violation-report filters now recalculate cards and charts as well as the table. Added shared violation filtering/summary regression coverage. `npm test` passed 19 tests, `npm run build` passed, and `git diff --check` passed on 2026-08-31. Browser smoke remains unavailable because the local Vite server could not start under the environment execution restriction.
- [x] Hero summary-card overflow fix: constrained hero stat cells and made large numeric values responsive with an overflow guard so Records/A1/A2 stay inside the top-right card. `npm test` passed 19 tests, `npm run build` passed, and `git diff --check` passed on 2026-08-31. Live browser rendering remains unavailable because the local Vite server could not start under the environment execution restriction.
- [x] Disclaimer placement fix: removed the long data disclaimer from the top of the `事故地圖` and `熱點分析` control deck and moved it into the footer for those tabs only; Data Notes retains its in-page copy without duplication. `npm test` passed 19 tests and `npm run build` passed on 2026-08-31.
- [x] Section-heading alignment fix: grouped eyebrow and title elements so `趨勢儀表板` and other dashboard titles remain left-aligned like the appraisal reconsideration module. `npm test` passed 19 tests, `npm run build` passed, and `git diff --check` passed on 2026-08-31.
- [x] Hero summary cleanup: removed the Records/A1/A2 metrics and unused stat styles from the top-right card, leaving only the language switcher. `npm test` passed 19 tests, `npm run build` passed, and `git diff --check` passed on 2026-08-31.

## Notes for Next Session

- Split project-facing documentation into an English `README.md` and Traditional Chinese `README-zh.md` on 2026-08-13. Both include reciprocal links and aligned sections for scope, decision limits, data conversion, development, verification, and deployment.

- Added `dashboard-decision-insights-and-technical-notes.md` on 2026-08-13 after a whole-project customer/technical review. It records decision boundaries, customer workflow, data-governance checklist, and prioritised follow-ups for cache size, dashboard controls, lazy loading, freshness, tests, and public-data minimisation.

- Added the separate `Traffic Accident Appraisal Reconsiderations` module on 2026-08-13. It converts the official 12-field monthly CSV from ROC year/month to local static records plus metadata, preserves raw values, and uses no map layer. Verification: `npm run data:convert:appraisal-reconsiderations`, `npm run build`, and `npm test` passed (16 tests).

Start by reading `AGENTS.md`, then check `feature_list.json` and this progress log. The current uncommitted diff removes heatmap mode, keeps the existing hotspot map as default, adds the second crash-detail dataset pipeline, and adds the lazy `事故特徵` / `Crash Factors` tab.

## 2026-11-02 — Seven-repository audit: cache ownership isolation

Audited fetched origin/main b88101ab in a separate worktree; original codex/map-first-load checkout remains clean and unchanged. Confirmed P2: service-worker activation deleted every other cache on the origin, including sibling GitHub Pages applications. A real-worker VM reproduced deletion of portfolio-v1 and taipei-safety-map-v1. Extended the existing root/Pages regression fixture: two activation cases failed before the correction, then passed after restricting deletion to taipei-crash-map-* caches.

Verification: locked npm ci; full 127 tests / 13 files; root and GitHub Pages production builds; node --check public/sw.js; git diff --check passed. npm audit reported zero vulnerabilities. Real Chromium Pages 1440/375 first-load, language/navigation, lazy secondary data, no overflow/page errors and visited offline map/demand cache checks passed. Separate real Chromium activation preserved portfolio-v1 and taipei-safety-map-v1, removed crash v3, retained v4. Raw/public datasets, conversion and analytical source, dependencies and lockfile unchanged. Initial sandbox DNS/native execution and incorrect preview base attempts were retried with successful final evidence. Logs and screenshots are outside the repo in D:/Practice/audit-results/taipei-crash-map. No deployment, physical-device installation or other-browser claim. Next: review the isolated Draft PR; manual merge only.

## 2026-11-02 — Publication handoff refresh after merged audit fix

Verified fetched main141ff8c includes merged PR14 (cache isolation), PR13 (first-load) and PR12 (Explorer). Added an authoritative current-status section above retained historical handoffs so old open/review instructions no longer masquerade as current work. This new documentation branch is the review candidate; merge does not imply deployment. No runtime/data/dependency change. Fresh 127tests/13files, Pages production build and audit0 passed. Pages output entry418.22kB/126.61kB gzip, shared chart351.20kB/103.78kB gzip; existing viewport/tab laziness remains appropriate. No speculative bundle rewrite: measure public cold mobile behavior before further optimization. Follow-up artifacts live outside Git under D:/Practice/audit-results/publish-followup/taipei-crash-map.

## 2026-11-03 — feat-005 distributed software notices

From refreshed mainc664b911 (external timeout/cache fixes already included), created isolated codex/distribute-runtime-notices. Corrected the verified distribution notice gap without changing analytics/data/dependencies. Prebuild now emits THIRD_PARTY_NOTICES.txt and JSON inventory into public/dist; Footer links the text under both deployment bases. Exact installed license bytes retained for50 non-development lock entries, plus13 embedded Victory vendor texts and explicit copied/version-pinned supplemental notices:64 sections,total98834bytes. Full react-leaflet/core Hippocratic2.1 terms are included; leaflet.heat missing SPDX is not guessed; wrapperVictory37.3.6 MIT text omitted from npm package retained from official version-tag LICENSE.txt. Portfolio/LeoChen full copied MIT notice retained. This is notice preservation, not legal compatibility or compliance certification.

Verification:locked npm ci;127tests/13files;final root/Pages production builds with prebuild execution;audit0;exact source byte/hash inclusion and public/dist identity across64 notices;git diff whitespace and source/data/dependency/workflow integrity passed. Real Chromium1440/390 Pages footer link navigated to text containing Hippocratic/LeoChen/Leaflet.markercluster/Formidable notices with no page exceptions; mobile footer screenshot visually inspected. No new dependencies/generated datasets/cache-policy or analytical changes. Evidence outside Git D:/Practice/audit-results/closure-fixes/taipei-crash-map. Earlier closure deployment failure is historical; no cache/timeout fix duplicated. User requested commit/push only; no PR/merge/deployment for this branch. Next:review notice distribution branch; separately authorize publication. Physical devices,other browser engines and legal conclusions remain unverified.

## 2026-11-13 — Security audit of main at c664b91

Audit completed. This entry is the only tracked edit. Findings and proposed follow-up:

- Medium — `.github/workflows/deploy.yml` grants Pages write and OIDC token permissions to the build job. Scope them to the deploy job and pin the existing action releases to verified commit SHAs. Preserve the existing push and deployment triggers.
- Medium — The Pages build contains 22,762 party-level crash records. Precise accident time and location can be linked to attributes such as exact age, occupation and injury details. Project the browser payload onto the fields used by existing filters and charts. Git already tracks the underlying data, and the accident join key retains precise event information, so field minimization has limited effect on linkage.
- Low — `public/sw.js` looks up responses across all origin caches and handles same-origin asset requests outside the Pages app path. Restrict reads to the app cache and handled paths to the app base, then check offline navigation and lazy data under both supported bases.
- Low — The Pages artifact includes a crash conversion report with absolute local directory paths. Use relative paths or keep that diagnostic report out of the deployment artifact.
- Low — Nearby lookup centers the map on the user's location. OpenStreetMap receives tile requests for the resulting viewport, which reveal the approximate area viewed. Disclose this in the existing bilingual help text if updating the privacy notice.

Verification passed for root and Pages builds, all 127 tests across 13 files, service-worker syntax, and the npm registry audit (zero reported advisories). Reviewed the generated Pages artifact and scanned tracked files and locally available history for common credential signatures. No matching credential signatures were found. Ran the build and test steps directly in PowerShell. Live response headers, GitHub repository settings and device/browser behavior were outside this audit. Start with the workflow permission and action pinning changes in one workflow-only commit if applying fixes.

## 2026-11-13 — feat-005 security audit fixes

Applied all five audit fixes in one change on top of main c95f180. The Pages workflow separates build and deployment permissions, disables persisted checkout credentials and pins five direct Actions. The crash-detail converter publishes only fields needed for dashboard analysis and writes relative report paths. The bilingual nearby notice describes third-party tile requests. Service worker v5 reads its own cache, bypasses out-of-scope URLs and replaces old crash-map caches after successful installation.

Verification passed for root and Pages builds (including the upstream notice generation), 132 tests across 13 files, worker syntax and Git whitespace. Regenerated 22,762 party rows with the same analysis inputs and aggregates. The party payload decreased from 28.88 MB to 7.27 MB, and the accident-level JSON was byte-identical. Chromium at 1440 and 375 pixels verified bilingual disclosure, geolocation with stubbed tiles, age filtering, no horizontal overflow and offline map reload and party data after a controlled visit. Git history and accident join keys still support record linkage. Next step is to verify the Pages workflow triggered by the push.
