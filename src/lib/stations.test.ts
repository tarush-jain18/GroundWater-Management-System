import { describe, expect, it } from "vitest";
import data from "../../public/station_data_final.json";
import { fitQuality, linearTrend, parseStations, projectLinear, slug, summarize, toCsv } from "./stations";

const record = (overrides: Record<string, unknown> = {}) => ({
  Agency_Name: "Test GW",
  State_Name: "ODISHA",
  District_Name: "PURI",
  Tahsil_Name: "PURI",
  Station_Name: "Puri Well",
  Latitude: 19.8,
  Longitude: 85.8,
  Station_Type: "WELL",
  Station_Status: "INSTALLED",
  ground_water_level: [5, 6, 7],
  ...overrides,
});

describe("parseStations", () => {
  it("loads the bundled file", () => {
    const { stations, rejected } = parseStations(data);
    expect(stations).toHaveLength(20);
    expect(rejected).toEqual([]);
    expect(new Set(stations.map((s) => s.id)).size).toBe(20);
    expect(stations.every((s) => s.levels.length === 60)).toBe(true);
  });

  it("rejects bad records with a reason and keeps the good ones", () => {
    const { stations, rejected } = parseStations({
      stations: [
        record(),
        record({ Station_Name: "" }),
        record({ Station_Name: "B", Latitude: 123 }),
        record({ Station_Name: "C", Longitude: "east" }),
        record({ Station_Name: "D", ground_water_level: [] }),
        record({ Station_Name: "E", ground_water_level: [1, null, 3] }),
        record(), // duplicate of the first
      ],
    });
    expect(stations.map((s) => s.name)).toEqual(["Puri Well"]);
    expect(rejected.map((r) => r.reason)).toEqual([
      "missing Station_Name",
      "invalid Latitude",
      "invalid Longitude",
      "missing ground_water_level series",
      "non-numeric value in ground_water_level",
      "duplicate station",
    ]);
  });

  it("handles a missing stations array", () => {
    expect(parseStations(null).stations).toEqual([]);
    expect(parseStations({}).rejected[0].reason).toMatch(/stations/);
  });
});

describe("statistics", () => {
  it("summarizes a series", () => {
    expect(summarize([4, 2, 8, 6])).toEqual({ count: 4, latest: 6, min: 2, max: 8, mean: 5, change: 2 });
    expect(() => summarize([])).toThrow();
  });

  it("fits an exact line", () => {
    const t = linearTrend([1, 3, 5, 7, 9])!;
    expect(t.slope).toBeCloseTo(2);
    expect(t.intercept).toBeCloseTo(1);
    expect(t.r2).toBeCloseTo(1);
  });

  it("matches a hand-computed least-squares fit", () => {
    // x = 0..4, y = [2, 4, 5, 4, 5]: slope = 6/10 = 0.6, intercept = 4 - 0.6*2 = 2.8,
    // r² = sxy² / (sxx·syy) = 36 / (10·6) = 0.6
    const t = linearTrend([2, 4, 5, 4, 5])!;
    expect(t.slope).toBeCloseTo(0.6);
    expect(t.intercept).toBeCloseTo(2.8);
    expect(t.r2).toBeCloseTo(0.6);
  });

  it("handles flat and too-short series", () => {
    expect(linearTrend([3, 3, 3])).toMatchObject({ slope: 0, r2: 1 });
    expect(linearTrend([1, 2])).toBeNull();
    expect(projectLinear([1, 2], 3)).toBeNull();
  });

  it("projects along the fitted line", () => {
    const p = projectLinear([10, 9, 8, 7], 3)!;
    p.values.forEach((v, i) => expect(v).toBeCloseTo(6 - i));
    expect(() => projectLinear([1, 2, 3], 0)).toThrow();
  });

  it("labels fit quality", () => {
    expect(fitQuality(0.9)).toBe("strong");
    expect(fitQuality(0.5)).toBe("moderate");
    expect(fitQuality(0.1)).toBe("weak");
  });
});

describe("toCsv", () => {
  it("writes one row per reading and escapes commas and quotes", () => {
    const { stations } = parseStations({ stations: [record({ Station_Name: 'Well "A", North' })] });
    const lines = toCsv(stations).trim().split("\n");
    expect(lines[0]).toBe("station_id,station_name,state,district,latitude,longitude,reading_index,level");
    expect(lines).toHaveLength(4);
    expect(lines[1]).toContain('"Well ""A"", North"');
    expect(lines[3].endsWith(",2,7")).toBe(true);
  });

  it("slug is stable", () => {
    expect(slug("ANDHRA PRADESH", "KURNOOL -AWS")).toBe("andhra-pradesh-kurnool-aws");
  });
});
