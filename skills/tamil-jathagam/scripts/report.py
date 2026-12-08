#!/usr/bin/env python3
"""Render a chart JSON (from jathagam.py --format json) as a shareable HTML jathagam,
and optionally as an A4 PDF.

  python report.py chart.json --readings readings.json --out jathagam.html [--pdf jathagam.pdf]
        [--image] [--months 12] [--date YYYY-MM-DD] [--place Chennai] [--no-forecast]

By default the page has an overview, "today" (இன்று எப்படி?), a 12-month plan and a
past/present/future dasa timeline (forecast.py, predict.py). --image adds the chart card.

readings.json (optional, written by the agent in Tamil):
  {"overview": "two or three lines", "palan": [{"title": "குணம் (Character)", "text": "..."}, ...],
   "questions": [{"q": "1. திருமணம் எப்போது?", "a": "..."}, ...],
   "remedies": "...", "note": "..."}
Text may contain <b>..</b>; everything else is escaped.
"""
from __future__ import annotations

import argparse
import html
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import jathagam_core as jc  # noqa: E402

GRID = [[11, 0, 1, 2], [10, None, None, 3], [9, None, None, 4], [8, 7, 6, 5]]
MONTHS_TA = ["ஜன", "பிப்", "மார்", "ஏப்", "மே", "ஜூன்", "ஜூலை", "ஆக", "செப்", "அக்", "நவ", "டிச"]


def e(s) -> str:
    """Escape, but keep simple <b> emphasis."""
    t = html.escape(str(s))
    return re.sub(r"&lt;(/?)b&gt;", r"<\1b>", t)


def tdate(iso: str) -> str:
    y, m, d = iso.split("-")
    return f"{int(d)} {MONTHS_TA[int(m) - 1]} {y}"


def kattam(c: dict, key: str, title: str) -> str:
    cells = {i: [] for i in range(12)}
    for p in c["planets"]:
        label = p["ta"] + (" (வ)" if p["retro"] else "")
        cells[p[key]].append(label)
    lag = c["lagna"]["sign"] if key == "sign" else next(p["navamsa"] for p in c["planets"] if p["name"] == "Lagna")
    out, centre = [], False
    for ri, row in enumerate(GRID):
        for ci, s in enumerate(row):
            if s is None:
                if not centre:
                    out.append(f'<div class="c"><b>{title}</b><span>{e(c["input"]["name"])}</span></div>')
                    centre = True
                continue
            out.append(f'<div class="h{" lg" if s == lag else ""}" style="grid-row:{ri + 1};grid-column:{ci + 1}">'
                       f'<small>{jc.RASI_TA[s]}</small><div class="p">{"<br>".join(map(e, cells[s]))}</div></div>')
    return f'<div class="kt">{"".join(out)}</div>'


def table(rows, head=None, cls="") -> str:
    h = f"<thead><tr>{''.join(f'<th>{e(x)}</th>' for x in head)}</tr></thead>" if head else ""
    body = "".join("<tr>" + "".join(f"<td>{e(v)}</td>" for v in r) + "</tr>" for r in rows)
    return f'<div class="scroll"><table class="{cls}">{h}<tbody>{body}</tbody></table></div>'


def kv(rows) -> str:
    return '<div class="scroll"><table><tbody>' + "".join(
        f"<tr><th>{e(k)}</th><td>{e(v)}</td></tr>" for k, v in rows) + "</tbody></table></div>"


def build(c: dict, rd: dict, fx: dict | None = None) -> str:
    fx = fx or {}
    i, p, L, nk, ra, d = c["input"], c["panchangam"], c["lagna"], c["nakshatra"], c["rasi"], c["dasa"]
    cur = d["current"]
    gender = {"F": "பெண்", "M": "ஆண்"}.get(i["gender"].upper()[:1], "") if i["gender"] else ""
    sub = " • ".join(x for x in [gender, f"{tdate(i['date'])}, {p['weekday_ta']}, {i['time']} (UTC{i['tz']:+g})",
                                 i["place"].title()] if x)
    facts = [(L["ta"], "லக்னம் (Lagna)"), (ra["ta"], "ராசி (Moon sign)"),
             (f"{nk['ta']} {nk['pada']}", "நட்சத்திரம், பாதம்"),
             (jc.PLANET_TA[L["lord"]], "லக்னாதிபதி"), (jc.PLANET_TA[ra["lord"]], "ராசியாதிபதி"),
             (f"{cur['dasa']['ta']}–{cur['bhukti']['ta']}" if cur.get("dasa") else "-", "இப்போதைய தசை–புக்தி")]
    planets = []
    for x in c["planets"]:
        st = [x["dignity"]] + (["வக்ரம்"] if x["retro"] else []) + (["அஸ்தங்கம்"] if x["combust"] else []) \
            + (["வர்கோத்தமம்"] if x["vargottama"] else [])
        planets.append([x["ta"], x["sign_ta"], x["dms"], f"{x['nakshatra_ta']} {x['pada']}", x["house"],
                        x["navamsa_ta"], ", ".join(s for s in st if s)])
    md = d["mahadasas"]
    birth_year = int(i["date"][:4])
    span_end = birth_year + 82
    first = md[0]
    tl = []
    for m in md:
        a = max(int(m["start"][:4]) + int(m["start"][5:7]) / 12, birth_year + int(i["date"][5:7]) / 12)
        b = min(int(m["end"][:4]) + int(m["end"][5:7]) / 12, span_end)
        if b <= a:
            continue
        cls = "now" if cur.get("dasa") and m["start"] == cur["dasa"]["start"] else ""
        tl.append(f'<div class="{cls}" style="flex:{b - a:.2f}">{e(m["ta"])}<span><br>{round(a)}–{round(b)}</span></div>')
    cur_md = next((m for m in md if cur.get("dasa") and m["start"] == cur["dasa"]["start"]), first)
    nxt = md[md.index(cur_md) + 1] if md.index(cur_md) + 1 < len(md) else None
    bh_rows = lambda m: [[b["ta"], tdate(b["start"]), tdate(b["end"])] for b in m["bhuktis"]]
    ds = c["doshas"]
    ch = ds["chevvai"]
    dcards = [
        ("செவ்வாய் தோஷம்: " + ch["status"],
         "செவ்வாய் இடம்: " + ", ".join(f"{k} {v}" for k, v in ch["mars_house_from"].items()) + ". "
         + ("விதிவிலக்குகள்: " + "; ".join(ch["exceptions"]) + "." if ch["exceptions"] else "")),
        ("ராகு–கேது தோஷம்: " + ds["rahu_ketu"]["status"], "; ".join(ds["rahu_ketu"]["details"]) or
         "லக்னம், சந்திரனிலிருந்து 1, 2, 7, 8ம் இடங்களில் ராகு-கேது இல்லை."),
        ("கால சர்ப்ப தோஷம்: " + ds["kala_sarpa"]["status"], "ராகு-கேது அச்சின் ஒரு பக்கம் மட்டும் கிரகங்கள் உள்ளனவா என்ற ஆய்வு."),
        ("புனர்பூ (சந்திரன்-சனி): " + ds["punarphoo"]["status"], ds["punarphoo"]["note"]),
        ("கோசார சனி: " + c["transits"]["sani"],
         f"{tdate(c['transits']['date'])} அன்று சனி {c['transits']['planets']['Saturn']['sign_ta']}, "
         f"குரு {c['transits']['planets']['Jupiter']['sign_ta']} ராசியில்."),
    ]
    yog = "".join(f'<div class="card"><h3>{e(y["name"])}</h3><p>{e(y["why"])}</p></div>' for y in c["yogas"])
    palan = "".join(f'<div class="card"><h3>{e(x["title"])}</h3><p>{e(x["text"])}</p></div>'
                    for x in rd.get("palan", []))
    qs = "".join(f'<div class="card"><h3>{e(x["q"])}</h3><p>{e(x["a"])}</p></div>' for x in rd.get("questions", []))
    cusp = ""
    if L["near_cusp"]:
        cusp = (f'<p class="note">குறிப்பு: லக்னம் {L["ta"]} ராசியின் எல்லைக்கு அருகில் ({jc.dms(L["deg_in_sign"])}) உள்ளது. '
                "பிறந்த நேரம் சில நிமிடங்கள் மாறினால் லக்னம் மாறலாம்; நேரத்தை உறுதிப்படுத்தவும்.</p>")
    extra_css = """
.ov{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:clamp(16px,3vw,32px)}
.tone{display:inline-block;font-size:13px;font-weight:700;padding:1px 9px;border-radius:10px;border:1px solid currentColor}
.t0{color:#137333}.t1{color:#2e7d32}.t2{color:#9a6a00}.t3{color:#a3122a}
tr.nowrow td{font-weight:600;background:#fff4cc}
.mcards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:12px;margin-top:16px}
.mcards .card p{font-size:14px}
@media(max-width:820px){.ov{grid-template-columns:minmax(0,1fr)}}
@media print{.card,.mcards .card{break-inside:avoid}h2{break-after:avoid}#inru .grid2{break-inside:avoid}}
"""
    TONES = {"மிகச் சிறப்பு": 0, "நல்லது": 1, "கலப்பு": 2, "கவனம் தேவை": 3, "மிக நல்ல நாள்": 0, "நல்ல நாள்": 1,
             "சாதாரண நாள்": 2, "கவனமாக இருக்க வேண்டிய நாள்": 3}
    tone = lambda t: f'<span class="tone t{TONES.get(t, 2)}">{e(t)}</span>'
    ov = tdy = mon = tlh = ""
    tlp = fx.get("timeline") or []
    if tlp or rd.get("overview"):
        now_p = next((x for x in tlp if x["when"] == "present"), None)
        nxt_good = [x for x in tlp if x["when"] == "future" and x["score"] >= 1][:2]
        pts = [f"<li><b>{e(L['ta'])} லக்னம், {e(ra['ta'])} ராசி, {e(nk['ta'])} {nk['pada']}ம் பாதம்.</b></li>"]
        if now_p:
            pts.append(f"<li>இப்போது {e(now_p['dasa_ta'])} தசை, {e(now_p['bhukti_ta'])} புக்தி ({tdate(now_p['start'])} – {tdate(now_p['end'])}): {tone(now_p['tone'])}"
                       + (f"; வலுவான துறைகள்: {e(', '.join(now_p['top_areas_ta']))}" if now_p.get('top_areas_ta') else "") + ".</li>")
        for x in nxt_good:
            pts.append(f"<li>அடுத்த நல்ல காலம்: {e(x['dasa_ta'])}–{e(x['bhukti_ta'])} ({tdate(x['start'])} – {tdate(x['end'])})"
                       + (f": {e(', '.join(x['top_areas_ta']))}" if x.get('top_areas_ta') else "") + ".</li>")
        if fx.get("today"):
            t = fx["today"]
            pts.append(f"<li>இன்று ({tdate(t['date'])}): {tone(t['tone'])}; {e(t['tarabalam']['name'])}, ராசிக்கு {t['chandrabalam']['house_from_moon']}ம் இடத்தில் சந்திரன்.</li>")
        ov = (f'<section class="band" id="overview"><div class="wrap ov"><div><h2>சுருக்கம் (Overview)</h2>'
              + (f'<p style="font-size:17px">{e(rd["overview"])}</p>' if rd.get("overview") else "")
              + f'<ul>{"".join(pts)}</ul></div>'
              + (f'<div><img src="{e(fx["image"])}" alt="ராசி, நவாம்ச கட்டம்" style="width:100%;border:1px solid #e6d6d2;border-radius:8px"></div>' if fx.get("image") else "")
              + '</div></section>')
    if fx.get("today"):
        t = fx["today"]
        tb, cb, pr = t["tarabalam"], t["chandrabalam"], t["periods"]
        rows = [("கிழமை, தமிழ் தேதி", f"{t['weekday_ta']}, {t['tamil_date']}"),
                ("திதி", t["tithi"] + (f" ({t['tithi_until']} வரை)" if t["tithi_until"] else "")),
                ("நட்சத்திரம்", t["nakshatra"] + (f" ({t['nakshatra_until']} வரை)" if t["nakshatra_until"] else "")),
                ("சூரிய உதயம், அஸ்தமனம்", f"{t['sunrise']}, {t['sunset']}"),
                ("ராகு காலம்", t["rahu_kalam"]), ("எமகண்டம்", t["yamagandam"]), ("குளிகை", t["kuligai"]),
                ("அபிஜித் முகூர்த்தம்", t["abhijit"] or "புதன்கிழமை தவிர்க்கப்படுகிறது")]
        tdy = (f'<section class="band alt" id="inru"><div class="wrap"><h2>இன்று எப்படி? ({tdate(t["date"])})</h2><div class="grid2"><div>{kv(rows)}</div>'
               f'<div class="cards" style="grid-template-columns:minmax(0,1fr)"><div class="card">{tone(t["tone"])}<h3 style="margin-top:6px">தாராபலம்: {e(tb["name"])}</h3><p>{e(tb["text"])}</p></div>'
               f'<div class="card"><h3>சந்திரபலம்: ராசிக்கு {cb["house_from_moon"]}ம் இடம்</h3><p>{e(cb["text"])}</p></div>'
               f'<div class="card"><h3>நடப்பு காலம்</h3><p>{e(pr.get("dasa", ""))} தசை, {e(pr.get("bhukti", ""))} புக்தி, {e(pr.get("antara", ""))} அந்தரம். '
               + ("சந்திராஷ்டமம்: " + e("; ".join(t["chandrashtamam"])) + ". " if t["chandrashtamam"] else "")
               + f'உகந்த நிறம்: {e(t["colour"])}.</p></div></div></div></div></section>')
    if fx.get("months"):
        ms = fx["months"]
        mrows = "".join(f"<tr><td>{e(m['month_ta'])}</td><td>{e(m['dasa'])}–{e(m['bhukti'])}–{e(m['antara'])}</td><td>{tone(m['tone'])}</td><td>{e('; '.join(m['focus']) or '-')}</td></tr>" for m in ms)
        mc = "".join(
            f'<div class="card"><h3>{e(m["month_ta"])} {tone(m["tone"])}</h3>'
            + (f'<p><b>சாதகம்:</b> {e("; ".join(m["support"]))}</p>' if m["support"] else "")
            + (f'<p><b>கவனம்:</b> {e("; ".join(m["caution"]))}</p>' if m["caution"] else "")
            + (f'<p><b>வாய்ப்புகள்:</b> {e(", ".join(m["events"]))}</p>' if m["events"] else "")
            + f'<p><b>சந்திராஷ்டமம்:</b> {e("; ".join(m["chandrashtamam"]) or "இல்லை")}</p>'
            + f'<p><b>நல்ல நாட்கள்:</b> {e(", ".join(map(str, m["good_days"])) or "-")}</p></div>' for m in ms)
        mon = (f'<section class="band" id="maadham"><div class="wrap"><h2>மாதாந்திர பலன் ({e(ms[0]["month_ta"])} – {e(ms[-1]["month_ta"])})</h2>'
               f'<div class="scroll"><table class="stack"><thead><tr><th>மாதம்</th><th>தசை–புக்தி–அந்தரம்</th><th>மதிப்பீடு</th><th>முக்கிய துறைகள்</th></tr></thead><tbody>{mrows}</tbody></table></div>'
               f'<div class="mcards">{mc}</div></div></section>')
    if tlp:
        lab = {"past": " (கடந்தது)", "present": " ◀ இப்போது", "future": ""}
        trs = "".join(f"<tr{' class=nowrow' if x['when'] == 'present' else ''}><td>{tdate(x['start'])} – {tdate(x['end'])}{lab[x['when']]}</td><td>{e(x['dasa_ta'])}–{e(x['bhukti_ta'])}</td><td>{tone(x['tone'])}</td><td>{e(', '.join(x.get('top_areas_ta') or []) or '-')}</td><td>{e(', '.join(x.get('events_ta') or []) or '-')}</td></tr>" for x in tlp)
        tlh = (f'<section class="band alt" id="kaalam"><div class="wrap"><h2>கடந்த, நிகழ், எதிர்கால காலவரிசை</h2>'
               f'<div class="scroll"><table class="stack"><thead><tr><th>காலம்</th><th>தசை–புக்தி</th><th>மதிப்பீடு</th><th>வலுவான துறைகள்</th><th>வாய்ப்புகள்</th></tr></thead><tbody>{trs}</tbody></table></div></div></section>')
    css = (HERE.parent / "assets" / "report.css").read_text(encoding="utf-8") + extra_css
    title = f"{i['name']} ஜாதகம்" if i["name"] else "ஜாதகம்"
    nav = ([("overview", "சுருக்கம்")] if ov else []) + ([("inru", "இன்று")] if tdy else []) + ([("maadham", "மாத பலன்")] if mon else []) + \
          ([("kaalam", "காலவரிசை")] if tlh else []) + [("kattam", "ராசி கட்டம்"), ("panchangam", "பஞ்சாங்கம்"), ("graha", "கிரக நிலை"), ("dasa", "தசா புக்தி"),
           ("dosham", "தோஷம், யோகம்")] + ([("palan", "பலன்கள்")] if palan else []) + \
          ([("kelvi", "கேள்விகள்")] if qs else [])
    return f"""<!DOCTYPE html>
<html lang="ta"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title><meta name="robots" content="noindex, nofollow">
<meta name="claude:search" content="A Tamil horoscope (jathagam) in the style of a printed horoscope booklet: panchangam, South Indian rasi and navamsa charts, planet positions, Vimshottari dasa timeline, doshams, yogas and readings. Turmeric yellow and kumkum red, written in Tamil.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Catamaran:wght@500;700;800&family=Noto+Sans+Tamil:wght@400;600&display=swap">
<style>{css}</style></head><body>
<header class="band top"><div class="wrap"><div><h1>{e(title)}</h1><p>{e(sub)}</p>
<p style="font-size:14px">{e(p['tamil_year_ta'])} வருடம், {e(p['tamil_month_ta'])} {p['tamil_date']} • திருக்கணித முறை, லஹிரி அயனாம்சம் {e(c['ayanamsa_dms'])}</p></div>
<div class="facts">{''.join(f'<div><b>{e(a)}</b><span>{e(b)}</span></div>' for a, b in facts)}</div></div></header>
<nav class="scroll">{''.join(f'<a href="#{k}">{v}</a>' for k, v in nav)}</nav>
{ov}{tdy}{mon}{tlh}
<section class="band" id="kattam"><div class="wrap"><div class="charts">
<div>{kattam(c, 'sign', 'ராசி')}<p class="cap">ராசி கட்டம் (D-1). மூலைவிட்டக் கோடு உள்ள கட்டம் லக்னம். (வ) = வக்ரம்.</p></div>
<div>{kattam(c, 'navamsa', 'நவாம்சம்')}<p class="cap">நவாம்ச கட்டம் (D-9).</p></div></div>{cusp}</div></section>
<section class="band alt" id="panchangam"><div class="wrap grid2"><div><h2>பிறந்த நேர பஞ்சாங்கம்</h2>{kv([
        ('தமிழ் வருடம், மாதம்', f"{p['tamil_year_ta']}, {p['tamil_month_ta']} {p['tamil_date']}"),
        ('கிழமை', p['weekday_ta']), ('திதி', f"{p['paksha_ta']} {p['tithi_ta']}"),
        ('நட்சத்திரம்', f"{p['nakshatra_ta']} ({p['nakshatra_en']}), {p['pada']}ம் பாதம்"),
        ('யோகம்', p['yoga_ta']), ('கரணம்', p['karana_ta']), ('சூரிய உதயம்', p['sunrise']),
        ('உதயாதி நாழிகை', p['udayadi_nazhigai'])])}</div>
<div><h2>நட்சத்திரக் குறிப்புகள்</h2>{kv([
        ('நட்சத்திர அதிபதி', jc.PLANET_TA[nk['lord']]), ('கணம்', nk['gana_ta']), ('ரஜ்ஜு', nk['rajju_ta']),
        ('யோனி', nk['yoni_ta']), ('பிறப்பு தசை இருப்பு', d['balance_ta'])])}</div></div></section>
<section class="band" id="graha"><div class="wrap"><h2>கிரக நிலைகள் (Planet positions)</h2>
{table(planets, ['கிரகம்', 'ராசி', 'பாகை', 'நட்சத்திரம், பாதம்', 'பாவம்', 'நவாம்சம்', 'நிலை'], 'stack')}
<p class="note">Swiss Ephemeris; {i['lat']:.2f}°, {i['lon']:.2f}°; லஹிரி அயனாம்சம். பாவங்கள் முழு ராசி முறையில்.</p></div></section>
<section class="band alt" id="dasa"><div class="wrap"><h2>விம்சோத்தரி தசா புக்தி</h2>
<div class="tl">{''.join(tl)}</div>
<div class="nowbox"><span class="tag">{tdate(d['as_of'])} அன்று</span>
<b class="big">{e(cur['dasa']['ta'] + ' தசை, ' + cur['bhukti']['ta'] + ' புக்தி') if cur.get('dasa') else ''}</b>
<p style="margin:6px 0 0">{e(f"தசை {tdate(cur['dasa']['start'])} முதல் {tdate(cur['dasa']['end'])} வரை. புக்தி {tdate(cur['bhukti']['start'])} முதல் {tdate(cur['bhukti']['end'])} வரை. அந்தரம்: {cur['antara']['ta']} ({tdate(cur['antara']['start'])} – {tdate(cur['antara']['end'])}).") if cur.get('dasa') else ''}</p></div>
<div class="grid2" style="margin-top:18px"><div><h3>{e(cur_md['ta'])} தசையின் புக்திகள்</h3>{table(bh_rows(cur_md), ['புக்தி', 'தொடக்கம்', 'முடிவு'])}</div>
<div>{f"<h3>{e(nxt['ta'])} தசையின் புக்திகள்</h3>" + table(bh_rows(nxt), ['புக்தி', 'தொடக்கம்', 'முடிவு']) if nxt else ''}</div></div>
<h3 style="margin-top:18px">மகா தசைகள்</h3>{table([[m['ta'], m['years'], tdate(m['start']), tdate(m['end'])] for m in md[:9]], ['தசை', 'வருடம்', 'தொடக்கம்', 'முடிவு'])}
<p class="note">{e(d['balance_ta'])}. தேதிகள் {d['year_days']} நாள் வருட முறையில்.</p></div></section>
<section class="band" id="dosham"><div class="wrap"><h2>தோஷ ஆய்வு</h2><div class="cards">
{''.join(f'<div class="card"><span class="tag">{e(a)}</span><p>{e(b)}</p></div>' for a, b in dcards)}</div>
<h2 style="margin-top:28px">யோகங்கள்</h2><div class="cards">{yog or '<p>குறிப்பிடத்தக்க யோகங்கள் இல்லை.</p>'}</div></div></section>
{f'<section class="band alt" id="palan"><div class="wrap"><h2>பொதுப் பலன்கள்</h2><div class="cards">{palan}</div>' + (f'<p class="note" style="margin-top:16px">{e(rd["remedies"])}</p>' if rd.get("remedies") else "") + '</div></section>' if palan else ''}
{f'<section class="band" id="kelvi"><div class="wrap"><h2>கேள்விகளுக்கு ஜாதகப் பதில்கள்</h2><div class="cards">{qs}</div></div></section>' if qs else ''}
<footer class="band"><div class="wrap">{e(rd.get('note') or 'ஜோதிடம் ஒரு வழிகாட்டி மட்டுமே; உறுதியான முன்கணிப்பு அல்ல. மருத்துவ, சட்ட, நிதி முடிவுகளுக்கு அந்தந்த நிபுணர்களை அணுகவும்.')}
<p style="margin:10px 0 0">இந்த ஜோதிடம் பயனுள்ளதாக இருந்ததா? ஆதரிக்க ஒரு காபி ☕ <a href="https://buymeacoffee.com/jssuthahar" style="color:#a3122a;font-weight:600">buymeacoffee.com/jssuthahar</a></p></div></footer>
</body></html>"""


def to_pdf(html_path: Path, pdf_path: Path) -> None:
    chrome = next((shutil.which(b) for b in ("google-chrome", "chromium", "chromium-browser", "chrome",
                                              "microsoft-edge") if shutil.which(b)), None)
    if not chrome:
        raise SystemExit("No Chrome/Chromium found for PDF. Open the HTML in a browser and Print → Save as PDF.")
    subprocess.run([chrome, "--headless=new", "--no-sandbox", "--disable-gpu", "--no-pdf-header-footer",
                    f"--print-to-pdf={pdf_path}", "--virtual-time-budget=8000",
                    html_path.resolve().as_uri()], check=True, capture_output=True)
    print(f"wrote {pdf_path}")


def forecast_extras(c: dict, day, months: int = 12, place: str | None = None, image: str | None = None) -> dict:
    """Today, monthly plan and dasa timeline for build(); image is a path/URL to embed."""
    import datetime as dt
    import forecast
    import predict
    inp = c["input"]
    lat, lon, tz, pname = inp["lat"], inp["lon"], inp.get("tz", 5.5), inp.get("place", "")
    if place:
        pl = jc.find_place(place)
        if not pl:
            raise SystemExit(f"{place!r} is not in the place list")
        lat, lon, pname = pl[0], pl[1], place
    born = dt.date.fromisoformat(inp["date"][:10])
    t = predict.build(c, max(born, day.replace(year=day.year - 12)), day.replace(year=day.year + 15), day)
    names = t["event_names_ta"]
    for x in t["periods"]:
        x["events_ta"] = [names[k] for k in x["events"]]
    return {"today": forecast.today(c, day, lat, lon, tz, pname),
            "months": forecast.month_plan(c, day.replace(day=1), months, tz, lat, lon) if months else [],
            "timeline": t["periods"], "image": image}


def main():
    import datetime as dt
    ap = argparse.ArgumentParser()
    ap.add_argument("chart", help="chart JSON from jathagam.py --format json")
    ap.add_argument("--readings", help="readings JSON (overview, palan, questions, remedies, note)")
    ap.add_argument("--out", default="jathagam.html")
    ap.add_argument("--pdf", help="also write an A4 PDF (needs Chrome/Chromium; install Noto Sans Tamil font)")
    ap.add_argument("--no-forecast", action="store_true", help="leave out overview, today, monthly plan and timeline")
    ap.add_argument("--months", type=int, default=12, help="months in the monthly plan (0 to leave out)")
    ap.add_argument("--date", help="the 'today' date YYYY-MM-DD (default today)")
    ap.add_argument("--place", help="where the person lives now, for today's timings (default birth place)")
    ap.add_argument("--image", action="store_true", help="make a chart image (PNG beside the HTML) and show it")
    a = ap.parse_args()
    c = json.loads(Path(a.chart).read_text(encoding="utf-8"))
    rd = json.loads(Path(a.readings).read_text(encoding="utf-8")) if a.readings else {}
    out = Path(a.out)
    fx = None
    img = None
    if a.image:
        import chart_image
        png = out.with_suffix(".png")
        svg = chart_image.build_svg(c)
        if chart_image.to_png(svg, png):
            img = png.name
        else:
            png = out.with_suffix(".svg")
            png.write_text(svg, encoding="utf-8")
            img = png.name
        print(f"wrote {png}")
    if not a.no_forecast:
        day = dt.date.fromisoformat(a.date) if a.date else dt.date.today()
        fx = forecast_extras(c, day, a.months, a.place, img)
    elif img:
        fx = {"image": img}
    out.write_text(build(c, rd, fx), encoding="utf-8")
    print(f"wrote {out}")
    if a.pdf:
        to_pdf(out, Path(a.pdf))


if __name__ == "__main__":
    main()
