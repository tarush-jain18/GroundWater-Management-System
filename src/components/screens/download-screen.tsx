import { useState } from "react";
import { Download } from "lucide-react";
import { PrimaryButton } from "../primary-button";
import { toCsv } from "../../lib/stations";
import { useStations } from "../../lib/useStations";

const ALL = "__all__";

/** Exports the bundled station readings as CSV (previously a mock alert). */
export function DownloadScreen() {
  const { stations, loading, error } = useStations();
  const [stationId, setStationId] = useState(ALL);

  const selected = stationId === ALL ? stations : stations.filter((s) => s.id === stationId);

  const handleDownload = () => {
    if (selected.length === 0) return;
    const blob = new Blob([toCsv(selected)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = stationId === ALL ? "groundwater_all_stations.csv" : `groundwater_${stationId}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="p-6 space-y-6">
        <h1 className="text-2xl font-semibold">Download Station Data</h1>

        {loading && <p className="text-sm text-muted-foreground">Loading stations…</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}

        {!loading && !error && (
          <div className="space-y-6">
            <label className="block space-y-2">
              <span className="text-sm font-medium">Station</span>
              <select
                className="w-full rounded-md border border-border bg-background p-2"
                value={stationId}
                onChange={(e) => setStationId(e.target.value)}
              >
                <option value={ALL}>All stations ({stations.length})</option>
                {stations.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} — {s.state}
                  </option>
                ))}
              </select>
            </label>

            <PrimaryButton onClick={handleDownload} className="flex items-center justify-center gap-2">
              <Download className="w-4 h-4" />
              Download CSV ({selected.reduce((n, s) => n + s.levels.length, 0)} readings)
            </PrimaryButton>
          </div>
        )}

        <div className="bg-muted p-4 rounded-lg space-y-2 text-sm">
          <h3 className="font-medium">About this export</h3>
          <p className="text-muted-foreground">
            One row per reading: station, location, reading index and level. The source data has no timestamps
            or documented units, so readings are numbered rather than dated.
          </p>
        </div>
      </div>
    </div>
  );
}
