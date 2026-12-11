import { useEffect, useState } from "react";
import { parseStations, type ParseResult } from "./stations";

/** Load and validate public/station_data_final.json once. */
export function useStations() {
  const [result, setResult] = useState<ParseResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`${import.meta.env.BASE_URL}station_data_final.json`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((json) => !cancelled && setResult(parseStations(json)))
      .catch((e: Error) => !cancelled && setError(`Could not load station data (${e.message})`));
    return () => {
      cancelled = true;
    };
  }, []);

  return { stations: result?.stations ?? [], rejected: result?.rejected ?? [], loading: !result && !error, error };
}
