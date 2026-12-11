# Station data

`public/station_data_final.json` → `{ "stations": [ ... ] }`, 20 records (one per state).

| Field | Meaning |
|---|---|
| `Agency_Name`, `State_Name`, `District_Name`, `Tahsil_Name` | Administrative location |
| `Station_Name`, `Station_Type`, `Station_Status` | Station identity (`INSTALLED` for 18 of 20) |
| `Latitude`, `Longitude` | WGS84 decimal degrees |
| `ground_water_level` | 60 numbers per station |
| `real_time_data` | equals the last value of `ground_water_level` in this file |

## Unknowns (to resolve before any analysis is trusted)

- **Source.** The file does not say whether these are CGWB/India-WRIS DWLR readings or synthetic data made for the hackathon. The station names and coordinates look real; the smooth, evenly sized series may not be.
- **Units and direction.** Probably metres below ground level (larger = deeper water table = worse), but this is not stated. The app therefore shows "level" without units and labels trends as rising or falling, without calling either good or bad.
- **Time.** There are no timestamps; the interval between readings (daily? weekly? monthly?) is unknown. The app numbers readings instead of dating them.

## What the app computes

`src/lib/stations.ts`, unit-tested in `src/lib/stations.test.ts`:

- validation (name, coordinates in range, non-empty numeric series, no duplicates); bad records are skipped and counted, not crashed on;
- summary statistics (latest, min, max, mean, change);
- an ordinary least-squares straight line through each series, with R², and its extension 6 readings ahead.

The projection is a **baseline**, not a forecast. Groundwater levels are strongly seasonal (monsoon recharge, summer drawdown), which a straight line ignores. If dated readings over several years become available, the next step is to compare a seasonal-naive baseline (same period last year) against the linear trend on held-out recent data before considering any ML model.
