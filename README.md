# Taipei Traffic Accident Hotspot Map

**English** · [繁體中文](README-zh.md)

A mobile-first Vite + React dashboard for exploring historical Taipei traffic-accident public data. It uses Leaflet, Recharts, local static JSON, and a PWA-ready app shell; it does not call the Taipei Open Data API at runtime.

## What it provides

- Historical A1/A2 crash points and aggregated intersection hotspots.
- Time, district, crash-type, and location-text filtering, plus optional nearby-record lookup.
- Aggregate crash-factor charts and a citywide annual top-five reported-violation view.
- A separate monthly Traffic Accident Appraisal Reconsiderations module, including procedural counts and A1/A2/A3 composition.
- Traditional Chinese as the default UI, with an English toggle and responsive/PWA support.

## Decision boundary

This is a descriptive exploration tool. Historical counts are not exposure-adjusted risk measures and do not establish causation, fault, legal merit, appraisal quality, enforcement performance, or road safety.

The crash, crash-detail, reported-violation, and appraisal-reconsideration datasets have different units and coverage. Do not merge or ratio them without official-compatible definitions and periods. The reconsideration module is procedural aggregate data only; it is not a case lookup or legal-success measure.

Read the customer-facing recommendations and implementation risks in [Dashboard decision insights and technical notes](dashboard-decision-insights-and-technical-notes.md).

## Data conversion

Browser-facing datasets are generated local files under `public/data/`; raw inputs belong under `data/raw/`.

- `npm run convert:accidents` — main accident locations and hotspots.
- `npm run fetch:crash-details` and `npm run convert:crash-details` — fatal/injury crash-detail aggregates.
- `npm run data:fetch:reported-violations` and `npm run data:convert:reported-violations` — annual reported-violation statistics.
- `npm run data:convert:appraisal-reconsiderations` — monthly appraisal reconsiderations.

The reconsideration source uses ROC `年/月` values (for example, `106年1月`). Its converter preserves raw fields and creates a sortable Gregorian `YYYY-MM` period using ROC year + 1911. Counts and source A1/A2/A3 percentages remain separate.

## Neihu corridor review

Read the [Traditional Chinese MVP](docs/neihu-congestion-decision-mvp.zh-TW.md), [methodology](docs/neihu-congestion-methodology.md), and [delivery/acceptance report](docs/neihu-congestion-delivery.md) for the complete PR #7 evidence, actual capacity examples, screenshots and limitations.

The separate **Neihu Congestion Decision Support** tab reviews official traffic instrumentation and evidence quality. Its source feasibility gate is documented in [the source audit](docs/neihu-congestion-source-audit.md), with the implementation boundary in [the plan](docs/neihu-congestion-implementation-plan.md).

The initial edition is a readiness pilot: the accessible dynamic VD file is stale and lacks an explicit timezone, and comparable historical coverage has not been verified. It therefore publishes no recurring-congestion ranking. Quality review slots are investigations of evidence gaps, not engineering interventions. Missing coverage never means uncongested roads. Point-detector speeds are not corridor travel times; accident counts never influence this module's rankings.

Acquisition is an explicit offline command, never a visitor-triggered API request. Retained official bytes and SHA256 provenance support repeatable generation; synthetic fixtures are test-only. JSON and formula-safe CSV briefings retain unavailable indicators and exclusions. Historical performance mode must remain gated until independently verified comparable observations exist. No TDX credentials belong in browser assets or Git.

Run `npm run data:fetch:neihu-traffic` to reuse the retained edition (`-- --refresh` explicitly acquires a new bounded edition), `npm run data:audit:neihu-traffic` to validate hashes and source health, then `npm run data:build:neihu-traffic` to regenerate compact public artifacts. A failed source validation preserves the last published snapshot. See the audit for unsupported historical services and geographic-boundary limitations.

## Bus network and published-service review

The independent **Bus Network & Service** tab inventories official Taipei PTO routes, variants, direction-specific stop occurrences and published-service documents. Evidence-gap and balanced-route scenarios allocate investigation capacity; they do not rate service shortage, demand, equity or passenger harm. Published timetables without direction remain at variant level. Actual historical reliability is unavailable until operational source and completeness gates pass.

The browser loads the bus index only on tab entry, then selected-route detail on demand. Use `npm run data:fetch:bus-service` to reuse the retained acquisition, `npm run data:audit:bus-service` to validate it, and `npm run data:build:bus-service` to rebuild. Explicit `-- --refresh` on fetch acquires a new bounded edition. No credentials or live vehicle requests are sent by visitors, and no dependencies were added.

Read the [Traditional Chinese MVP](docs/bus-service-decision-mvp.zh-TW.md), [source audit](docs/bus-service-source-audit.md), [methodology](docs/bus-service-methodology.md) and [delivery evidence](docs/bus-service-delivery.md) for source counts, eligibility, actual scenario examples, screenshots and verification limits.

## Road Safety & Facilities

The bilingual **Road Safety & Facilities** tab presents four independent official datasets: monthly traffic accidents, annual A3 property-damage accident counts, fixed speed cameras, and pedestrian-exclusive signal phases. Charts and tables use the same selected period; facility maps and tables use the same district/search selection. Source links, acquisition dates and actual coverage are shown per dataset. The original A1/A2 map retains its own 2019–2025 coverage.

Use `npm run data:fetch:road-safety` to acquire official source bytes and provenance, then `npm run data:build:road-safety` to validate and regenerate `public/data/road-safety.json` from retained inputs. No visitor-triggered government API calls are made; this compact file loads on first entry to the new tab and is cached for subsequent visits. Source validation failures preserve the last published edition.

A3 includes settled cases and has no point geometry. Monthly rates retain the official per-10,000-vehicles definition and missing values remain unavailable. Facility inventories describe their source edition, not historical installation status, crash causes or intervention effectiveness. Raw location and operational text is retained as published.

## Local development

Requirements: a supported Node.js LTS release and npm.

- `npm ci` installs locked dependencies.
- `npm run dev` starts Vite.
- `npm run build`, `npm test`, and `git diff --check` are the release checks.
- `./init.sh` runs build and test checks in Bash-capable environments.

For a conversion-contract change, also run the matching converter and inspect its generated metadata/report.

## Deployment

Deploy the `dist/` directory generated by `npm run build`. The included GitHub Actions workflow builds with `GITHUB_PAGES=true`, using `/taipei-crash-map/` as the base path.

## Project layout

`src/` contains the React app; `scripts/` contains fetchers/converters; `data/raw/` contains source snapshots; `public/data/` contains generated browser datasets; and `tests/` contains utility and conversion-contract tests.

## Software notices

`npm run build` regenerates `public/THIRD_PARTY_NOTICES.txt` and its JSON
source/version/SHA256 inventory from exact installed license texts. Vite copies
both to `dist/`; the bilingual footer link respects the root or Pages base path.
The inventory conservatively includes the full non-development lockfile closure,
including type-only or unused packages, and retained copied/embedded notices.
It includes Hippocratic-2.1, MIT, ISC, BSD and composite declarations; it does not
certify license compatibility or permitted uses. See
[supplemental provenance](scripts/license-sources/README.md) for the version-pinned
upstream Victory wrapper text omitted from its installed package and the copied
Civic Explorer MIT notice. Missing texts or installed-version drift fail the build
before publication. Dataset terms and basemap attribution are separate.
