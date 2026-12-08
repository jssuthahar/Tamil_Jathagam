# தமிழ் ஜாதகம் • Tamil Jathagam

[![tests](https://github.com/jssuthahar/Tamil_Jathagam/actions/workflows/tests.yml/badge.svg)](https://github.com/jssuthahar/Tamil_Jathagam/actions/workflows/tests.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE) [![Buy me a coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-%E2%98%95-a3122a)](https://buymeacoffee.com/jssuthahar)

**Free Tamil jathagam (ஜாதகம்) generator, Tamil horoscope calculator and thirumana porutham (marriage matching) tool**, packaged as an open Claude **skill** and **agent**. Website: **[jssuthahar.github.io/Tamil_Jathagam](https://jssuthahar.github.io/Tamil_Jathagam/)**

A free, open Claude skill and agent for Tamil astrology (ஜாதகம்). It computes accurate charts with the Swiss Ephemeris (sidereal, Lahiri ayanamsa) instead of guessing, and answers in Tamil.

**Install it as an app** on your phone (works offline), get **how is today** the moment you open it, and ask the built-in helper chat (no AI, nothing leaves your device) for your month and 12-month plan.

**Try it free in your browser:** [jssuthahar.github.io/Tamil_Jathagam/jathagam/](https://jssuthahar.github.io/Tamil_Jathagam/jathagam/) (no sign-up, nothing leaves your browser). Also free: [marriage matching](https://jssuthahar.github.io/Tamil_Jathagam/porutham/) and [weekly rasi palan](https://jssuthahar.github.io/Tamil_Jathagam/rasi-palan/). Tamil and English; the Claude agent answers in any language.

இலவச தமிழ் ஜாதக skill மற்றும் agent. கிரக நிலைகளை ஊகிக்காமல் Swiss Ephemeris மூலம் லஹிரி அயனாம்சத்தில் துல்லியமாகக் கணக்கிட்டு, தமிழில் பலன் சொல்லும்.

## What it does / என்ன செய்யும்

- **பஞ்சாங்கம்**: Tamil year, month and date, weekday (by sunrise), tithi, nakshatra-pada, yoga, karana, sunrise and udayadi nazhigai
- **லக்னம், ராசி, நட்சத்திரம்** with gana, yoni and rajju
- **ராசி and நவாம்சம்** South Indian square charts, plus D10 and D7 positions
- **கிரக நிலைகள்**: degree, nakshatra-pada, house, dignity (ஆட்சி, உச்சம், நீசம்), retrograde, combust, vargottama
- **விம்சோத்தரி தசை**: balance at birth, every dasa, bhukti and antara, and the current period
- **தோஷங்கள்**: chevvai dosham (with the common exceptions), rahu-ketu, kala sarpa, punarphoo, papa samyam points
- **யோகங்கள்**: gajakesari, budhaditya, pancha mahapurusha, raja, dhana, neecha bhanga, vipareeta
- **கோசாரம்**: sade sati / ashtama sani phase and guru balam for any date
- **திருமணப் பொருத்தம்**: all 10 poruthams with the total, rajju/vedhai check and dosha samyam
- **Life questions**: marriage timing, spouse direction and profession, family, parents, career, education (method in `references/interpretation.md`)
- **கடந்த, நிகழ், எதிர்காலம் (predictions)**: every dasa-bhukti period scored for career, finance, marriage, education, property, children, travel and health from planet strength, house lordship and Jupiter/Saturn transits; the agent checks a few past periods with you first, then tells you the present and what is next, and offers follow-up topics
- **இன்று எப்படி? (how is today)**: the day's panchangam with end times, Rahu kalam, Yamagandam, Kuligai, Abhijit, and for you tarabalam, chandrabalam, chandrashtamam and a day rating
- **மாத பலன் (monthly plan)**: the next 12 months rated from dasa-bhukti and transits, with focus areas, what supports, what needs care, sign changes, chandrashtamam dates and good days
- **Chart image**: a rasi + navamsa card to share (PNG or SVG)
- **நினைவு (memory)**: with your consent, saves family charts, life events and notes so the next reading continues where you left off
- **Report**: a Tamil HTML jathagam (turmeric and kumkum booklet style) and an A4 PDF, opening with an overview, today, the monthly plan and the timeline

## Install / நிறுவுதல்

### 1. Claude Code (plugin: skill + agent)
```
/plugin marketplace add jssuthahar/Tamil_Jathagam
/plugin install tamil-jathagam@tamil-jathagam
```
Then ask: `என் ஜாதகம்: 14/03/1998, காலை 6:45, மதுரை` or use the `tamil-jathagam-astrologer` agent.

### 2. Claude Code (manual copy)
```bash
git clone https://github.com/jssuthahar/Tamil_Jathagam
cp -r Tamil_Jathagam/skills/tamil-jathagam ~/.claude/skills/
cp Tamil_Jathagam/agents/tamil-jathagam-astrologer.md ~/.claude/agents/
```

### 3. Claude.ai / Claude desktop (skill)
Download [`dist/tamil-jathagam-skill.zip`](dist/tamil-jathagam-skill.zip), then go to **Settings → Capabilities → Skills → Upload skill**. Code execution must be on, because the skill runs Python.

### 4. GitHub Copilot (CLI, VS Code, Copilot coding agent)
Copilot CLI reads this repository as a plugin marketplace:
```
copilot plugin marketplace add jssuthahar/Tamil_Jathagam
copilot plugin install tamil-jathagam@tamil-jathagam
```
Skill only: `copilot skill add https://github.com/jssuthahar/Tamil_Jathagam/tree/main/skills/tamil-jathagam`, or copy `skills/tamil-jathagam` to `~/.copilot/skills/`.
Custom agent in VS Code or for the Copilot coding agent: copy [`.github/agents/tamil-jathagam-astrologer.agent.md`](.github/agents/tamil-jathagam-astrologer.agent.md) into your repository's `.github/agents/` (and the skill folder into `.github/skills/`).

### 5. Without Claude (command line)
```bash
pip install pyswisseph        # on Debian/Ubuntu use a venv: python3 -m venv .venv && .venv/bin/pip install -U setuptools pyswisseph
cd skills/tamil-jathagam/scripts

python jathagam.py --name "Kavya" --gender F --date 14/03/1998 --time 6:45AM --place Madurai --format md
python jathagam.py --date 1990-11-02 --time 21:10 --lat 13.08 --lon 80.27 --format json --out chart.json
python report.py chart.json --readings ../examples/readings.sample.json --out jathagam.html --pdf jathagam.pdf --image
python porutham.py --girl "2000-04-12 07:15 Madurai" --boy "1996-09-30 18:40 Chennai"
python porutham.py --girl-star Rohini:2 --boy-star Hasta:1
python predict.py --date 14/03/1998 --time 6:45AM --place Madurai --from 2024 --to 2030
python forecast.py today --birth-date 14/03/1998 --birth-time 6:45AM --birth-place Madurai --place Chennai
python forecast.py month --chart chart.json --months 12
python chart_image.py chart.json --out chart.png
python profile.py save --name "Kumar" --chart chart.json --relation self   # only with consent
python profile.py event "Kumar" --date 2023-06-01 --text "new job in Chennai"
```
`python jathagam.py --list-places` shows the built-in towns; anywhere else, pass `--lat`, `--lon` and `--tz`.

For the PDF, Chrome or Chromium must be installed, along with a Tamil font such as Noto Sans Tamil.

## Layout

```
.claude-plugin/          plugin.json, marketplace.json, icon.png (Claude)
.github/plugin/          plugin.json, marketplace.json (GitHub Copilot)
.github/agents/          tamil-jathagam-astrologer.agent.md (Copilot custom agent)
agents/                  tamil-jathagam-astrologer.md
skills/tamil-jathagam/
  SKILL.md               the skill instructions
  scripts/               jathagam_core.py, jathagam.py, porutham.py, report.py, predict.py, forecast.py, chart_image.py, profile.py
  references/            interpretation.md, prediction.md, daily-monthly.md, porutham.md, remedies.md
  assets/report.css      report styling
  examples/              readings.sample.json
dist/                    tamil-jathagam-skill.zip (for claude.ai upload)
claude-directory/        instructions-only edition submitted to the Claude plugin directory
docs/                    website (GitHub Pages): calculator (jathagam/), Tamil guides (articles/), SEO, llms.txt
tests/                   pytest suite (run in GitHub Actions)
llms.txt                 summary for AI answer engines
LICENSE                  MIT
```

## Privacy / தனியுரிமை

Birth details are used only to compute the chart on your own machine (or in your Claude/Copilot session). The scripts make no network calls. `profile.py` saves a chart only when you ask, in `~/.tamil-jathagam/profiles` on your own machine (file mode 600), and `profile.py delete` removes it. The website calculator runs entirely in your browser. The agent may look up a town's latitude and longitude with web search, which sends only the place name. Generated reports carry `noindex` so they are not listed by search engines.

## Method

Sidereal zodiac with Lahiri (Chitrapaksha) ayanamsa, whole-sign houses from the lagnam, mean Rahu/Ketu (use `--node true` for the true node), and Vimshottari dasa with a 365.2425-day year (use `--year-days 365.25` or `360` to match other software). Positions come from the Swiss Ephemeris Moshier model, which needs no data files and is accurate to about an arc-second, more than enough for jathagam work.

## Disclaimer / குறிப்பு

ஜோதிடம் ஒரு வழிகாட்டி மட்டுமே; உறுதியான முன்கணிப்பு அல்ல. The skill never predicts death, illness or disasters, and does not replace medical, legal or financial advice. Keep birth details private.

## FAQ / அடிக்கடி கேட்கப்படும் கேள்விகள்

**What is a Tamil jathagam? / ஜாதகம் என்றால் என்ன?**
A Tamil jathagam (ஜாதகம், ஜாதகக் குறிப்பு) is a birth horoscope drawn in the South Indian square chart. It records the lagnam, rasi, nakshatram, planet positions, panchangam at birth and the Vimshottari dasa periods. This tool makes one for free from the date, time and place of birth.

**How do I get my Tamil jathagam for free? / இலவசமாக ஜாதகம் பெறுவது எப்படி?**
Install the plugin in Claude Code (`/plugin marketplace add jssuthahar/Tamil_Jathagam`) or upload the skill zip to Claude.ai, then type your birth details, for example "என் ஜாதகம்: 14/03/1998, காலை 6:45, மதுரை". You can also run `python jathagam.py` yourself without Claude.

**Which ayanamsa does it use? / எந்த அயனாம்சம்?**
Lahiri (Chitrapaksha), the Indian government standard used by Thirukanitha Tamil panchangams, on the sidereal zodiac. Positions come from the Swiss Ephemeris.

**How do I find my rasi and nakshatram? / என் ராசி, நட்சத்திரம் எது?**
Your rasi is the sign the Moon was in at birth, and your nakshatram is the Moon's star and pada. Run the tool with your birth date, time and place; both appear at the top of the report.

**How is thirumana porutham calculated? / திருமணப் பொருத்தம் எப்படி பார்ப்பது?**
The tool checks all 10 poruthams (தினம், கணம், மகேந்திரம், ஸ்திரீ தீர்க்கம், யோனி, ராசி, ராசி அதிபதி, வசியம், ரஜ்ஜு, வேதை), shows the total out of 10, requires rajju and vedhai to pass, and compares chevvai dosham and papa samyam when both full charts are given.

**Does it check chevvai dosham? / செவ்வாய் தோஷம் உள்ளதா?**
Yes. It counts Mars from the lagnam, Moon and Venus (houses 2, 4, 7, 8, 12) and lists the classical exceptions that reduce or cancel the dosham, along with rahu-ketu dosham, kala sarpa and punarphoo.

**What is my current dasa and bhukti? / இப்போது என்ன தசை, புக்தி?**
The report gives the balance of dasa at birth, every mahadasa with its bhuktis and antaras, and highlights the period running today.

**Is it accurate? / துல்லியமானதா?**
Planet positions are accurate to about an arc-second (Swiss Ephemeris), so the chart is as accurate as the birth time you give. If the lagnam is near a sign boundary the report warns you to check the time.

**Is it free? / இலவசமா?**
Yes. It is free and open source under the MIT licence. If it helped you, you can [buy me a coffee](https://buymeacoffee.com/jssuthahar).

## Support / ஆதரவு

இந்த ஜோதிடம் உங்களுக்குப் பிடித்திருந்தால் ஒரு காபி வாங்கிக் கொடுத்து ஆதரியுங்கள் ☕
If this tool helped you, you can support it at **[buymeacoffee.com/jssuthahar](https://buymeacoffee.com/jssuthahar)**.

## License

[MIT](LICENSE) © 2026 jssuthahar
