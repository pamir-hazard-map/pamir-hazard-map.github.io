// Made by tools/validate_rules.mjs — run it again instead of editing by hand.
const VALIDATION_POWER = {
 "generated": "2026-12-09",
 "source": "NASA POWER daily (MERRA-2), 1991–2025, 8 GBAO grid cells (~55 km)",
 "method": "js/rules.js DEFAULT_THRESHOLDS; temperature moved to forecast altitude (−6.5 °C/km); precipitation counted as snow when mean temperature ≤ 1 °C (1 mm ≈ 1 cm)",
 "thresholds": {
  "newSnowWatch_cm": 15,
  "newSnowWarning_cm": 30,
  "snow3dWatch_cm": 25,
  "snow3dWarning_cm": 50,
  "warmAfterSnow_cm": 20,
  "warmDay_C": 5,
  "rainOnSnow_mm": 5,
  "rainWatch_mm": 15,
  "rainWarning_mm": 30,
  "meltSnow_cm": 10,
  "hotDay_C": 18,
  "hotRain_mm": 10
 },
 "events": [
  {
   "name": "Khorog avalanches",
   "date": "2023-02-15",
   "hazard": "avalanche",
   "town": "Khorog",
   "source": "data/events.js (Deadly avalanches in Khorog)",
   "maxLevel": 0,
   "reasons": [],
   "weather": [
    {
     "date": "2023-02-12",
     "precip": 0,
     "snow": 0,
     "tmax": -3.4,
     "wind": 2.66
    },
    {
     "date": "2023-02-13",
     "precip": 0.8,
     "snow": 0.8,
     "tmax": -2.2,
     "wind": 6.29
    },
    {
     "date": "2023-02-14",
     "precip": 10.94,
     "snow": 10.9,
     "tmax": 1.4,
     "wind": 6.46
    },
    {
     "date": "2023-02-15",
     "precip": 4.13,
     "snow": 4.1,
     "tmax": 2.5,
     "wind": 7.06
    }
   ]
  },
  {
   "name": "Barsem mudflow",
   "date": "2015-07-16",
   "hazard": "mudflow",
   "town": "Khorog",
   "source": "data/events.js (Barsem mudflows and the Gunt river lake)",
   "maxLevel": 1,
   "reasons": [
    "hot day ({t} °C): fast glacier melt, mudflow risk in side valleys"
   ],
   "weather": [
    {
     "date": "2015-07-13",
     "precip": 0.01,
     "snow": 0,
     "tmax": 27.4,
     "wind": 5.61
    },
    {
     "date": "2015-07-14",
     "precip": 0,
     "snow": 0,
     "tmax": 29.3,
     "wind": 6.36
    },
    {
     "date": "2015-07-15",
     "precip": 0,
     "snow": 0,
     "tmax": 29.4,
     "wind": 6.37
    },
    {
     "date": "2015-07-16",
     "precip": 0,
     "snow": 0,
     "tmax": 29.8,
     "wind": 6.48
    }
   ]
  },
  {
   "name": "Dasht mudflow",
   "date": "2002-08-07",
   "hazard": "mudflow",
   "town": "Roshtqala",
   "source": "data/events.js + GLIDE FL-2002-000505-TJK",
   "maxLevel": 1,
   "reasons": [
    "hot day ({t} °C): fast glacier melt, mudflow risk in side valleys"
   ],
   "weather": [
    {
     "date": "2002-08-04",
     "precip": 0,
     "snow": 0,
     "tmax": 23,
     "wind": 5.62
    },
    {
     "date": "2002-08-05",
     "precip": 0,
     "snow": 0,
     "tmax": 24.9,
     "wind": 4.97
    },
    {
     "date": "2002-08-06",
     "precip": 0,
     "snow": 0,
     "tmax": 26.8,
     "wind": 5.46
    },
    {
     "date": "2002-08-07",
     "precip": 0,
     "snow": 0,
     "tmax": 26,
     "wind": 5.82
    }
   ]
  },
  {
   "name": "Darvoz mudflows",
   "date": "2016-05-12",
   "hazard": "mudflow",
   "town": "Kalai-Khumb",
   "source": "GLIDE (mudflows in 11 districts incl. Darvoz)",
   "maxLevel": 0,
   "reasons": [],
   "weather": [
    {
     "date": "2016-05-09",
     "precip": 9.76,
     "snow": 0,
     "tmax": 18.1,
     "wind": 7.65
    },
    {
     "date": "2016-05-10",
     "precip": 7.42,
     "snow": 0,
     "tmax": 18.3,
     "wind": 7.45
    },
    {
     "date": "2016-05-11",
     "precip": 11.06,
     "snow": 0,
     "tmax": 19.9,
     "wind": 4.47
    },
    {
     "date": "2016-05-12",
     "precip": 12.13,
     "snow": 0,
     "tmax": 16.3,
     "wind": 5.84
    }
   ]
  }
 ],
 "hits": 2,
 "towns": {
  "Khorog": {
   "section": "khg",
   "forecastAlt": 2800,
   "gridAlt": 3416,
   "years": 35,
   "stat": {
    "avalanche": {
     "elevatedDaysPerYear": 1,
     "highDaysPerYear": 0.2,
     "episodesPerYear": 0.5
    },
    "rockfall": {
     "elevatedDaysPerYear": 0.9,
     "highDaysPerYear": 0,
     "episodesPerYear": 0.7
    },
    "mudflow": {
     "elevatedDaysPerYear": 83.3,
     "highDaysPerYear": 0.1,
     "episodesPerYear": 4.6
    }
   },
   "mudflowCause": {
    "{r} mm rain in one day: mudflow risk": 19,
    "hot day ({t} °C): fast glacier melt, mudflow risk in side valleys": 2896,
    "hot day ({t} °C) with {r} mm rain: glacier-melt mudflow risk": 1,
    "{r} mm rain in one day: mudflow and flood risk": 1
   },
   "suspicious": [
    "2024-01-26: 124 mm"
   ]
  },
  "Murghab": {
   "section": null,
   "forecastAlt": 4381,
   "gridAlt": 4381,
   "years": 35,
   "stat": {
    "avalanche": {
     "elevatedDaysPerYear": 0.3,
     "highDaysPerYear": 0.3,
     "episodesPerYear": 0.1
    },
    "mudflow": {
     "elevatedDaysPerYear": 15.8,
     "highDaysPerYear": 0,
     "episodesPerYear": 4.4
    }
   },
   "mudflowCause": {
    "hot day ({t} °C): fast glacier melt, mudflow risk in side valleys": 554
   },
   "suspicious": [
    "2021-02-21: 118 mm",
    "2024-01-26: 157 mm"
   ]
  },
  "Ishkashim": {
   "section": "pj4",
   "forecastAlt": 3000,
   "gridAlt": 4212,
   "years": 35,
   "stat": {
    "avalanche": {
     "elevatedDaysPerYear": 1.4,
     "highDaysPerYear": 0.3,
     "episodesPerYear": 0.6
    },
    "mudflow": {
     "elevatedDaysPerYear": 67.6,
     "highDaysPerYear": 0.2,
     "episodesPerYear": 6.3
    }
   },
   "mudflowCause": {
    "{r} mm rain in one day: mudflow risk": 21,
    "hot day ({t} °C): fast glacier melt, mudflow risk in side valleys": 2339,
    "{r} mm rain in one day: mudflow and flood risk": 6,
    "hot day ({t} °C) with {r} mm rain: glacier-melt mudflow risk": 4
   },
   "suspicious": []
  },
  "Rushan": {
   "section": "rkh",
   "forecastAlt": 2900,
   "gridAlt": 3419,
   "years": 35,
   "stat": {
    "avalanche": {
     "elevatedDaysPerYear": 1.7,
     "highDaysPerYear": 0.6,
     "episodesPerYear": 0.8
    },
    "mudflow": {
     "elevatedDaysPerYear": 80.2,
     "highDaysPerYear": 0.1,
     "episodesPerYear": 5.2
    }
   },
   "mudflowCause": {
    "{r} mm rain in one day: mudflow risk": 18,
    "hot day ({t} °C): fast glacier melt, mudflow risk in side valleys": 2786,
    "{r} mm rain in one day: mudflow and flood risk": 2,
    "hot day ({t} °C) with {r} mm rain: glacier-melt mudflow risk": 1
   },
   "suspicious": [
    "2021-02-21: 130 mm",
    "2024-01-26: 223 mm"
   ]
  },
  "Vanj": {
   "section": "vanj",
   "forecastAlt": 2800,
   "gridAlt": 3376,
   "years": 35,
   "stat": {
    "avalanche": {
     "elevatedDaysPerYear": 1.6,
     "highDaysPerYear": 0.6,
     "episodesPerYear": 0.9
    },
    "mudflow": {
     "elevatedDaysPerYear": 75.2,
     "highDaysPerYear": 0.1,
     "episodesPerYear": 5.8
    }
   },
   "mudflowCause": {
    "hot day ({t} °C): fast glacier melt, mudflow risk in side valleys": 2618,
    "{r} mm rain in one day: mudflow risk": 12,
    "{r} mm rain in one day: mudflow and flood risk": 2
   },
   "suspicious": [
    "2020-08-19: 169 mm",
    "2020-11-25: 187 mm",
    "2021-02-21: 208 mm",
    "2022-03-20: 234 mm",
    "2022-08-28: 169 mm",
    "2024-01-26: 247 mm"
   ]
  },
  "Kalai-Khumb": {
   "section": "kkh",
   "forecastAlt": 2000,
   "gridAlt": 2757,
   "years": 35,
   "stat": {
    "avalanche": {
     "elevatedDaysPerYear": 0.9,
     "highDaysPerYear": 0.3,
     "episodesPerYear": 0.5
    },
    "mudflow": {
     "elevatedDaysPerYear": 92.7,
     "highDaysPerYear": 0.4,
     "episodesPerYear": 3.1
    }
   },
   "mudflowCause": {
    "hot day ({t} °C): fast glacier melt, mudflow risk in side valleys": 3177,
    "{r} mm rain in one day: mudflow risk": 57,
    "hot day ({t} °C) with {r} mm rain: glacier-melt mudflow risk": 8,
    "{r} mm rain in one day: mudflow and flood risk": 8
   },
   "suspicious": [
    "2020-11-25: 103 mm",
    "2022-03-20: 132 mm"
   ]
  },
  "Roshtqala": {
   "section": "pj3",
   "forecastAlt": 3000,
   "gridAlt": 4081,
   "years": 35,
   "stat": {
    "avalanche": {
     "elevatedDaysPerYear": 1,
     "highDaysPerYear": 0.3,
     "episodesPerYear": 0.5
    },
    "mudflow": {
     "elevatedDaysPerYear": 74.8,
     "highDaysPerYear": 0.1,
     "episodesPerYear": 5.8
    }
   },
   "mudflowCause": {
    "{r} mm rain in one day: mudflow risk": 11,
    "hot day ({t} °C): fast glacier melt, mudflow risk in side valleys": 2605,
    "hot day ({t} °C) with {r} mm rain: glacier-melt mudflow risk": 2
   },
   "suspicious": [
    "2021-02-21: 176 mm",
    "2024-01-26: 266 mm"
   ]
  },
  "Karakul": {
   "section": null,
   "forecastAlt": 4442,
   "gridAlt": 4442,
   "years": 35,
   "stat": {
    "avalanche": {
     "elevatedDaysPerYear": 0.4,
     "highDaysPerYear": 0.1,
     "episodesPerYear": 0.2
    },
    "mudflow": {
     "elevatedDaysPerYear": 2,
     "highDaysPerYear": 0,
     "episodesPerYear": 0.9
    }
   },
   "mudflowCause": {
    "{r} mm rain in one day: mudflow risk": 2,
    "hot day ({t} °C): fast glacier melt, mudflow risk in side valleys": 68
   },
   "suspicious": [
    "2020-04-02: 103 mm"
   ]
  }
 }
};
