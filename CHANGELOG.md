# Changelog

## Unreleased

### Fixed
- The Prediction screen showed the same hard-coded text ("critical levels by month 4") for any input. It is now a **Trend projection**: a least-squares line through the selected station's real readings, extended 6 readings ahead, with R² and a clear "baseline, not a forecast" note.
- The Dashboard showed invented numbers (156 stations, 12 critical alerts) and mock stations. It now lists the bundled stations with their latest level and trend, and no safe/critical labels (there is no validated threshold to judge by).
- Download produced only an alert. It now exports a CSV of one or all stations.

### Added
- `src/lib/stations.ts` (validation, statistics, linear trend, CSV) with 11 Vitest tests; `useStations` hook; `docs/DATA.md` documenting what is unknown about the data; CI (tests + build); `package-lock.json`.
