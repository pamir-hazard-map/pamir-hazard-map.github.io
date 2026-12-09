// ============================================================
//  PAST DISASTERS: "Weather before the disaster" chart
//  Uses the built-in NASA POWER record (js/nasa-power.js, data/climate_nasa_power.js).
//  Shown for weather-driven disasters (mudflow, avalanche, flood) between 1991 and 2025.
//  The window is the 30 days before the event (and 2 days after), or the event's own
//  weatherFrom / weatherTo dates (for a whole season, like the 2017 avalanche winter).
// ============================================================

const WX_TYPES = new Set(["mudflow", "avalanche", "flood"]);
const WX_DAYS_BEFORE = 30, WX_DAYS_AFTER = 2;

function wxAddDays(iso, k) {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + k);
  return d.toISOString().slice(0, 10);
}

function wxOrdinal(n) {
  if (LANG !== "en") return n + "";
  const s = ["th", "st", "nd", "rd"], v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

/** HTML block for one event, or "" when the record does not cover it */
function eventWeatherHTML(e) {
  if (typeof npReady !== "function" || !npReady() || !WX_TYPES.has(e.type) || e.ongoing) return "";
  const from = e.weatherFrom || wxAddDays(e.date, -WX_DAYS_BEFORE);
  const to = e.weatherTo || wxAddDays(e.date, WX_DAYS_AFTER);
  if (from < NASA_POWER.start || to > npLastDate()) return "";
  const w = npEventWindow(e.lat, e.lon, from, to);
  if (!w || !w.days.length) return "";
  const mark = e.weatherFrom ? null : e.date;
  return `<details class="wx" open>
    <summary>${t("Weather before the disaster")} <small>· NASA POWER · ${esc(w.town.name)}</small></summary>
    ${wxChart(w, mark)}
    <p class="hint">${wxSummary(w, e)}</p>
  </details>`;
}

function wxSummary(w, e) {
  const parts = [];
  const range = e.weatherFrom ? t("this period") : t("the 30 days before (and 2 after)");
  if (w.total != null && w.precipReliable) {
    const cmp = w.precipRank === 1 ? t("the wettest of {n} years for these dates", { n: w.precipYears })
      : w.precipRank === w.precipYears ? t("the driest of {n} years for these dates", { n: w.precipYears })
      : t("the {r} wettest of {n} years for these dates", { r: wxOrdinal(w.precipRank), n: w.precipYears });
    parts.push(t("Precipitation over {range}: <b>{mm} mm</b>, {cmp} (average {avg} mm).",
      { range, mm: Math.round(w.total), cmp, avg: Math.round(w.precipMean) }));
  } else if (w.total != null) {
    parts.push(t("Precipitation: {mm} mm, but NASA POWER precipitation after {year} has impossible one-day totals, so it is shown faintly and not compared.",
      { mm: Math.round(w.total), year: NASA_POWER.precipReliableUntil.slice(0, 4) }));
  }
  if (w.hottest != null) {
    const cmp = w.heatRank === 1 ? t("the hottest of {n} years for these dates", { n: w.heatYears })
      : t("the {r} hottest of {n} years for these dates", { r: wxOrdinal(w.heatRank), n: w.heatYears });
    parts.push(t("Hottest day: <b>{c} °C</b>, {cmp}.", { c: w.hottest.toFixed(1), cmp }));
  }
  if (w.melt != null && w.melt >= 10) {   // in mid-winter every year has ~0 melt, and a tie at 0 would read as "the most"
    const cmp = w.meltRank === 1 ? t("the highest of {n} years for these dates", { n: w.heatYears })
      : t("the {r} highest of {n} years for these dates", { r: wxOrdinal(w.meltRank), n: w.heatYears });
    parts.push(t("Melt (sum of daily mean temperatures above 0 °C): <b>{d} degree-days</b>, {cmp}.", { d: Math.round(w.melt), cmp }));
  }
  parts.push(t("Values are for a ~55 km grid cell at {h} m, the one nearest to the disaster ({town}, {km} km away), so the valley floor was warmer than shown. Use it to compare years, not as local weather.",
    { h: fmtNum(w.town.gridElev_m), town: esc(w.town.name), km: Math.round(w.km) }));
  return parts.join(" ");
}

/** Bars: daily precipitation (rain and snow water). Line: daily maximum temperature. */
function wxChart(w, markDate) {
  const W = 640, H = 190, L = 40, R = 40, T = 14, B = 26;
  const n = w.days.length, iw = W - L - R, ih = H - T - B, bw = iw / n;
  const pmax = Math.max(10, ...w.days.map(d => d.precip ?? 0));
  const temps = w.days.map(d => d.tmax).filter(v => v != null);
  let tmin = Math.min(0, ...temps), tmax = Math.max(0, ...temps);
  const pad = Math.max(2, (tmax - tmin) * 0.1); tmin = Math.floor((tmin - pad) / 5) * 5; tmax = Math.ceil((tmax + pad) / 5) * 5;
  const yP = v => T + ih - v / pmax * ih;
  const yT = v => T + ih - (v - tmin) / (tmax - tmin) * ih;
  const x = i => L + i * bw;
  const faint = w.precipReliable ? "" : " wx-faint";
  let bars = "", line = "", ticks = "";
  w.days.forEach((d, i) => {
    if (d.precip == null || d.precip <= 0) return;
    const snowWater = d.snow != null ? d.snow / NP_SNOW_CM_PER_MM : 0, rain = Math.max(0, d.precip - snowWater);
    const bx = (x(i) + bw * 0.12).toFixed(1), bwid = Math.max(1, bw * 0.76).toFixed(1);
    if (rain > 0) bars += `<rect class="wx-rain${faint}" x="${bx}" y="${yP(rain).toFixed(1)}" width="${bwid}" height="${(T + ih - yP(rain)).toFixed(1)}"><title>${d.date}: ${d.precip} mm</title></rect>`;
    if (snowWater > 0) bars += `<rect class="wx-snow${faint}" x="${bx}" y="${yP(rain + snowWater).toFixed(1)}" width="${bwid}" height="${(yP(rain) - yP(rain + snowWater)).toFixed(1)}"><title>${d.date}: ${d.precip} mm (${d.snow} cm snow)</title></rect>`;
  });
  const pts = w.days.map((d, i) => d.tmax == null ? null : `${(x(i) + bw / 2).toFixed(1)},${yT(d.tmax).toFixed(1)}`);
  line = pts.reduce((acc, p) => { if (!p) return acc + " "; return acc + (acc.endsWith(" ") || !acc ? "M" : "L") + p; }, "").trim();
  // axes ticks: temperature every 5 or 10 °C on the right, precipitation on the left
  const tstep = tmax - tmin > 30 ? 10 : 5;
  for (let v = tmin; v <= tmax; v += tstep) ticks += `<text class="wx-ax" x="${W - R + 5}" y="${yT(v) + 3.5}">${v}°</text>`;
  for (const f of [0, 0.5, 1]) { const v = pmax * f; ticks += `<text class="wx-ax" x="${L - 5}" y="${yP(v) + 3.5}" text-anchor="end">${Math.round(v)}</text>`; }
  // date labels: first, middle, last
  const lab = i => { const d = w.days[i].date; return `<text class="wx-ax" x="${x(i) + bw / 2}" y="${H - 8}" text-anchor="middle">${d.slice(8, 10)}.${d.slice(5, 7)}.${d.slice(2, 4)}</text>`; };
  ticks += lab(0) + lab(Math.floor(n / 2)) + lab(n - 1);
  ticks += `<text class="wx-ax" x="${L - 5}" y="${T - 4}" text-anchor="end">mm</text><text class="wx-ax" x="${W - R + 5}" y="${T - 4}">°C</text>`;
  const mi = markDate ? w.days.findIndex(d => d.date === markDate) : -1;
  const mk = mi >= 0 ? `<line class="wx-mark" x1="${x(mi) + bw / 2}" x2="${x(mi) + bw / 2}" y1="${T - 4}" y2="${T + ih}"/><text class="wx-mark-t" x="${x(mi) + bw / 2 - 4}" y="${T + 6}" text-anchor="end">${t("disaster")}</text>` : "";
  return `<svg class="wx-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t("Daily precipitation and maximum temperature"))}">
    <line class="wx-zero" x1="${L}" x2="${W - R}" y1="${yT(0)}" y2="${yT(0)}"/>
    <line class="wx-base" x1="${L}" x2="${W - R}" y1="${T + ih}" y2="${T + ih}"/>
    ${bars}<path class="wx-temp" d="${line}"/>${mk}${ticks}
  </svg>
  <div class="wx-legend"><span><i class="sw wx-rain"></i>${t("Rain (mm)")}</span><span><i class="sw wx-snow"></i>${t("Snow, as water (mm)")}</span><span><i class="ln"></i>${t("Highest temperature (°C)")}</span><span><i class="ln dash"></i>0 °C</span></div>`;
}
