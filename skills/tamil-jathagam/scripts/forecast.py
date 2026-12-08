#!/usr/bin/env python3
"""Daily (இன்று எப்படி?) and monthly (மாத பலன்) forecasts for one person's jathagam.

  python forecast.py today --chart chart.json                    # today, at the birth place
  python forecast.py today --chart chart.json --date 2026-12-25 --place Chennai
  python forecast.py month --chart chart.json                    # next 12 months
  python forecast.py month --chart chart.json --from 2027-01 --months 6 --format json
  (instead of --chart: --birth-date 14/03/1998 --birth-time 6:45AM --birth-place Madurai)

Daily: panchangam at sunrise with end times, Rahu kalam, Yamagandam, Kuligai, Abhijit,
tarabalam and chandrabalam for the person, chandrashtamam, the running dasa-bhukti-antara.
Monthly: running periods, transits from the Moon sign with sign changes, chandrashtamam
windows, good dates, and a rating that combines the dasa-bhukti score with transits.
Times are local clock times at the chosen place. Nothing here is a certainty.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import jathagam_core as jc  # noqa: E402

swe = jc.swe
TA = jc.PLANET_TA
NAK_SPAN = 360 / 27
# Gochara: houses from the natal Moon sign that are good for each transiting planet
GOOD = {"Sun": {3, 6, 10, 11}, "Mars": {3, 6, 11}, "Mercury": {2, 4, 6, 8, 10, 11},
        "Jupiter": {2, 5, 7, 9, 11}, "Venus": {1, 2, 3, 4, 5, 8, 9, 11, 12}, "Saturn": {3, 6, 11},
        "Rahu": {3, 6, 11}}
WEIGHT = {"Sun": 1, "Mars": 1, "Mercury": 1, "Jupiter": 2, "Venus": 1, "Saturn": 2, "Rahu": 1}
TARA = [("ஜென்ம தாரை", 0, "மனநிலை மாறும்; புதிய தொடக்கங்களை நிதானமாகச் செய்யுங்கள்."),
        ("சம்பத் தாரை", 1, "பண வரவு, காரிய சித்திக்கு நல்ல நாள்."),
        ("விபத் தாரை", -1, "தடைகள் வரலாம்; பயணம், பெரிய முடிவுகளில் கவனம்."),
        ("க்ஷேம தாரை", 1, "நலமும் அமைதியும் தரும் நாள்."),
        ("பிரத்யக் தாரை", -1, "எதிர்ப்புகள், தாமதம்; வாக்குவாதம் தவிருங்கள்."),
        ("சாதக தாரை", 1, "முயற்சிகள் வெற்றி பெறும்; முக்கிய வேலைகளுக்கு நல்லது."),
        ("நைதன தாரை", -1, "சோர்வு, மன அழுத்தம்; ஓய்வும் வழிபாடும் நல்லது."),
        ("மித்ர தாரை", 1, "நண்பர்கள், உதவிகள் கிடைக்கும் நாள்."),
        ("பரம மித்ர தாரை", 1, "மிக நல்ல நாள்; சுப காரியங்களுக்கு ஏற்றது.")]
CHANDRA = {1: "மன உற்சாகம்; சுய முயற்சிகள்", 2: "செலவுகளில் கவனம்", 3: "தைரியம், வெற்றி",
           4: "மன சஞ்சலம்; வீட்டு விஷயங்களில் பொறுமை", 5: "சிந்தனையில் குழப்பம்; முக்கிய முடிவுகளைத் தள்ளிப்போடுங்கள்",
           6: "எதிர்ப்புகள் விலகும்; உடல்நலம் சீர்", 7: "உறவுகள், கூட்டு முயற்சிகளுக்கு நல்லது",
           8: "சந்திராஷ்டமம்: புதிய முயற்சி, பயணம், வாக்குவாதம் தவிருங்கள்", 9: "சிறு தடைகள்; பெரியோர் ஆலோசனை உதவும்",
           10: "வேலையில் முன்னேற்றம், பாராட்டு", 11: "லாபம், விருப்பங்கள் நிறைவேறும்", 12: "செலவு, சோர்வு; ஓய்வு தேவை"}
CHANDRA_GOOD = {1, 3, 6, 7, 10, 11}
CHANDRA_BAD = {8: -2, 12: -1, 4: -0.5, 5: -0.5}
# Rahu kalam etc.: which 1/8 part of daytime, by weekday (Mon=0 .. Sun=6)
RAHU = {0: 2, 1: 7, 2: 5, 3: 6, 4: 4, 5: 3, 6: 8}
YAMA = {0: 4, 1: 3, 2: 2, 3: 1, 4: 7, 5: 6, 6: 5}
KULI = {0: 6, 1: 5, 2: 4, 3: 3, 4: 2, 5: 1, 6: 7}
# Gowri panchangam (Tamil): 8 day and 8 night parts from sunrise / sunset, by weekday (Sun first)
GOWRI_TA = {"U": "உத்தி", "A": "அமிர்தம்", "R": "ரோகம்", "L": "லாபம்", "D": "தனம்", "S": "சுகம்", "C": "சோரம்", "V": "விஷம்"}
GOWRI_GOOD = set("UALDS")
GOWRI_DAY = ["UARLDSCV", "AVRLDSCU", "RLDSCUVA", "LDSCVUAR", "DSCUAVRL", "SCUVARLD", "CUVARLDS"]
GOWRI_NIGHT = ["DSCVUARL", "SCUAVRLD", "CUVARLDS", "UARLDSCV", "AVRLDSCU", "RLDSCUVA", "LDSCUVAR"]
DAY_LORD = ["Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Sun"]
COLOUR = {"Sun": "சிவப்பு, ஆரஞ்சு", "Moon": "வெள்ளை", "Mars": "சிவப்பு", "Mercury": "பச்சை",
          "Jupiter": "மஞ்சள்", "Venus": "வெள்ளை, இளஞ்சிவப்பு", "Saturn": "நீலம்"}
MON_SH = ["ஜன", "பிப்", "மார்", "ஏப்", "மே", "ஜூன்", "ஜூலை", "ஆக", "செப்", "அக்", "நவ", "டிச"]
MON_TA = ["ஜனவரி", "பிப்ரவரி", "மார்ச்", "ஏப்ரல்", "மே", "ஜூன்", "ஜூலை", "ஆகஸ்ட்", "செப்டம்பர்",
          "அக்டோபர்", "நவம்பர்", "டிசம்பர்"]
TONE = [(2.5, "மிகச் சிறப்பு"), (1, "நல்லது"), (-1, "கலப்பு"), (-99, "கவனம் தேவை")]
DAY_TONE = [(2, "மிக நல்ல நாள்"), (1, "நல்ல நாள்"), (-0.5, "சாதாரண நாள்"), (-99, "கவனமாக இருக்க வேண்டிய நாள்")]


def lon_of(jd: float, body: str) -> float:
    swe.set_sid_mode(swe.SIDM_LAHIRI)
    if body in ("Rahu", "Ketu"):
        r = jc.sid_lon(jd, swe.MEAN_NODE)[0]
        return r if body == "Rahu" else (r + 180) % 360
    return jc.sid_lon(jd, jc.SWE_ID[body])[0]


def sign_of(jd, body):
    return int(lon_of(jd, body) // 30)


def house(frm, to):
    return (to - frm) % 12 + 1


def crossing(f, jd0: float, jd1: float) -> float:
    """First moment in (jd0, jd1] where integer-valued f changes, to about a minute."""
    a, b, v = jd0, jd1, f(jd0)
    while b - a > 1 / 1440:
        m = (a + b) / 2
        if f(m) == v:
            a = m
        else:
            b = m
    return b


def hm(jd, tz):
    return jc.jd_to_local(jd, tz).strftime("%H:%M")


def until(jd, tz, day):
    d = jc.jd_to_local(jd, tz)
    return ("நாளை " if d.date() > day else "") + d.strftime("%H:%M")


def dmy(jd, tz):
    d = jc.jd_to_local(jd, tz)
    return f"{d.day} {MON_SH[d.month - 1]} {d.strftime('%H:%M')}"


def periods_on(chart: dict, day: dt.date) -> dict:
    s = day.isoformat()
    for md in chart["dasa"]["mahadasas"]:
        if md["start"] <= s < md["end"]:
            for b in md["bhuktis"]:
                if b["start"] <= s < b["end"]:
                    an = next((a for a in b.get("antaras", []) if a["start"] <= s < a["end"]), None)
                    return {"dasa": md["lord"], "bhukti": b["lord"], "antara": an["lord"] if an else None,
                            "bhukti_end": b["end"], "antara_end": an["end"] if an else None}
    return {}


def intervals(jd0: float, jd1: float, f, target) -> list:
    """Spans inside [jd0, jd1] where f(jd) == target (hourly scan, refined to the minute)."""
    out, start, step = [], None, 1 / 24
    j, prev = jd0, f(jd0)
    if prev == target:
        start = jd0
    while j < jd1:
        n = min(j + step, jd1)
        v = f(n)
        if v != prev:
            t = crossing(f, j, n)
            if v == target:
                start = t
            elif start is not None:
                out.append((start, t))
                start = None
        j, prev = n, v
    if start is not None:
        out.append((start, jd1))
    return out


# ---------------------------------------------------------------- daily
def today(chart: dict, day: dt.date, lat: float, lon: float, tz: float, place: str) -> dict:
    swe.set_sid_mode(swe.SIDM_LAHIRI)
    jd0 = jc.to_jd(dt.datetime(day.year, day.month, day.day), tz)
    rise = jc.sun_event(jd0, lat, lon, True)
    sset = jc.sun_event(jd0, lat, lon, False)
    nrise = jc.sun_event(jd0 + 1, lat, lon, True)
    local_rise = jc.jd_to_local(rise, tz)
    pan = jc.panchangam(rise + 1e-4, local_rise, lat, lon, tz, lon_of(rise, "Sun"), lon_of(rise, "Moon"))
    nak = lambda j: int(lon_of(j, "Moon") // NAK_SPAN)
    tithi = lambda j: int(((lon_of(j, "Moon") - lon_of(j, "Sun")) % 360) // 12)
    msign = lambda j: sign_of(j, "Moon")
    n0, t0 = nak(rise), tithi(rise)
    nak_end = crossing(nak, rise, rise + 1.2) if nak(rise + 1.2) != n0 else None
    tithi_end = crossing(tithi, rise, rise + 1.3) if tithi(rise + 1.3) != t0 else None
    # daytime eighths
    part = (sset - rise) / 8
    seg = lambda k: f"{hm(rise + (k - 1) * part, tz)}–{hm(rise + k * part, tz)}"
    wd = day.weekday()
    mid = (rise + sset) / 2
    sun_wd = (wd + 1) % 7
    npart = (nrise - sset) / 8
    gday = [(GOWRI_DAY[sun_wd][k], rise + k * part, rise + (k + 1) * part) for k in range(8)]
    gnight = [(GOWRI_NIGHT[sun_wd][k], sset + k * npart, sset + (k + 1) * npart) for k in range(8)]
    bad_day = {RAHU[wd] - 1, YAMA[wd] - 1}
    def good_spans(rows, skip):
        out = []
        for k, (c, a, b) in enumerate(rows):
            if c in GOWRI_GOOD and k not in skip:
                if out and abs(out[-1][1] - a) < 1e-6:
                    out[-1][1] = b
                else:
                    out.append([a, b])
        return [f"{hm(a, tz)}–{hm(b, tz)}" for a, b in out]
    gowri = {"day": [{"name": GOWRI_TA[c], "time": f"{hm(a, tz)}–{hm(b, tz)}", "good": c in GOWRI_GOOD} for c, a, b in gday],
             "night": [{"name": GOWRI_TA[c], "time": f"{hm(a, tz)}–{hm(b, tz)}", "good": c in GOWRI_GOOD} for c, a, b in gnight]}
    nalla = {"day": good_spans(gday, bad_day), "night": good_spans(gnight, set())}
    abhijit = f"{hm(mid - (sset - rise) / 30, tz)}–{hm(mid + (sset - rise) / 30, tz)}"
    # personal
    birth_nak, moon_sign = chart["nakshatra"]["index"], chart["rasi"]["sign"]
    def tara_of(n):
        cnt = (n - birth_nak) % 27 + 1
        return TARA[(cnt - 1) % 9]
    tara = tara_of(n0)
    ch = house(moon_sign, msign(rise))
    score = tara[1] + (1 if ch in CHANDRA_GOOD else CHANDRA_BAD.get(ch, 0))
    if tara[0] == "ஜென்ம தாரை":
        score -= 0.5
    ashtama = intervals(rise, nrise, msign, (moon_sign + 7) % 12)
    per = periods_on(chart, day)
    lord = DAY_LORD[wd]
    tone = next(t for lim, t in DAY_TONE if score >= lim)
    later = None
    if nak_end:
        t2 = tara_of((n0 + 1) % 27)
        later = {"from": until(nak_end, tz, day), "tara": t2[0], "good": t2[1] > 0}
    return {
        "date": day.isoformat(), "place": place, "weekday_ta": pan["weekday_ta"],
        "tamil_date": f"{pan['tamil_year_ta']} வருடம், {pan['tamil_month_ta']} {pan['tamil_date']}",
        "sunrise": hm(rise, tz), "sunset": hm(sset, tz),
        "tithi": f"{pan['paksha_ta'].split(' (')[0]} {pan['tithi_ta']}", "tithi_until": until(tithi_end, tz, day) if tithi_end else None,
        "nakshatra": pan["nakshatra_ta"], "nakshatra_until": until(nak_end, tz, day) if nak_end else None,
        "yoga": pan["yoga_ta"], "karana": pan["karana_ta"],
        "rahu_kalam": seg(RAHU[wd]), "yamagandam": seg(YAMA[wd]), "kuligai": seg(KULI[wd]),
        "abhijit": abhijit if wd != 2 else None,
        "nalla_neram": nalla, "gowri": gowri,
        "tarabalam": {"name": tara[0], "good": tara[1] > 0, "text": tara[2], "after_star_change": later},
        "chandrabalam": {"house_from_moon": ch, "good": ch in CHANDRA_GOOD, "text": CHANDRA[ch]},
        "chandrashtamam": [f"{dmy(a, tz)} – {dmy(b, tz)}" for a, b in ashtama],
        "periods": {k: (TA.get(v, v) if k in ("dasa", "bhukti", "antara") else v) for k, v in per.items()},
        "day_lord": TA[lord], "colour": COLOUR[lord], "score": score, "tone": tone,
    }


def today_md(name: str, d: dict) -> str:
    p = d["periods"]
    tb, cb = d["tarabalam"], d["chandrabalam"]
    lines = [f"# {name + ' – ' if name else ''}இன்று எப்படி? ({d['date']}, {d['weekday_ta']})", "",
             f"**{d['tone']}**", "",
             f"- தமிழ் தேதி: {d['tamil_date']}; இடம்: {d['place']}",
             f"- திதி: {d['tithi']}" + (f" ({d['tithi_until']} வரை)" if d['tithi_until'] else ""),
             f"- நட்சத்திரம்: {d['nakshatra']}" + (f" ({d['nakshatra_until']} வரை)" if d['nakshatra_until'] else ""),
             f"- யோகம்: {d['yoga']}; கரணம்: {d['karana']}",
             f"- சூரிய உதயம் {d['sunrise']}, அஸ்தமனம் {d['sunset']}",
             f"- ராகு காலம் {d['rahu_kalam']}; எமகண்டம் {d['yamagandam']}; குளிகை {d['kuligai']}",
             f"- நல்ல நேரம் (கௌரி, ராகு/எமகண்டம் நீக்கி): பகல் {', '.join(d['nalla_neram']['day'])}; இரவு {', '.join(d['nalla_neram']['night'])}",
             f"- அபிஜித் முகூர்த்தம்: {d['abhijit']}" if d["abhijit"] else "- அபிஜித் முகூர்த்தம்: புதன்கிழமை தவிர்க்கப்படுகிறது",
             "", "## உங்களுக்கு",
             f"- தாராபலம்: {tb['name']} – {tb['text']}" + (
                 f" ({tb['after_star_change']['from']} முதல் {tb['after_star_change']['tara']})" if tb["after_star_change"] else ""),
             f"- சந்திரபலம்: ராசிக்கு {cb['house_from_moon']}ம் இடம் – {cb['text']}",
             f"- சந்திராஷ்டமம்: {'; '.join(d['chandrashtamam'])}" if d["chandrashtamam"] else "- சந்திராஷ்டமம்: இன்று இல்லை",
             f"- நடப்பு காலம்: {p.get('dasa', '')} தசை, {p.get('bhukti', '')} புக்தி, {p.get('antara', '')} அந்தரம் ({p.get('antara_end', '')} வரை)",
             f"- கிழமை அதிபதி {d['day_lord']}; உகந்த நிறம்: {d['colour']}"]
    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------- monthly
def month_plan(chart: dict, first: dt.date, months: int, tz: float, lat: float, lon: float) -> list:
    import predict  # noqa: E402
    end = dt.date(first.year + (first.month - 1 + months) // 12, (first.month - 1 + months) % 12 + 1, 1)
    tl = predict.build(chart, first - dt.timedelta(days=31), end, first)["periods"]
    moon_sign, birth_nak = chart["rasi"]["sign"], chart["nakshatra"]["index"]
    out = []
    y, m = first.year, first.month
    for _ in range(months):
        ms = dt.date(y, m, 1)
        me = dt.date(y + (m == 12), m % 12 + 1, 1)
        jd_s, jd_e = jc.to_jd(dt.datetime(ms.year, ms.month, 1), tz), jc.to_jd(dt.datetime(me.year, me.month, 1), tz)
        mid = ms + dt.timedelta(days=14)
        jd_mid = jc.to_jd(dt.datetime(mid.year, mid.month, mid.day, 12), tz)
        signs = {p: sign_of(jd_mid, p) for p in WEIGHT}
        houses = {p: house(moon_sign, s) for p, s in signs.items()}
        goch = sum(WEIGHT[p] if houses[p] in GOOD[p] else -WEIGHT[p] for p in WEIGHT)
        per = next((p for p in tl if p["start"] <= mid.isoformat() <= p["end"]), None)
        base = per["score"] if per else 0
        score = round(0.6 * base + goch / 4, 2)
        tone = next(t for lim, t in TONE if score >= lim)
        # sign changes this month
        moves = []
        for p in ("Sun", "Mars", "Mercury", "Venus", "Jupiter", "Saturn", "Rahu"):
            f = lambda j, p=p: sign_of(j, p)
            j, prev = jd_s, f(jd_s)
            while j < jd_e:
                n = min(j + 1, jd_e)
                v = f(n)
                if v != prev:
                    t = crossing(f, j, n)
                    moves.append({"planet": TA[p], "sign": jc.RASI_TA[v], "date": jc.jd_to_local(t, tz).date().isoformat(),
                                  "house_from_moon": house(moon_sign, v)})
                j, prev = n, v
        moves.sort(key=lambda x: x["date"])
        ashtama = intervals(jd_s, jd_e, lambda j: sign_of(j, "Moon"), (moon_sign + 7) % 12)
        good_days = []
        d = ms
        while d < me:
            jd6 = jc.to_jd(dt.datetime(d.year, d.month, d.day, 7), tz)
            cnt = (int(lon_of(jd6, "Moon") // NAK_SPAN) - birth_nak) % 27 + 1
            tara = TARA[(cnt - 1) % 9]
            ch = house(moon_sign, sign_of(jd6, "Moon"))
            if tara[1] > 0 and ch in CHANDRA_GOOD:
                good_days.append(d.day)
            d += dt.timedelta(days=1)
        areas = per["areas"] if per else {}
        focus = [predict.AREAS[k]["ta"] for k, v in sorted(areas.items(), key=lambda x: -x[1])
                 if k != "health" and v > 1.5][:3]
        caution = []
        if houses["Saturn"] in (12, 1, 2):
            caution.append("ஏழரைச் சனி: உழைப்பும் பொறுமையும்")
        if houses["Saturn"] in (4, 8):
            caution.append("அர்த்தாஷ்டம/அஷ்டமச் சனி: அவசர முடிவுகள் வேண்டாம்")
        if houses["Rahu"] in (1, 8, 12):
            caution.append("ராகு கோசாரம்: மனக் குழப்பம், அவசரம் தவிருங்கள்")
        if houses["Mars"] in (1, 8, 12):
            caution.append("செவ்வாய் கோசாரம்: கோபம், வாகனம், சிறு காயங்களில் கவனம்")
        if per and per["areas"].get("health", 0) < -1.5:
            caution.append("உடல்நலம்: ஓய்வும் நேரத்துக்கு உணவும்")
        good = [f"குரு ராசிக்கு {houses['Jupiter']}ம் இடம் (குரு பலம்)"] if houses["Jupiter"] in GOOD["Jupiter"] else []
        good += [f"சனி ராசிக்கு {houses['Saturn']}ம் இடம்: உழைப்புக்கு பலன்"] if houses["Saturn"] in GOOD["Saturn"] else []
        good += ["சூரியன் சாதகம்: வேலை, அரசு காரியங்கள்"] if houses["Sun"] in GOOD["Sun"] else []
        good += ["சுக்கிரன் சாதகம்: குடும்ப மகிழ்ச்சி, வசதி"] if houses["Venus"] in GOOD["Venus"] else []
        pm = periods_on(chart, mid)
        out.append({
            "month": f"{ms.year}-{ms.month:02d}", "month_ta": f"{MON_TA[ms.month - 1]} {ms.year}",
            "dasa": TA.get(pm.get("dasa"), ""), "bhukti": TA.get(pm.get("bhukti"), ""), "antara": TA.get(pm.get("antara"), ""),
            "score": score, "tone": tone, "focus": focus, "support": good, "caution": caution,
            "events": [predict_event(e) for e in (per["events"] if per else [])],
            "transits": {TA[p]: {"sign": jc.RASI_TA[s], "house_from_moon": houses[p]} for p, s in signs.items()},
            "moves": moves,
            "chandrashtamam": [f"{dmy(a, tz)} – {dmy(b, tz)}" for a, b in ashtama],
            "good_days": good_days,
        })
        y, m = (y + 1, 1) if m == 12 else (y, m + 1)
    return out


def predict_event(e):
    return {"marriage": "திருமண வாய்ப்பு", "career_rise": "தொழில் உயர்வு", "property": "வீடு/வாகனம்/சொத்து",
            "children": "குழந்தை பாக்கியம்", "travel_abroad": "வெளியூர்/வெளிநாடு", "education": "கல்வி முன்னேற்றம்"}.get(e, e)


def month_md(name: str, plan: list) -> str:
    out = [f"# {name + ' – ' if name else ''}மாதாந்திர பலன் ({plan[0]['month_ta']} – {plan[-1]['month_ta']})", "",
           "| மாதம் | தசை–புக்தி–அந்தரம் | மதிப்பீடு | முக்கிய துறைகள் |", "|---|---|---|---|"]
    for p in plan:
        out.append(f"| {p['month_ta']} | {p['dasa']}–{p['bhukti']}–{p['antara']} | {p['tone']} | {'; '.join(p['focus']) or '-'} |")
    for p in plan:
        out += ["", f"## {p['month_ta']}: {p['tone']}"]
        if p["support"]:
            out.append("- சாதகம்: " + "; ".join(p["support"]))
        if p["caution"]:
            out.append("- கவனம்: " + "; ".join(p["caution"]))
        if p["events"]:
            out.append("- வாய்ப்புகள்: " + ", ".join(p["events"]))
        if p["moves"]:
            out.append("- கிரக மாற்றம்: " + "; ".join(f"{m['date']} {m['planet']} {m['sign']} (ராசிக்கு {m['house_from_moon']})" for m in p["moves"]))
        out.append("- சந்திராஷ்டமம்: " + ("; ".join(p["chandrashtamam"]) or "இல்லை"))
        out.append("- நல்ல நாட்கள்: " + (", ".join(map(str, p["good_days"])) or "-"))
    return "\n".join(out) + "\n"


# ---------------------------------------------------------------- cli
def load_chart(a) -> dict:
    if a.chart:
        return json.loads(Path(a.chart).read_text(encoding="utf-8"))
    from jathagam import parse_date, parse_time
    if not (a.birth_date and a.birth_time):
        raise SystemExit("give --chart, or --birth-date and --birth-time with --birth-place")
    pl = jc.find_place(a.birth_place) if a.birth_place else None
    if not pl:
        raise SystemExit("birth place not in the list; make the chart with jathagam.py --lat --lon and pass --chart")
    return jc.compute(a.name or "", "", dt.datetime.combine(parse_date(a.birth_date), parse_time(a.birth_time)),
                      pl[0], pl[1], 5.5, a.birth_place)


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("mode", choices=["today", "month"])
    ap.add_argument("--chart"); ap.add_argument("--name", default="")
    ap.add_argument("--birth-date"); ap.add_argument("--birth-time"); ap.add_argument("--birth-place")
    ap.add_argument("--date", help="day for 'today' (YYYY-MM-DD, default today)")
    ap.add_argument("--from", dest="start", help="first month YYYY-MM (default this month)")
    ap.add_argument("--months", type=int, default=12)
    ap.add_argument("--place", help="where the person is now (default: birth place)")
    ap.add_argument("--lat", type=float); ap.add_argument("--lon", type=float); ap.add_argument("--tz", type=float)
    ap.add_argument("--format", choices=["md", "json"], default="md")
    a = ap.parse_args(argv)
    chart = load_chart(a)
    inp = chart["input"]
    lat, lon, tz, place = inp["lat"], inp["lon"], inp.get("tz", 5.5), inp.get("place", "")
    if a.place:
        pl = jc.find_place(a.place)
        if not pl:
            raise SystemExit(f"{a.place!r} is not in the place list; give --lat --lon --tz")
        lat, lon, place = pl[0], pl[1], a.place
    if a.lat is not None:
        lat, lon, place = a.lat, a.lon, f"{a.lat}, {a.lon}"
    if a.tz is not None:
        tz = a.tz
    name = a.name or inp.get("name", "")
    if a.mode == "today":
        day = dt.date.fromisoformat(a.date) if a.date else dt.date.today()
        d = today(chart, day, lat, lon, tz, place)
        print(json.dumps(d, ensure_ascii=False, indent=1) if a.format == "json" else today_md(name, d))
    else:
        first = dt.date.fromisoformat(a.start + "-01") if a.start else dt.date.today().replace(day=1)
        plan = month_plan(chart, first, a.months, tz, lat, lon)
        print(json.dumps(plan, ensure_ascii=False, indent=1) if a.format == "json" else month_md(name, plan))


if __name__ == "__main__":
    main()
