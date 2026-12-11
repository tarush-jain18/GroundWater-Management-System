import { useMemo, useState } from "react";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fitQuality, projectLinear } from "../../lib/stations";
import { useStations } from "../../lib/useStations";

const PROJECTION_STEPS = 6;

/**
 * Trend projection for one station.
 *
 * This is a transparent statistical baseline (a least-squares straight line
 * through the station's readings, extended 6 readings ahead), not a trained
 * forecasting model. It previously showed the same hard-coded text for every
 * station.
 */
export function PredictionScreen() {
  const { stations, loading, error } = useStations();
  const [stationId, setStationId] = useState("");
  const station = stations.find((s) => s.id === stationId);

  const projection = useMemo(
    () => (station ? projectLinear(station.levels, PROJECTION_STEPS) : null),
    [station],
  );

  const chartData = useMemo(() => {
    if (!station) return [];
    const history = station.levels.map((level, i) => ({ reading: i + 1, observed: level }));
    if (!projection) return history;
    // Start the dashed line at the fitted value for the last reading, so it shows
    // where the straight-line trend (not the last observation) points.
    const { slope, intercept } = projection.trend;
    const lastIndex = station.levels.length - 1;
    history[lastIndex] = { ...history[lastIndex], projected: intercept + slope * lastIndex } as never;
    const future = projection.values.map((v, i) => ({ reading: station.levels.length + i + 1, projected: v }));
    return [...history, ...future];
  }, [station, projection]);

  return (
    <div className="min-h-screen bg-background">
      <div className="p-6 space-y-6">
        <h1 className="text-2xl font-semibold">Trend Projection</h1>

        {loading && <p className="text-sm text-muted-foreground">Loading stations…</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}

        {!loading && !error && (
          <label className="block space-y-2">
            <span className="text-sm font-medium">Station</span>
            <select
              className="w-full rounded-md border border-border bg-background p-2"
              value={stationId}
              onChange={(e) => setStationId(e.target.value)}
            >
              <option value="">Select a station…</option>
              {stations.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} — {s.district}, {s.state}
                </option>
              ))}
            </select>
          </label>
        )}

        {station && (
          <div className="space-y-4">
            <h2 className="text-lg font-medium">{station.name}</h2>

            <div className="h-80 w-full">
              <ResponsiveContainer>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="reading" label={{ value: "Reading #", position: "insideBottom", offset: -2 }} />
                  <YAxis domain={["auto", "auto"]} />
                  <Tooltip formatter={(v: number) => v.toFixed(2)} />
                  <Legend />
                  <Line type="linear" dataKey="observed" name="Observed" dot={false} strokeWidth={2} />
                  <Line
                    type="linear"
                    dataKey="projected"
                    name="Linear trend projection"
                    dot={false}
                    strokeDasharray="6 4"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-muted p-4 rounded-lg space-y-2 text-sm">
              {projection ? (
                <>
                  <p>
                    Trend: <strong>{projection.trend.slope >= 0 ? "+" : ""}
                    {projection.trend.slope.toFixed(3)}</strong> per reading over {projection.trend.n} readings.
                  </p>
                  <p>
                    Straight-line fit: R² = {projection.trend.r2.toFixed(2)} ({fitQuality(projection.trend.r2)}).
                    {fitQuality(projection.trend.r2) === "weak" &&
                      " The level does not follow a straight line, so this projection says little."}
                  </p>
                  <p>
                    Projected after {PROJECTION_STEPS} more readings: <strong>{projection.values.at(-1)!.toFixed(2)}</strong>{" "}
                    (latest observed {station.levels.at(-1)!.toFixed(2)}).
                  </p>
                </>
              ) : (
                <p>Not enough readings for a trend (need at least 3).</p>
              )}
              <p className="text-muted-foreground">
                This is a simple linear-trend baseline, not a forecast model: it ignores seasons, rainfall and
                pumping. The data's units and reading interval are not documented (see docs/DATA.md).
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
