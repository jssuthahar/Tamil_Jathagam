# தமிழ் ஜாதகம் • Tamil Jathagam

A Claude skill and agent for Tamil astrology (ஜாதகம்). Claude computes the chart with the Swiss Ephemeris (sidereal zodiac, Lahiri ayanamsa) instead of guessing, and explains it in Tamil with English terms in brackets.

## What it does

- பஞ்சாங்கம்: Tamil year, month and date, weekday, tithi, nakshatra-pada, yoga, karana, udayadi nazhigai
- லக்னம், ராசி, நட்சத்திரம் with gana, yoni and rajju
- ராசி and நவாம்சம் South Indian square charts
- கிரக நிலைகள்: degree, house, dignity, retrograde, combust, vargottama
- விம்சோத்தரி தசை: balance at birth, every dasa, bhukti and antara, and the current period
- தோஷங்கள்: chevvai dosham with the common exceptions, rahu-ketu, kala sarpa, punarphoo
- யோகங்கள் and கோசாரம் (sade sati, guru balam)
- திருமணப் பொருத்தம்: all 10 poruthams with rajju and vedhai checks and dosha samyam
- Answers to life questions (marriage timing, spouse, career, family, parents) with the chart factors behind each answer

## Install

In Claude, add it from the plugin directory. In Claude Code you can also install it from its GitHub marketplace:

```
/plugin install tamil-jathagam --marketplace jssuthahar/Tamil_Jathagam
```

## How to use

Give your name, date of birth, exact time with AM or PM, and town of birth, for example: "என் ஜாதகம்: 14/03/1998, காலை 6:45, மதுரை". For porutham, give both people's details. You can also ask the `tamil-jathagam-astrologer` agent.

Claude needs code execution, and uses the [pyswisseph](https://pypi.org/project/pyswisseph/) package from PyPI for planet positions.

## Privacy

See the [Privacy policy](PRIVACY.md). In short: Birth details are used only to compute the chart in your session. The skill stores nothing and sends birth data nowhere; Claude may look up the town's latitude and longitude with web search, which shares only the place name.

## Disclaimer

ஜோதிடம் ஒரு வழிகாட்டி மட்டுமே; உறுதியான முன்கணிப்பு அல்ல. The skill never predicts death, illness or disasters, and does not replace medical, legal or financial advice.

## Links

- Full project, with command-line scripts and HTML/PDF reports: https://github.com/jssuthahar/Tamil_Jathagam
- Support the author: https://buymeacoffee.com/jssuthahar

## License

MIT
