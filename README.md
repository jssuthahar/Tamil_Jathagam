# தமிழ் ஜாதகம் • Tamil Jathagam

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE) [![Buy me a coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-%E2%98%95-a3122a)](https://buymeacoffee.com/jssuthahar)

A free, open Claude **skill** and **agent** for Tamil astrology (ஜாதகம்). It computes accurate charts with the Swiss Ephemeris (sidereal, Lahiri ayanamsa) instead of guessing, and answers in Tamil.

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
- **Report**: a Tamil HTML jathagam (turmeric and kumkum booklet style) and an A4 PDF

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

### 4. Without Claude (command line)
```bash
pip install pyswisseph        # on Debian/Ubuntu use a venv: python3 -m venv .venv && .venv/bin/pip install -U setuptools pyswisseph
cd skills/tamil-jathagam/scripts

python jathagam.py --name "Kavya" --gender F --date 14/03/1998 --time 6:45AM --place Madurai --format md
python jathagam.py --date 1990-11-02 --time 21:10 --lat 13.08 --lon 80.27 --format json --out chart.json
python report.py chart.json --readings ../examples/readings.sample.json --out jathagam.html --pdf jathagam.pdf
python porutham.py --girl "2000-04-12 07:15 Madurai" --boy "1996-09-30 18:40 Chennai"
python porutham.py --girl-star Rohini:2 --boy-star Hasta:1
```
`python jathagam.py --list-places` shows the built-in towns; anywhere else, pass `--lat`, `--lon` and `--tz`.

For the PDF, Chrome or Chromium must be installed, along with a Tamil font such as Noto Sans Tamil.

## Layout

```
.claude-plugin/          plugin.json, marketplace.json
agents/                  tamil-jathagam-astrologer.md
skills/tamil-jathagam/
  SKILL.md               the skill instructions
  scripts/               jathagam_core.py, jathagam.py, porutham.py, report.py
  references/            interpretation.md, porutham.md, remedies.md
  assets/report.css      report styling
  examples/              readings.sample.json
dist/                    tamil-jathagam-skill.zip (for claude.ai upload)
LICENSE                  MIT
```

## Method

Sidereal zodiac with Lahiri (Chitrapaksha) ayanamsa, whole-sign houses from the lagnam, mean Rahu/Ketu (use `--node true` for the true node), and Vimshottari dasa with a 365.2425-day year (use `--year-days 365.25` or `360` to match other software). Positions come from the Swiss Ephemeris Moshier model, which needs no data files and is accurate to about an arc-second, more than enough for jathagam work.

## Disclaimer / குறிப்பு

ஜோதிடம் ஒரு வழிகாட்டி மட்டுமே; உறுதியான முன்கணிப்பு அல்ல. The skill never predicts death, illness or disasters, and does not replace medical, legal or financial advice. Keep birth details private.

## Support / ஆதரவு

இந்த ஜோதிடம் உங்களுக்குப் பிடித்திருந்தால் ஒரு காபி வாங்கிக் கொடுத்து ஆதரியுங்கள் ☕
If this tool helped you, you can support it at **[buymeacoffee.com/jssuthahar](https://buymeacoffee.com/jssuthahar)**.

## License

[MIT](LICENSE) © 2026 jssuthahar
