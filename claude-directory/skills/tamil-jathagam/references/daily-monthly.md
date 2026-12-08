# Daily (இன்று எப்படி?) and monthly (மாத பலன்) forecasts

Method used by `scripts/forecast.py`. If you cannot run code, follow the same steps with
positions from a reliable ephemeris tool; never guess the Moon's star or a planet's sign.

All times are local clock times at the place where the person is today (ask, default the
birth place). Sidereal Lahiri, mean node, the same as the jathagam.

## 1. Today: panchangam for the day

Take the panchangam at local sunrise:
- கிழமை, Tamil date, திதி (with its end time), நட்சத்திரம் (with its end time), யோகம், கரணம்.
- If an end time falls after midnight, write it as "நாளை HH:MM".
- Sunrise and sunset.

Rahu kalam, Yamagandam and Kuligai: split sunrise to sunset into 8 equal parts and take
the part number below (1 = the first part after sunrise).

| Day | ராகு காலம் | எமகண்டம் | குளிகை |
|---|---|---|---|
| ஞாயிறு (Sun) | 8 | 5 | 7 |
| திங்கள் (Mon) | 2 | 4 | 6 |
| செவ்வாய் (Tue) | 7 | 3 | 5 |
| புதன் (Wed) | 5 | 2 | 4 |
| வியாழன் (Thu) | 6 | 1 | 3 |
| வெள்ளி (Fri) | 4 | 7 | 2 |
| சனி (Sat) | 3 | 6 | 1 |

Abhijit muhurtham: the midpoint of the day ± (day length / 30). Traditionally skipped on Wednesday.

## 2. Today: for this person

**Tarabalam (தாராபலம்).** Count from the birth star to today's star (birth star = 1), take
the count mod 9 (0 means 9):

| No. | Tara | Effect |
|---|---|---|
| 1 | ஜென்ம | mixed; start new things calmly |
| 2 | சம்பத் | good: money, success |
| 3 | விபத் | not good: obstacles |
| 4 | க்ஷேம | good: wellbeing |
| 5 | பிரத்யக் | not good: opposition, delays |
| 6 | சாதக | good: efforts succeed |
| 7 | நைதன | not good: tiredness |
| 8 | மித்ர | good: help from friends |
| 9 | பரம மித்ர | very good |

If the star changes during the day, say from what time the next tara applies.

**Chandrabalam (சந்திரபலம்).** House of today's Moon counted from the natal Moon sign (rasi):
good in 1, 3, 6, 7, 10, 11. House 8 is **சந்திராஷ்டமம்**: avoid new ventures, travel,
arguments. 12 is a mild minus, 4 and 5 slightly weak.

**Day rating.** score = tara (+1 good, -1 not good) + chandrabalam (+1 good, 8th -2, 12th -1,
4th/5th -0.5); ஜென்ம தாரை -0.5. ≥2 மிக நல்ல நாள், ≥1 நல்ல நாள், ≥-0.5 சாதாரண நாள், else
கவனமாக இருக்க வேண்டிய நாள். Also give the running dasa-bhukti-antara, the weekday lord and
its colour (Sun red/orange, Moon white, Mars red, Mercury green, Jupiter yellow, Venus
white/pink, Saturn blue). Keep the tone calm: a "careful" day is about patience, never danger.

## 3. Monthly plan (default 12 months)

For each month:
1. **Running periods** at mid-month: dasa, bhukti, antara.
2. **Gochara (transits) from the Moon sign** at mid-month. Good houses:
   Sun 3, 6, 10, 11 • Mars 3, 6, 11 • Mercury 2, 4, 6, 8, 10, 11 • Jupiter 2, 5, 7, 9, 11 •
   Venus 1, 2, 3, 4, 5, 8, 9, 11, 12 • Saturn 3, 6, 11 • Rahu 3, 6, 11.
   Each planet scores +1 in a good house, -1 otherwise; Jupiter and Saturn count double.
3. **Score** = 0.6 × (dasa-bhukti score from `predict.py`) + gochara / 4.
   ≥2.5 மிகச் சிறப்பு, ≥1 நல்லது, ≥-1 கலப்பு, else கவனம் தேவை.
4. **Focus areas** and **event windows** come from the bhukti in `predict.py`.
5. **Sign changes** in the month (planet, new sign, date, house from the Moon). Compute the dates.
6. **Supportive points:** Jupiter in a good house (குரு பலம்), Saturn in 3/6/11, Sun, Venus.
7. **Points of care:** Saturn in 12/1/2 (ஏழரைச் சனி), 4/8 (அர்த்தாஷ்டம/அஷ்டமம்); Rahu or Mars
   in 1/8/12; a weak health score in the bhukti. Word these as care and patience, not fear.
8. **Chandrashtamam** windows with start and end date-times.
9. **Good days:** days when both tarabalam (at 7 AM) and chandrabalam are good.

## 4. Overview and image

Open every full answer with a short overview: lagna, rasi, star; the running dasa-bhukti and its
tone; the next good period; today's rating. `scripts/chart_image.py` draws a shareable card
(rasi and navamsa kattams with the name and key facts) as PNG or SVG; `report.py --image` puts
it on the page.

## நல்ல நேரம் (Gowri panchangam)
Divide sunrise→sunset and sunset→next sunrise into 8 parts each. Names by weekday (Tamil Gowri table):

| கிழமை | பகல் | இரவு |
|---|---|---|
| ஞாயிறு | உத்தி, அமிர்தம், ரோகம், லாபம், தனம், சுகம், சோரம், விஷம் | தனம், சுகம், சோரம், விஷம், உத்தி, அமிர்தம், ரோகம், லாபம் |
| திங்கள் | அமிர்தம், விஷம், ரோகம், லாபம், தனம், சுகம், சோரம், உத்தி | சுகம், சோரம், உத்தி, அமிர்தம், விஷம், ரோகம், லாபம், தனம் |
| செவ்வாய் | ரோகம், லாபம், தனம், சுகம், சோரம், உத்தி, விஷம், அமிர்தம் | சோரம், உத்தி, விஷம், அமிர்தம், ரோகம், லாபம், தனம், சுகம் |
| புதன் | லாபம், தனம், சுகம், சோரம், விஷம், உத்தி, அமிர்தம், ரோகம் | உத்தி, அமிர்தம், ரோகம், லாபம், தனம், சுகம், சோரம், விஷம் |
| வியாழன் | தனம், சுகம், சோரம், உத்தி, அமிர்தம், விஷம், ரோகம், லாபம் | அமிர்தம், விஷம், ரோகம், லாபம், தனம், சுகம், சோரம், உத்தி |
| வெள்ளி | சுகம், சோரம், உத்தி, விஷம், அமிர்தம், ரோகம், லாபம், தனம் | ரோகம், லாபம், தனம், சுகம், சோரம், உத்தி, விஷம், அமிர்தம் |
| சனி | சோரம், உத்தி, விஷம், அமிர்தம், ரோகம், லாபம், தனம், சுகம் | லாபம், தனம், சுகம், சோரம், உத்தி, விஷம், அமிர்தம், ரோகம் |

நல்ல நேரம் = அமிர்தம், உத்தி, லாபம், தனம், சுகம்; leave out the parts that are Rahu kalam or Yamagandam. `forecast.py today` returns `nalla_neram` and `gowri`.
