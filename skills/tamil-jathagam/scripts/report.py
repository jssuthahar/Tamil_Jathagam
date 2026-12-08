#!/usr/bin/env python3
"""Render a chart JSON (from jathagam.py --format json) as a shareable HTML jathagam,
and optionally as an A4 PDF.

  python report.py chart.json --readings readings.json --out jathagam.html [--pdf jathagam.pdf]

readings.json (optional, written by the agent in Tamil):
  {"palan": [{"title": "குணம் (Character)", "text": "..."}, ...],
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


def build(c: dict, rd: dict) -> str:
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
    css = (HERE.parent / "assets" / "report.css").read_text(encoding="utf-8")
    title = f"{i['name']} ஜாதகம்" if i["name"] else "ஜாதகம்"
    nav = [("kattam", "ராசி கட்டம்"), ("panchangam", "பஞ்சாங்கம்"), ("graha", "கிரக நிலை"), ("dasa", "தசா புக்தி"),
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


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("chart", help="chart JSON from jathagam.py --format json")
    ap.add_argument("--readings", help="readings JSON (palan, questions, remedies, note)")
    ap.add_argument("--out", default="jathagam.html")
    ap.add_argument("--pdf", help="also write an A4 PDF (needs Chrome/Chromium; install Noto Sans Tamil font)")
    a = ap.parse_args()
    c = json.loads(Path(a.chart).read_text(encoding="utf-8"))
    rd = json.loads(Path(a.readings).read_text(encoding="utf-8")) if a.readings else {}
    out = Path(a.out)
    out.write_text(build(c, rd), encoding="utf-8")
    print(f"wrote {out}")
    if a.pdf:
        to_pdf(out, Path(a.pdf))


if __name__ == "__main__":
    main()
