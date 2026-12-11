# Groundwater Management System — Monitoring App (Frontend Prototype)

A mobile-first web app prototype for monitoring India's groundwater levels from DWLR (Digital Water Level Recorder) stations. Built for **Smart India Hackathon 2025** as the front end of a groundwater monitoring and prediction system.

The UI was designed in Figma and exported to React; the screens currently run on mock data.

## Screens

| Screen | What it shows |
|---|---|
| **Login / Sign-up** | Account access |
| **Dashboard** | Summary cards for station status and water-level trends |
| **Map** | Stations across India with colour-coded pins and a legend; tap a pin for a station card |
| **Historical Data** | Water-level history for a station over a chosen date range (Recharts) |
| **Prediction** | Future water-level prediction for a selected station |
| **Download** | Export station data (CSV and other formats) |

Navigation is via a bottom tab bar, like a native mobile app.

## Sample data

`public/station_data_final.json` contains 20 stations (one per state, from Andhra Pradesh to West Bengal) with agency, district, tahsil, coordinates, station type/status and a 60-point groundwater-level series. It's ready for wiring the screens to real data.

## Tech stack

React 18 · TypeScript · Vite 6 · Tailwind CSS · shadcn/ui (Radix UI) · Recharts · lucide-react

## Getting started

```bash
git clone https://github.com/tarush-jain18/GroundWater-Management-System.git
cd GroundWater-Management-System
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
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

## Next steps

- Load `station_data_final.json` (or a live API) into the map, dashboard and history screens
- Replace the mock prediction with a trained forecasting model
- Real map tiles (e.g. Leaflet) in place of the placeholder

## Credits

UI design based on the Figma file [Groundwater Monitoring App Screens](https://www.figma.com/design/RMMzs2fMwaDOkkrWzTAvBS/Groundwater-Monitoring-App-Screens). Third-party attributions in [`src/Attributions.md`](src/Attributions.md).

## Authors

- [Tarush Jain](https://github.com/tarush-jain18)
- [Tanishka Singh](https://github.com/Tanscode24)

## License

[MIT](LICENSE)
