// ============================================================
//  METHODOLOGY PAGE, section 6a: rule test on NASA POWER weather.
//  Built from data/validation_nasa_power.js (made by tools/validate_rules.mjs).
// ============================================================
(function () {
  const V = typeof VALIDATION_POWER !== "undefined" ? VALIDATION_POWER : null;
  const el = id => document.getElementById(id);
  if (!V) { el("validation-power").hidden = true; return; }
  const e = v => String(v ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const RESULT = { "-1": "Unknown", 0: "Missed (no threshold)", 1: "Hit (Elevated)", 2: "Hit (High)" };
  const plain = key => key.split("{").map(part => part.includes("}") ? "…" + part.slice(part.indexOf("}") + 1) : part).join("");

  el("vpSummary").innerHTML = `<b>${V.hits} of ${V.events.length} events</b> reached Elevated or High within the 3 days before. Generated ${e(V.generated)} from ${e(V.source)}.`;

  el("vpEvents").innerHTML = V.events.map(ev => {
    const lvl = ev.maxLevel >= 1 ? ev.maxLevel : -1;
    const why = ev.maxLevel >= 1 && ev.reasons ? `<br><small>${e([...new Set(ev.reasons)].map(plain).join("; "))}</small>` : "";
    const wx = (ev.weather || []).map(w => `${e(w.date.slice(5))}: ${w.precip == null ? "–" : w.precip.toFixed(1) + " mm"}${w.snow ? " (snow)" : ""}, max ${w.tmax} °C`).join("<br>");
    return `<tr><td><b>${e(ev.name)}</b><br><small class="mono">${e(ev.date)}</small></td><td>${e(ev.hazard)}</td><td>${e(ev.town)}</td>
      <td><span class="pill" data-l="${lvl}">${e(RESULT[ev.maxLevel] ?? "—")}</span>${why}</td><td class="details">${wx}</td></tr>`;
  }).join("");

  el("vpTowns").innerHTML = Object.entries(V.towns).map(([town, v]) => {
    const causes = Object.entries(v.mudflowCause || {});
    const heat = causes.filter(([k]) => k.startsWith("hot day ({t} °C): fast")).reduce((a, [, n]) => a + n, 0);
    const all = causes.reduce((a, [, n]) => a + n, 0);
    const cell = h => (v.stat[h] ? `${v.stat[h].elevatedDaysPerYear} <small>(high ${v.stat[h].highDaysPerYear})</small>` : "–");
    return `<tr><td><b>${e(town)}</b><br><small>grid ${v.gridAlt} m → ${v.forecastAlt} m</small></td><td class="num">${cell("avalanche")}</td>
      <td class="num">${cell("rockfall")}</td><td class="num">${cell("mudflow")}</td><td class="num">${all ? Math.round(100 * heat / all) + "%" : "–"}</td></tr>`;
  }).join("");

  const sus = Object.entries(V.towns).flatMap(([town, v]) => (v.suspicious || []).map(x => town + " " + x));
  el("vpSuspicious").innerHTML = sus.length
    ? `<b>Possible data problem:</b> all days with 100 mm or more fall in 2020–2024 (${e(sus.slice(0, 6).join("; "))}${sus.length > 6 ? " …" : ""}), with nothing similar in 1991–2019. This looks like a change in the NASA product, not real storms; the Simulation page already leaves precipitation after 2019 out (section 4b). Results for events after 2019 are less reliable.`
    : "";
})();
