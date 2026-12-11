import { SummaryCard } from "../summary-card";
import { StationInfoCard } from "../station-info-card";
import { ScrollArea } from "../ui/scroll-area";
import { linearTrend } from "../../lib/stations";
import { useStations } from "../../lib/useStations";

const trendLabel = (levels: number[]): string => {
  const t = linearTrend(levels);
  if (!t) return "not enough readings";
  const dir = Math.abs(t.slope) < 1e-3 ? "flat" : t.slope > 0 ? "rising" : "falling";
  return `${dir} (${t.slope >= 0 ? "+" : ""}${t.slope.toFixed(3)} per reading)`;
};

/** Overview built from the bundled station file (previously hard-coded mock numbers). */
export function DashboardScreen() {
  const { stations, rejected, loading, error } = useStations();
  const states = new Set(stations.map((s) => s.state)).size;
  const installed = stations.filter((s) => s.status.toUpperCase() === "INSTALLED").length;

  return (
    <div className="min-h-screen bg-background">
      <div className="p-6 space-y-6">
        <h1 className="text-2xl font-semibold">Dashboard</h1>

        {loading && <p className="text-sm text-muted-foreground">Loading stations…</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}

        {!loading && !error && (
          <>
            <div className="flex gap-4">
              <SummaryCard title="Stations" value={stations.length} />
              <SummaryCard title="States" value={states} />
              <SummaryCard title="Installed" value={installed} />
            </div>
            {rejected.length > 0 && (
              <p className="text-sm text-yellow-700">{rejected.length} invalid station records were skipped.</p>
            )}

            <div className="space-y-4">
              <h2 className="text-xl font-medium">All Stations</h2>
              <ScrollArea className="h-96">
                <div className="space-y-3">
                  {stations.map((s) => (
                    <StationInfoCard
                      key={s.id}
                      name={s.name}
                      code={`${s.district}, ${s.state}`}
                      waterLevel={`${s.levels.at(-1)!.toFixed(2)} (latest reading)`}
                      detail={`Trend: ${trendLabel(s.levels)}`}
                    />
                  ))}
                </div>
              </ScrollArea>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
