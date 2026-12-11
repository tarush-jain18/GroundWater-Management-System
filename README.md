# Groundwater Management System — Monitoring App (Frontend Prototype)

A mobile-first web app prototype for monitoring India's groundwater levels from DWLR (Digital Water Level Recorder) stations. Built for **Smart India Hackathon 2025** as the front end of a groundwater monitoring and prediction system.

The UI was designed in Figma and exported to React. The dashboard, trend projection and download screens use the bundled station data; the map and history screens are still placeholders.

## Screens

| Screen | What it shows |
|---|---|
| **Login / Sign-up** | Account access |
| **Dashboard** | Station, state and installed counts; every station's latest level and trend, from the bundled data |
| **Map** | Placeholder map with pins and a legend (not yet wired to the data) |
| **Historical Data** | Placeholder (the data has no dates yet; see docs/DATA.md) |
| **Trend projection** | Straight-line (least-squares) trend for the chosen station, extended 6 readings ahead, with R². A transparent baseline, not a forecast model |
| **Download** | CSV export of one or all stations' readings |

Navigation is via a bottom tab bar, like a native mobile app.

## Sample data

`public/station_data_final.json` contains 20 stations (one per state, from Andhra Pradesh to West Bengal) with agency, district, tahsil, coordinates, station type/status and a 60-point groundwater-level series. Its source, units and reading interval are **not documented**. See [docs/DATA.md](docs/DATA.md) before drawing conclusions from it.

## Tech stack

React 18 · TypeScript · Vite 6 · Tailwind CSS · shadcn/ui (Radix UI) · Recharts · lucide-react

## Getting started

```bash
git clone https://github.com/tarush-jain18/GroundWater-Management-System.git
cd GroundWater-Management-System
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm test           # unit tests (Vitest)
```

## Project structure

```
src/
├── App.tsx                      # screen routing + bottom navigation
├── components/
│   ├── screens/                 # auth, dashboard, map, historical, prediction, download
│   ├── ui/                      # shadcn/ui components
│   └── map-pin, station-info-card, summary-card, …
└── styles/
public/station_data_final.json   # sample DWLR station data
```

## Tests

`npm test` runs 11 Vitest tests for `src/lib/stations.ts`: validation of the bundled file and of bad records, summary statistics, the least-squares fit checked against hand-computed values, edge cases (flat, too-short series), projection and CSV escaping. GitHub Actions runs the tests and the build.

## Next steps

- Confirm the data source, units and reading dates (docs/DATA.md)
- Wire the map (Leaflet) and history screens to the data
- With dated multi-year data, compare a seasonal-naive baseline against the linear trend on held-out readings. ML is not justified until that exists.

## Credits

UI design based on the Figma file [Groundwater Monitoring App Screens](https://www.figma.com/design/RMMzs2fMwaDOkkrWzTAvBS/Groundwater-Monitoring-App-Screens). Third-party attributions in [`src/Attributions.md`](src/Attributions.md).

## Authors

- [Tarush Jain](https://github.com/tarush-jain18)
- [Tanishka Singh](https://github.com/Tanscode24)

## License

[MIT](LICENSE)
