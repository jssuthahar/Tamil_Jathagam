#!/usr/bin/env python3
"""Shared site menu, footer and head tags for every page of the website.

  python docs/site_chrome.py        # refresh the menu/footer/head blocks in all pages

Blocks sit between <!--tj:nav-->...<!--/tj:nav-->, <!--tj:foot-->...<!--/tj:foot--> and
<!--tj:head-->...<!--/tj:head--> markers, so running this again replaces them in place.
build_articles.py uses nav(), footer() and head() for the guide pages.
"""
from __future__ import annotations

import re
from pathlib import Path

DOCS = Path(__file__).resolve().parent
SITE = "https://jssuthahar.github.io/Tamil_Jathagam/"
REPO = "https://github.com/jssuthahar/Tamil_Jathagam"
ARTICLES = [("chevvai-dosham.html", "செவ்வாய் தோஷம்", "Chevvai dosham"),
            ("thirumana-porutham.html", "10 திருமணப் பொருத்தங்கள்", "10 marriage poruthams"),
            ("27-nakshatrangal.html", "27 நட்சத்திரங்கள்", "27 nakshatras"),
            ("ezharai-sani.html", "ஏழரைச் சனி", "Sade sati"),
            ("dasa-bhukti.html", "தசா புக்தி", "Dasa bhukti")]


def head(pre: str) -> str:
    return f"""<!--tj:head-->
<meta name="robots" content="index,follow,max-image-preview:large">
<meta name="theme-color" content="#a3122a">
<link rel="manifest" href="{pre}manifest.webmanifest">
<link rel="icon" type="image/png" sizes="192x192" href="{pre}icons/icon-192.png">
<link rel="apple-touch-icon" href="{pre}icons/apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="தமிழ் ஜாதகம்">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="{pre}assets/nav.css">
<!--/tj:head-->"""


def nav(pre: str) -> str:
    home = pre or "./"
    return f"""<!--tj:nav-->
<a class="tj-skip" href="#main" data-en="Skip to content">உள்ளடக்கத்துக்குச் செல்</a>
<nav class="tjnav" aria-label="முதன்மை மெனு (Main menu)">
 <div class="tjnav-in">
  <a class="brand" href="{home}"><img src="{pre}icons/icon-192.png" alt="" width="36" height="36"><span>தமிழ் ஜாதகம்<small>FREE TAMIL JATHAGAM</small></span></a>
  <ul id="tjnav-menu">
   <li><a href="{pre}#inru" data-k="today" data-en="Today">இன்று</a></li>
   <li><a href="{pre}jathagam/" data-k="jathagam" data-en="Jathagam">ஜாதகம்</a></li>
   <li><a href="{pre}porutham/" data-k="porutham" data-en="Matching">பொருத்தம்</a></li>
   <li><a href="{pre}rasi-palan/" data-k="rasi-palan" data-en="Rasi palan">ராசி பலன்</a></li>
   <li><a href="{pre}calendar/" data-k="calendar" data-en="Calendar">காலண்டர்</a></li>
   <li><a href="{pre}panchangam/" data-k="panchangam" data-en="Panchangam">பஞ்சாங்கம்</a></li>
   <li><a href="{pre}#learn" data-k="articles" data-en="Guides">கட்டுரைகள்</a></li>
  </ul>
  <div class="tjnav-act">
   <button type="button" id="lang" class="langbtn" aria-label="Show in English">English</button>
   <button type="button" class="tj-install" data-ask="install" aria-label="Install app">📲 <span class="lbl" data-en="App">App</span></button>
   <button type="button" class="tjnav-me" aria-haspopup="menu" aria-expanded="false">👤 <span class="lbl" data-en="Start">தொடங்கு</span></button>
   <button type="button" class="tjnav-burger" aria-expanded="false" aria-controls="tjnav-menu" aria-label="மெனு (Menu)">☰</button>
  </div>
 </div>
</nav>
<!--/tj:nav-->"""


RASI = [("mesham", "♈ மேஷம்"), ("rishabam", "♉ ரிஷபம்"), ("mithunam", "♊ மிதுனம்"), ("kadagam", "♋ கடகம்"), ("simmam", "♌ சிம்மம்"), ("kanni", "♍ கன்னி"),
        ("thulam", "♎ துலாம்"), ("viruchigam", "♏ விருச்சிகம்"), ("dhanusu", "♐ தனுசு"), ("makaram", "♑ மகரம்"), ("kumbam", "♒ கும்பம்"), ("meenam", "♓ மீனம்")]


def footer(pre: str) -> str:
    rasi = "".join(f'<a href="{pre}rasi/{s}/">{n}</a>' for s, n in RASI)
    arts = "".join(f'<li><a href="{pre}articles/{s}">{ta}</a></li>' for s, ta, _ in ARTICLES)
    return f"""<!--tj:foot-->
<footer class="tjfoot">
 <div class="tjfoot-in">
  <div class="tjfoot-brand">
   <a class="brand" href="{pre or './'}"><img src="{pre}icons/icon-192.png" alt="" width="44" height="44" loading="lazy"><span>தமிழ் ஜாதகம்<small>Free Tamil Jathagam</small></span></a>
   <p data-en="Free, open-source Tamil horoscope: jathagam, daily and monthly forecast, marriage matching. Calculated on your device with the Swiss Ephemeris method (Lahiri). No sign-up, no ads.">இலவச, திறந்த மூல தமிழ் ஜாதகம்: ஜாதகம், இன்றைய, மாத பலன், திருமணப் பொருத்தம். லஹிரி அயனாம்சத்தில் உங்கள் கைபேசியிலேயே கணக்கு. பதிவு இல்லை, விளம்பரம் இல்லை.</p>
   <div class="tjapp" aria-label="App">
    <button type="button" class="tjapp-b" data-app="android"><span class="ic" aria-hidden="true">🤖</span><span><small data-en="Free app for">இலவச app</small><b>Android</b></span>
     <span class="tjapp-qr" role="tooltip"><img src="{pre}assets/qr-app.svg" alt="QR code" width="140" height="140" loading="lazy"><em data-en="Scan with your phone camera, then tap Install">கைபேசி கேமராவில் scan செய்து Install தொடுங்கள்</em></span></button>
    <button type="button" class="tjapp-b" data-app="ios"><span class="ic" aria-hidden="true">📱</span><span><small data-en="Free app for">இலவச app</small><b>iPhone</b></span>
     <span class="tjapp-qr" role="tooltip"><img src="{pre}assets/qr-app.svg" alt="QR code" width="140" height="140" loading="lazy"><em data-en="Scan, open in Safari, Share → Add to Home Screen">Scan செய்து Safari-ல் திறந்து, Share → Add to Home Screen</em></span></button>
   </div>
   <p class="tjfoot-coffee"><a href="https://buymeacoffee.com/jssuthahar" rel="noopener">☕ <span data-en="Buy me a coffee">ஒரு காபி வாங்கிக் கொடுங்கள்</span></a></p>
  </div>
  <div><h2 data-en="Tools">கருவிகள்</h2><ul>
   <li><a href="{pre}#inru" data-en="How is today?">இன்று எப்படி?</a></li>
   <li><a href="{pre}jathagam/" data-en="Jathagam calculator">ஜாதகம் கணிப்பு</a></li>
   <li><a href="{pre}porutham/" data-en="Marriage matching">திருமணப் பொருத்தம்</a></li>
   <li><a href="{pre}calendar/" data-en="Tamil calendar">தமிழ் காலண்டர்</a></li>
   <li><a href="{pre}panchangam/" data-en="Today's panchangam">இன்றைய பஞ்சாங்கம்</a></li>
   <li><a href="{pre}rasi-palan/" data-en="Weekly rasi palan">வார ராசி பலன்</a></li>
   <li><a href="{pre}?ask=year" data-en="12-month plan">12 மாத பலன்</a></li>
  </ul></div>
  <div><h2 data-en="Guides">கட்டுரைகள்</h2><ul>{arts}</ul></div>
  <div><h2 data-en="About">பற்றி</h2><ul>
   <li><a href="{REPO}" rel="noopener">GitHub</a></li>
   <li><a href="{REPO}#install--நிறுவுதல்" rel="noopener" data-en="Claude plugin">Claude plugin</a></li>
   <li><a href="{pre}privacy/" data-en="Privacy">தனியுரிமை</a></li>
   <li><a href="{REPO}/blob/main/LICENSE" rel="noopener">MIT License</a></li>
   <li><a href="{REPO}/issues" rel="noopener" data-en="Feedback">கருத்து, புகார்</a></li>
  </ul></div>
 </div>
 <nav class="tjfoot-rasi" aria-label="ராசி பலன் (Rasi palan)"><b data-en="Rasi palan today:">இன்றைய ராசி பலன்:</b> {rasi}</nav>
 <div class="tjfoot-bot">
  <p data-en="Astrology is guidance, not certainty. It does not replace medical, legal or financial advice.">ஜோதிடம் ஒரு வழிகாட்டி மட்டுமே; உறுதியான முன்கணிப்பு அல்ல. மருத்துவ, சட்ட, நிதி ஆலோசனைக்கு மாற்று அல்ல.</p>
  <p>© 2026 Tamil Jathagam • <span data-en="Made with care for Tamil families">தமிழ் குடும்பங்களுக்காக அன்புடன்</span> 🪔</p>
 </div>
</footer>
<!--/tj:foot-->"""


PAGES = [("index.html", ""), ("jathagam/index.html", "../"), ("porutham/index.html", "../"),
         ("rasi-palan/index.html", "../"), ("privacy/index.html", "../"), ("404.html", ""), ("panchangam/index.html", "../"), ("calendar/index.html", "../")] + \
    [(f"rasi/{s}/index.html", "../../") for s, _ in RASI]


def put(s: str, tag: str, block: str, anchor_re: str, before: bool) -> str:
    pat = re.compile(rf"<!--tj:{tag}-->.*?<!--/tj:{tag}-->", re.S)
    if pat.search(s):
        return pat.sub(lambda _: block, s, count=1)
    m = re.search(anchor_re, s, re.S)
    if not m:
        raise SystemExit(f"anchor {anchor_re!r} not found")
    i = m.start() if before else m.end()
    return s[:i] + block + "\n" + s[i:]


def apply(path: Path, pre: str) -> None:
    s = path.read_text(encoding="utf-8")
    # head: drop tags that the shared block now owns, then insert it before </head>
    for rx in (r'\n<meta name="theme-color"[^>]*>', r'\n<link rel="manifest"[^>]*>', r'\n<link rel="apple-touch-icon"[^>]*>',
               r'\n<meta name="apple-mobile-web-app-[a-z]+"[^>]*>', r'\n<link rel="preconnect"[^>]*>'):
        s = re.sub(rx, "", s) if "<!--tj:head-->" not in s else s
    s = put(s, "head", head(pre), r"</head>", True)
    s = put(s, "nav", nav(pre), r"<body[^>]*>\n?", False)
    # old page footers are replaced by the shared one
    s = re.sub(r"<footer class=\"band\">.*?</footer>\n?", "", s, flags=re.S)
    s = put(s, "foot", footer(pre), r"</main>\n?", False)
    if 'id="main"' not in s:
        s = s.replace("<main", '<main id="main"', 1)
    for js in ("assets/lang.js", "assets/chat.js"):
        if f'src="{pre}{js}"' not in s:
            s = s.replace("</body>", f'<script src="{pre}{js}"></script>\n</body>', 1)
    path.write_text(s, encoding="utf-8")


if __name__ == "__main__":
    for f, pre in PAGES:
        p = DOCS / f
        if p.exists():
            apply(p, pre)
            print("updated", f)
