/**
 * Station data: types, validation and simple statistics.
 *
 * The bundled file (public/station_data_final.json) holds 20 stations, each
 * with a 60-point `ground_water_level` series. Its source, units and sampling
 * interval are NOT documented (see docs/DATA.md), so everything here works in
 * "readings" (index steps) and the level's own units, and makes no claims
 * about safe or critical thresholds.
 */

export interface Station {
  id: string; // stable slug derived from state + station name
  name: string;
  agency: string;
  state: string;
  district: string;
  tahsil: string;
  latitude: number;
  longitude: number;
  type: string;
  status: string;
  levels: number[];
}

export interface ParseResult {
  stations: Station[];
  rejected: { index: number; reason: string }[];
}

const isFiniteNumber = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const text = (v: unknown): string => (typeof v === "string" ? v.trim() : "");

export function slug(...parts: string[]): string {
  return parts
    .join("-")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Validate raw JSON. Bad records are rejected with a reason instead of crashing the UI. */
export function parseStations(raw: unknown): ParseResult {
  const list = (raw as { stations?: unknown })?.stations;
  if (!Array.isArray(list)) return { stations: [], rejected: [{ index: -1, reason: "missing 'stations' array" }] };

  const stations: Station[] = [];
  const rejected: ParseResult["rejected"] = [];
  const seen = new Set<string>();

  list.forEach((r: Record<string, unknown>, index) => {
    const name = text(r?.Station_Name);
    const state = text(r?.State_Name);
    const lat = r?.Latitude;
    const lon = r?.Longitude;
    const levels = r?.ground_water_level;

    let reason = "";
    if (!name) reason = "missing Station_Name";
    else if (!isFiniteNumber(lat) || lat < -90 || lat > 90) reason = "invalid Latitude";
    else if (!isFiniteNumber(lon) || lon < -180 || lon > 180) reason = "invalid Longitude";
    else if (!Array.isArray(levels) || levels.length === 0) reason = "missing ground_water_level series";
    else if (!levels.every(isFiniteNumber)) reason = "non-numeric value in ground_water_level";

    const id = slug(state, name);
    if (!reason && seen.has(id)) reason = "duplicate station";
    if (reason) {
      rejected.push({ index, reason });
      return;
    }
    seen.add(id);
    stations.push({
      id,
      name,
      agency: text(r.Agency_Name),
      state,
      district: text(r.District_Name),
      tahsil: text(r.Tahsil_Name),
      latitude: lat as number,
      longitude: lon as number,
      type: text(r.Station_Type),
      status: text(r.Station_Status),
      levels: levels as number[],
    });
  });

  return { stations, rejected };
}

export interface Summary {
  count: number;
  latest: number;
  min: number;
  max: number;
  mean: number;
  change: number; // latest - first
}

export function summarize(series: number[]): Summary {
  if (series.length === 0) throw new Error("empty series");
  const sum = series.reduce((a, b) => a + b, 0);
  return {
    count: series.length,
    latest: series[series.length - 1],
    min: Math.min(...series),
    max: Math.max(...series),
    mean: sum / series.length,
    change: series[series.length - 1] - series[0],
  };
}

export interface Trend {
  slope: number; // change in level per reading
  intercept: number;
  r2: number; // fraction of variance explained by the straight line (0..1)
  n: number;
}

/** Ordinary least-squares line through (index, level). Needs at least 3 points. */
export function linearTrend(series: number[]): Trend | null {
  const n = series.length;
  if (n < 3) return null;
  const meanX = (n - 1) / 2;
  const meanY = series.reduce((a, b) => a + b, 0) / n;
  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  series.forEach((y, x) => {
    sxx += (x - meanX) ** 2;
    sxy += (x - meanX) * (y - meanY);
    syy += (y - meanY) ** 2;
  });
  const slope = sxy / sxx;
  const intercept = meanY - slope * meanX;
  // A perfectly flat series is fully "explained" by a flat line.
  const r2 = syy === 0 ? 1 : (sxy * sxy) / (sxx * syy);
  return { slope, intercept, r2, n };
}

export interface Projection {
  trend: Trend;
  values: number[]; // next `steps` readings on the fitted line
}

/** Extend the fitted line `steps` readings past the end of the series. */
export function projectLinear(series: number[], steps: number): Projection | null {
  if (!Number.isInteger(steps) || steps < 1) throw new Error("steps must be a positive integer");
  const trend = linearTrend(series);
  if (!trend) return null;
  const values = Array.from({ length: steps }, (_, i) => trend.intercept + trend.slope * (series.length + i));
  return { trend, values };
}

/** Plain-language strength of a linear fit. */
export function fitQuality(r2: number): "strong" | "moderate" | "weak" {
  if (r2 >= 0.7) return "strong";
  if (r2 >= 0.3) return "moderate";
  return "weak";
}

const csvCell = (v: string | number): string => {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** Long-format CSV: one row per (station, reading). */
export function toCsv(stations: Station[]): string {
  const header = ["station_id", "station_name", "state", "district", "latitude", "longitude", "reading_index", "level"];
  const rows = stations.flatMap((s) =>
    s.levels.map((level, i) => [s.id, s.name, s.state, s.district, s.latitude, s.longitude, i, level]),
  );
  return [header, ...rows].map((r) => r.map(csvCell).join(",")).join("\n") + "\n";
}
