# NASA POWER daily weather (Excel) → daily records per town for the rule validation (tools/validate_rules.mjs).
#
#   pip install pandas openpyxl
#   python tools/power_to_days.py source/GBAO_daily_weather_1991-2025_NASA_POWER.xlsx power_days.json
#
# What it does, and why:
# · Temperatures are moved from the grid-cell height to the valley's forecast altitude (−6.5 °C per 1000 m),
#   because the app's thresholds are meant for that altitude.
# · NASA POWER gives total precipitation only. A day with mean temperature ≤ 1 °C (at forecast altitude) counts
#   as snow, otherwise as rain. 1 mm of water ≈ 1 cm of new snow (density about 100 kg/m³). Both are approximations.
# · Missing values stay missing (null).
import sys, json
import pandas as pd

src, out = sys.argv[1], sys.argv[2]
GRID = {"Khorog": 3416, "Murghab": 4381, "Ishkashim": 4212, "Rushan": 3419, "Vanj": 3376, "Kalai-Khumb": 2757, "Roshtqala": 4081, "Karakul": 4442}
# town → (app section, forecast altitude in data/sections.js, hazards mapped in that section). No section → own grid height.
SEC = {"Khorog": ("khg", 2800, ["avalanche", "rockfall"]), "Rushan": ("rkh", 2900, ["avalanche"]), "Vanj": ("vanj", 2800, ["avalanche"]),
       "Kalai-Khumb": ("kkh", 2000, ["avalanche"]), "Roshtqala": ("pj3", 3000, ["avalanche"]), "Ishkashim": ("pj4", 3000, ["avalanche"]),
       "Murghab": (None, 4381, []), "Karakul": (None, 4442, [])}

res = {}
for town, grid_alt in GRID.items():
    d = pd.read_excel(src, town)
    d.columns = ["date", "tmax", "tmin", "tmean", "precip", "wind"]
    alt = SEC[town][1]
    dT = 0.0065 * (grid_alt - alt)
    days = []
    for r in d.itertuples(index=False):
        tmean = None if pd.isna(r.tmean) else r.tmean + dT
        p = None if pd.isna(r.precip) else float(r.precip)
        snow = None if p is None or tmean is None else (p if tmean <= 1 else 0.0)
        rain = None if p is None or tmean is None else (p if tmean > 1 else 0.0)
        days.append({"date": r.date.strftime("%Y-%m-%d"), "snow": None if snow is None else round(snow, 1),
                     "rain": None if rain is None else round(rain, 1), "tmax": None if pd.isna(r.tmax) else round(r.tmax + dT, 1),
                     "precip": p, "wind": None if pd.isna(r.wind) else float(r.wind)})
    res[town] = {"section": SEC[town][0], "alt": alt, "gridAlt": grid_alt, "hazards": SEC[town][2], "days": days}

json.dump(res, open(out, "w"))
print("Wrote", out, {k: len(v["days"]) for k, v in res.items()})
