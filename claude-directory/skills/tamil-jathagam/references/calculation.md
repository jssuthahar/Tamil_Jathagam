# Calculation method (கணக்கீட்டு முறை)

Compute every position with the Swiss Ephemeris through the `pyswisseph` Python package ([PyPI page](https://pypi.org/project/pyswisseph/)). Its built-in Moshier model needs no data files and is accurate to about an arc-second. Write a short script for each chart; never estimate positions by hand or from memory.

## 1. Setup and positions

```python
import swisseph as swe, datetime as dt
swe.set_sid_mode(swe.SIDM_LAHIRI)                    # Lahiri / Chitrapaksha
F = swe.FLG_SIDEREAL | swe.FLG_MOSEPH | swe.FLG_SPEED
local = dt.datetime(2005, 5, 29, 9, 22); tz = 5.5     # IST
u = local - dt.timedelta(hours=tz)
jd = swe.julday(u.year, u.month, u.day, u.hour + u.minute/60)
ids = {"Sun": 0, "Moon": 1, "Mars": 4, "Mercury": 2, "Jupiter": 5, "Venus": 3, "Saturn": 6}
pos = {p: swe.calc_ut(jd, i, F)[0] for p, i in ids.items()}   # [0]=longitude, [3]=speed (<0 retro)
rahu = swe.calc_ut(jd, swe.MEAN_NODE, F)[0][0]; ketu = (rahu + 180) % 360
asc = swe.houses_ex(jd, lat, lon, b"W", F)[1][0]                 # sidereal lagna
```

- Default to the mean node (common Tamil practice); use `swe.TRUE_NODE` if asked.
- Houses are whole-sign: house = (planet sign − lagna sign) mod 12 + 1.
- Flag the lagna as near a cusp when it is under 2° or over 28° into its sign, and tell the person to confirm the birth time.
- Look up the latitude and longitude of the birth town when you don't know them.

## 2. Signs, stars and divisions

- Sign index = floor(longitude / 30), 0 = Mesha … 11 = Meena.
- Nakshatra index = floor(longitude / 13°20′), 0 = Ashwini … 26 = Revati; pada = floor((longitude mod 13°20′) / 3°20′) + 1.
- Navamsa (D9): part = floor((longitude mod 30) / 3°20′); the start sign is Mesha for fire signs, Makara for earth, Thula for air, Kataka for water; navamsa sign = (start + part) mod 12.
- Dasamsa (D10): part = floor((longitude mod 30) / 3°); odd signs start from the same sign, even signs from the 9th; sign = (start + part) mod 12.
- Vargottama: the same sign in D1 and D9.

| # | Rasi | ராசி | Lord |
|---|---|---|---|
| 0 | Mesha | மேஷம் | Mars |
| 1 | Rishaba | ரிஷபம் | Venus |
| 2 | Mithuna | மிதுனம் | Mercury |
| 3 | Kataka | கடகம் | Moon |
| 4 | Simha | சிம்மம் | Sun |
| 5 | Kanni | கன்னி | Mercury |
| 6 | Thula | துலாம் | Venus |
| 7 | Vrischika | விருச்சிகம் | Mars |
| 8 | Dhanus | தனுசு | Jupiter |
| 9 | Makara | மகரம் | Saturn |
| 10 | Kumbha | கும்பம் | Saturn |
| 11 | Meena | மீனம் | Jupiter |

Nakshatras in order, with the Tamil name, dasa lord, gana (D Deva, M Manushya, R Rakshasa), yoni and rajju (Pa paada, K kati, N nabhi, Ka kantha, S siro):

| # | Star | தமிழ் | Lord | Gana | Yoni | Rajju |
|---|---|---|---|---|---|---|
| 1 | Ashwini | அசுவினி | Ketu | D | horse | Pa |
| 2 | Bharani | பரணி | Venus | M | elephant | K |
| 3 | Krittika | கார்த்திகை | Sun | R | goat | N |
| 4 | Rohini | ரோகிணி | Moon | M | serpent | Ka |
| 5 | Mrigashira | மிருகசீரிடம் | Mars | D | serpent | S |
| 6 | Ardra | திருவாதிரை | Rahu | M | dog | Ka |
| 7 | Punarvasu | புனர்பூசம் | Jupiter | D | cat | N |
| 8 | Pushya | பூசம் | Saturn | D | goat | K |
| 9 | Ashlesha | ஆயில்யம் | Mercury | R | cat | Pa |
| 10 | Magha | மகம் | Ketu | R | rat | Pa |
| 11 | Purva Phalguni | பூரம் | Venus | M | rat | K |
| 12 | Uttara Phalguni | உத்திரம் | Sun | M | cow | N |
| 13 | Hasta | அஸ்தம் | Moon | D | buffalo | Ka |
| 14 | Chitra | சித்திரை | Mars | R | tiger | S |
| 15 | Swati | சுவாதி | Rahu | D | buffalo | Ka |
| 16 | Vishakha | விசாகம் | Jupiter | R | tiger | N |
| 17 | Anuradha | அனுஷம் | Saturn | D | deer | K |
| 18 | Jyeshtha | கேட்டை | Mercury | R | deer | Pa |
| 19 | Mula | மூலம் | Ketu | R | dog | Pa |
| 20 | Purva Ashadha | பூராடம் | Venus | M | monkey | K |
| 21 | Uttara Ashadha | உத்திராடம் | Sun | M | mongoose | N |
| 22 | Shravana | திருவோணம் | Moon | D | monkey | Ka |
| 23 | Dhanishta | அவிட்டம் | Mars | R | lion | S |
| 24 | Shatabhisha | சதயம் | Rahu | R | horse | Ka |
| 25 | Purva Bhadrapada | பூரட்டாதி | Jupiter | M | lion | N |
| 26 | Uttara Bhadrapada | உத்திரட்டாதி | Saturn | M | cow | K |
| 27 | Revati | ரேவதி | Mercury | D | elephant | Pa |

## 3. Dignity, combustion and aspects

- Exalted (உச்சம்): Sun Mesha, Moon Rishaba, Mars Makara, Mercury Kanni, Jupiter Kataka, Venus Meena, Saturn Thula. Debilitated (நீசம்): the 7th sign from those.
- Own sign (ஆட்சி): Sun Simha; Moon Kataka; Mars Mesha, Vrischika; Mercury Mithuna, Kanni; Jupiter Dhanus, Meena; Venus Rishaba, Thula; Saturn Makara, Kumbha.
- Natural friends: Sun (Moon, Mars, Jupiter); Moon (Sun, Mercury); Mars (Sun, Moon, Jupiter); Mercury (Sun, Venus); Jupiter (Sun, Moon, Mars); Venus (Mercury, Saturn); Saturn (Mercury, Venus). Enemies: Sun (Venus, Saturn); Moon (none); Mars (Mercury); Mercury (Moon); Jupiter (Mercury, Venus); Venus (Sun, Moon); Saturn (Sun, Moon, Mars). Others are neutral.
- Combust (அஸ்தங்கம்) within these degrees of the Sun: Moon 12, Mars 17, Mercury 14 (12 if retrograde), Jupiter 11, Venus 10 (8 if retrograde), Saturn 15.
- Aspects (whole sign, counted from the planet): every planet the 7th; Mars also the 4th and 8th; Jupiter the 5th and 9th; Saturn the 3rd and 10th.

## 4. Panchangam at birth

- Sunrise and sunset: `swe.rise_trans(jd_local_midnight, 0, swe.CALC_RISE | swe.BIT_DISC_CENTER, (lon, lat, 0))`. A Tamil day runs sunrise to sunrise: for a birth before sunrise, use the previous weekday.
- Udayadi nazhigai = (birth − sunrise in hours) × 2.5; 1 nazhigai = 60 vinadi.
- Tithi: t = floor(((Moon − Sun) mod 360) / 12), 0–29. 0–14 வளர்பிறை, 15–29 தேய்பிறை; 14 பௌர்ணமி, 29 அமாவாசை; otherwise பிரதமை, துவிதியை, திருதியை, சதுர்த்தி, பஞ்சமி, சஷ்டி, சப்தமி, அஷ்டமி, நவமி, தசமி, ஏகாதசி, துவாதசி, திரயோதசி, சதுர்த்தசி.
- Yoga: floor(((Sun + Moon) mod 360) / 13°20′), in order விஷ்கம்பம், பிரீதி, ஆயுஷ்மான், சௌபாக்கியம், சோபனம், அதிகண்டம், சுகர்மம், திருதி, சூலம், கண்டம், விருத்தி, துருவம், வியாகாதம், ஹர்ஷணம், வஜ்ரம், சித்தி, வியதீபாதம், வரியான், பரிகம், சிவம், சித்தம், சாத்தியம், சுபம், சுப்பிரம், பிராம்மியம், ஐந்திரம், வைதிருதி.
- Karana: k = floor(((Moon − Sun) mod 360) / 6) + 1, 1–60. k = 1 கிம்ஸ்துக்கினம், 58 சகுனி, 59 சதுஷ்பாதம், 60 நாகவம்; otherwise the ((k − 2) mod 7)-th of பவம், பாலவம், கௌலவம், தைதுலம், கரசை, வணிசை, பத்திரை.
- Tamil month = the Sun's sidereal sign (Mesha = சித்திரை, then வைகாசி, ஆனி, ஆடி, ஆவணி, புரட்டாசி, ஐப்பசி, கார்த்திகை, மார்கழி, தை, மாசி, பங்குனி). Find the ingress time of that sign: if it falls before that day's sunset, that day is date 1, otherwise the next day is.
- Tamil year: the 60-year cycle starting with பிரபவ in 1987 (index = (year − 1987) mod 60, where the year is the Gregorian year in which that Chithirai began; for births from Margazhi in January to Panguni, use the previous year). In order: பிரபவ, விபவ, சுக்ல, பிரமோதூத, பிரஜோற்பத்தி, ஆங்கீரச, ஸ்ரீமுக, பவ, யுவ, தாது, ஈஸ்வர, வெகுதானிய, பிரமாதி, விக்கிரம, விஷு, சித்திரபானு, சுபானு, தாரண, பார்த்திப, விய, சர்வசித்து, சர்வதாரி, விரோதி, விக்ருதி, கர, நந்தன, விஜய, ஜய, மன்மத, துர்முகி, ஹேவிளம்பி, விளம்பி, விகாரி, சார்வரி, பிலவ, சுபகிருது, சோபகிருது, குரோதி, விசுவாவசு, பராபவ, பிலவங்க, கீலக, சௌமிய, சாதாரண, விரோதகிருது, பரிதாபி, பிரமாதீச, ஆனந்த, ராட்சச, நள, பிங்கள, காளயுக்தி, சித்தார்த்தி, ரௌத்திரி, துன்மதி, துந்துபி, ருத்ரோத்காரி, ரக்தாட்சி, குரோதன, அட்சய. Check: 2005-06 = பார்த்திப, 2026-27 = பராபவ.

## 5. Vimshottari dasa

- Order and years: Ketu 7, Venus 20, Sun 6, Moon 10, Mars 7, Rahu 18, Jupiter 16, Saturn 19, Mercury 17 (120 in all).
- The birth dasa lord is the Moon's nakshatra lord. Balance = (1 − fraction of the nakshatra the Moon has covered) × that lord's years.
- The first dasa started (lord years − balance) before birth; each dasa follows in order.
- Bhukti length = dasa years × bhukti lord years / 120, starting with the dasa lord itself. Antara length = dasa years × bhukti years × antara years / 14400.
- Use a 365.2425-day year by default (some software uses 365.25 or 360; say which).
- Show the balance at birth as years, months and days, and today's dasa, bhukti and antara with start and end dates.

## 6. Doshams

- செவ்வாய் தோஷம்: Mars in houses 2, 4, 7, 8 or 12 counted from the lagna, the Moon or Venus. Common exceptions, listed as "traditions vary": Mars in own sign or exalted; 2nd house in Mithuna/Kanni; 4th in Mesha/Vrischika; 7th in Kataka/Makara; 8th in Dhanus/Meena; 12th in Rishaba/Thula; Kataka or Simha lagna (Mars is yogakaraka); Mars in Simha or Kumbha (some traditions); Mars joined or aspected by Jupiter; Mars with the Moon (some traditions).
- ராகு–கேது தோஷம்: Rahu or Ketu in houses 1, 2, 7 or 8 from the lagna or the Moon.
- கால சர்ப்பம்: all seven planets on one side of the Rahu–Ketu axis.
- புனர்பூ: Moon and Saturn together, or Saturn aspecting the Moon.
- Papa samyam points (for porutham): for each of Mars, Saturn, Rahu, Ketu (weight 1) and the Sun (weight 0.5) in houses 1, 2, 4, 7, 8, 12, add weight × 1 from the lagna, × 0.5 from the Moon, × 0.25 from Venus.

## 7. Yogas worth checking

Gajakesari (Jupiter in a kendra from the Moon), Budhaditya (Sun and Mercury together; weak if Mercury is combust), Chandra-Mangala (Moon and Mars together), Pancha Mahapurusha (Mars, Mercury, Jupiter, Venus or Saturn in own or exalted sign in a kendra from the lagna), yogakaraka (one planet ruling a kendra and a trikona), raja yoga (kendra lord with trikona lord), dhana yoga (2nd or 11th lord with 5th or 9th lord), neecha bhanga (a debilitated planet whose sign lord is in a kendra from the lagna or Moon), vipareeta raja yoga (6th, 8th or 12th lord in the 6th, 8th or 12th).

## 8. Transits (கோசாரம்)

Compute Saturn, Jupiter and Rahu/Ketu for today, and step day by day through the years you discuss to find when each changes sign. Saturn from the Moon sign: 12th, 1st and 2nd = ஏழரைச் சனி (விரயம், ஜென்மம், பாதம்), 4th = அர்த்தாஷ்டமம், 7th = கண்டச் சனி, 8th = அஷ்டமச் சனி. Jupiter in the 2nd, 5th, 7th, 9th or 11th from the Moon = குரு பலம்.

## 9. Presenting the South Indian chart

A 4 × 4 grid with the centre four cells merged. Row 1: Meena, Mesha, Rishaba, Mithuna. Row 2: Kumbha, centre, centre, Kataka. Row 3: Makara, centre, centre, Simha. Row 4: Dhanus, Vrischika, Thula, Kanni. Mark the lagna cell (ல or a diagonal line), and write (வ) after retrograde planets.
