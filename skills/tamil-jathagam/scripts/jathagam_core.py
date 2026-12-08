"""Tamil Jathagam calculation core.

Sidereal (Lahiri / Chitrapaksha) positions from the Swiss Ephemeris (pyswisseph),
using the built-in Moshier ephemeris so no data files are needed.

Everything returned is plain data (dicts, lists, numbers, strings) so it can be
dumped to JSON and rendered by report.py or read by an agent.
"""
from __future__ import annotations

import datetime as dt
import math

try:
    import swisseph as swe
except ImportError as e:  # pragma: no cover
    raise SystemExit(
        "pyswisseph is not installed. Run: pip install pyswisseph\n"
        "(On Debian/Ubuntu system Python, use a virtualenv and upgrade setuptools first.)"
    ) from e

# ---------------------------------------------------------------- names
RASI_EN = ["Mesha", "Rishaba", "Mithuna", "Kataka", "Simha", "Kanni",
           "Thula", "Vrischika", "Dhanus", "Makara", "Kumbha", "Meena"]
RASI_TA = ["மேஷம்", "ரிஷபம்", "மிதுனம்", "கடகம்", "சிம்மம்", "கன்னி",
           "துலாம்", "விருச்சிகம்", "தனுசு", "மகரம்", "கும்பம்", "மீனம்"]
NAK_EN = ["Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra",
          "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni",
          "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha",
          "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana",
          "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"]
NAK_TA = ["அசுவினி", "பரணி", "கார்த்திகை", "ரோகிணி", "மிருகசீரிடம்", "திருவாதிரை",
          "புனர்பூசம்", "பூசம்", "ஆயில்யம்", "மகம்", "பூரம்", "உத்திரம்", "அஸ்தம்",
          "சித்திரை", "சுவாதி", "விசாகம்", "அனுஷம்", "கேட்டை", "மூலம்", "பூராடம்",
          "உத்திராடம்", "திருவோணம்", "அவிட்டம்", "சதயம்", "பூரட்டாதி", "உத்திரட்டாதி", "ரேவதி"]
PLANETS = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"]
PLANET_TA = {"Sun": "சூரியன்", "Moon": "சந்திரன்", "Mars": "செவ்வாய்", "Mercury": "புதன்",
             "Jupiter": "குரு", "Venus": "சுக்கிரன்", "Saturn": "சனி", "Rahu": "ராகு",
             "Ketu": "கேது", "Lagna": "லக்னம்"}
PLANET_SHORT_TA = {"Sun": "சூரி", "Moon": "சந்", "Mars": "செவ்", "Mercury": "புத",
                   "Jupiter": "குரு", "Venus": "சுக்", "Saturn": "சனி", "Rahu": "ராகு",
                   "Ketu": "கேது", "Lagna": "ல"}
SWE_ID = {"Sun": 0, "Moon": 1, "Mars": 4, "Mercury": 2, "Jupiter": 5, "Venus": 3, "Saturn": 6}
WEEKDAY_TA = ["திங்கட்கிழமை", "செவ்வாய்க்கிழமை", "புதன்கிழமை", "வியாழக்கிழமை",
              "வெள்ளிக்கிழமை", "சனிக்கிழமை", "ஞாயிற்றுக்கிழமை"]  # Mon=0
TITHI_TA = ["பிரதமை", "துவிதியை", "திருதியை", "சதுர்த்தி", "பஞ்சமி", "சஷ்டி", "சப்தமி",
            "அஷ்டமி", "நவமி", "தசமி", "ஏகாதசி", "துவாதசி", "திரயோதசி", "சதுர்த்தசி"]
YOGA_TA = ["விஷ்கம்பம்", "பிரீதி", "ஆயுஷ்மான்", "சௌபாக்கியம்", "சோபனம்", "அதிகண்டம்",
           "சுகர்மம்", "திருதி", "சூலம்", "கண்டம்", "விருத்தி", "துருவம்", "வியாகாதம்",
           "ஹர்ஷணம்", "வஜ்ரம்", "சித்தி", "வியதீபாதம்", "வரியான்", "பரிகம்", "சிவம்",
           "சித்தம்", "சாத்தியம்", "சுபம்", "சுப்பிரம்", "பிராம்மியம்", "ஐந்திரம்", "வைதிருதி"]
KARANA_MOVING_TA = ["பவம்", "பாலவம்", "கௌலவம்", "தைதுலம்", "கரசை", "வணிசை", "பத்திரை"]
KARANA_FIXED_TA = {1: "கிம்ஸ்துக்கினம்", 58: "சகுனி", 59: "சதுஷ்பாதம்", 60: "நாகவம்"}
TAMIL_MONTHS = ["சித்திரை", "வைகாசி", "ஆனி", "ஆடி", "ஆவணி", "புரட்டாசி",
                "ஐப்பசி", "கார்த்திகை", "மார்கழி", "தை", "மாசி", "பங்குனி"]
TAMIL_YEARS = ["பிரபவ", "விபவ", "சுக்ல", "பிரமோதூத", "பிரஜோற்பத்தி", "ஆங்கீரச", "ஸ்ரீமுக",
               "பவ", "யுவ", "தாது", "ஈஸ்வர", "வெகுதானிய", "பிரமாதி", "விக்கிரம", "விஷு",
               "சித்திரபானு", "சுபானு", "தாரண", "பார்த்திப", "விய", "சர்வசித்து", "சர்வதாரி",
               "விரோதி", "விக்ருதி", "கர", "நந்தன", "விஜய", "ஜய", "மன்மத", "துர்முகி",
               "ஹேவிளம்பி", "விளம்பி", "விகாரி", "சார்வரி", "பிலவ", "சுபகிருது", "சோபகிருது",
               "குரோதி", "விசுவாவசு", "பராபவ", "பிலவங்க", "கீலக", "சௌமிய", "சாதாரண",
               "விரோதகிருது", "பரிதாபி", "பிரமாதீச", "ஆனந்த", "ராட்சச", "நள", "பிங்கள",
               "காளயுக்தி", "சித்தார்த்தி", "ரௌத்திரி", "துன்மதி", "துந்துபி", "ருத்ரோத்காரி",
               "ரக்தாட்சி", "குரோதன", "அட்சய"]

SIGN_LORD = ["Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury",
             "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter"]
EXALT = {"Sun": 0, "Moon": 1, "Mars": 9, "Mercury": 5, "Jupiter": 3, "Venus": 11, "Saturn": 6}
DEBIL = {p: (s + 6) % 12 for p, s in EXALT.items()}
OWN = {"Sun": [4], "Moon": [3], "Mars": [0, 7], "Mercury": [2, 5], "Jupiter": [8, 11],
       "Venus": [1, 6], "Saturn": [9, 10]}
FRIENDS = {"Sun": {"Moon", "Mars", "Jupiter"}, "Moon": {"Sun", "Mercury"},
           "Mars": {"Sun", "Moon", "Jupiter"}, "Mercury": {"Sun", "Venus"},
           "Jupiter": {"Sun", "Moon", "Mars"}, "Venus": {"Mercury", "Saturn"},
           "Saturn": {"Mercury", "Venus"}}
ENEMIES = {"Sun": {"Venus", "Saturn"}, "Moon": set(), "Mars": {"Mercury"},
           "Mercury": {"Moon"}, "Jupiter": {"Mercury", "Venus"}, "Venus": {"Sun", "Moon"},
           "Saturn": {"Sun", "Moon", "Mars"}}
# special aspects (house counts from the planet, 7th for all)
ASPECTS = {"Mars": [4, 7, 8], "Jupiter": [5, 7, 9], "Saturn": [3, 7, 10]}
COMBUST_ORB = {"Moon": 12, "Mars": 17, "Mercury": 14, "Jupiter": 11, "Venus": 10, "Saturn": 15}

DASA_LORDS = ["Ketu", "Venus", "Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury"]
DASA_YEARS = {"Ketu": 7, "Venus": 20, "Sun": 6, "Moon": 10, "Mars": 7,
              "Rahu": 18, "Jupiter": 16, "Saturn": 19, "Mercury": 17}

GANA = ["Deva", "Manushya", "Rakshasa", "Manushya", "Deva", "Manushya", "Deva", "Deva",
        "Rakshasa", "Rakshasa", "Manushya", "Manushya", "Deva", "Rakshasa", "Deva",
        "Rakshasa", "Deva", "Rakshasa", "Rakshasa", "Manushya", "Manushya", "Deva",
        "Rakshasa", "Rakshasa", "Manushya", "Manushya", "Deva"]
GANA_TA = {"Deva": "தேவ கணம்", "Manushya": "மனுஷ கணம்", "Rakshasa": "ராட்சச கணம்"}
YONI = ["Horse", "Elephant", "Goat", "Serpent", "Serpent", "Dog", "Cat", "Goat", "Cat",
        "Rat", "Rat", "Cow", "Buffalo", "Tiger", "Buffalo", "Tiger", "Deer", "Deer", "Dog",
        "Monkey", "Mongoose", "Monkey", "Lion", "Horse", "Lion", "Cow", "Elephant"]
YONI_TA = {"Horse": "குதிரை", "Elephant": "யானை", "Goat": "ஆடு", "Serpent": "பாம்பு",
           "Dog": "நாய்", "Cat": "பூனை", "Rat": "எலி", "Cow": "பசு", "Buffalo": "எருமை",
           "Tiger": "புலி", "Deer": "மான்", "Monkey": "குரங்கு", "Mongoose": "கீரி",
           "Lion": "சிங்கம்"}
# rajju: 0 paada, 1 kati/ooru, 2 nabhi, 3 kantha, 4 siro
RAJJU = [0, 1, 2, 3, 4, 3, 2, 1, 0, 0, 1, 2, 3, 4, 3, 2, 1, 0, 0, 1, 2, 3, 4, 3, 2, 1, 0]
RAJJU_TA = ["பாத ரஜ்ஜு", "தொடை (கடி) ரஜ்ஜு", "நாபி (வயிறு) ரஜ்ஜு", "கண்ட ரஜ்ஜு", "சிரோ ரஜ்ஜு"]

PLACES = {  # name: (lat, lon); IST assumed
    "chennai": (13.0827, 80.2707), "madurai": (9.9252, 78.1198), "coimbatore": (11.0168, 76.9558),
    "tiruchirappalli": (10.7905, 78.7047), "trichy": (10.7905, 78.7047), "salem": (11.6643, 78.1460),
    "tirunelveli": (8.7139, 77.7567), "thanjavur": (10.7870, 79.1378), "pudukkottai": (10.3797, 78.8205),
    "vellore": (12.9165, 79.1325), "erode": (11.3410, 77.7172), "tiruppur": (11.1085, 77.3411),
    "thoothukudi": (8.7642, 78.1348), "tuticorin": (8.7642, 78.1348), "dindigul": (10.3673, 77.9803),
    "karur": (10.9601, 78.0766), "kanchipuram": (12.8342, 79.7036), "kumbakonam": (10.9617, 79.3881),
    "nagercoil": (8.1833, 77.4119), "kanyakumari": (8.0883, 77.5385), "sivakasi": (9.4533, 77.8024),
    "virudhunagar": (9.5680, 77.9624), "ramanathapuram": (9.3639, 78.8395), "sivaganga": (9.8433, 78.4809),
    "karaikudi": (10.0735, 78.7732), "nagapattinam": (10.7672, 79.8449), "tiruvarur": (10.7661, 79.6344),
    "mayiladuthurai": (11.1018, 79.6521), "cuddalore": (11.7480, 79.7714), "villupuram": (11.9401, 79.4861),
    "tiruvannamalai": (12.2253, 79.0747), "namakkal": (11.2189, 78.1674), "krishnagiri": (12.5186, 78.2137),
    "dharmapuri": (12.1211, 78.1582), "hosur": (12.7409, 77.8253), "ooty": (11.4102, 76.6950),
    "theni": (10.0104, 77.4768), "perambalur": (11.2320, 78.8806), "ariyalur": (11.1401, 79.0786),
    "puducherry": (11.9416, 79.8083), "pondicherry": (11.9416, 79.8083), "kallakurichi": (11.7376, 78.9597),
    "tenkasi": (8.9594, 77.3152), "chengalpattu": (12.6819, 79.9888), "tiruvallur": (13.1231, 79.9120),
    "ranipet": (12.9273, 79.3333), "tirupattur": (12.4955, 78.5730),
    "bengaluru": (12.9716, 77.5946), "bangalore": (12.9716, 77.5946), "mumbai": (19.0760, 72.8777),
    "delhi": (28.6139, 77.2090), "hyderabad": (17.3850, 78.4867), "kolkata": (22.5726, 88.3639),
    "thiruvananthapuram": (8.5241, 76.9366), "kochi": (9.9312, 76.2673), "mysuru": (12.2958, 76.6394),
    "tirupati": (13.6288, 79.4192), "pune": (18.5204, 73.8567),
    "colombo": (6.9271, 79.8612), "jaffna": (9.6615, 80.0255), "singapore": (1.3521, 103.8198),
    "kuala lumpur": (3.1390, 101.6869),
}


def norm(x: float) -> float:
    return x % 360.0


def dms(deg: float) -> str:
    d = int(deg)
    m = int(round((deg - d) * 60))
    if m == 60:
        d, m = d + 1, 0
    return f"{d}°{m:02d}′"


def nak_info(lon: float) -> dict:
    size = 360 / 27
    i = int(lon // size)
    pada = int((lon % size) // (size / 4)) + 1
    return {"index": i, "en": NAK_EN[i], "ta": NAK_TA[i], "pada": pada,
            "lord": DASA_LORDS[i % 9]}


def varga(lon: float, div: int) -> int:
    """Sign index (0-11) in a divisional chart."""
    sign = int(lon // 30)
    part = int((lon % 30) // (30 / div))
    if div == 9:
        start = [0, 9, 6, 3][sign % 4]  # movable/fixed/dual by element start
        return (start + part) % 12
    if div == 10:
        start = sign if sign % 2 == 0 else (sign + 8) % 12
        return (start + part) % 12
    if div == 7:
        start = sign if sign % 2 == 0 else (sign + 6) % 12
        return (start + part) % 12
    if div == 2:  # hora: odd signs Sun(Simha) first half, even signs Moon(Kataka) first half
        first = 4 if sign % 2 == 0 else 3
        return first if part == 0 else (7 - first)
    if div == 3:
        return (sign + 4 * part) % 12
    raise ValueError(div)


def dignity(planet: str, sign: int) -> str:
    if planet not in EXALT:
        return ""
    if EXALT[planet] == sign:
        return "உச்சம் (exalted)"
    if DEBIL[planet] == sign:
        return "நீசம் (debilitated)"
    if sign in OWN[planet]:
        return "ஆட்சி (own sign)"
    lord = SIGN_LORD[sign]
    if lord in FRIENDS[planet]:
        return "நட்பு (friend)"
    if lord in ENEMIES[planet]:
        return "பகை (enemy)"
    return "சமம் (neutral)"


def house_from(base_sign: int, sign: int) -> int:
    return (sign - base_sign) % 12 + 1


# ---------------------------------------------------------------- time helpers
def to_jd(local: dt.datetime, tz: float) -> float:
    u = local - dt.timedelta(hours=tz)
    return swe.julday(u.year, u.month, u.day, u.hour + u.minute / 60 + u.second / 3600)


def jd_to_local(jd: float, tz: float) -> dt.datetime:
    y, m, d, h = swe.revjul(jd)
    base = dt.datetime(y, m, d) + dt.timedelta(hours=h + tz)
    return base.replace(microsecond=0) + dt.timedelta(seconds=round(base.microsecond / 1e6))


def flags() -> int:
    return swe.FLG_SIDEREAL | swe.FLG_MOSEPH | swe.FLG_SPEED


def sid_lon(jd: float, pid: int) -> tuple[float, float]:
    r = swe.calc_ut(jd, pid, flags())[0]
    return r[0], r[3]


def sun_event(jd_day_start: float, lat: float, lon: float, rise: bool) -> float | None:
    kind = swe.CALC_RISE if rise else swe.CALC_SET
    try:
        res = swe.rise_trans(jd_day_start, 0, kind | swe.BIT_DISC_CENTER, (lon, lat, 0), 0, 0,
                             swe.FLG_MOSEPH)
    except TypeError:
        res = swe.rise_trans(jd_day_start, 0, kind | swe.BIT_DISC_CENTER, (lon, lat, 0))
    return res[1][0] if res[0] == 0 else None


# ---------------------------------------------------------------- main chart
def compute(name: str, gender: str, local: dt.datetime, lat: float, lon: float,
            tz: float = 5.5, place: str = "", node: str = "mean",
            on_date: dt.date | None = None, year_days: float = 365.2425) -> dict:
    swe.set_sid_mode(swe.SIDM_LAHIRI)
    jd = to_jd(local, tz)
    ayan = swe.get_ayanamsa_ut(jd)

    pos: dict[str, dict] = {}
    for p, pid in SWE_ID.items():
        l, sp = sid_lon(jd, pid)
        pos[p] = {"lon": l, "speed": sp}
    rl, rsp = sid_lon(jd, swe.MEAN_NODE if node == "mean" else swe.TRUE_NODE)
    pos["Rahu"] = {"lon": rl, "speed": rsp}
    pos["Ketu"] = {"lon": norm(rl + 180), "speed": rsp}
    asc = swe.houses_ex(jd, lat, lon, b"W", flags())[1][0]
    lagna_sign = int(asc // 30)

    sun_lon = pos["Sun"]["lon"]
    planets = []
    for p in ["Lagna"] + PLANETS:
        l = asc if p == "Lagna" else pos[p]["lon"]
        s = int(l // 30)
        nk = nak_info(l)
        retro = p not in ("Lagna", "Sun", "Moon") and (p in ("Rahu", "Ketu") or pos[p]["speed"] < 0)
        combust = False
        if p in COMBUST_ORB:
            diff = abs((l - sun_lon + 180) % 360 - 180)
            orb = COMBUST_ORB[p]
            if p == "Mercury" and pos[p]["speed"] < 0:
                orb = 12
            if p == "Venus" and pos[p]["speed"] < 0:
                orb = 8
            combust = diff <= orb
        lords_of = [i for i in range(12) if SIGN_LORD[i] == p]
        planets.append({
            "name": p, "ta": PLANET_TA[p], "short_ta": PLANET_SHORT_TA[p],
            "lon": round(l, 4), "sign": s, "sign_en": RASI_EN[s], "sign_ta": RASI_TA[s],
            "deg_in_sign": round(l % 30, 4), "dms": dms(l % 30),
            "nakshatra": nk["en"], "nakshatra_ta": nk["ta"], "pada": nk["pada"],
            "star_lord": nk["lord"],
            "house": house_from(lagna_sign, s),
            "navamsa": varga(l, 9), "navamsa_ta": RASI_TA[varga(l, 9)],
            "dasamsa": varga(l, 10), "saptamsa": varga(l, 7),
            "retro": bool(retro and p not in ("Rahu", "Ketu")),
            "combust": combust,
            "dignity": dignity(p, s),
            "navamsa_dignity": dignity(p, varga(l, 9)),
            "vargottama": p != "Lagna" and s == varga(l, 9) or (p == "Lagna" and s == varga(l, 9)),
            "lord_of_houses": [house_from(lagna_sign, i) for i in lords_of],
        })
    P = {x["name"]: x for x in planets}

    moon = P["Moon"]
    moon_lon = moon["lon"]
    panch = panchangam(jd, local, lat, lon, tz, sun_lon, moon_lon)
    dasa = vimshottari(moon_lon, local, on_date or dt.date.today(), year_days)
    star = moon_lon // (360 / 27)
    nk_i = int(star)

    chart = {
        "input": {"name": name, "gender": gender, "date": local.strftime("%Y-%m-%d"),
                  "time": local.strftime("%H:%M"), "tz": tz, "place": place,
                  "lat": lat, "lon": lon, "ayanamsa": "Lahiri", "node": node},
        "ayanamsa_deg": round(ayan, 4), "ayanamsa_dms": dms(ayan),
        "lagna": {"sign": lagna_sign, "en": RASI_EN[lagna_sign], "ta": RASI_TA[lagna_sign],
                  "lon": round(asc, 4), "deg_in_sign": round(asc % 30, 4),
                  "lord": SIGN_LORD[lagna_sign], "near_cusp": asc % 30 < 2 or asc % 30 > 28},
        "rasi": {"sign": moon["sign"], "en": moon["sign_en"], "ta": moon["sign_ta"],
                 "lord": SIGN_LORD[moon["sign"]]},
        "nakshatra": {"index": nk_i, "en": NAK_EN[nk_i], "ta": NAK_TA[nk_i], "pada": moon["pada"],
                      "lord": DASA_LORDS[nk_i % 9], "gana": GANA[nk_i], "gana_ta": GANA_TA[GANA[nk_i]],
                      "yoni": YONI[nk_i], "yoni_ta": YONI_TA[YONI[nk_i]],
                      "rajju": RAJJU[nk_i], "rajju_ta": RAJJU_TA[RAJJU[nk_i]]},
        "planets": planets,
        "panchangam": panch,
        "dasa": dasa,
        "houses": houses_table(P, lagna_sign),
        "aspects": aspects_table(P),
        "doshas": doshas(P, lagna_sign),
        "yogas": yogas(P, lagna_sign),
        "transits": transits(moon["sign"], lagna_sign, on_date or dt.date.today(), tz),
    }
    return chart


def houses_table(P: dict, lagna_sign: int) -> list:
    out = []
    for h in range(1, 13):
        s = (lagna_sign + h - 1) % 12
        lord = SIGN_LORD[s]
        out.append({"house": h, "sign": s, "sign_ta": RASI_TA[s], "lord": lord,
                    "lord_ta": PLANET_TA[lord], "lord_in_house": P[lord]["house"],
                    "occupants": [p for p in PLANETS if P[p]["sign"] == s]})
    return out


def aspects_table(P: dict) -> dict:
    """Which planets aspect each sign (whole-sign graha drishti)."""
    asp: dict[int, list] = {i: [] for i in range(12)}
    for p in PLANETS:
        if p in ("Rahu", "Ketu"):
            continue
        for n in ASPECTS.get(p, [7]):
            asp[(P[p]["sign"] + n - 1) % 12].append(p)
    return {RASI_EN[k]: v for k, v in asp.items()}


def aspected_by(P: dict, sign: int) -> list:
    return aspects_table(P)[RASI_EN[sign]]


# ---------------------------------------------------------------- panchangam
def panchangam(jd, local, lat, lon, tz, sun_lon, moon_lon) -> dict:
    day0 = dt.datetime(local.year, local.month, local.day)
    jd_midnight = to_jd(day0, tz)
    sunrise = sun_event(jd_midnight, lat, lon, True)
    sunset = sun_event(jd_midnight, lat, lon, False)
    before_sunrise = sunrise is not None and jd < sunrise
    # Hindu day runs sunrise to sunrise
    wd_date = (local - dt.timedelta(days=1)).date() if before_sunrise else local.date()
    weekday = WEEKDAY_TA[wd_date.weekday()]
    if before_sunrise:
        prev = sun_event(jd_midnight - 1, lat, lon, True)
        ref = prev
    else:
        ref = sunrise
    nazh = (jd - ref) * 24 * 2.5 if ref else None

    diff = norm(moon_lon - sun_lon)
    t = int(diff // 12)  # 0..29
    paksha = "வளர்பிறை (சுக்ல பக்ஷம்)" if t < 15 else "தேய்பிறை (கிருஷ்ண பக்ஷம்)"
    ti = t % 15
    tithi = ("பௌர்ணமி" if t == 14 else "அமாவாசை" if t == 29 else TITHI_TA[ti])
    yoga = int(norm(sun_lon + moon_lon) // (360 / 27))
    k = int(diff // 6) + 1  # 1..60
    karana = KARANA_FIXED_TA.get(k) or KARANA_MOVING_TA[(k - 2) % 7]
    nk = nak_info(moon_lon)

    tm = tamil_calendar(jd, local, lat, lon, tz)
    return {
        "weekday_ta": weekday,
        "tithi_index": t + 1, "tithi_ta": tithi, "paksha_ta": paksha,
        "nakshatra_ta": nk["ta"], "nakshatra_en": nk["en"], "pada": nk["pada"],
        "yoga_ta": YOGA_TA[yoga], "karana_ta": karana,
        "sunrise": jd_to_local(sunrise, tz).strftime("%H:%M") if sunrise else None,
        "sunset": jd_to_local(sunset, tz).strftime("%H:%M") if sunset else None,
        "born_before_sunrise": before_sunrise,
        "udayadi_nazhigai": (f"{int(nazh)} நாழிகை {int(round((nazh % 1) * 60))} விநாடி"
                             if nazh is not None else None),
        **tm,
    }


def sun_sid(jd):
    return sid_lon(jd, 0)[0]


def find_ingress(jd_guess: float, target: float) -> float:
    """Find JD when sidereal Sun reaches target longitude, searching backwards ~35 days."""
    lo, hi = jd_guess - 35, jd_guess
    # ensure bracket: f(lo) < 0 <= f(hi), using wrapped difference
    f = lambda j: (sun_sid(j) - target + 180) % 360 - 180
    for _ in range(60):
        mid = (lo + hi) / 2
        if f(mid) >= 0:
            hi = mid
        else:
            lo = mid
    return hi


def tamil_calendar(jd, local, lat, lon, tz) -> dict:
    s = sun_sid(jd)
    month = int(s // 30)
    ingress = find_ingress(jd, month * 30.0)
    ing_local = jd_to_local(ingress, tz)
    day0 = dt.datetime(ing_local.year, ing_local.month, ing_local.day)
    sset = sun_event(to_jd(day0, tz), lat, lon, False)
    first_day = ing_local.date() if (sset and ingress <= sset) else ing_local.date() + dt.timedelta(days=1)
    tdate = (local.date() - first_day).days + 1
    if tdate < 1:  # born before the month's first civil day: still previous month
        prev = find_ingress(ingress - 1, ((month - 1) % 12) * 30.0)
        pl = jd_to_local(prev, tz)
        d0 = dt.datetime(pl.year, pl.month, pl.day)
        ss = sun_event(to_jd(d0, tz), lat, lon, False)
        fd = pl.date() if (ss and prev <= ss) else pl.date() + dt.timedelta(days=1)
        month = (month - 1) % 12
        tdate = (local.date() - fd).days + 1
    # Tamil year starts in Chithirai (Mesha, mid-April)
    gy = local.year - 1 if (month >= 8 and local.month <= 4) else local.year
    year_name = TAMIL_YEARS[(gy - 1987) % 60]
    return {"tamil_year_ta": year_name, "tamil_month_ta": TAMIL_MONTHS[month],
            "tamil_date": tdate}


# ---------------------------------------------------------------- dasa
def add_years(d: dt.datetime, years: float, year_days: float) -> dt.datetime:
    return d + dt.timedelta(days=years * year_days)


def vimshottari(moon_lon: float, birth: dt.datetime, on: dt.date, year_days: float) -> dict:
    size = 360 / 27
    nk = moon_lon / size
    lord_i = int(nk) % 9
    lord = DASA_LORDS[lord_i]
    frac_left = 1 - (nk % 1)
    bal = frac_left * DASA_YEARS[lord]
    start = add_years(birth, -(DASA_YEARS[lord] - bal), year_days)
    y = int(bal)
    mth = (bal - y) * 12
    bal_txt = f"{y} வருடம் {int(mth)} மாதம் {int(round((mth % 1) * 30.44))} நாள்"

    on_dt = dt.datetime.combine(on, dt.time(12))
    mds = []
    d = start
    current = {}
    for j in range(9 * 2):
        L = DASA_LORDS[(lord_i + j) % 9]
        e = add_years(d, DASA_YEARS[L], year_days)
        ads = []
        b = d
        for k in range(9):
            BL = DASA_LORDS[(DASA_LORDS.index(L) + k) % 9]
            be = add_years(b, DASA_YEARS[L] * DASA_YEARS[BL] / 120, year_days)
            pds = []
            pb = b
            for m in range(9):
                PL = DASA_LORDS[(DASA_LORDS.index(BL) + m) % 9]
                pe = add_years(pb, DASA_YEARS[L] * DASA_YEARS[BL] * DASA_YEARS[PL] / 14400, year_days)
                pds.append({"lord": PL, "start": pb.date().isoformat(), "end": pe.date().isoformat()})
                if pb <= on_dt < pe:
                    current["antara"] = {"lord": PL, "ta": PLANET_TA[PL],
                                         "start": pb.date().isoformat(), "end": pe.date().isoformat()}
                pb = pe
            ads.append({"lord": BL, "ta": PLANET_TA[BL], "start": b.date().isoformat(),
                        "end": be.date().isoformat(), "antaras": pds})
            if b <= on_dt < be:
                current["bhukti"] = {"lord": BL, "ta": PLANET_TA[BL],
                                     "start": b.date().isoformat(), "end": be.date().isoformat()}
            b = be
        mds.append({"lord": L, "ta": PLANET_TA[L], "years": DASA_YEARS[L],
                    "start": d.date().isoformat(), "end": e.date().isoformat(), "bhuktis": ads})
        if d <= on_dt < e:
            current["dasa"] = {"lord": L, "ta": PLANET_TA[L],
                               "start": d.date().isoformat(), "end": e.date().isoformat()}
        d = e
        if d.year > birth.year + 120:
            break
    return {"birth_lord": lord, "birth_lord_ta": PLANET_TA[lord], "balance_years": round(bal, 4),
            "balance_ta": f"{PLANET_TA[lord]} தசை இருப்பு {bal_txt}",
            "as_of": on.isoformat(), "current": current, "mahadasas": mds,
            "year_days": year_days}


# ---------------------------------------------------------------- doshas
def doshas(P: dict, lagna_sign: int) -> dict:
    mars = P["Mars"]
    ms = mars["sign"]
    houses = {"லக்னத்திலிருந்து": house_from(lagna_sign, ms),
              "சந்திரனிலிருந்து": house_from(P["Moon"]["sign"], ms),
              "சுக்கிரனிலிருந்து": house_from(P["Venus"]["sign"], ms)}
    bad = {2, 4, 7, 8, 12}
    from_ = [k for k, h in houses.items() if h in bad]
    exc = []
    if ms in (0, 7):
        exc.append("செவ்வாய் ஆட்சி (மேஷம்/விருச்சிகம்)")
    if ms == 9:
        exc.append("செவ்வாய் உச்சம் (மகரம்)")
    hl = houses["லக்னத்திலிருந்து"]
    special = {2: (2, 5), 4: (0, 7), 7: (3, 9), 8: (8, 11), 12: (1, 6)}
    for h, (a, b) in special.items():
        if hl == h and ms in (a, b):
            exc.append(f"{h}ம் இடத்தில் {RASI_TA[ms]} ராசியில் செவ்வாய் (விதிவிலக்கு)")
    if lagna_sign in (3, 4):
        exc.append("கடக/சிம்ம லக்னத்திற்கு செவ்வாய் யோககாரகன்")
    if ms in (4, 10):
        exc.append("செவ்வாய் சிம்மம்/கும்பத்தில் (சில மரபுகளில் தோஷமில்லை)")
    if P["Jupiter"]["sign"] == ms or "Jupiter" in aspected_by(P, ms):
        exc.append("செவ்வாய் குருவுடன் சேர்க்கை அல்லது குருவின் பார்வை")
    if P["Moon"]["sign"] == ms:
        exc.append("சந்திர-மங்கள சேர்க்கை (சில மரபுகளில் தோஷமில்லை)")
    if not from_:
        chev = {"status": "இல்லை", "status_en": "absent"}
    elif exc:
        chev = {"status": "உண்டு, ஆனால் விதிவிலக்குகளால் குறைகிறது", "status_en": "present_with_exceptions"}
    else:
        chev = {"status": "உண்டு", "status_en": "present"}
    chev.update({"mars_house_from": houses, "counted_from": from_, "exceptions": exc})

    # Rahu-Ketu (naga) dosha: Rahu/Ketu in 1,2,7,8 from lagna or moon
    rk = []
    for base_name, base in (("லக்னத்திலிருந்து", lagna_sign), ("சந்திரனிலிருந்து", P["Moon"]["sign"])):
        for n in ("Rahu", "Ketu"):
            h = house_from(base, P[n]["sign"])
            if h in (1, 2, 7, 8):
                rk.append(f"{PLANET_TA[n]} {base_name} {h}ம் இடம்")
    # Kala sarpa
    r = P["Rahu"]["lon"]
    side = [((P[p]["lon"] - r) % 360) < 180 for p in ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"]]
    kala = all(side) or not any(side)
    # Punarphoo: Moon-Saturn conjunction / opposition / Saturn aspect on Moon
    pun = (P["Moon"]["sign"] == P["Saturn"]["sign"]) or ("Saturn" in aspected_by(P, P["Moon"]["sign"]))
    # Papa points for dosha samyam: malefics in 1,2,4,7,8,12 from lagna, moon, venus
    papa = 0.0
    detail = []
    weights = {"Mars": 1.0, "Saturn": 1.0, "Rahu": 1.0, "Ketu": 1.0, "Sun": 0.5}
    for base_name, base in (("லக்னம்", lagna_sign), ("சந்திரன்", P["Moon"]["sign"]), ("சுக்கிரன்", P["Venus"]["sign"])):
        for p, w in weights.items():
            h = house_from(base, P[p]["sign"])
            if h in (1, 2, 4, 7, 8, 12):
                f = 1.0 if base_name == "லக்னம்" else 0.5 if base_name == "சந்திரன்" else 0.25
                papa += w * f
                detail.append(f"{PLANET_TA[p]}: {base_name} {h}")
    return {"chevvai": chev,
            "rahu_ketu": {"status": "உண்டு" if rk else "இல்லை", "details": rk},
            "kala_sarpa": {"status": "உண்டு" if kala else "இல்லை"},
            "punarphoo": {"status": "உண்டு" if pun else "இல்லை",
                          "note": "சந்திரன்-சனி சேர்க்கை/பார்வை; திருமண தாமதம் அல்லது முதிர்ச்சியைக் குறிக்கலாம்"},
            "papa_samyam": {"points": round(papa, 2), "details": detail}}


# ---------------------------------------------------------------- yogas
def yogas(P: dict, lagna_sign: int) -> list:
    out = []
    kendra = {1, 4, 7, 10}
    if house_from(P["Moon"]["sign"], P["Jupiter"]["sign"]) in kendra:
        out.append({"name": "கஜகேசரி யோகம்", "en": "Gajakesari",
                    "why": "குரு சந்திரனுக்கு கேந்திரத்தில்"})
    if P["Sun"]["sign"] == P["Mercury"]["sign"] and not P["Mercury"]["combust"]:
        out.append({"name": "புதாதித்ய யோகம்", "en": "Budhaditya", "why": "சூரியன்-புதன் சேர்க்கை"})
    elif P["Sun"]["sign"] == P["Mercury"]["sign"]:
        out.append({"name": "புதாதித்ய யோகம் (அஸ்தங்க புதன், பலம் குறைவு)", "en": "Budhaditya (weak)",
                    "why": "சூரியன்-புதன் சேர்க்கை"})
    if P["Moon"]["sign"] == P["Mars"]["sign"]:
        out.append({"name": "சந்திர மங்கள யோகம்", "en": "Chandra-Mangala", "why": "சந்திரன்-செவ்வாய் சேர்க்கை"})
    mahapurusha = {"Mars": "ருசக", "Mercury": "பத்ர", "Jupiter": "ஹம்ஸ", "Venus": "மாளவ்ய", "Saturn": "சச"}
    for p, n in mahapurusha.items():
        s = P[p]["sign"]
        if house_from(lagna_sign, s) in kendra and (s in OWN[p] or s == EXALT[p]):
            out.append({"name": f"{n} யோகம் (பஞ்ச மகா புருஷ)", "en": f"{p} Mahapurusha",
                        "why": f"{PLANET_TA[p]} கேந்திரத்தில் ஆட்சி/உச்சம்"})
    # Raja yoga: lord of a kendra and lord of a trikona together (same sign) or exchange
    lord_of = lambda h: SIGN_LORD[(lagna_sign + h - 1) % 12]
    seen = set()
    for k in (1, 4, 7, 10):
        for t in (1, 5, 9):
            a, b = lord_of(k), lord_of(t)
            if a == b:
                if k != t and k != 1 and (a, "self") not in seen:
                    seen.add((a, "self"))
                    out.append({"name": "யோககாரகன்", "en": "Yogakaraka",
                                "why": f"{PLANET_TA[a]} {k} மற்றும் {t}ம் இடங்களுக்கு அதிபதி"})
                continue
            if P[a]["sign"] == P[b]["sign"] and frozenset((a, b)) not in seen:
                seen.add(frozenset((a, b)))
                out.append({"name": "ராஜ யோகம்", "en": "Raja yoga",
                            "why": f"{k}ம் அதிபதி {PLANET_TA[a]}, {t}ம் அதிபதி {PLANET_TA[b]} சேர்க்கை"})
    # Dhana: 2nd/11th lords with 5th/9th lords
    for x in (2, 11):
        for y in (5, 9):
            a, b = lord_of(x), lord_of(y)
            if a != b and P[a]["sign"] == P[b]["sign"] and frozenset((a, b, "d")) not in seen:
                seen.add(frozenset((a, b, "d")))
                out.append({"name": "தன யோகம்", "en": "Dhana yoga",
                            "why": f"{x}ம் அதிபதி {PLANET_TA[a]}, {y}ம் அதிபதி {PLANET_TA[b]} சேர்க்கை"})
    # Neecha bhanga (simple): debilitated planet whose sign lord is in kendra from lagna or moon
    for p in EXALT:
        if P[p]["sign"] == DEBIL[p]:
            disp = SIGN_LORD[P[p]["sign"]]
            if (house_from(lagna_sign, P[disp]["sign"]) in kendra or
                    house_from(P["Moon"]["sign"], P[disp]["sign"]) in kendra):
                out.append({"name": f"{PLANET_TA[p]} நீச பங்க ராஜ யோகம்", "en": "Neecha bhanga",
                            "why": f"நீச {PLANET_TA[p]}வின் அதிபதி {PLANET_TA[disp]} கேந்திரத்தில்"})
    # Vipareeta: lords of 6/8/12 in 6/8/12
    for h in (6, 8, 12):
        l = lord_of(h)
        if P[l]["house"] in (6, 8, 12) and l not in ("Rahu", "Ketu"):
            out.append({"name": "விபரீத ராஜ யோகம்", "en": "Vipareeta raja",
                        "why": f"{h}ம் அதிபதி {PLANET_TA[l]} {P[l]['house']}ம் இடத்தில்"})
    return out


# ---------------------------------------------------------------- transits
def transits(moon_sign: int, lagna_sign: int, on: dt.date, tz: float) -> dict:
    swe.set_sid_mode(swe.SIDM_LAHIRI)
    jd = to_jd(dt.datetime.combine(on, dt.time(12)), tz)
    out = {"date": on.isoformat(), "planets": {}}
    for p in ("Saturn", "Jupiter"):
        l = sid_lon(jd, SWE_ID[p])[0]
        s = int(l // 30)
        out["planets"][p] = {"sign": s, "sign_ta": RASI_TA[s],
                             "from_moon": house_from(moon_sign, s), "from_lagna": house_from(lagna_sign, s)}
    r = sid_lon(jd, swe.MEAN_NODE)[0]
    for n, l in (("Rahu", r), ("Ketu", norm(r + 180))):
        s = int(l // 30)
        out["planets"][n] = {"sign": s, "sign_ta": RASI_TA[s],
                             "from_moon": house_from(moon_sign, s), "from_lagna": house_from(lagna_sign, s)}
    sh = out["planets"]["Saturn"]["from_moon"]
    phase = {12: "ஏழரைச் சனி: விரயச் சனி (முதல் பகுதி)", 1: "ஏழரைச் சனி: ஜென்மச் சனி (நடுப் பகுதி)",
             2: "ஏழரைச் சனி: பாதச் சனி (கடைசிப் பகுதி)", 4: "அர்த்தாஷ்டமச் சனி",
             8: "அஷ்டமச் சனி", 7: "கண்டச் சனி"}.get(sh, "")
    out["sani"] = phase or "ஏழரை/அஷ்டம சனி இல்லை"
    good_j = {2, 5, 7, 9, 11}
    out["guru_bala"] = out["planets"]["Jupiter"]["from_moon"] in good_j
    return out


def find_place(name: str):
    return PLACES.get(name.strip().lower())
