#!/usr/bin/env python3
"""Thirumana Porutham (Tamil 10-porutham marriage matching).

Either give both births (full charts are computed, and dosha samyam is checked too):
  python porutham.py --girl "2000-04-12 07:15 Madurai" --boy "1996-09-30 18:40 Chennai"
  python porutham.py --girl "2000-04-12 07:15 10.0 78.1" --boy "..."      # lat lon instead of town
or only the stars (nakshatra index 1-27 or English name, and pada 1-4):
  python porutham.py --girl-star Rohini:2 --boy-star Hasta:1
Add --format json for machine-readable output.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import jathagam_core as jc  # noqa: E402

VEDHAI = [(0, 17), (1, 16), (2, 15), (3, 14), (5, 21), (6, 20), (7, 19), (8, 18),
          (9, 26), (10, 25), (11, 24), (12, 23), (4, 22), (4, 13), (13, 22)]
YONI_ENEMY = [("Horse", "Buffalo"), ("Elephant", "Lion"), ("Goat", "Monkey"), ("Serpent", "Mongoose"),
              ("Dog", "Deer"), ("Cat", "Rat"), ("Cow", "Tiger")]
VASIYAM = {0: [4, 7], 1: [3, 6], 2: [5], 3: [7, 8], 4: [6], 5: [1, 11], 6: [9, 5],
           7: [3], 8: [11], 9: [0, 10], 10: [0], 11: [9]}


def star_sign(nak: int, pada: int) -> int:
    """Moon sign from nakshatra (0-26) and pada (1-4)."""
    return (nak * 4 + pada - 1) // 9


def count(a: int, b: int, n: int) -> int:
    """Inclusive count from a to b (both 0-based) in a cycle of n."""
    return (b - a) % n + 1


def match(g_nak: int, g_pada: int, b_nak: int, b_pada: int) -> dict:
    g_sign, b_sign = star_sign(g_nak, g_pada), star_sign(b_nak, b_pada)
    c = count(g_nak, b_nak, 27)
    rows = []

    def add(key, ta, ok, why, level=None):
        rows.append({"key": key, "ta": ta, "ok": ok, "level": level or ("உத்தமம்" if ok else "இல்லை"),
                     "why": why})

    # 1 Dinam
    r = c % 9
    add("dinam", "தினப் பொருத்தம்", r in (2, 4, 6, 8, 0),
        f"பெண் நட்சத்திரத்திலிருந்து ஆண் நட்சத்திரம் {c}வது; 9-ஆல் வகுத்த மீதி {r}")
    # 2 Ganam
    g, b = jc.GANA[g_nak], jc.GANA[b_nak]
    if g == b:
        ok, lvl = True, "உத்தமம்"
    elif {g, b} == {"Deva", "Manushya"}:
        ok, lvl = True, "மத்திமம்"
    elif b == "Rakshasa" and g != "Rakshasa":
        ok, lvl = (c > 14), ("மத்திமம் (14க்கு மேல்)" if c > 14 else "இல்லை")
    else:
        ok, lvl = False, "இல்லை"
    add("ganam", "கணப் பொருத்தம்", ok, f"பெண் {jc.GANA_TA[g]}, ஆண் {jc.GANA_TA[b]}", lvl)
    # 3 Mahendram
    add("mahendram", "மகேந்திரப் பொருத்தம்", c in (4, 7, 10, 13, 16, 19, 22, 25),
        f"எண்ணிக்கை {c} (4, 7, 10, 13, 16, 19, 22, 25 ஆக இருக்க வேண்டும்)")
    # 4 Stree deergham
    ok = c > 13
    add("stree_deergham", "ஸ்திரீ தீர்க்கப் பொருத்தம்", ok or c > 7,
        f"எண்ணிக்கை {c} (13க்கு மேல் உத்தமம், 7க்கு மேல் மத்திமம்)",
        "உத்தமம்" if ok else ("மத்திமம்" if c > 7 else "இல்லை"))
    # 5 Yoni
    gy, by = jc.YONI[g_nak], jc.YONI[b_nak]
    enemy = (gy, by) in YONI_ENEMY or (by, gy) in YONI_ENEMY
    add("yoni", "யோனிப் பொருத்தம்", not enemy,
        f"பெண் {jc.YONI_TA[gy]}, ஆண் {jc.YONI_TA[by]}" + (" (பகை யோனி)" if enemy else ""),
        "இல்லை" if enemy else ("உத்தமம்" if gy == by else "மத்திமம்"))
    # 6 Rasi
    rc = count(g_sign, b_sign, 12)
    if rc == 1:
        ok, lvl = g_nak != b_nak, "மத்திமம்"
    elif rc in (6, 8):
        ok, lvl = False, "இல்லை (சஷ்டாஷ்டகம்)"
    elif rc in (2, 12):
        ok, lvl = False, "இல்லை (த்விர்த்வாதசம்)"
    else:
        ok, lvl = True, "உத்தமம்" if rc >= 7 else "மத்திமம்"
    add("rasi", "ராசிப் பொருத்தம்", ok,
        f"பெண் {jc.RASI_TA[g_sign]} முதல் ஆண் {jc.RASI_TA[b_sign]} {rc}வது ராசி", lvl)
    # 7 Rasi adhipathi
    gl, bl = jc.SIGN_LORD[g_sign], jc.SIGN_LORD[b_sign]
    if gl == bl or (bl in jc.FRIENDS[gl] and gl in jc.FRIENDS[bl]):
        ok, lvl = True, "உத்தமம்"
    elif bl in jc.ENEMIES[gl] and gl in jc.ENEMIES[bl]:
        ok, lvl = False, "இல்லை"
    elif bl in jc.ENEMIES[gl] or gl in jc.ENEMIES[bl]:
        ok, lvl = False, "இல்லை (ஒருபக்க பகை)"
    else:
        ok, lvl = True, "மத்திமம்"
    add("rasi_adhipathi", "ராசி அதிபதிப் பொருத்தம்", ok,
        f"அதிபதிகள் {jc.PLANET_TA[gl]}, {jc.PLANET_TA[bl]}", lvl)
    # 8 Vasiyam
    vas = b_sign in VASIYAM[g_sign] or g_sign in VASIYAM[b_sign]
    add("vasiyam", "வசியப் பொருத்தம்", vas, f"{jc.RASI_TA[g_sign]}, {jc.RASI_TA[b_sign]}")
    # 9 Rajju
    same = jc.RAJJU[g_nak] == jc.RAJJU[b_nak]
    add("rajju", "ரஜ்ஜுப் பொருத்தம்", not same,
        f"பெண் {jc.RAJJU_TA[jc.RAJJU[g_nak]]}, ஆண் {jc.RAJJU_TA[jc.RAJJU[b_nak]]}"
        + (" (ஒரே ரஜ்ஜு)" if same else ""))
    # 10 Vedhai
    ved = (g_nak, b_nak) in VEDHAI or (b_nak, g_nak) in VEDHAI
    add("vedhai", "வேதைப் பொருத்தம்", not ved,
        f"{jc.NAK_TA[g_nak]} - {jc.NAK_TA[b_nak]}" + (" வேதை நட்சத்திரங்கள்" if ved else " வேதை இல்லை"))

    score = sum(1 for r in rows if r["ok"])
    must = all(r["ok"] for r in rows if r["key"] in ("rajju", "vedhai"))
    if not must:
        verdict = "ரஜ்ஜு அல்லது வேதை பொருந்தவில்லை; பொதுவாக பரிந்துரைக்கப்படுவதில்லை"
    elif score >= 8:
        verdict = "உத்தமம் (மிக நல்ல பொருத்தம்)"
    elif score >= 6:
        verdict = "மத்திமம் (நல்ல பொருத்தம்)"
    else:
        verdict = "அதமம் (குறைவான பொருத்தம்)"
    return {"girl": {"nakshatra_ta": jc.NAK_TA[g_nak], "pada": g_pada, "rasi_ta": jc.RASI_TA[g_sign]},
            "boy": {"nakshatra_ta": jc.NAK_TA[b_nak], "pada": b_pada, "rasi_ta": jc.RASI_TA[b_sign]},
            "same_star": g_nak == b_nak, "rows": rows, "score": score, "out_of": 10,
            "rajju_vedhai_ok": must, "verdict": verdict}


def dosha_samyam(gc: dict, bc: dict) -> dict:
    gp, bp = gc["doshas"]["papa_samyam"]["points"], bc["doshas"]["papa_samyam"]["points"]
    gch, bch = gc["doshas"]["chevvai"]["status_en"], bc["doshas"]["chevvai"]["status_en"]
    note = []
    if gch == "present" and bch == "absent":
        note.append("பெண்ணுக்கு செவ்வாய் தோஷம் உண்டு, ஆணுக்கு இல்லை")
    if bch == "present" and gch == "absent":
        note.append("ஆணுக்கு செவ்வாய் தோஷம் உண்டு, பெண்ணுக்கு இல்லை")
    ok = bp >= gp - 0.5
    return {"girl_papa": gp, "boy_papa": bp, "girl_chevvai": gc["doshas"]["chevvai"]["status"],
            "boy_chevvai": bc["doshas"]["chevvai"]["status"], "samyam_ok": ok and not note,
            "notes": note + ([] if ok else ["ஆணின் பாப புள்ளிகள் பெண்ணை விடக் குறைவு"])}


def parse_birth(s: str):
    parts = s.split()
    date, time = parts[0], parts[1]
    rest = parts[2:]
    from jathagam import parse_date, parse_time
    if len(rest) >= 2:
        try:
            lat, lon = float(rest[0]), float(rest[1])
            place = ""
        except ValueError:
            lat = lon = None
    else:
        lat = lon = None
    if lat is None:
        place = " ".join(rest)
        f = jc.find_place(place)
        if not f:
            raise SystemExit(f"Unknown place {place!r}; give lat lon instead")
        lat, lon = f
    local = dt.datetime.combine(parse_date(date), parse_time(time))
    return jc.compute("", "", local, lat, lon, 5.5, place)


def parse_star(s: str):
    name, _, pada = s.partition(":")
    pada = int(pada or 1)
    if name.isdigit():
        return int(name) - 1, pada
    low = [n.lower().replace(" ", "") for n in jc.NAK_EN]
    key = name.lower().replace(" ", "")
    if key in low:
        return low.index(key), pada
    if name in jc.NAK_TA:
        return jc.NAK_TA.index(name), pada
    raise SystemExit(f"Unknown star {name!r}")


def main():
    ap = argparse.ArgumentParser(description="Tamil 10-porutham marriage matching")
    ap.add_argument("--girl")
    ap.add_argument("--boy")
    ap.add_argument("--girl-star")
    ap.add_argument("--boy-star")
    ap.add_argument("--format", choices=["md", "json"], default="md")
    a = ap.parse_args()
    samyam = None
    if a.girl and a.boy:
        gc, bc = parse_birth(a.girl), parse_birth(a.boy)
        gn, gpd = gc["nakshatra"]["index"], gc["nakshatra"]["pada"]
        bn, bpd = bc["nakshatra"]["index"], bc["nakshatra"]["pada"]
        samyam = dosha_samyam(gc, bc)
    elif a.girl_star and a.boy_star:
        (gn, gpd), (bn, bpd) = parse_star(a.girl_star), parse_star(a.boy_star)
    else:
        ap.error("give --girl and --boy, or --girl-star and --boy-star")
    res = match(gn, gpd, bn, bpd)
    if samyam:
        res["dosha_samyam"] = samyam
    if a.format == "json":
        print(json.dumps(res, ensure_ascii=False, indent=1))
        return
    print(f"# திருமணப் பொருத்தம்\n\nபெண்: {res['girl']['nakshatra_ta']} {res['girl']['pada']}ம் பாதம், "
          f"{res['girl']['rasi_ta']} ராசி\nஆண்: {res['boy']['nakshatra_ta']} {res['boy']['pada']}ம் பாதம், "
          f"{res['boy']['rasi_ta']} ராசி\n")
    print("| பொருத்தம் | நிலை | விவரம் |\n|---|---|---|")
    for r in res["rows"]:
        print(f"| {r['ta']} | {'✓ ' if r['ok'] else '✗ '}{r['level']} | {r['why']} |")
    print(f"\nமொத்தம்: {res['score']}/10 • {res['verdict']}")
    if samyam:
        print(f"\nதோஷ சாம்யம்: பெண் பாப புள்ளி {samyam['girl_papa']}, ஆண் {samyam['boy_papa']}; "
              f"செவ்வாய் தோஷம் பெண்: {samyam['girl_chevvai']}, ஆண்: {samyam['boy_chevvai']} → "
              f"{'சமம்' if samyam['samyam_ok'] else 'கவனிக்கவும்: ' + '; '.join(samyam['notes'])}")


if __name__ == "__main__":
    main()
