#!/usr/bin/env node
// Tests the app's experimental trigger rules (js/rules.js, exactly as used live) against historical weather.
//
//   python tools/power_to_days.py source/GBAO_daily_weather_1991-2025_NASA_POWER.xlsx power_days.json
//   node tools/validate_rules.mjs power_days.json source/validation_events.csv
//
// Writes data/validation_nasa_power.js (shown on methodology.html#validation) and prints a summary.
// For every event in the CSV: the highest level the rules give on the event day or the 3 days before.
// For every town: how often each rule fires over all years (elevated days, high days, episodes per year).
// Add more dated events to source/validation_events.csv and run again: with 30–50 events the hit and
// false-alarm scores (POD, FAR, CSI) start to mean something. With 4 they do not.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [daysFile, eventsFile = path.join(ROOT, "source/validation_events.csv")] = process.argv.slice(2);
if (!daysFile) { console.error("usage: node tools/validate_rules.mjs power_days.json [events.csv]"); process.exit(1); }
const { loadRules } = await import(pathToFileURL(path.join(ROOT, "tests/load.mjs")).href);
const W = loadRules(), assessForecast = W("assessForecast"), T = W("DEFAULT_THRESHOLDS");
const data = JSON.parse(fs.readFileSync(daysFile, "utf8"));
const H = ["avalanche", "rockfall", "mudflow"];

const towns = {}, levels = {};
for (const [town, t] of Object.entries(data)) {
  const hz = t.hazards.length ? t.hazards : ["avalanche"];
  const lv = [];
  for (let i = 2; i < t.days.length; i++) {
    const r = assessForecast(t.days.slice(i - 2, i + 1), hz);
    lv.push({ date: t.days[i].date, ...Object.fromEntries(H.map(h => [h, r.byHazard[h]?.level ?? null])), reasons: r.reasonKeys.map(x => x.key) });
  }
  levels[town] = lv;
  const years = new Set(lv.map(d => d.date.slice(0, 4))).size, stat = {};
  for (const h of H) {
    if (lv[0][h] === null) continue;
    let ep = 0;
    for (let i = 0; i < lv.length; i++) if (lv[i][h] >= 1 && !(i && lv[i - 1][h] >= 1)) ep++;
    stat[h] = { elevatedDaysPerYear: +(lv.filter(d => d[h] >= 1).length / years).toFixed(1), highDaysPerYear: +(lv.filter(d => d[h] === 2).length / years).toFixed(1), episodesPerYear: +(ep / years).toFixed(1) };
  }
  // which rule makes mudflow "elevated" most often?
  const why = {};
  for (const d of lv) if (d.mudflow >= 1) for (const k of d.reasons) if (/mudflow|glacier/.test(k)) why[k] = (why[k] || 0) + 1;
  const suspicious = t.days.filter(d => d.precip != null && d.precip >= 100).map(d => `${d.date}: ${d.precip.toFixed(0)} mm`);
  towns[town] = { section: t.section, forecastAlt: t.alt, gridAlt: t.gridAlt, years, stat, mudflowCause: why, suspicious };
}

const events = fs.readFileSync(eventsFile, "utf8").trim().split(/\r?\n/).slice(1).filter(Boolean).map(line => {
  const [name, date, hazard, town, ...src] = line.split(",");
  const lv = levels[town], i = lv ? lv.findIndex(d => d.date === date) : -1;
  if (i < 3) return { name, date, hazard, town, source: src.join(","), maxLevel: null, note: "no weather data for this town/date" };
  const win = lv.slice(i - 3, i + 1), days = data[town].days, j = days.findIndex(d => d.date === date);
  const best = win.reduce((a, d) => ((d[hazard] ?? -1) > (a[hazard] ?? -1) ? d : a), win[0]);
  return { name, date, hazard, town, source: src.join(","), maxLevel: Math.max(...win.map(d => d[hazard] ?? -1)), reasons: best.reasons,
    weather: days.slice(j - 3, j + 1).map(d => ({ date: d.date, precip: d.precip, snow: d.snow, tmax: d.tmax, wind: d.wind })) };
});
const hits = events.filter(e => e.maxLevel >= 1).length;

const out = { generated: new Date().toISOString().slice(0, 10), source: "NASA POWER daily (MERRA-2), 1991–2025, 8 GBAO grid cells (~55 km)",
  method: "js/rules.js DEFAULT_THRESHOLDS; temperature moved to forecast altitude (−6.5 °C/km); precipitation counted as snow when mean temperature ≤ 1 °C (1 mm ≈ 1 cm)",
  thresholds: T, events, hits, towns };
const target = path.join(ROOT, "data/validation_nasa_power.js");
fs.writeFileSync(target, "// Made by tools/validate_rules.mjs — run it again instead of editing by hand.\nconst VALIDATION_POWER = " + JSON.stringify(out, null, 1) + ";\n");
console.log(`Events: ${hits} of ${events.length} reached Elevated or High (within the 3 days before).`);
for (const e of events) console.log(`  ${e.maxLevel >= 1 ? "HIT " : "MISS"} ${e.date} ${e.name} (${e.hazard}, ${e.town}) level ${e.maxLevel}`);
for (const [t, v] of Object.entries(towns)) console.log(`  ${t.padEnd(12)} ` + Object.entries(v.stat).map(([h, s]) => `${h} ${s.elevatedDaysPerYear} d/yr`).join(" · "));
console.log("Wrote", path.relative(ROOT, target));
