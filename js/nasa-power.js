// ============================================================
//  NASA POWER DAILY WEATHER (built in, works without internet)
//  Data: data/climate_nasa_power.js (made by tools/nasa_power_to_js.py), 8 towns, 1991–2025.
//  Used by the Simulation page (storm statistics when ERA5 cannot be loaded, or by choice)
//  and the Past disasters page (weather before each disaster).
//
//  Scientific choices (also in methodology.html):
//   • Each place uses the nearest town's grid cell (~55 km).
//   • Temperature is moved from the grid-cell height to the height we need with a
//     lapse rate of 6.5 °C per km. Precipitation is NOT corrected for height.
//   • Rain or snow: decided by the daily mean temperature at that height,
//     all snow at −1 °C or below, all rain at +1 °C or above, a mix in between.
//     Snow depth: 7 cm of new snow per 10 mm of water (the same as Open-Meteo, so the
//     numbers fit the thresholds in js/rules.js).
//   • Precipitation after NASA_POWER.precipReliableUntil has impossible one-day totals
//     (see precipNote), so storm statistics use precipitation only up to that date.
// ============================================================

const NP_LAPSE_C_PER_KM = 6.5;
const NP_SNOW_CM_PER_MM = 0.7;
const NP_ALL_SNOW_C = -1, NP_ALL_RAIN_C = 1;

const npReady = () => typeof NASA_POWER !== "undefined" && NASA_POWER.towns && NASA_POWER.data;

function npDate(i) {   // day index -> "YYYY-MM-DD"
  const d = new Date(NASA_POWER.start + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + i);
  return d.toISOString().slice(0, 10);
}
function npIndex(iso) {   // "YYYY-MM-DD" -> day index (may be outside the data)
  return Math.round((Date.parse(iso + "T00:00:00Z") - Date.parse(NASA_POWER.start + "T00:00:00Z")) / 86400000);
}
const npLastDate = () => npDate(NASA_POWER.days - 1);

/** The town whose grid cell is nearest to a point, with its distance in km */
function npNearestTown(lat, lon) {
  let best = null;
  for (const t of NASA_POWER.towns) {
    const dy = (t.lat - lat) * 111.2, dx = (t.lon - lon) * 111.2 * Math.cos(lat * Math.PI / 180);
    const km = Math.hypot(dx, dy);
    if (!best || km < best.km) best = { town: t, km };
  }
  return best;
}

/** Share of the day's precipitation that falls as snow, from the daily mean temperature (°C) */
function npSnowShare(tmean) {
  if (tmean <= NP_ALL_SNOW_C) return 1;
  if (tmean >= NP_ALL_RAIN_C) return 0;
  return (NP_ALL_RAIN_C - tmean) / (NP_ALL_RAIN_C - NP_ALL_SNOW_C);
}

/** Daily series for one town, with temperatures moved to altitude alt_m (or left at the grid height if alt_m is not given).
 *  Returns { town, shift, time[], tmax[], tmean[], precip[], rain[], snow[] }; missing values are null. */
function npSeries(townName, alt_m) {
  const town = NASA_POWER.towns.find(t => t.name === townName);
  const d = NASA_POWER.data[townName];
  const shift = typeof alt_m === "number" ? (town.gridElev_m - alt_m) / 1000 * NP_LAPSE_C_PER_KM : 0;
  const n = NASA_POWER.days, s = { town, shift, alt_m: typeof alt_m === "number" ? alt_m : town.gridElev_m,
    time: [], tmax: [], tmean: [], precip: [], rain: [], snow: [] };
  for (let i = 0; i < n; i++) {
    const tx = d.tx[i] == null ? null : d.tx[i] / 10 + shift;
    const tm = d.tm[i] == null ? null : d.tm[i] / 10 + shift;
    const p = d.p[i] == null ? null : d.p[i] / 10;
    s.time.push(npDate(i));
    s.tmax.push(tx); s.tmean.push(tm); s.precip.push(p);
    if (p == null || tm == null) { s.rain.push(null); s.snow.push(null); continue; }
    const share = npSnowShare(tm);
    s.rain.push(Math.round(p * (1 - share) * 10) / 10);
    s.snow.push(Math.round(p * share * NP_SNOW_CM_PER_MM * 10) / 10);
  }
  return s;
}

/** Daily rain and snowfall for a valley section, in the same shape as the Open-Meteo archive answer
 *  ({ time, rain_sum, snowfall_sum }), limited to the years with reliable precipitation. */
function npDailyForSection(sec) {
  const near = npNearestTown(sec.lat, sec.lon);
  const s = npSeries(near.town.name, sec.forecastAlt_m);
  const last = npIndex(NASA_POWER.precipReliableUntil);
  return { town: near.town, km: near.km, shift: s.shift,
    daily: { time: s.time.slice(0, last + 1), rain_sum: s.rain.slice(0, last + 1), snowfall_sum: s.snow.slice(0, last + 1) } };
}

/** Weather around a date for the Past disasters page.
 *  from/to are ISO dates; values at the town's grid height (no altitude shift: the grid height is shown instead).
 *  Also ranks this window against the same calendar window in every other year:
 *  precipRank = 1 means the wettest of all years, heatRank = 1 the hottest single day (highest max temperature),
 *  meltRank = 1 the most melt: positive degree-days, the sum of daily mean temperatures above 0 °C,
 *  the usual index for snow and glacier melt (it measures how long the warmth lasted, not one hot day). */
function npEventWindow(lat, lon, from, to) {
  if (!npReady()) return null;
  const i0 = npIndex(from), i1 = npIndex(to);
  if (i1 < 0 || i0 >= NASA_POWER.days) return null;
  const a = Math.max(0, i0), b = Math.min(NASA_POWER.days - 1, i1);
  const near = npNearestTown(lat, lon), s = npSeries(near.town.name);
  const days = [];
  for (let i = a; i <= b; i++) days.push({ date: s.time[i], tmax: s.tmax[i], tmean: s.tmean[i], precip: s.precip[i], snow: s.snow[i], rain: s.rain[i] });

  // same calendar window in every complete year
  const year0 = +NASA_POWER.start.slice(0, 4), year1 = +npLastDate().slice(0, 4), y = +from.slice(0, 4);
  const sum = (j0, j1) => { let t = 0, n = 0; for (let j = j0; j <= j1; j++) if (s.precip[j] != null) { t += s.precip[j]; n++; } return n ? t : null; };
  const max = (j0, j1) => { let m = null; for (let j = j0; j <= j1; j++) if (s.tmax[j] != null) m = m == null ? s.tmax[j] : Math.max(m, s.tmax[j]); return m; };
  const pdd = (j0, j1) => { let t = 0, n = 0; for (let j = j0; j <= j1; j++) if (s.tmean[j] != null) { t += Math.max(0, s.tmean[j]); n++; } return n ? t : null; };
  const shiftYear = (iso, k) => (+iso.slice(0, 4) + k) + iso.slice(4);
  const others = [];
  for (let yy = year0; yy <= year1; yy++) {
    const j0 = npIndex(shiftYear(from, yy - y)), j1 = npIndex(shiftYear(to, yy - y));
    if (j0 < 0 || j1 >= NASA_POWER.days) continue;
    others.push({ year: yy, precip: sum(j0, j1), tmax: max(j0, j1), pdd: pdd(j0, j1), reliable: shiftYear(to, yy - y) <= NASA_POWER.precipReliableUntil });
  }
  const me = others.find(o => o.year === y);
  const rank = (key, list) => me && me[key] != null ? 1 + list.filter(o => o[key] != null && o[key] > me[key]).length : null;
  const reliableYears = others.filter(o => o.reliable);
  const precipReliable = to <= NASA_POWER.precipReliableUntil;
  return {
    town: near.town, km: near.km, days,
    total: me?.precip ?? null, hottest: me?.tmax ?? null, melt: me?.pdd ?? null,
    // wetness is ranked only among years whose precipitation is reliable
    precipRank: precipReliable ? rank("precip", reliableYears) : null, precipYears: reliableYears.length,
    precipMean: reliableYears.length ? reliableYears.reduce((t, o) => t + (o.precip || 0), 0) / reliableYears.length : null,
    heatRank: rank("tmax", others), meltRank: rank("pdd", others), heatYears: others.length,
    precipReliable,
  };
}
