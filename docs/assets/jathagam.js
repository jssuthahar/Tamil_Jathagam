/* Tamil Jathagam calculator for the browser (and Node for tests).
 * Positions: astronomy-engine (VSOP87/ELP, about 1 arc-minute or better), sidereal with
 * Lahiri ayanamsa fitted to the Swiss Ephemeris (within 0.01 arc-second, 1900-2100).
 * MIT License, https://github.com/jssuthahar/Tamil_Jathagam
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("astronomy-engine"));
  else root.Jathagam = factory(root.Astronomy);
})(typeof self !== "undefined" ? self : this, function (A) {
  "use strict";
  const D2R = Math.PI / 180, R2D = 180 / Math.PI;
  const norm = (x) => ((x % 360) + 360) % 360;

  const RASI_TA = ["மேஷம்", "ரிஷபம்", "மிதுனம்", "கடகம்", "சிம்மம்", "கன்னி", "துலாம்", "விருச்சிகம்", "தனுசு", "மகரம்", "கும்பம்", "மீனம்"];
  const RASI_EN = ["Mesha", "Rishaba", "Mithuna", "Kataka", "Simha", "Kanni", "Thula", "Vrischika", "Dhanus", "Makara", "Kumbha", "Meena"];
  const NAK_TA = ["அசுவினி", "பரணி", "கார்த்திகை", "ரோகிணி", "மிருகசீரிடம்", "திருவாதிரை", "புனர்பூசம்", "பூசம்", "ஆயில்யம்", "மகம்", "பூரம்", "உத்திரம்", "அஸ்தம்", "சித்திரை", "சுவாதி", "விசாகம்", "அனுஷம்", "கேட்டை", "மூலம்", "பூராடம்", "உத்திராடம்", "திருவோணம்", "அவிட்டம்", "சதயம்", "பூரட்டாதி", "உத்திரட்டாதி", "ரேவதி"];
  const NAK_EN = ["Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"];
  const PLANETS = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"];
  const PTA = { Sun: "சூரியன்", Moon: "சந்திரன்", Mars: "செவ்வாய்", Mercury: "புதன்", Jupiter: "குரு", Venus: "சுக்கிரன்", Saturn: "சனி", Rahu: "ராகு", Ketu: "கேது", Lagna: "லக்னம்" };
  const LORD = ["Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter"];
  const EXALT = { Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6 };
  const OWN = { Sun: [4], Moon: [3], Mars: [0, 7], Mercury: [2, 5], Jupiter: [8, 11], Venus: [1, 6], Saturn: [9, 10] };
  const FR = { Sun: ["Moon", "Mars", "Jupiter"], Moon: ["Sun", "Mercury"], Mars: ["Sun", "Moon", "Jupiter"], Mercury: ["Sun", "Venus"], Jupiter: ["Sun", "Moon", "Mars"], Venus: ["Mercury", "Saturn"], Saturn: ["Mercury", "Venus"] };
  const EN = { Sun: ["Venus", "Saturn"], Moon: [], Mars: ["Mercury"], Mercury: ["Moon"], Jupiter: ["Mercury", "Venus"], Venus: ["Sun", "Moon"], Saturn: ["Sun", "Moon", "Mars"] };
  const ASP = { Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10] };
  const COMB = { Moon: 12, Mars: 17, Mercury: 14, Jupiter: 11, Venus: 10, Saturn: 15 };
  const DL = ["Ketu", "Venus", "Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury"];
  const DY = { Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17 };
  const GANA = "DMRMDMDDRRMMDRDRDRRMMDRRMMD";
  const GANA_TA = { D: "தேவ கணம்", M: "மனுஷ கணம்", R: "ராட்சச கணம்" };
  const YONI = ["குதிரை", "யானை", "ஆடு", "பாம்பு", "பாம்பு", "நாய்", "பூனை", "ஆடு", "பூனை", "எலி", "எலி", "பசு", "எருமை", "புலி", "எருமை", "புலி", "மான்", "மான்", "நாய்", "குரங்கு", "கீரி", "குரங்கு", "சிங்கம்", "குதிரை", "சிங்கம்", "பசு", "யானை"];
  const RAJJU = [0, 1, 2, 3, 4, 3, 2, 1, 0, 0, 1, 2, 3, 4, 3, 2, 1, 0, 0, 1, 2, 3, 4, 3, 2, 1, 0];
  const RAJJU_TA = ["பாத ரஜ்ஜு", "தொடை ரஜ்ஜு", "நாபி ரஜ்ஜு", "கண்ட ரஜ்ஜு", "சிரோ ரஜ்ஜு"];
  const WEEK = ["ஞாயிற்றுக்கிழமை", "திங்கட்கிழமை", "செவ்வாய்க்கிழமை", "புதன்கிழமை", "வியாழக்கிழமை", "வெள்ளிக்கிழமை", "சனிக்கிழமை"];
  const TITHI = ["பிரதமை", "துவிதியை", "திருதியை", "சதுர்த்தி", "பஞ்சமி", "சஷ்டி", "சப்தமி", "அஷ்டமி", "நவமி", "தசமி", "ஏகாதசி", "துவாதசி", "திரயோதசி", "சதுர்த்தசி"];
  const YOGA = ["விஷ்கம்பம்", "பிரீதி", "ஆயுஷ்மான்", "சௌபாக்கியம்", "சோபனம்", "அதிகண்டம்", "சுகர்மம்", "திருதி", "சூலம்", "கண்டம்", "விருத்தி", "துருவம்", "வியாகாதம்", "ஹர்ஷணம்", "வஜ்ரம்", "சித்தி", "வியதீபாதம்", "வரியான்", "பரிகம்", "சிவம்", "சித்தம்", "சாத்தியம்", "சுபம்", "சுப்பிரம்", "பிராம்மியம்", "ஐந்திரம்", "வைதிருதி"];
  const KAR = ["பவம்", "பாலவம்", "கௌலவம்", "தைதுலம்", "கரசை", "வணிசை", "பத்திரை"];
  const KARF = { 1: "கிம்ஸ்துக்கினம்", 58: "சகுனி", 59: "சதுஷ்பாதம்", 60: "நாகவம்" };
  const MONTHS = ["சித்திரை", "வைகாசி", "ஆனி", "ஆடி", "ஆவணி", "புரட்டாசி", "ஐப்பசி", "கார்த்திகை", "மார்கழி", "தை", "மாசி", "பங்குனி"];
  const YEARS = ["பிரபவ", "விபவ", "சுக்ல", "பிரமோதூத", "பிரஜோற்பத்தி", "ஆங்கீரச", "ஸ்ரீமுக", "பவ", "யுவ", "தாது", "ஈஸ்வர", "வெகுதானிய", "பிரமாதி", "விக்கிரம", "விஷு", "சித்திரபானு", "சுபானு", "தாரண", "பார்த்திப", "விய", "சர்வசித்து", "சர்வதாரி", "விரோதி", "விக்ருதி", "கர", "நந்தன", "விஜய", "ஜய", "மன்மத", "துர்முகி", "ஹேவிளம்பி", "விளம்பி", "விகாரி", "சார்வரி", "பிலவ", "சுபகிருது", "சோபகிருது", "குரோதி", "விசுவாவசு", "பராபவ", "பிலவங்க", "கீலக", "சௌமிய", "சாதாரண", "விரோதகிருது", "பரிதாபி", "பிரமாதீச", "ஆனந்த", "ராட்சச", "நள", "பிங்கள", "காளயுக்தி", "சித்தார்த்தி", "ரௌத்திரி", "துன்மதி", "துந்துபி", "ருத்ரோத்காரி", "ரக்தாட்சி", "குரோதன", "அட்சய"];

  // ------------------------------------------------------------ positions
  function cent(t) { return t.tt / 36525; }
  function subtrahend(t) { // Lahiri mean ayanamsa + nutation in longitude, degrees
    const T = cent(t);
    const ay = 23.857092351781265 + 1.3968879570638513 * T + 0.0003070907925059068 * T * T;
    const Om = (125.04452 - 1934.136261 * T) * D2R, L = (280.4665 + 36000.7698 * T) * D2R, Lp = (218.3165 + 481267.8813 * T) * D2R;
    const dpsi = (-17.2 * Math.sin(Om) - 1.32 * Math.sin(2 * L) - 0.23 * Math.sin(2 * Lp) + 0.21 * Math.sin(2 * Om)) / 3600;
    return { ay, dpsi, sub: ay + dpsi, eps: 23.43929111 - 0.0130041667 * T + (9.2 * Math.cos(Om) + 0.57 * Math.cos(2 * L)) / 3600 };
  }
  function tropical(body, t) {
    if (body === "Sun") return A.SunPosition(t).elon;
    if (body === "Moon") return A.EclipticGeoMoon(t).lon;
    return A.Ecliptic(A.GeoVector(A.Body[body], t, true)).elon;
  }
  function sidereal(body, date) {
    const t = A.MakeTime(date), s = subtrahend(t);
    if (body === "Rahu" || body === "Ketu") {
      const T = cent(t);
      const om = 125.0445479 - 1934.1362891 * T + 0.0020754 * T * T + (T * T * T) / 467441;
      const r = norm(om - s.ay);
      return body === "Rahu" ? r : norm(r + 180);
    }
    return norm(tropical(body, t) - s.sub);
  }
  function lagna(date, lat, lon) {
    const t = A.MakeTime(date), s = subtrahend(t);
    const ramc = norm(A.SiderealTime(t) * 15 + lon) * D2R, e = s.eps * D2R, f = lat * D2R;
    const asc = Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(e) + Math.tan(f) * Math.sin(e))) * R2D;
    return norm(asc - s.sub);
  }
  function sunEvent(dateUtc, lat, lon, dir) {
    const r = A.SearchAltitude(A.Body.Sun, new A.Observer(lat, lon, 0), dir, A.MakeTime(dateUtc), 1.2, -0.5667);
    return r ? r.date : null;
  }

  // ------------------------------------------------------------ helpers
  const dms = (d) => { let a = Math.floor(d), m = Math.round((d - a) * 60); if (m === 60) { a++; m = 0; } return `${a}°${String(m).padStart(2, "0")}′`; };
  const house = (base, s) => ((s - base + 12) % 12) + 1;
  const nav = (l) => { const s = Math.floor(l / 30), p = Math.floor((l % 30) / (10 / 3)); return ([0, 9, 6, 3][s % 4] + p) % 12; };
  function dignity(p, s) {
    if (!(p in EXALT)) return "";
    if (EXALT[p] === s) return "உச்சம்";
    if ((EXALT[p] + 6) % 12 === s) return "நீசம்";
    if (OWN[p].includes(s)) return "ஆட்சி";
    if (FR[p].includes(LORD[s])) return "நட்பு";
    if (EN[p].includes(LORD[s])) return "பகை";
    return "சமம்";
  }
  const addYears = (d, y) => new Date(d.getTime() + y * 365.2425 * 864e5);
  const iso = (d) => d.toISOString().slice(0, 10);

  // ------------------------------------------------------------ main
  function compute(opts) {
    // opts: {name, gender, y, m, d, hh, mm, lat, lon, tz (hours), on (Date)}
    const tz = opts.tz ?? 5.5;
    const utc = new Date(Date.UTC(opts.y, opts.m - 1, opts.d, opts.hh, opts.mm) - tz * 36e5);
    const P = {};
    for (const p of PLANETS) {
      const l = sidereal(p, utc);
      let retro = false;
      if (!["Sun", "Moon", "Rahu", "Ketu"].includes(p)) {
        const a = sidereal(p, new Date(utc.getTime() - 432e5)), b = sidereal(p, new Date(utc.getTime() + 432e5));
        retro = ((b - a + 540) % 360) - 180 < 0;
      }
      P[p] = { name: p, ta: PTA[p], lon: l, sign: Math.floor(l / 30), retro };
    }
    const asc = lagna(utc, opts.lat, opts.lon), ls = Math.floor(asc / 30);
    P.Lagna = { name: "Lagna", ta: PTA.Lagna, lon: asc, sign: ls, retro: false };
    for (const k in P) {
      const x = P[k], n = Math.floor(x.lon / (40 / 3));
      x.dms = dms(x.lon % 30); x.house = house(ls, x.sign); x.nav = nav(x.lon); x.nak = n;
      x.pada = Math.floor((x.lon % (40 / 3)) / (10 / 3)) + 1; x.dignity = dignity(k, x.sign);
      x.vargottama = x.sign === x.nav;
      x.combust = false;
      if (k in COMB) {
        const diff = Math.abs(((x.lon - P.Sun.lon + 540) % 360) - 180);
        let orb = COMB[k]; if (x.retro && k === "Mercury") orb = 12; if (x.retro && k === "Venus") orb = 8;
        x.combust = diff <= orb;
      }
    }
    const moon = P.Moon, nk = moon.nak;
    const pan = panchangam(utc, opts, tz, P.Sun.lon, moon.lon);
    const dasa = vimshottari(moon.lon, new Date(Date.UTC(opts.y, opts.m - 1, opts.d, opts.hh, opts.mm)), opts.on || new Date());
    const out = {
      input: opts, P, lagna: { sign: ls, ta: RASI_TA[ls], deg: asc % 30, lord: LORD[ls], nearCusp: asc % 30 < 2 || asc % 30 > 28 },
      rasi: { sign: moon.sign, ta: RASI_TA[moon.sign], lord: LORD[moon.sign] },
      nakshatra: { i: nk, ta: NAK_TA[nk], en: NAK_EN[nk], pada: moon.pada, lord: DL[nk % 9], gana: GANA_TA[GANA[nk]], yoni: YONI[nk], rajju: RAJJU_TA[RAJJU[nk]] },
      panchangam: pan, dasa,
    };
    out.doshas = doshas(P, ls);
    out.transits = transits(moon.sign, opts.on || new Date());
    return out;
  }

  function panchangam(utc, o, tz, sun, moon) {
    const localMid = new Date(Date.UTC(o.y, o.m - 1, o.d) - tz * 36e5);
    const rise = sunEvent(localMid, o.lat, o.lon, +1), set = sunEvent(localMid, o.lat, o.lon, -1);
    const before = rise && utc < rise;
    const wd = new Date(Date.UTC(o.y, o.m - 1, o.d) - (before ? 864e5 : 0)).getUTCDay();
    const ref = before ? sunEvent(new Date(localMid.getTime() - 864e5), o.lat, o.lon, +1) : rise;
    const nz = ref ? ((utc - ref) / 36e5) * 2.5 : null;
    const diff = norm(moon - sun), t = Math.floor(diff / 12);
    const k = Math.floor(diff / 6) + 1;
    const fmt = (d) => d ? new Date(d.getTime() + tz * 36e5).toISOString().slice(11, 16) : "-";
    // Tamil month and date
    const month = Math.floor(sun / 30);
    let ing = findIngress(utc, month * 30);
    const ingLocal = new Date(ing.getTime() + tz * 36e5);
    const ingDay = Date.UTC(ingLocal.getUTCFullYear(), ingLocal.getUTCMonth(), ingLocal.getUTCDate());
    const sset = sunEvent(new Date(ingDay - tz * 36e5), o.lat, o.lon, -1);
    const first = sset && ing <= sset ? ingDay : ingDay + 864e5;
    const tdate = Math.round((Date.UTC(o.y, o.m - 1, o.d) - first) / 864e5) + 1;
    const gy = month >= 8 && o.m <= 4 ? o.y - 1 : o.y;
    return {
      weekday: WEEK[wd], tithi: t === 14 ? "பௌர்ணமி" : t === 29 ? "அமாவாசை" : TITHI[t % 15],
      paksha: t < 15 ? "வளர்பிறை" : "தேய்பிறை", yoga: YOGA[Math.floor(norm(sun + moon) / (40 / 3))],
      karana: KARF[k] || KAR[(k - 2) % 7], sunrise: fmt(rise), sunset: fmt(set),
      nazhigai: nz == null ? "-" : `${Math.floor(nz)} நாழிகை ${Math.round((nz % 1) * 60)} விநாடி`,
      month: MONTHS[month], date: tdate, year: YEARS[(((gy - 1987) % 60) + 60) % 60],
    };
  }
  function findIngress(utc, target) {
    let lo = utc.getTime() - 35 * 864e5, hi = utc.getTime();
    const f = (ms) => ((sidereal("Sun", new Date(ms)) - target + 540) % 360) - 180;
    for (let i = 0; i < 50; i++) { const mid = (lo + hi) / 2; if (f(mid) >= 0) hi = mid; else lo = mid; }
    return new Date(hi);
  }

  function vimshottari(moonLon, birth, on) {
    const x = moonLon / (40 / 3), li = Math.floor(x) % 9, lord = DL[li];
    const bal = (1 - (x % 1)) * DY[lord];
    let d = addYears(birth, -(DY[lord] - bal));
    const list = [], cur = {};
    for (let j = 0; j < 9; j++) {
      const L = DL[(li + j) % 9], e = addYears(d, DY[L]), b = [];
      let bs = d;
      for (let k = 0; k < 9; k++) {
        const B = DL[(DL.indexOf(L) + k) % 9], be = addYears(bs, (DY[L] * DY[B]) / 120);
        b.push({ lord: B, ta: PTA[B], start: iso(bs), end: iso(be) });
        if (bs <= on && on < be) cur.bhukti = b[b.length - 1];
        bs = be;
      }
      const m = { lord: L, ta: PTA[L], years: DY[L], start: iso(d), end: iso(e), bhuktis: b };
      if (d <= on && on < e) cur.dasa = m;
      list.push(m); d = e;
    }
    const y = Math.floor(bal), mo = (bal - y) * 12;
    return { lord, ta: PTA[lord], balance: `${PTA[lord]} தசை இருப்பு ${y} வருடம் ${Math.floor(mo)} மாதம் ${Math.round((mo % 1) * 30.44)} நாள்`, list, cur };
  }

  function aspectedBy(P, sign) {
    const out = [];
    for (const p of ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"])
      for (const n of ASP[p] || [7]) if ((P[p].sign + n - 1) % 12 === sign) out.push(p);
    return out;
  }
  function doshas(P, ls) {
    const ms = P.Mars.sign, h = { "லக்னத்திலிருந்து": house(ls, ms), "சந்திரனிலிருந்து": house(P.Moon.sign, ms), "சுக்கிரனிலிருந்து": house(P.Venus.sign, ms) };
    const bad = [2, 4, 7, 8, 12], from = Object.keys(h).filter((k) => bad.includes(h[k])), exc = [];
    if (ms === 0 || ms === 7) exc.push("செவ்வாய் ஆட்சி");
    if (ms === 9) exc.push("செவ்வாய் உச்சம்");
    const sp = { 2: [2, 5], 4: [0, 7], 7: [3, 9], 8: [8, 11], 12: [1, 6] }, hl = h["லக்னத்திலிருந்து"];
    if (sp[hl] && sp[hl].includes(ms)) exc.push(`${hl}ம் இடத்தில் ${RASI_TA[ms]} (விதிவிலக்கு)`);
    if (ls === 3 || ls === 4) exc.push("கடக/சிம்ம லக்னத்திற்கு செவ்வாய் யோககாரகன்");
    if (ms === 4 || ms === 10) exc.push("செவ்வாய் சிம்மம்/கும்பத்தில் (சில மரபுகளில்)");
    if (P.Jupiter.sign === ms || aspectedBy(P, ms).includes("Jupiter")) exc.push("குருவின் சேர்க்கை அல்லது பார்வை");
    if (P.Moon.sign === ms) exc.push("சந்திர-மங்கள சேர்க்கை (சில மரபுகளில்)");
    const chev = !from.length ? "இல்லை" : exc.length ? "உண்டு, விதிவிலக்குகளால் குறைகிறது" : "உண்டு";
    const rk = [];
    for (const [bn, b] of [["லக்னத்திலிருந்து", ls], ["சந்திரனிலிருந்து", P.Moon.sign]])
      for (const n of ["Rahu", "Ketu"]) { const x = house(b, P[n].sign); if ([1, 2, 7, 8].includes(x)) rk.push(`${PTA[n]} ${bn} ${x}ம் இடம்`); }
    const side = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"].map((p) => norm(P[p].lon - P.Rahu.lon) < 180);
    return {
      chevvai: { status: chev, houses: h, exceptions: exc },
      rahuKetu: { status: rk.length ? "உண்டு" : "இல்லை", details: rk },
      kalaSarpa: side.every(Boolean) || !side.some(Boolean) ? "உண்டு" : "இல்லை",
      punarphoo: P.Moon.sign === P.Saturn.sign || aspectedBy(P, P.Moon.sign).includes("Saturn") ? "உண்டு" : "இல்லை",
    };
  }
  function transits(moonSign, on) {
    const s = Math.floor(sidereal("Saturn", on) / 30), j = Math.floor(sidereal("Jupiter", on) / 30);
    const sh = house(moonSign, s), jh = house(moonSign, j);
    const sani = { 12: "ஏழரைச் சனி (விரயச் சனி)", 1: "ஏழரைச் சனி (ஜென்மச் சனி)", 2: "ஏழரைச் சனி (பாதச் சனி)", 4: "அர்த்தாஷ்டமச் சனி", 7: "கண்டச் சனி", 8: "அஷ்டமச் சனி" }[sh] || "ஏழரை/அஷ்டம சனி இல்லை";
    return { saturn: RASI_TA[s], saturnFromMoon: sh, jupiter: RASI_TA[j], jupiterFromMoon: jh, sani, guruBalam: [2, 5, 7, 9, 11].includes(jh) };
  }

  // Thirumana porutham (10 poruthams); mirrors scripts/porutham.py
  const VEDHAI = [[0, 17], [1, 16], [2, 15], [3, 14], [5, 21], [6, 20], [7, 19], [8, 18], [9, 26], [10, 25], [11, 24], [12, 23], [4, 22], [4, 13], [13, 22]];
  const YONI_ENEMY = [["குதிரை", "எருமை"], ["யானை", "சிங்கம்"], ["ஆடு", "குரங்கு"], ["பாம்பு", "கீரி"], ["நாய்", "மான்"], ["பூனை", "எலி"], ["பசு", "புலி"]];
  const VASIYAM = { 0: [4, 7], 1: [3, 6], 2: [5], 3: [7, 8], 4: [6], 5: [1, 11], 6: [9, 5], 7: [3], 8: [11], 9: [0, 10], 10: [0], 11: [9] };
  const starSign = (nak, pada) => Math.floor((nak * 4 + pada - 1) / 9);
  const cnt = (a, b, n) => ((((b - a) % n) + n) % n) + 1;
  function porutham(gNak, gPada, bNak, bPada) {
    const gs = starSign(gNak, gPada), bs = starSign(bNak, bPada), c = cnt(gNak, bNak, 27), rows = [];
    const add = (key, ta, ok, why, level) => rows.push({ key, ta, ok, level: level || (ok ? "உத்தமம்" : "இல்லை"), why });
    const r = c % 9;
    add("dinam", "தினப் பொருத்தம்", [2, 4, 6, 8, 0].includes(r), `பெண் நட்சத்திரத்திலிருந்து ஆண் நட்சத்திரம் ${c}வது; 9-ஆல் வகுத்த மீதி ${r}`);
    const g = GANA[gNak], b = GANA[bNak];
    let ok, lvl;
    if (g === b) [ok, lvl] = [true, "உத்தமம்"];
    else if ((g === "D" && b === "M") || (g === "M" && b === "D")) [ok, lvl] = [true, "மத்திமம்"];
    else if (b === "R" && g !== "R") [ok, lvl] = [c > 14, c > 14 ? "மத்திமம் (14க்கு மேல்)" : "இல்லை"];
    else [ok, lvl] = [false, "இல்லை"];
    add("ganam", "கணப் பொருத்தம்", ok, `பெண் ${GANA_TA[g]}, ஆண் ${GANA_TA[b]}`, lvl);
    add("mahendram", "மகேந்திரப் பொருத்தம்", [4, 7, 10, 13, 16, 19, 22, 25].includes(c), `எண்ணிக்கை ${c} (4, 7, 10, 13, 16, 19, 22, 25 ஆக இருக்க வேண்டும்)`);
    add("stree_deergham", "ஸ்திரீ தீர்க்கப் பொருத்தம்", c > 7, `எண்ணிக்கை ${c} (13க்கு மேல் உத்தமம், 7க்கு மேல் மத்திமம்)`, c > 13 ? "உத்தமம்" : c > 7 ? "மத்திமம்" : "இல்லை");
    const gy = YONI[gNak], by = YONI[bNak], enemy = YONI_ENEMY.some(([x, y]) => (x === gy && y === by) || (x === by && y === gy));
    add("yoni", "யோனிப் பொருத்தம்", !enemy, `பெண் ${gy}, ஆண் ${by}${enemy ? " (பகை யோனி)" : ""}`, enemy ? "இல்லை" : gy === by ? "உத்தமம்" : "மத்திமம்");
    const rc = cnt(gs, bs, 12);
    if (rc === 1) [ok, lvl] = [gNak !== bNak, "மத்திமம்"];
    else if (rc === 6 || rc === 8) [ok, lvl] = [false, "இல்லை (சஷ்டாஷ்டகம்)"];
    else if (rc === 2 || rc === 12) [ok, lvl] = [false, "இல்லை (த்விர்த்வாதசம்)"];
    else [ok, lvl] = [true, rc >= 7 ? "உத்தமம்" : "மத்திமம்"];
    add("rasi", "ராசிப் பொருத்தம்", ok, `பெண் ${RASI_TA[gs]} முதல் ஆண் ${RASI_TA[bs]} ${rc}வது ராசி`, lvl);
    const gl = LORD[gs], bl = LORD[bs];
    if (gl === bl || (FR[gl].includes(bl) && FR[bl].includes(gl))) [ok, lvl] = [true, "உத்தமம்"];
    else if (EN[gl].includes(bl) && EN[bl].includes(gl)) [ok, lvl] = [false, "இல்லை"];
    else if (EN[gl].includes(bl) || EN[bl].includes(gl)) [ok, lvl] = [false, "இல்லை (ஒருபக்க பகை)"];
    else [ok, lvl] = [true, "மத்திமம்"];
    add("rasi_adhipathi", "ராசி அதிபதிப் பொருத்தம்", ok, `அதிபதிகள் ${PTA[gl]}, ${PTA[bl]}`, lvl);
    add("vasiyam", "வசியப் பொருத்தம்", VASIYAM[gs].includes(bs) || VASIYAM[bs].includes(gs), `${RASI_TA[gs]}, ${RASI_TA[bs]}`);
    const same = RAJJU[gNak] === RAJJU[bNak];
    add("rajju", "ரஜ்ஜுப் பொருத்தம்", !same, `பெண் ${RAJJU_TA[RAJJU[gNak]]}, ஆண் ${RAJJU_TA[RAJJU[bNak]]}${same ? " (ஒரே ரஜ்ஜு)" : ""}`);
    const ved = VEDHAI.some(([x, y]) => (x === gNak && y === bNak) || (x === bNak && y === gNak));
    add("vedhai", "வேதைப் பொருத்தம்", !ved, `${NAK_TA[gNak]} - ${NAK_TA[bNak]}${ved ? " வேதை நட்சத்திரங்கள்" : " வேதை இல்லை"}`);
    const score = rows.filter((x) => x.ok).length, must = rows.filter((x) => x.key === "rajju" || x.key === "vedhai").every((x) => x.ok);
    const verdict = !must ? "ரஜ்ஜு அல்லது வேதை பொருந்தவில்லை; பொதுவாக பரிந்துரைக்கப்படுவதில்லை" : score >= 8 ? "உத்தமம் (மிக நல்ல பொருத்தம்)" : score >= 6 ? "மத்திமம் (நல்ல பொருத்தம்)" : "அதமம் (குறைவான பொருத்தம்)";
    return { girl: { nak: gNak, pada: gPada, sign: gs }, boy: { nak: bNak, pada: bPada, sign: bs }, sameStar: gNak === bNak, rows, score, outOf: 10, rajjuVedhaiOk: must, verdict };
  }

  return { compute, porutham, starSign, sidereal, lagna, sunEvent, panchangam, RASI_TA, RASI_EN, NAK_TA, NAK_EN, PTA, LORD, DL, DY, WEEK };
});
