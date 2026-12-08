#!/usr/bin/env python3
"""Past / present / future timeline (பலன் காலவரிசை) for a Tamil jathagam.

Rates every dasa-bhukti period for life areas, adds Jupiter / Saturn / Rahu transits,
and finds windows for events (marriage, career, property, travel, children, education).
The agent turns this data into the written reading; nothing here is a certainty.

  python predict.py --chart chart.json                       # default: 10 years back, 10 ahead
  python predict.py --chart chart.json --from 2015 --to 2035 --format json
  python predict.py --date 1998-03-14 --time 06:45 --place Madurai   # computes the chart itself
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import jathagam_core as jc  # noqa: E402

AREAS = {  # houses from lagna that an area depends on, and natural karakas
    "career": {"ta": "தொழில், வேலை", "houses": [10, 6, 11, 2], "karaka": ["Saturn", "Sun", "Mercury"]},
    "finance": {"ta": "பணம், வருமானம்", "houses": [2, 11, 9, 5], "karaka": ["Jupiter", "Venus"]},
    "marriage": {"ta": "திருமணம், உறவு", "houses": [7, 2, 11, 5], "karaka": ["Venus", "Jupiter"]},
    "education": {"ta": "கல்வி", "houses": [4, 5, 9, 2], "karaka": ["Mercury", "Jupiter"]},
    "property": {"ta": "வீடு, வாகனம், சொத்து", "houses": [4, 11, 2], "karaka": ["Mars", "Venus", "Saturn"]},
    "children": {"ta": "குழந்தைகள்", "houses": [5, 9, 2], "karaka": ["Jupiter"]},
    "travel": {"ta": "பயணம், வெளிநாடு", "houses": [12, 9, 3, 7], "karaka": ["Rahu", "Moon"]},
    "health": {"ta": "உடல் நலம்", "houses": [1, 6, 8, 12], "karaka": ["Sun", "Moon"]},
}
THEMES = {
    "Sun": "அரசு, அதிகாரம், தந்தை, தன்னம்பிக்கை, பதவி",
    "Moon": "மனம், தாய், பயணம், மக்கள் தொடர்பு, மாற்றங்கள்",
    "Mars": "முயற்சி, தைரியம், சொத்து, சகோதரர், தொழில்நுட்பம்",
    "Mercury": "கல்வி, வணிகம், தகவல் தொடர்பு, கணக்கு, திறமை",
    "Jupiter": "அறிவு, வளர்ச்சி, சுபகாரியம், குழந்தைகள், ஆசிரியர்",
    "Venus": "திருமணம், அன்பு, வசதி, கலை, வாகனம்",
    "Saturn": "உழைப்பு, பொறுப்பு, நிலைத்தன்மை, தாமதம் பின் வெற்றி",
    "Rahu": "திடீர் மாற்றம், வெளிநாடு, தொழில்நுட்பம், புதிய வாய்ப்புகள்",
    "Ketu": "ஆன்மிகம், ஆராய்ச்சி, விலகல், உள்நோக்கு",
}
HOUSE_TA = {1: "தன் நலம், தோற்றம்", 2: "குடும்பம், பணம், பேச்சு", 3: "முயற்சி, சகோதரர், குறும்பயணம்",
            4: "வீடு, தாய், வாகனம், கல்வி", 5: "குழந்தைகள், அறிவு, காதல்", 6: "போட்டி, கடன், உடல்நலம், சேவை",
            7: "திருமணம், கூட்டாளி", 8: "திடீர் நிகழ்வுகள், ஆராய்ச்சி, மாமனார் வீடு", 9: "அதிர்ஷ்டம், தந்தை, நீண்ட பயணம்",
            10: "தொழில், பதவி", 11: "லாபம், ஆசைகள் நிறைவேறுதல், நண்பர்கள்", 12: "செலவு, வெளிநாடு, ஓய்வு, ஆன்மிகம்"}
TONE = [(3, "மிகச் சிறப்பு"), (1, "நல்லது"), (-1, "கலப்பு"), (-99, "கவனம் தேவை")]


def planet_strength(p: dict) -> int:
    s = 0
    d = p["dignity"]
    if d.startswith("உச்சம்") or d.startswith("ஆட்சி"):
        s += 2
    elif d.startswith("நட்பு"):
        s += 1
    elif d.startswith("பகை"):
        s -= 1
    elif d.startswith("நீசம்"):
        s -= 2
    if p["combust"]:
        s -= 1
    if p["vargottama"]:
        s += 1
    h = p["house"]
    if h in (1, 4, 5, 7, 9, 10):
        s += 1
    elif h in (6, 8, 12) and not any(x in (6, 8, 12) for x in p["lord_of_houses"]):
        s -= 1
    return s


def signified_houses(name: str, P: dict, lagna_sign: int) -> set:
    """Houses a planet gives results of: houses it rules and occupies; nodes act for their sign lord too."""
    p = P[name]
    hs = set(p["lord_of_houses"]) | {p["house"]}
    if name in ("Rahu", "Ketu"):
        lord = jc.SIGN_LORD[p["sign"]]
        hs |= set(P[lord]["lord_of_houses"])
    return hs


def transit_table(start: dt.date, end: dt.date) -> dict:
    """Sign changes of Jupiter, Saturn and Rahu between two dates (daily steps, sidereal Lahiri)."""
    jc.swe.set_sid_mode(jc.swe.SIDM_LAHIRI)
    F = jc.swe.FLG_SIDEREAL | jc.swe.FLG_MOSEPH
    out = {}
    for name, pid in (("Jupiter", 5), ("Saturn", 6), ("Rahu", jc.swe.MEAN_NODE)):
        rows, prev, d = [], None, start
        while d <= end:
            s = int(jc.swe.calc_ut(jc.swe.julday(d.year, d.month, d.day, 6.5), pid, F)[0][0] // 30)
            if s != prev:
                if rows:
                    rows[-1]["end"] = d.isoformat()
                rows.append({"sign": s, "sign_ta": jc.RASI_TA[s], "start": d.isoformat(), "end": end.isoformat()})
                prev = s
            d += dt.timedelta(days=1)
        out[name] = rows
    return out


def sign_on(table: list, day: dt.date) -> int:
    for r in table:
        if r["start"] <= day.isoformat() <= r["end"]:
            return r["sign"]
    return table[-1]["sign"]


def aspects_houses(sign: int, planet: str) -> set:
    return {(sign + n - 1) % 12 for n in {"Jupiter": [1, 5, 7, 9], "Saturn": [1, 3, 7, 10]}[planet]}


def build(chart: dict, start: dt.date, end: dt.date, today: dt.date) -> dict:
    P = {p["name"]: p for p in chart["planets"]}
    ls = chart["lagna"]["sign"]
    ms = chart["rasi"]["sign"]
    tt = transit_table(start - dt.timedelta(days=40), end + dt.timedelta(days=40))
    seventh = {(ls + 6) % 12, (ms + 6) % 12}
    tenth = {(ls + 9) % 12, (ms + 9) % 12}
    fourth = {(ls + 3) % 12}
    fifth = {(ls + 4) % 12, (ms + 4) % 12}
    periods = []
    for md in chart["dasa"]["mahadasas"]:
        for b in md["bhuktis"]:
            s, e = dt.date.fromisoformat(b["start"]), dt.date.fromisoformat(b["end"])
            if e < start or s > end:
                continue
            D, B = md["lord"], b["lord"]
            rel = jc.house_from(P[D]["sign"], P[B]["sign"])
            base = planet_strength(P[B]) + 0.5 * planet_strength(P[D])
            base += 1 if rel in (1, 5, 9, 10, 11) else -1 if rel in (6, 8, 12) else 0
            hsB, hsD = signified_houses(B, P, ls), signified_houses(D, P, ls)
            # monthly transit samples inside the period
            months, jup_good, sade, j7, j10, j4, j5 = [], 0, 0, 0, 0, 0, 0
            d = max(s, start)
            while d <= min(e, end):
                months.append(d)
                js, ss = sign_on(tt["Jupiter"], d), sign_on(tt["Saturn"], d)
                jup_good += jc.house_from(ms, js) in (2, 5, 7, 9, 11)
                sade += jc.house_from(ms, ss) in (12, 1, 2, 8)
                ja = aspects_houses(js, "Jupiter")
                j7 += bool(ja & seventh)
                j10 += bool(ja & tenth)
                j4 += bool(ja & fourth)
                j5 += bool(ja & fifth)
                d += dt.timedelta(days=30)
            n = max(len(months), 1)
            gochara = (jup_good / n) - (sade / n)
            areas = {}
            for k, a in AREAS.items():
                hits = len(hsB & set(a["houses"])) + 0.5 * len(hsD & set(a["houses"]))
                hits += 0.7 * (B in a["karaka"]) + 0.35 * (D in a["karaka"])
                if k == "health":
                    score = -hits * 0.6 + 0.4 * base
                else:
                    score = hits * (1 + 0.25 * base)
                areas[k] = round(score + gochara, 2)
            total = round(base + gochara, 2)
            tone = next(t for lim, t in TONE if total >= lim)
            events = []
            age = (s.year + e.year) / 2 - int(chart["input"]["date"][:4])
            mar_lords = {jc.SIGN_LORD[(ls + 6) % 12], "Venus", "Rahu", chart["lagna"]["lord"]} | \
                {x for x in jc.PLANETS if P[x]["house"] == 7}
            if age >= 20 and (B in mar_lords or D in mar_lords) and j7 / n >= 0.3:
                events.append("marriage")
            car_lords = {jc.SIGN_LORD[(ls + 9) % 12], "Saturn", "Sun"} | {x for x in jc.PLANETS if P[x]["house"] == 10}
            if age >= 18 and (B in car_lords or D in car_lords) and (j10 / n >= 0.3 or areas["career"] >= 3):
                events.append("career_rise")
            if age >= 21 and (4 in hsB or B in ("Mars", "Venus")) and (j4 / n >= 0.3 or areas["property"] >= 3):
                events.append("property")
            if age >= 22 and 5 in hsB and j5 / n >= 0.3:
                events.append("children")
            if (12 in hsB or B == "Rahu") and areas["travel"] >= 2:
                events.append("travel_abroad")
            if 4 <= age < 26 and 4 in (hsB | hsD) and 5 in (hsB | hsD):
                events.append("education")
            when = "past" if e < today else "present" if s <= today <= e else "future"
            periods.append({
                "dasa": D, "dasa_ta": jc.PLANET_TA[D], "bhukti": B, "bhukti_ta": jc.PLANET_TA[B],
                "start": b["start"], "end": b["end"], "when": when, "score": total, "tone": tone,
                "relation": rel, "houses": sorted(hsB), "houses_ta": [HOUSE_TA[h] for h in sorted(hsB)],
                "themes_ta": THEMES[B], "areas": areas,
                "top_areas_ta": [AREAS[k]["ta"] for k, v in sorted(areas.items(), key=lambda x: -x[1])
                                 if k != "health" and v > 1.5][:3],
                "health_watch": areas["health"] < -1.5, "events": events,
                "transit": {"jupiter_good_share": round(jup_good / n, 2), "sade_or_ashtama_share": round(sade / n, 2)},
            })
    return {"from": start.isoformat(), "to": end.isoformat(), "today": today.isoformat(),
            "periods": periods, "transits": tt,
            "event_names_ta": {"marriage": "திருமண வாய்ப்பு", "career_rise": "தொழில் உயர்வு", "property": "வீடு/வாகனம்/சொத்து",
                               "children": "குழந்தை பாக்கியம்", "travel_abroad": "வெளியூர்/வெளிநாடு", "education": "கல்வி முன்னேற்றம்"}}


def to_md(chart: dict, t: dict) -> str:
    out = [f"# பலன் காலவரிசை ({t['from'][:4]}–{t['to'][:4]})", "",
           "| காலம் | தசை-புக்தி | தொனி | முக்கிய துறைகள் | வாய்ப்புகள் |", "|---|---|---|---|---|"]
    names = t["event_names_ta"]
    for p in t["periods"]:
        mark = {"past": "கடந்தது", "present": "▶ இப்போது", "future": "வரவிருக்கிறது"}[p["when"]]
        out.append(f"| {p['start']} → {p['end']} ({mark}) | {p['dasa_ta']}-{p['bhukti_ta']} | {p['tone']} ({p['score']}) | "
                   f"{', '.join(p['top_areas_ta']) or '-'}{' • உடல்நலம் கவனம்' if p['health_watch'] else ''} | "
                   f"{', '.join(names[e] for e in p['events']) or '-'} |")
    out += ["", "## கோசார மாற்றங்கள்"]
    for n, rows in t["transits"].items():
        out.append(f"- {jc.PLANET_TA[n]}: " + "; ".join(f"{r['sign_ta']} {r['start']} → {r['end']}" for r in rows))
    out += ["", "குறிப்பு: மதிப்பெண்கள் தசை-புக்தி அதிபதிகளின் பலம், அவர்கள் தரும் பாவங்கள், கோசார குரு/சனி ஆகியவற்றின் "
            "அடிப்படையில் கணக்கிடப்பட்டவை. இவை போக்குகள் மட்டுமே; உறுதியான முன்கணிப்புகள் அல்ல."]
    return "\n".join(out)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--chart", help="chart JSON from jathagam.py --format json")
    ap.add_argument("--date"); ap.add_argument("--time"); ap.add_argument("--place", default="")
    ap.add_argument("--lat", type=float); ap.add_argument("--lon", type=float); ap.add_argument("--tz", type=float, default=5.5)
    ap.add_argument("--from", dest="start", type=int, help="first year (default: 10 years ago)")
    ap.add_argument("--to", dest="end", type=int, help="last year (default: 10 years ahead)")
    ap.add_argument("--today", help="YYYY-MM-DD (default: today)")
    ap.add_argument("--format", choices=["md", "json"], default="md")
    a = ap.parse_args()
    today = dt.date.fromisoformat(a.today) if a.today else dt.date.today()
    if a.chart:
        chart = json.loads(Path(a.chart).read_text(encoding="utf-8"))
    else:
        from jathagam import parse_date, parse_time
        lat, lon = (a.lat, a.lon) if a.lat is not None else jc.find_place(a.place) or (None, None)
        if lat is None:
            raise SystemExit("give --chart, or --date --time with --place or --lat/--lon")
        chart = jc.compute("", "", dt.datetime.combine(parse_date(a.date), parse_time(a.time)), lat, lon, a.tz, a.place,
                           "mean", today)
    birth_year = int(chart["input"]["date"][:4])
    start = dt.date(max(a.start or today.year - 10, birth_year), 1, 1)
    end = dt.date(a.end or today.year + 10, 12, 31)
    t = build(chart, start, end, today)
    print(json.dumps(t, ensure_ascii=False, indent=1) if a.format == "json" else to_md(chart, t))


if __name__ == "__main__":
    main()
