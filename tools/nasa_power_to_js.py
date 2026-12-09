"""
Convert the NASA POWER daily weather workbook (one sheet per town, 1991-2025)
into data/climate_nasa_power.js, which the Simulation and Past disasters pages load.

Usage (from the project folder):
    pip install openpyxl
    python tools/nasa_power_to_js.py source/GBAO_daily_weather_1991-2025_NASA_POWER.xlsx data/climate_nasa_power.js

The workbook must look like GBAO_daily_weather_1991-2025_NASA_POWER.xlsx:
  * sheet "About" with a table "Town | Lat | Lon | Grid-cell elevation (m) | Missing values"
  * one sheet per town with columns
    Date | Max temp (°C) | Min temp (°C) | Mean temp (°C) | Precipitation (mm) | Max wind speed 10 m (m/s)
  * the sheet "Regional Average" is skipped (it only holds formulas)

The values are stored as integers in tenths (12.3 °C -> 123) to keep the file small.
Missing values (-999 or empty) are stored as null.

The script also prints a quality check. It found that from 2020 on, NASA POWER precipitation
has single days of 50-266 mm at towns that get only 90-400 mm a year (26 such days in 2020-2024,
1 in 1991-2019). PRECIP_RELIABLE_UNTIL below tells the app to use precipitation extremes only up to then.
"""
import argparse, datetime as dt, json, math, sys
import openpyxl

PRECIP_RELIABLE_UNTIL = "2019-12-31"
BIG_DAY_MM = 50


def num(v):
    if v is None or v == "" or v == -999:
        return None
    try:
        v = float(v)
    except (TypeError, ValueError):
        return None
    return None if math.isnan(v) else v


def tenths(v):
    return None if v is None else int(round(v * 10))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("xlsx")
    ap.add_argument("out_js")
    a = ap.parse_args()

    wb = openpyxl.load_workbook(a.xlsx, read_only=True, data_only=True)

    # ---- towns and grid-cell elevations from the About sheet ----
    towns, in_table = [], False
    for row in wb["About"].iter_rows(values_only=True):
        if row and row[0] == "Town":
            in_table = True
            continue
        if in_table and row and row[0] and isinstance(row[1], (int, float)):
            towns.append({"name": str(row[0]), "lat": float(row[1]), "lon": float(row[2]), "gridElev_m": int(round(float(row[3])))})
    if not towns:
        sys.exit("No town table found in the About sheet.")

    start, days, data = None, None, {}
    for t in towns:
        if t["name"] not in wb.sheetnames:
            sys.exit(f"Sheet {t['name']} is missing.")
        rows = [r for r in wb[t["name"]].iter_rows(min_row=2, values_only=True) if r and isinstance(r[0], dt.datetime)]
        first = rows[0][0].date()
        if start is None:
            start, days = first, len(rows)
        elif first != start or len(rows) != days:
            sys.exit(f"{t['name']}: dates differ from the first town ({first}, {len(rows)} days).")
        for i, r in enumerate(rows):          # dates must be one after another, with no gaps
            if r[0].date() != start + dt.timedelta(days=i):
                sys.exit(f"{t['name']}: date gap at row {i + 2} ({r[0].date()}).")
        data[t["name"]] = {
            "tx": [tenths(num(r[1])) for r in rows],   # max temperature
            "tm": [tenths(num(r[3])) for r in rows],   # mean temperature
            "p":  [tenths(num(r[4])) for r in rows],   # precipitation
        }

    # ---- quality check: very wet days before and after PRECIP_RELIABLE_UNTIL ----
    cut = dt.date.fromisoformat(PRECIP_RELIABLE_UNTIL)
    before = after = 0
    for t in towns:
        for i, v in enumerate(data[t["name"]]["p"]):
            if v is not None and v >= BIG_DAY_MM * 10:
                if start + dt.timedelta(days=i) <= cut:
                    before += 1
                else:
                    after += 1
    print(f"Days with {BIG_DAY_MM} mm or more (all towns): {before} up to {PRECIP_RELIABLE_UNTIL}, {after} after.")

    out = {
        "title": "Daily weather for 8 GBAO towns, NASA POWER",
        "source": "NASA POWER Daily API v2 (power.larc.nasa.gov), community AG, MERRA-2 based. Grid about 0.5° x 0.625° (~55 km).",
        "file": "source/GBAO_daily_weather_1991-2025_NASA_POWER.xlsx",
        "start": start.isoformat(),
        "days": days,
        "precipReliableUntil": PRECIP_RELIABLE_UNTIL,
        "precipNote": f"From 2020 on, NASA POWER precipitation has many single days of 50-266 mm ({after} town-days in "
                      f"{cut.year + 1}-{(start + dt.timedelta(days=days - 1)).year}, against {before} in {start.year}-{cut.year}) at towns that "
                      "get 90-400 mm a year. They are not real storms, so precipitation after 2019 is not used for storm statistics.",
        "towns": towns,
        "data": data,
    }
    with open(a.out_js, "w", encoding="utf-8") as f:
        f.write("// Made by tools/nasa_power_to_js.py from " + out["file"] + ". Do not edit by hand.\n")
        f.write("// Daily values in tenths: tx = max temperature, tm = mean temperature (°C x 10), p = precipitation (mm x 10).\n")
        f.write("// Temperatures are at the grid-cell elevation (gridElev_m), often 1-2 km above the town.\n")
        f.write("const NASA_POWER = " + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print(f"Wrote {a.out_js}: {len(towns)} towns, {days} days from {start}.")


if __name__ == "__main__":
    main()
