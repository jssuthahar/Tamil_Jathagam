#!/usr/bin/env python3
"""Compute a full Tamil jathagam and print it as JSON or Markdown.

Examples
  python jathagam.py --name "Kavya" --gender F --date 1998-03-14 --time 06:45 --place Madurai
  python jathagam.py --date 1990-11-02 --time 21:10 --lat 13.08 --lon 80.27 --format md
  python jathagam.py ... --format json --out chart.json   # then: python report.py chart.json
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import jathagam_core as jc  # noqa: E402


def parse_args(argv=None):
    ap = argparse.ArgumentParser(description="Tamil Jathagam calculator (Lahiri, Swiss Ephemeris)")
    ap.add_argument("--name", default="")
    ap.add_argument("--gender", default="", help="M / F")
    ap.add_argument("--date", required=True, help="YYYY-MM-DD or DD/MM/YYYY")
    ap.add_argument("--time", required=True, help="HH:MM (24h) or e.g. 9:22AM")
    ap.add_argument("--place", default="", help="town name from the built-in list (see --list-places)")
    ap.add_argument("--lat", type=float)
    ap.add_argument("--lon", type=float)
    ap.add_argument("--tz", type=float, default=5.5, help="UTC offset in hours (IST = 5.5)")
    ap.add_argument("--node", choices=["mean", "true"], default="mean", help="Rahu/Ketu node")
    ap.add_argument("--on", help="date for current dasa and transits, YYYY-MM-DD (default today)")
    ap.add_argument("--year-days", type=float, default=365.2425,
                    help="dasa year length; 365.25 or 360 for some traditions")
    ap.add_argument("--format", choices=["json", "md"], default="md")
    ap.add_argument("--out", help="write to this file instead of stdout")
    ap.add_argument("--list-places", action="store_true")
    if "--list-places" in (argv or sys.argv[1:]):
        print(", ".join(sorted(jc.PLACES)))
        sys.exit(0)
    return ap.parse_args(argv)


def parse_date(s: str) -> dt.date:
    for f in ("%Y-%m-%d", "%d/%m/%Y", "%d-%m-%Y", "%d.%m.%Y"):
        try:
            return dt.datetime.strptime(s.strip(), f).date()
        except ValueError:
            pass
    raise SystemExit(f"Cannot read date {s!r}; use YYYY-MM-DD or DD/MM/YYYY")


def parse_time(s: str) -> dt.time:
    t = s.strip().upper().replace(".", ":").replace(" ", "")
    for f in ("%H:%M", "%H:%M:%S", "%I:%M%p", "%I%p", "%I:%M:%S%p"):
        try:
            return dt.datetime.strptime(t, f).time()
        except ValueError:
            pass
    raise SystemExit(f"Cannot read time {s!r}; use HH:MM (24h) or 9:22AM")


def to_markdown(c: dict) -> str:
    i, p, L = c["input"], c["panchangam"], c["lagna"]
    nk, ra, d = c["nakshatra"], c["rasi"], c["dasa"]
    out = [f"# {i['name'] or 'ஜாதகம்'} ஜாதகம்", "",
           f"{i['date']} {i['time']} (UTC{i['tz']:+g}) • {i['place'] or ''} ({i['lat']:.4f}, {i['lon']:.4f})",
           f"அயனாம்சம்: லஹிரி {c['ayanamsa_dms']}", "",
           "## சுருக்கம்",
           f"- லக்னம்: {L['ta']} ({L['en']}) {jc.dms(L['deg_in_sign'])}, அதிபதி {jc.PLANET_TA[L['lord']]}"
           + (" ⚠ ராசி எல்லைக்கு அருகில்; பிறந்த நேரத்தை உறுதி செய்யவும்" if L["near_cusp"] else ""),
           f"- ராசி: {ra['ta']} ({ra['en']}), அதிபதி {jc.PLANET_TA[ra['lord']]}",
           f"- நட்சத்திரம்: {nk['ta']} ({nk['en']}) {nk['pada']}ம் பாதம், அதிபதி {jc.PLANET_TA[nk['lord']]}",
           f"- கணம் {nk['gana_ta']} • யோனி {nk['yoni_ta']} • {nk['rajju_ta']}", "",
           "## பஞ்சாங்கம்",
           f"- {p['tamil_year_ta']} வருடம், {p['tamil_month_ta']} {p['tamil_date']}, {p['weekday_ta']}",
           f"- திதி: {p['paksha_ta']} {p['tithi_ta']}",
           f"- நட்சத்திரம்: {p['nakshatra_ta']} {p['pada']}ம் பாதம் • யோகம்: {p['yoga_ta']} • கரணம்: {p['karana_ta']}",
           f"- சூரிய உதயம் {p['sunrise']} • அஸ்தமனம் {p['sunset']} • உதயாதி நாழிகை {p['udayadi_nazhigai']}", "",
           "## கிரக நிலைகள்",
           "| கிரகம் | ராசி | பாகை | நட்சத்திரம்-பாதம் | பாவம் | நவாம்சம் | நிலை |",
           "|---|---|---|---|---|---|---|"]
    for x in c["planets"]:
        flags = [x["dignity"]] + (["வக்ரம்"] if x["retro"] else []) + (["அஸ்தங்கம்"] if x["combust"] else []) \
            + (["வர்கோத்தமம்"] if x["vargottama"] else [])
        out.append(f"| {x['ta']} | {x['sign_ta']} | {x['dms']} | {x['nakshatra_ta']} {x['pada']} | "
                   f"{x['house']} | {x['navamsa_ta']} | {', '.join(f for f in flags if f)} |")
    out += ["", "## ராசி கட்டம்", "```", south_chart(c, "sign"), "```",
            "## நவாம்சம்", "```", south_chart(c, "navamsa"), "```", "",
            "## விம்சோத்தரி தசை", f"- பிறப்பு: {d['balance_ta']}"]
    cur = d["current"]
    if cur.get("dasa"):
        out.append(f"- {d['as_of']} அன்று: {cur['dasa']['ta']} தசை ({cur['dasa']['start']} → {cur['dasa']['end']}), "
                   f"{cur['bhukti']['ta']} புக்தி ({cur['bhukti']['start']} → {cur['bhukti']['end']}), "
                   f"{cur['antara']['ta']} அந்தரம் ({cur['antara']['start']} → {cur['antara']['end']})")
    out += ["", "| தசை | தொடக்கம் | முடிவு |", "|---|---|---|"]
    for m in d["mahadasas"][:9]:
        out.append(f"| {m['ta']} ({m['years']}) | {m['start']} | {m['end']} |")
    ds = c["doshas"]
    ch = ds["chevvai"]
    out += ["", "## தோஷங்கள்",
            f"- செவ்வாய் தோஷம்: {ch['status']} (செவ்வாய் இடம்: "
            + ", ".join(f"{k} {v}" for k, v in ch["mars_house_from"].items()) + ")"]
    out += [f"  - விதிவிலக்கு: {e}" for e in ch["exceptions"]]
    out += [f"- ராகு-கேது தோஷம்: {ds['rahu_ketu']['status']} {'; '.join(ds['rahu_ketu']['details'])}",
            f"- கால சர்ப்ப தோஷம்: {ds['kala_sarpa']['status']}",
            f"- புனர்பூ தோஷம் (சந்திரன்-சனி): {ds['punarphoo']['status']}",
            f"- பாப சாம்ய புள்ளிகள்: {ds['papa_samyam']['points']}", "", "## யோகங்கள்"]
    out += [f"- {y['name']}: {y['why']}" for y in c["yogas"]] or ["- குறிப்பிடத்தக்க யோகங்கள் இல்லை"]
    t = c["transits"]
    out += ["", f"## கோசாரம் ({t['date']})"]
    for n, v in t["planets"].items():
        out.append(f"- {jc.PLANET_TA[n]}: {v['sign_ta']} (ராசிக்கு {v['from_moon']}, லக்னத்திற்கு {v['from_lagna']})")
    out += [f"- சனி: {t['sani']}", f"- குரு பலம்: {'உண்டு' if t['guru_bala'] else 'இல்லை'}", "",
            "## பாவ அதிபதிகள்", "| பாவம் | ராசி | அதிபதி | அதிபதி இருக்கும் பாவம் | கிரகங்கள் |", "|---|---|---|---|---|"]
    for h in c["houses"]:
        out.append(f"| {h['house']} | {h['sign_ta']} | {h['lord_ta']} | {h['lord_in_house']} | "
                   f"{', '.join(jc.PLANET_TA[x] for x in h['occupants'])} |")
    return "\n".join(out)


def south_chart(c: dict, key: str) -> str:
    cells = {i: [] for i in range(12)}
    for x in c["planets"]:
        cells[x[key]].append(x["short_ta"] + ("(வ)" if x["retro"] else ""))
    grid = [[11, 0, 1, 2], [10, None, None, 3], [9, None, None, 4], [8, 7, 6, 5]]
    w = 16
    lines = []
    for row in grid:
        lines.append("+" + "+".join("-" * w for _ in row) + "+")
        txt = [(" ".join(cells[s]) if s is not None else "") for s in row]
        name = [(jc.RASI_TA[s] if s is not None else "") for s in row]
        lines.append("|" + "|".join(n[:w].ljust(w) for n in name) + "|")
        lines.append("|" + "|".join(t[:w].ljust(w) for t in txt) + "|")
    lines.append("+" + "+".join("-" * w for _ in grid[0]) + "+")
    return "\n".join(lines)


def main(argv=None):
    a = parse_args(argv)
    lat, lon = a.lat, a.lon
    if lat is None or lon is None:
        found = jc.find_place(a.place) if a.place else None
        if not found:
            raise SystemExit(f"Unknown place {a.place!r}. Pass --lat and --lon (decimal degrees), "
                             "or see --list-places.")
        lat, lon = found
    local = dt.datetime.combine(parse_date(a.date), parse_time(a.time))
    on = parse_date(a.on) if a.on else dt.date.today()
    chart = jc.compute(a.name, a.gender, local, lat, lon, a.tz, a.place, a.node, on, a.year_days)
    text = json.dumps(chart, ensure_ascii=False, indent=1) if a.format == "json" else to_markdown(chart)
    if a.out:
        Path(a.out).write_text(text, encoding="utf-8")
        print(f"wrote {a.out}")
    else:
        print(text)


if __name__ == "__main__":
    main()
