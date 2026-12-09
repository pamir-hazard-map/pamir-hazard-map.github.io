// Tests for js/nasa-power.js and data/climate_nasa_power.js (built-in NASA POWER weather, 1991–2025).
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadNasaPower } from "./load.mjs";

const W = loadNasaPower();
const NP = W("NASA_POWER");
const npNearestTown = W("npNearestTown"), npSnowShare = W("npSnowShare"), npSeries = W("npSeries");
const npDailyForSection = W("npDailyForSection"), npEventWindow = W("npEventWindow"), npIndex = W("npIndex");

test("the data file has 8 towns and every day from 1991 to 2025", () => {
  assert.equal(NP.towns.length, 8);
  assert.equal(NP.start, "1991-01-01");
  assert.equal(NP.days, 12784);
  for (const t of NP.towns) for (const k of ["tx", "tm", "p"]) assert.equal(NP.data[t.name][k].length, NP.days, `${t.name}.${k}`);
});

test("a place uses the nearest town's grid cell", () => {
  assert.equal(npNearestTown(37.49, 71.56).town.name, "Khorog");
  assert.equal(npNearestTown(38.25, 70.47).town.name, "Kalai-Khumb");
});

test("rain or snow is decided by the mean temperature: all snow at −1 °C, all rain at +1 °C", () => {
  assert.equal(npSnowShare(-5), 1);
  assert.equal(npSnowShare(-1), 1);
  assert.equal(npSnowShare(0), 0.5);
  assert.equal(npSnowShare(1), 0);
  assert.equal(npSnowShare(10), 0);
});

test("temperature is moved to the wanted altitude with 6.5 °C per km; precipitation is not changed", () => {
  const grid = npSeries("Khorog"), low = npSeries("Khorog", 2416);   // 1000 m below the cell (3416 m)
  const i = npIndex("2015-07-16");
  assert.ok(Math.abs(low.tmax[i] - grid.tmax[i] - 6.5) < 1e-9);
  assert.equal(low.precip[i], grid.precip[i]);
});

test("storm statistics leave out precipitation after 2019 (impossible one-day totals, e.g. 26 Jan 2024)", () => {
  assert.equal(NP.precipReliableUntil, "2019-12-31");
  const r = npDailyForSection({ id: "khg", lat: 37.49, lon: 71.56, forecastAlt_m: 2800 });
  assert.equal(r.daily.time.at(-1), "2019-12-31");
  assert.ok(!r.daily.time.includes("2024-01-26"));
  // the suspect day really is in the raw record
  assert.ok(NP.data.Roshtqala.p[npIndex("2024-01-26")] > 2000, "Roshtqala 26 Jan 2024 > 200 mm in the source");
});

test("Barsem 2015: dry, and warm but not a record (6th hottest day, 10th most melt of 35 years)", () => {
  const w = npEventWindow(37.562, 71.72, "2015-06-16", "2015-07-18");
  assert.equal(w.town.name, "Khorog");
  assert.equal(w.heatRank, 6);
  assert.equal(w.meltRank, 10);
  assert.ok(w.total < w.precipMean, "drier than average");
  assert.ok(w.precipReliable);
});

test("Dasht 2002: the month before was cooler than usual (low melt rank), so heat alone does not explain it", () => {
  const w = npEventWindow(37.26, 71.82, "2002-07-08", "2002-08-09");
  assert.ok(w.meltRank >= 25, "melt rank " + w.meltRank);
});

test("events after 2019 get temperature ranks but no precipitation rank", () => {
  const w = npEventWindow(37.49, 71.56, "2023-01-16", "2023-02-17");
  assert.equal(w.precipReliable, false);
  assert.equal(w.precipRank, null);
  assert.ok(w.heatRank >= 1);
});

test("the 2017 avalanche winter: January–March was the 3rd wettest of 29 reliable years at Khorog", () => {
  const w = npEventWindow(37.49, 71.56, "2017-01-01", "2017-03-31");
  assert.equal(w.precipRank, 3);
  assert.equal(w.precipYears, 29);
});

test("windows outside 1991–2025 give no chart", () => {
  assert.equal(npEventWindow(38.28, 72.61, "1911-01-19", "1911-02-20"), null);
});
