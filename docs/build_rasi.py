#!/usr/bin/env python3
"""Builds the 12 rasi pages (docs/rasi/<slug>/) and the daily panchangam page (docs/panchangam/).

  /path/to/venv/python docs/build_rasi.py      # needs pyswisseph (Saturn/Jupiter dates for the FAQ)

The live parts (today, this week, this month, timings) are filled in the browser by assets/chat.js.
Run docs/site_chrome.py afterwards (build_articles.py does it) to add the menu and footer.
"""
from __future__ import annotations

import datetime as dt
import html
import json
import sys
from pathlib import Path

DOCS = Path(__file__).resolve().parent
sys.path.insert(0, str(DOCS.parent / "skills" / "tamil-jathagam" / "scripts"))
import jathagam_core as jc  # noqa: E402
import forecast as F  # noqa: E402

SITE = "https://jssuthahar.github.io/Tamil_Jathagam/"
TODAY = dt.date(2026, 12, 8)
e = html.escape
SLUG = ["mesham", "rishabam", "mithunam", "kadagam", "simmam", "kanni", "thulam", "viruchigam", "dhanusu", "makaram", "kumbam", "meenam"]
EN = ["Mesham", "Rishabam", "Mithunam", "Kadagam", "Simmam", "Kanni", "Thulam", "Viruchigam", "Dhanusu", "Makaram", "Kumbam", "Meenam"]
ZOD = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"]
SYM = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"]
TA = jc.RASI_TA
ELEM = ["நெருப்பு", "நிலம்", "காற்று", "நீர்"]
NATURE = ["சர ராசி", "ஸ்திர ராசி", "உபய ராசி"]
DAY = {"Sun": "ஞாயிறு", "Moon": "திங்கள்", "Mars": "செவ்வாய்", "Mercury": "புதன்", "Jupiter": "வியாழன்", "Venus": "வெள்ளி", "Saturn": "சனி"}
COL = {"Sun": "சிவப்பு, ஆரஞ்சு", "Moon": "வெள்ளை", "Mars": "சிவப்பு", "Mercury": "பச்சை", "Jupiter": "மஞ்சள்", "Venus": "வெள்ளை, இளஞ்சிவப்பு", "Saturn": "நீலம்"}
TRAIT = [
    "தைரியம், தலைமைப் பண்பு, வேகமான செயல்பாடு. புதிய தொடக்கங்களில் முன்னோடி; பொறுமையைப் பழகினால் பெரும் வெற்றி.",
    "நிதானம், உறுதி, அழகும் வசதியும் விரும்பும் மனம். நம்பகமான உழைப்பாளிகள்; பிடிவாதத்தைக் குறைத்தால் மேலும் நல்லது.",
    "அறிவுக்கூர்மை, பேச்சுத்திறன், பல்துறை ஆர்வம். தொடர்பு, வணிகம், எழுத்தில் சிறப்பு; ஒருமுகப்படுத்தல் வெற்றி தரும்.",
    "பாசம், குடும்பப் பற்று, உள்ளுணர்வு. பிறரைக் கவனித்துக்கொள்வதில் சிறந்தவர்; மன அலைச்சலைக் கட்டுப்படுத்தினால் அமைதி.",
    "தன்னம்பிக்கை, பெருந்தன்மை, தலைமை. மதிப்பையும் பாராட்டையும் விரும்புவர்; பணிவு மேலும் உயர்த்தும்.",
    "நுணுக்கம், ஒழுங்கு, சேவை மனப்பான்மை. கணக்கு, ஆய்வு, மருத்துவம் போன்ற துறைகளில் திறமை; அதிகக் கவலையைத் தவிர்க்கவும்.",
    "சமநிலை, நியாயம், கலை ரசனை. உறவுகளையும் கூட்டு முயற்சிகளையும் சிறப்பாகக் கையாள்வர்; முடிவெடுப்பதில் தயக்கம் குறைக்கவும்.",
    "ஆழ்ந்த சிந்தனை, மன உறுதி, ரகசியம் காக்கும் பண்பு. ஆராய்ச்சி, நெருக்கடி மேலாண்மையில் வல்லவர்; கோபத்தைக் கட்டுப்படுத்தவும்.",
    "நேர்மை, தர்மசிந்தனை, பயண ஆர்வம். கல்வி, ஆன்மிகம், ஆசிரியப் பணியில் சிறப்பு; வாக்குறுதிகளில் கவனம்.",
    "பொறுப்பு, கடின உழைப்பு, பொறுமை. மெதுவாக ஆனால் உறுதியாக உயர்வர்; ஓய்வுக்கும் நேரம் கொடுக்கவும்.",
    "புதுமைச் சிந்தனை, சமூக அக்கறை, சுதந்திர மனம். நண்பர் வட்டம் பெரியது; உணர்வுகளையும் வெளிப்படுத்தினால் உறவுகள் வலுக்கும்.",
    "கருணை, கற்பனைத் திறன், ஆன்மிக நாட்டம். கலை, சேவையில் சிறப்பு; நடைமுறைத் திட்டமிடல் பலன் தரும்.",
]
MON = ["ஜனவரி", "பிப்ரவரி", "மார்ச்", "ஏப்ரல்", "மே", "ஜூன்", "ஜூலை", "ஆகஸ்ட்", "செப்டம்பர்", "அக்டோபர்", "நவம்பர்", "டிசம்பர்"]


def tdate(d: dt.date) -> str:
    return f"{d.day} {MON[d.month - 1]} {d.year}"


def changes(body: str, y0: int, y1: int) -> list:
    out, d = [], dt.date(y0, 1, 1)
    prev = F.sign_of(jc.to_jd(dt.datetime(y0, 1, 1, 12), 5.5), body)
    out.append((d, prev))
    while d.year < y1:
        d += dt.timedelta(days=1)
        s = F.sign_of(jc.to_jd(dt.datetime(d.year, d.month, d.day, 12), 5.5), body)
        if s != prev:
            out.append((d, s))
            prev = s
    return out


def runs(ch: list, signs: set, end: dt.date) -> list:
    """Date spans where the planet is in any of `signs` (gaps under a year are merged)."""
    spans, start = [], None
    for i, (d, s) in enumerate(ch):
        nxt = ch[i + 1][0] if i + 1 < len(ch) else end
        if s in signs and start is None:
            start = d
        if s not in signs and start is not None:
            spans.append([start, d])
            start = None
    if start is not None:
        spans.append([start, end])
    merged = []
    for a, b in spans:
        if merged and (a - merged[-1][1]).days < 365:
            merged[-1][1] = b
        else:
            merged.append([a, b])
    return merged


SAT = changes("Saturn", 2018, 2050)
JUP = changes("Jupiter", 2025, 2030)


def rasi_facts(r: int) -> dict:
    lord = jc.SIGN_LORD[r]
    stars = []
    for n in range(27):
        pads = [p for p in range(1, 5) if (n * 4 + p - 1) // 9 == r]
        if pads:
            stars.append((jc.NAK_TA[n], pads))
    sade = [s for s in runs(SAT, {(r - 1) % 12, r, (r + 1) % 12}, dt.date(2050, 1, 1)) if s[1] >= TODAY][:1]
    ashta = [s for s in runs(SAT, {(r + 7) % 12}, dt.date(2050, 1, 1)) if s[1] >= TODAY][:1]
    jup = []
    for i, (d, s) in enumerate(JUP):
        nd = JUP[i + 1][0] if i + 1 < len(JUP) else dt.date(2030, 1, 1)
        if nd >= TODAY and d <= dt.date(2028, 12, 31):
            h = (s - r) % 12 + 1
            jup.append((max(d, TODAY), nd, s, h))
    return {"lord": lord, "stars": stars, "sade": sade, "ashta": ashta, "jup": jup}


def pada_txt(p: list) -> str:
    return "முழுவதும்" if p == [1, 2, 3, 4] else ", ".join(map(str, p)) + " பாதம்"


def rasi_page(r: int) -> str:
    f = rasi_facts(r)
    name, slug, url = TA[r], SLUG[r], f"{SITE}rasi/{SLUG[r]}/"
    lord_ta = jc.PLANET_TA[f["lord"]]
    stars_txt = "; ".join(f"{n} ({pada_txt(p)})" for n, p in f["stars"])
    good_j = {2, 5, 7, 9, 11}
    jtxt = "; ".join(f"{tdate(a)} – {tdate(b)}: குரு {TA[s]} ராசியில், உங்கள் ராசிக்கு {h}ம் இடம் ({'சாதகம், குரு பலம்' if h in good_j else 'பொறுமை தேவை'})" for a, b, s, h in f["jup"])
    if f["sade"]:
        a, b = f["sade"][0]
        stxt = (f"{name} ராசிக்கு ஏழரைச் சனி {tdate(a)} முதல் {tdate(b)} வரை (சனி {TA[(r - 1) % 12]}, {TA[r]}, {TA[(r + 1) % 12]} ராசிகளில் சஞ்சரிக்கும் காலம்)."
                + (" இப்போது நடக்கிறது." if a <= TODAY else ""))
    else:
        stxt = f"அடுத்த சில ஆண்டுகளில் {name} ராசிக்கு ஏழரைச் சனி இல்லை."
    if f["ashta"]:
        a, b = f["ashta"][0]
        atxt = f"அஷ்டமச் சனி (சனி {TA[(r + 7) % 12]} ராசியில்): {tdate(a)} – {tdate(b)}."
    else:
        atxt = ""
    faq = [
        (f"{name} ராசிக்கு இன்று எப்படி?", f"இந்தப் பக்கத்தின் மேலே இன்றைய சந்திர நிலை, குரு, சனி கோசாரத்தைக் கொண்டு {name} ராசிக்கான இன்றைய பலன், ராகு காலம், நல்ல நேரம் தினமும் தானாகக் கணக்கிடப்படுகிறது."),
        (f"{name} ராசியின் அதிபதி யார்?", f"{name} ராசியின் அதிபதி {lord_ta}. உகந்த கிழமை {DAY[f['lord']]}, உகந்த நிறம் {COL[f['lord']]}."),
        (f"{name} ராசியில் உள்ள நட்சத்திரங்கள் எவை?", f"{stars_txt}."),
        (f"{name} ராசிக்கு ஏழரைச் சனி எப்போது?", stxt + (" " + atxt if atxt else "")),
        (f"குரு பெயர்ச்சி {name} ராசிக்கு எப்படி?", jtxt + "." if jtxt else "குரு கோசாரத்தை இந்தப் பக்கம் தினமும் கணக்கிடுகிறது."),
    ]
    faq_ld = {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]}
    crumbs = {"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "தமிழ் ஜாதகம்", "item": SITE},
        {"@type": "ListItem", "position": 2, "name": "ராசி பலன்", "item": SITE + "rasi-palan/"},
        {"@type": "ListItem", "position": 3, "name": f"{name} ராசி பலன்", "item": url}]}
    wp = {"@type": "WebPage", "name": f"{name} ராசி பலன் இன்று ({EN[r]} Rasi Palan Today)", "url": url, "inLanguage": ["ta", "en"],
          "about": {"@type": "Thing", "name": f"{name} ராசி ({EN[r]}, {ZOD[r]})"}, "dateModified": TODAY.isoformat()}
    ld = json.dumps({"@context": "https://schema.org", "@graph": [wp, faq_ld, crumbs]}, ensure_ascii=False)
    others = "".join(f'<a href="../{SLUG[i]}/"><span aria-hidden="true">{SYM[i]}</span> {TA[i]}</a>' for i in range(12) if i != r)
    star_rows = "".join(f"<tr><td>{e(n)}</td><td>{e(pada_txt(p))}</td></tr>" for n, p in f["stars"])
    jrows = "".join(f"<tr><td>{tdate(a)} – {tdate(b)}</td><td>{TA[s]}</td><td>{h}ம் இடம்</td><td>{'✅ சாதகம்' if h in good_j else '⏳ பொறுமை'}</td></tr>" for a, b, s, h in f["jup"])
    faq_html = "".join(f"<details{' open' if i == 0 else ''}><summary>{e(q)}</summary><p>{e(a)}</p></details>" for i, (q, a) in enumerate(faq))
    title = f"{name} ராசி பலன் இன்று, இந்த வாரம், இந்த மாதம் | {EN[r]} Rasi Palan Today"
    desc = (f"{name} ராசி பலன் இன்று ({EN[r]} rasi palan today): இன்றைய பலன், ராகு காலம், நல்ல நேரம், வார பலன், மாத பலன், சந்திராஷ்டம நாட்கள், "
            f"குரு பெயர்ச்சி, ஏழரைச் சனி. உண்மையான கிரக நிலைகளில் தினமும் கணக்கிடப்படுகிறது. இலவசம்.")
    kw = f"{name} ராசி பலன், {name} ராசி பலன் இன்று, {EN[r].lower()} rasi palan, {EN[r].lower()} rasi palan today, {name} ராசி மாத பலன், {name} ராசி குரு பெயர்ச்சி, {name} ஏழரைச் சனி, {ZOD[r].lower()} tamil horoscope"
    return f"""<!DOCTYPE html>
<html lang="ta">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<meta name="keywords" content="{e(kw)}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:title" content="{e(name)} ராசி பலன் இன்று • {EN[r]} Rasi Palan">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}assets/og.png">
<meta property="og:locale" content="ta_IN">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Catamaran:wght@500;700;800&family=Noto+Sans+Tamil:wght@400;600&display=swap">
<link rel="stylesheet" href="../../assets/site.css">
<script type="application/ld+json">{ld}</script>
<style>
.rp-hero{{display:flex;align-items:center;gap:18px}}.rp-sym{{display:grid;place-items:center;flex:none;width:84px;height:84px;border-radius:22px;background:#fff8dc;border:3px solid #a3122a;font-size:46px;color:#a3122a;box-shadow:6px 6px 0 #7a0d1f}}
.rp-grid{{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:clamp(16px,3vw,32px);align-items:start}}
.rp-box{{background:#fffdf5;color:#1d1013;border:2px solid #a3122a;border-radius:14px;padding:16px 18px;box-shadow:6px 6px 0 #f4b400}}
.rp-box .tjc-hero{{margin:-16px -18px 12px;border-radius:12px 12px 0 0}}
.rp-week{{width:100%;border-collapse:collapse;font-size:14.5px}}.rp-week td,.rp-week th{{padding:8px 6px;border-bottom:1px dashed #e4c98a;text-align:left;vertical-align:top}}
.rp-others{{display:flex;flex-wrap:wrap;gap:8px}}.rp-others a{{display:inline-flex;gap:6px;align-items:center;min-height:40px;padding:0 14px;border-radius:20px;border:1.5px solid #e4c98a;background:#fff;color:#7a0d1f;font-weight:600;text-decoration:none}}
.rp-others a:hover{{border-color:#a3122a;background:#fff4cc}}
.rp-cta{{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;padding:16px 18px;border-radius:14px;background:linear-gradient(135deg,#a3122a,#6e0b1c);color:#fff;margin-top:18px}}
.rp-cta p{{margin:0;font-weight:600}}.rp-cta button{{min-height:46px;padding:0 20px;border-radius:23px;border:0;background:#f4b400;color:#2a070f;font:700 16px/1 inherit;font-family:inherit;cursor:pointer}}
@media(max-width:860px){{.rp-grid{{grid-template-columns:minmax(0,1fr)}}}}
</style>
</head>
<body data-title-en="{EN[r]} Rasi Palan Today | Daily, Weekly, Monthly">
<header class="band top">
 <div class="wrap">
  <p class="crumb"><a href="../../" data-en="Tamil Jathagam">தமிழ் ஜாதகம்</a> › <a href="../../rasi-palan/" data-en="Rasi palan">ராசி பலன்</a> › <span>{e(name)}</span></p>
  <div class="rp-hero"><span class="rp-sym" aria-hidden="true">{SYM[r]}</span><div>
   <h1>{e(name)} ராசி பலன் <small style="font-size:.5em;display:block;margin-top:6px">{EN[r]} Rasi Palan • {ZOD[r]}</small></h1>
   <p style="margin:8px 0 0" data-en="Today, this week and this month for {EN[r]}, from the real positions of the Moon, Jupiter and Saturn. Updated every day.">{e(name)} ராசிக்கு இன்று, இந்த வாரம், இந்த மாதம்: உண்மையான சந்திரன், குரு, சனி நிலைகளில் தினமும் கணக்கிடப்படுகிறது.</p>
  </div></div>
 </div>
</header>
<main>
<section class="band alt" id="today">
 <div class="wrap rp-grid" id="rp-root" data-rasi="{r}">
  <div><h2 data-en="Today">இன்றைய பலன்</h2><div class="rp-box" id="rp-today" aria-live="polite"><p>கணக்கிடுகிறது… (calculating)</p></div></div>
  <div><h2 data-en="This week">இந்த வாரம்</h2><div class="rp-box" id="rp-week"></div></div>
 </div>
 <div class="wrap"><div class="rp-cta"><p data-en="Add your nakshatra for a forecast made for you alone.">உங்கள் நட்சத்திரத்தையும் சேர்த்தால் உங்களுக்கே உரிய தனிப் பலன் கிடைக்கும்.</p><button type="button" data-onboard-rasi="{r}" data-en="Personalise ✨">என் பலன் ✨</button></div></div>
</section>
<section class="band" id="month">
 <div class="wrap rp-grid">
  <div><h2 data-en="This month">இந்த மாத பலன்</h2><div class="rp-box" id="rp-month"></div></div>
  <div>
   <h2>{e(name)} ராசி: விவரம்</h2>
   <div class="scroll"><table><tbody>
    <tr><th>அதிபதி</th><td>{e(lord_ta)}</td></tr><tr><th>தத்துவம்</th><td>{ELEM[r % 4]}</td></tr><tr><th>தன்மை</th><td>{NATURE[r % 3]}</td></tr>
    <tr><th>உகந்த கிழமை</th><td>{DAY[f['lord']]}</td></tr><tr><th>உகந்த நிறம்</th><td>{COL[f['lord']]}</td></tr></tbody></table></div>
   <p style="margin-top:12px">{e(TRAIT[r])}</p>
   <h3 style="margin-top:18px">{e(name)} ராசி நட்சத்திரங்கள்</h3>
   <div class="scroll"><table><thead><tr><th>நட்சத்திரம்</th><th>பாதம்</th></tr></thead><tbody>{star_rows}</tbody></table></div>
  </div>
 </div>
</section>
<section class="band alt" id="peyarchi">
 <div class="wrap">
  <h2>குரு பெயர்ச்சி, சனி: {e(name)} ராசிக்கு</h2>
  <div class="scroll"><table><thead><tr><th>காலம்</th><th>குரு இருக்கும் ராசி</th><th>உங்கள் ராசியிலிருந்து</th><th>பலன்</th></tr></thead><tbody>{jrows}</tbody></table></div>
  <p style="margin-top:14px"><b>ஏழரைச் சனி:</b> {e(stxt)} {e(atxt)}</p>
  <p class="small" style="font-size:14px;color:var(--mute)">தேதிகள் லஹிரி அயனாம்சத்தில் கணக்கிடப்பட்டவை; பஞ்சாங்கத்துக்குப் பஞ்சாங்கம் ஓரிரு நாள் மாறலாம்.</p>
 </div>
</section>
<section class="band" id="faq">
 <div class="wrap" style="max-width:860px">
  <h2>அடிக்கடி கேட்கப்படும் கேள்விகள்</h2>{faq_html}
  <h2 style="margin-top:28px">மற்ற ராசிகள்</h2><nav class="rp-others" aria-label="மற்ற ராசிகள்">{others}</nav>
 </div>
</section>
</main>
<script src="../../assets/astronomy.browser.min.js"></script>
<script src="../../assets/jathagam.js"></script>
<script src="../../assets/predict.js"></script>
<script src="../../assets/forecast.js"></script>
</body>
</html>
"""


def panchangam_page() -> str:
    url = SITE + "panchangam/"
    faq = [("இன்று ராகு காலம் எப்போது?", "ராகு காலம் கிழமையைப் பொறுத்து சூரிய உதயம் முதல் அஸ்தமனம் வரையிலான பகல் நேரத்தின் 8 பாகங்களில் ஒன்று. இந்தப் பக்கம் உங்கள் ஊரின் சூரிய உதயத்தைக் கொண்டு சரியான நேரத்தைக் காட்டுகிறது."),
           ("இன்று சந்திராஷ்டமம் எந்த ராசிக்கு?", "சந்திரன் இருக்கும் ராசிக்கு 8ம் ராசியாக உள்ள ராசிக்கு சந்திராஷ்டமம். இந்தப் பக்கம் இன்றைய ராசியையும் அதன் நட்சத்திரங்களையும் நேரத்துடன் காட்டுகிறது."),
           ("இன்று நல்ல நேரம் எப்போது?", "கௌரி பஞ்சாங்கத்தில் அமிர்தம், உத்தி, லாபம், தனம், சுகம் ஆகிய பகுதிகள் நல்ல நேரம்; ராகு காலம், எமகண்டம் வரும் பகுதிகளை நீக்கி இந்தப் பக்கம் பகல், இரவு நல்ல நேரங்களைக் காட்டுகிறது. அபிஜித் முகூர்த்தமும் (மதியம் சுமார் 48 நிமிடம்) நல்லது; புதன்கிழமை தவிர்க்கப்படுகிறது."),
           ("இந்தப் பஞ்சாங்கம் எப்படி கணக்கிடப்படுகிறது?", "சூரியன், சந்திரன் நிலைகளை astronomy-engine மூலம் கணக்கிட்டு, லஹிரி அயனாம்சத்தில் திதி, நட்சத்திரம், யோகம், கரணம் காணப்படுகின்றன. எல்லாம் உங்கள் உலாவியிலேயே.")]
    faq_ld = {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]}
    crumbs = {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "தமிழ் ஜாதகம்", "item": SITE},
                                                             {"@type": "ListItem", "position": 2, "name": "இன்றைய பஞ்சாங்கம்", "item": url}]}
    ld = json.dumps({"@context": "https://schema.org", "@graph": [{"@type": "WebPage", "name": "இன்றைய பஞ்சாங்கம் (Today's Tamil Panchangam)", "url": url, "inLanguage": ["ta", "en"]}, faq_ld, crumbs]}, ensure_ascii=False)
    faq_html = "".join(f"<details{' open' if i == 0 else ''}><summary>{e(q)}</summary><p>{e(a)}</p></details>" for i, (q, a) in enumerate(faq))
    rasi_links = "".join(f'<a href="../rasi/{SLUG[i]}/"><span aria-hidden="true">{SYM[i]}</span> {TA[i]}</a>' for i in range(12))
    return f"""<!DOCTYPE html>
<html lang="ta">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>இன்றைய பஞ்சாங்கம், ராகு காலம், நல்ல நேரம் | Today's Tamil Panchangam</title>
<meta name="description" content="இன்றைய தமிழ் பஞ்சாங்கம்: திதி, நட்சத்திரம், யோகம், கரணம், ராகு காலம், எமகண்டம், குளிகை, நல்ல நேரம், இன்று சந்திராஷ்டமம் உள்ள ராசி, வார ராகு கால அட்டவணை. உங்கள் ஊருக்கு. Today's panchangam and Rahu kalam.">
<meta name="keywords" content="இன்றைய பஞ்சாங்கம், tamil panchangam today, rahu kalam today, ராகு காலம் இன்று, நல்ல நேரம் இன்று, nalla neram today, எமகண்டம், குளிகை, சந்திராஷ்டமம் இன்று, tamil calendar today">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:title" content="இன்றைய பஞ்சாங்கம், ராகு காலம், நல்ல நேரம்">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}assets/og.png">
<meta property="og:locale" content="ta_IN">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Catamaran:wght@500;700;800&family=Noto+Sans+Tamil:wght@400;600&display=swap">
<link rel="stylesheet" href="../assets/site.css">
<script type="application/ld+json">{ld}</script>
<style>
.pc-ctl{{display:flex;flex-wrap:wrap;gap:12px;align-items:end;margin-bottom:16px}}.pc-ctl label{{display:grid;gap:4px;font-weight:600;font-size:14px}}
.pc-ctl select,.pc-ctl input{{min-height:46px;padding:0 12px;border:1.5px solid #e4c98a;border-radius:12px;background:#fff;color:#1d1013;font:inherit}}
.rp-grid{{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:clamp(16px,3vw,32px);align-items:start}}
.rp-box{{background:#fffdf5;color:#1d1013;border:2px solid #a3122a;border-radius:14px;padding:16px 18px;box-shadow:6px 6px 0 #f4b400}}
.rp-box .tjc-hero{{margin:-16px -18px 12px;border-radius:12px 12px 0 0}}
.rp-week{{width:100%;border-collapse:collapse;font-size:14px}}.rp-week td,.rp-week th{{padding:8px 6px;border-bottom:1px dashed #e4c98a;text-align:left;vertical-align:top}}
.rp-others{{display:flex;flex-wrap:wrap;gap:8px}}.rp-others a{{display:inline-flex;gap:6px;align-items:center;min-height:40px;padding:0 14px;border-radius:20px;border:1.5px solid #e4c98a;background:#fff;color:#7a0d1f;font-weight:600;text-decoration:none}}
.pc-ash{{padding:14px 16px;border-radius:14px;background:#fdecee;border:1.5px solid #f2b8c0;color:#1d1013;margin-top:14px}}
@media(max-width:860px){{.rp-grid{{grid-template-columns:minmax(0,1fr)}}}}
</style>
</head>
<body data-title-en="Today's Tamil Panchangam | Rahu Kalam, Nalla Neram">
<header class="band top">
 <div class="wrap">
  <p class="crumb"><a href="../" data-en="Tamil Jathagam">தமிழ் ஜாதகம்</a> › <span data-en="Panchangam">பஞ்சாங்கம்</span></p>
  <h1 data-en="Today's panchangam">இன்றைய பஞ்சாங்கம்</h1>
  <p style="margin:8px 0 0" data-en="Tithi, star, Rahu kalam, good time and today's chandrashtamam for your town, plus the week ahead.">திதி, நட்சத்திரம், ராகு காலம், நல்ல நேரம், இன்று சந்திராஷ்டமம் உள்ள ராசி: உங்கள் ஊருக்கு, வார அட்டவணையுடன்.</p>
 </div>
</header>
<main>
<section class="band alt">
 <div class="wrap" id="pc-root">
  <div class="pc-ctl"><label><span data-en="Town">ஊர்</span><select id="pc-place"></select></label><label><span data-en="Date">தேதி</span><input type="date" id="pc-date"></label></div>
  <div class="rp-grid">
   <div><div class="rp-box" id="pc-day" aria-live="polite"><p>கணக்கிடுகிறது… (calculating)</p></div></div>
   <div><h2 data-en="The week ahead">வார அட்டவணை</h2><div class="rp-box" id="pc-week"></div><div id="pc-ash"></div></div>
  </div>
 </div>
</section>
<section class="band" id="faq">
 <div class="wrap" style="max-width:860px">
  <h2>அடிக்கடி கேட்கப்படும் கேள்விகள்</h2>{faq_html}
  <h2 style="margin-top:28px">ராசி பலன்</h2><nav class="rp-others" aria-label="ராசி பலன்">{rasi_links}</nav>
 </div>
</section>
</main>
<script src="../assets/astronomy.browser.min.js"></script>
<script src="../assets/jathagam.js"></script>
<script src="../assets/predict.js"></script>
<script src="../assets/forecast.js"></script>
</body>
</html>
"""


def calendar_page() -> str:
    url = SITE + "calendar/"
    faq = [("இன்றைய தமிழ் தேதி என்ன?", "இந்தக் காலண்டரில் இன்றைய நாள் வட்டமிட்டுக் காட்டப்படும். ஒவ்வொரு கட்டத்திலும் ஆங்கிலத் தேதியுடன் தமிழ் மாதமும் தேதியும், திதி, நட்சத்திரம் உள்ளன. சூரியன் ராசி மாறும் நேரத்தைக் கணக்கிட்டு தமிழ் மாதம் தொடங்குகிறது."),
           ("அமாவாசை, பௌர்ணமி, ஏகாதசி, பிரதோஷம் எப்போது?", "ஒவ்வொரு மாதத்தின் விசேஷ நாட்கள் (அமாவாசை, பௌர்ணமி, ஏகாதசி, பிரதோஷம், சஷ்டி, சங்கடஹர சதுர்த்தி, கிருத்திகை, மாத சிவராத்திரி, தமிழ் மாதப் பிறப்பு) காலண்டருக்குக் கீழே பட்டியலாக உள்ளன. சூரிய உதய நேரத் திதியை வைத்து குறிக்கப்படுகிறது; பிரதோஷம் மாலை நேரத் திதியை வைத்து."),
           ("இன்று நல்ல நேரம் எப்போது?", "எந்த நாளைத் தொட்டாலும் அந்த நாளின் நல்ல நேரம் (கௌரி பஞ்சாங்கம்), ராகு காலம், எமகண்டம், குளிகை, சந்திராஷ்டமம் காட்டப்படும். எல்லாம் உங்கள் ஊரின் சூரிய உதயத்தைப் பொறுத்து."),
           ("இந்தக் காலண்டர் இலவசமா?", "ஆம், முழுவதும் இலவசம். பதிவு தேவையில்லை. கணக்கீடுகள் உங்கள் உலாவியிலேயே நடக்கின்றன; இணையம் இல்லாமலும் app ஆக நிறுவிப் பயன்படுத்தலாம்.")]
    faq_ld = {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]}
    crumbs = {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "தமிழ் ஜாதகம்", "item": SITE},
                                                             {"@type": "ListItem", "position": 2, "name": "தமிழ் காலண்டர்", "item": url}]}
    ld = json.dumps({"@context": "https://schema.org", "@graph": [{"@type": "WebPage", "name": "தமிழ் காலண்டர் (Tamil Calendar) 2026, 2027", "url": url, "inLanguage": ["ta", "en"]}, faq_ld, crumbs]}, ensure_ascii=False)
    faq_html = "".join(f"<details{' open' if i == 0 else ''}><summary>{e(q)}</summary><p>{e(a)}</p></details>" for i, (q, a) in enumerate(faq))
    return f"""<!DOCTYPE html>
<html lang="ta">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>தமிழ் காலண்டர் 2026, 2027: இன்றைய தமிழ் தேதி, நல்ல நேரம் | Tamil Calendar Online</title>
<meta name="description" content="இலவச ஆன்லைன் தமிழ் காலண்டர்: ஒவ்வொரு நாளின் தமிழ் தேதி, திதி, நட்சத்திரம், நல்ல நேரம், ராகு காலம், அமாவாசை, பௌர்ணமி, ஏகாதசி, பிரதோஷம், கிருத்திகை, சஷ்டி நாட்கள். Free Tamil daily calendar with nalla neram.">
<meta name="keywords" content="தமிழ் காலண்டர், tamil calendar, tamil calendar 2026, tamil calendar 2027, tamil daily calendar, இன்றைய தமிழ் தேதி, today tamil date, நல்ல நேரம், nalla neram today, அமாவாசை, பௌர்ணமி, ஏகாதசி, பிரதோஷம், கௌரி பஞ்சாங்கம்">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:title" content="தமிழ் காலண்டர்: இன்றைய தமிழ் தேதி, நல்ல நேரம்">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}assets/og.png">
<meta property="og:locale" content="ta_IN">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Catamaran:wght@500;700;800&family=Noto+Sans+Tamil:wght@400;600&display=swap">
<link rel="stylesheet" href="../assets/site.css">
<script type="application/ld+json">{ld}</script>
<style>
.pc-ctl{{display:flex;flex-wrap:wrap;gap:12px;align-items:end;margin-bottom:16px}}.pc-ctl label{{display:grid;gap:4px;font-weight:600;font-size:14px}}
.pc-ctl select{{min-height:46px;padding:0 12px;border:1.5px solid #e4c98a;border-radius:12px;background:#fff;color:#1d1013;font:inherit}}
.rp-box{{background:#fffdf5;color:#1d1013;border:2px solid #a3122a;border-radius:14px;padding:16px 18px;box-shadow:6px 6px 0 #f4b400}}
.rp-box .tjc-hero{{margin:-16px -18px 12px;border-radius:12px 12px 0 0}}
.cal-wrap{{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:clamp(16px,3vw,32px);align-items:start}}
@media(max-width:900px){{.cal-wrap{{grid-template-columns:minmax(0,1fr)}}}}
.rp-others{{display:flex;flex-wrap:wrap;gap:8px}}.rp-others a{{display:inline-flex;gap:6px;align-items:center;min-height:40px;padding:0 14px;border-radius:20px;border:1.5px solid #e4c98a;background:#fff;color:#7a0d1f;font-weight:600;text-decoration:none}}
</style>
</head>
<body data-title-en="Tamil Calendar Online | Today's Tamil date, Nalla Neram">
<header class="band top">
 <div class="wrap">
  <p class="crumb"><a href="../" data-en="Tamil Jathagam">தமிழ் ஜாதகம்</a> › <span data-en="Tamil calendar">தமிழ் காலண்டர்</span></p>
  <h1 data-en="Tamil calendar">தமிழ் காலண்டர்</h1>
  <p style="margin:8px 0 0" data-en="Every day's Tamil date, tithi, star and special days. Tap any day for its good time, Rahu kalam and full panchangam.">ஒவ்வொரு நாளின் தமிழ் தேதி, திதி, நட்சத்திரம், விசேஷ நாட்கள். எந்த நாளைத் தொட்டாலும் அந்த நாளின் நல்ல நேரம், ராகு காலம், முழு பஞ்சாங்கம்.</p>
 </div>
</header>
<main>
<section class="band alt">
 <div class="wrap" id="cal-root">
  <div class="pc-ctl"><label><span data-en="Town">ஊர்</span><select id="cal-place"></select></label></div>
  <div class="cal-wrap">
   <div><div class="rp-box tj-cal" id="cal-grid" aria-live="polite"><p>கணக்கிடுகிறது… (calculating)</p></div><div id="cal-fest"></div></div>
   <div><div class="rp-box" id="cal-day" aria-live="polite"></div></div>
  </div>
 </div>
</section>
<section class="band" id="faq">
 <div class="wrap" style="max-width:860px">
  <h2>அடிக்கடி கேட்கப்படும் கேள்விகள்</h2>{faq_html}
  <h2 style="margin-top:28px">மேலும்</h2><nav class="rp-others"><a href="../panchangam/">🕉️ இன்றைய பஞ்சாங்கம்</a><a href="../rasi-palan/">♈ ராசி பலன்</a><a href="../jathagam/">🪐 ஜாதகம் கணிக்க</a></nav>
 </div>
</section>
</main>
<script src="../assets/astronomy.browser.min.js"></script>
<script src="../assets/jathagam.js"></script>
<script src="../assets/predict.js"></script>
<script src="../assets/forecast.js"></script>
</body>
</html>
"""


if __name__ == "__main__":
    for r in range(12):
        d = DOCS / "rasi" / SLUG[r]
        d.mkdir(parents=True, exist_ok=True)
        (d / "index.html").write_text(rasi_page(r), encoding="utf-8")
        print("wrote rasi/" + SLUG[r])
    (DOCS / "panchangam").mkdir(exist_ok=True)
    (DOCS / "panchangam" / "index.html").write_text(panchangam_page(), encoding="utf-8")
    print("wrote panchangam")
    (DOCS / "calendar").mkdir(exist_ok=True)
    (DOCS / "calendar" / "index.html").write_text(calendar_page(), encoding="utf-8")
    print("wrote calendar")
    import site_chrome
    for f, pre in site_chrome.PAGES:
        if (DOCS / f).exists():
            site_chrome.apply(DOCS / f, pre)
