/* "How is today" (இன்று எப்படி?) and the monthly plan in the browser.
 * Mirrors skills/tamil-jathagam/scripts/forecast.py. Needs jathagam.js and predict.js.
 * Everything is computed on the visitor's device. MIT License. */
(function (root) {
  "use strict";
  const J = root.Jathagam, PR = root.JathagamPredict;
  const H = 36e5, DAY = 864e5, NAK = 40 / 3;
  const norm = (x) => ((x % 360) + 360) % 360;
  const house = (from, to) => ((to - from + 12) % 12) + 1;
  const GOOD = { Sun: [3, 6, 10, 11], Mars: [3, 6, 11], Mercury: [2, 4, 6, 8, 10, 11], Jupiter: [2, 5, 7, 9, 11], Venus: [1, 2, 3, 4, 5, 8, 9, 11, 12], Saturn: [3, 6, 11], Rahu: [3, 6, 11] };
  const W = { Sun: 1, Mars: 1, Mercury: 1, Jupiter: 2, Venus: 1, Saturn: 2, Rahu: 1 };
  const TARA_V = [0, 1, -1, 1, -1, 1, -1, 1, 1];
  const CH_GOOD = [1, 3, 6, 7, 10, 11], CH_BAD = { 8: -2, 12: -1, 4: -0.5, 5: -0.5 };
  const RAHU = [8, 2, 7, 5, 6, 4, 3], YAMA = [5, 4, 3, 2, 1, 7, 6], KULI = [7, 6, 5, 4, 3, 2, 1]; // by JS weekday, Sun=0
  // Gowri panchangam (Tamil), by JS weekday (Sun=0); same tables as forecast.py
  const GOWRI = { U: ["உத்தி", "Uthi"], A: ["அமிர்தம்", "Amirtham"], R: ["ரோகம்", "Rogam"], L: ["லாபம்", "Laabam"], D: ["தனம்", "Dhanam"], S: ["சுகம்", "Sugam"], C: ["சோரம்", "Soram"], V: ["விஷம்", "Visham"] };
  const GOWRI_DAY = ["UARLDSCV", "AVRLDSCU", "RLDSCUVA", "LDSCVUAR", "DSCUAVRL", "SCUVARLD", "CUVARLDS"];
  const GOWRI_NIGHT = ["DSCVUARL", "SCUAVRLD", "CUVARLDS", "UARLDSCV", "AVRLDSCU", "RLDSCUVA", "LDSCUVAR"];
  const DAY_LORD = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];

  const moonLon = (d) => J.sidereal("Moon", d), sunLon = (d) => J.sidereal("Sun", d);
  const nakOf = (d) => Math.floor(moonLon(d) / NAK);
  const tithiOf = (d) => Math.floor(norm(moonLon(d) - sunLon(d)) / 12);
  const signOf = (b, d) => Math.floor(J.sidereal(b, d) / 30);
  const add = (d, ms) => new Date(d.getTime() + ms);
  function crossing(f, a, b) { // first moment in (a, b] where f changes, to about a minute
    let lo = a.getTime(), hi = b.getTime(); const v = f(a);
    while (hi - lo > 6e4) { const m = (lo + hi) / 2; if (f(new Date(m)) === v) lo = m; else hi = m; }
    return new Date(hi);
  }
  function intervals(a, b, f, target, step = H) { // spans in [a, b] where f == target
    const out = []; let start = null, j = a, prev = f(a);
    if (prev === target) start = a;
    while (j < b) {
      const n = new Date(Math.min(j.getTime() + step, b.getTime())), v = f(n);
      if (v !== prev) { const t = crossing(f, j, n); if (v === target) start = t; else if (start) { out.push([start, t]); start = null; } }
      j = n; prev = v;
    }
    if (start) out.push([start, b]);
    return out;
  }
  const local = (d, tz) => new Date(d.getTime() + tz * H);
  const hm = (d, tz) => local(d, tz).toISOString().slice(11, 16);
  const isoDay = (y, m, d) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

  function periodsOn(r, iso) {
    for (const md of r.dasa.list) if (md.start <= iso && iso < md.end)
      for (const b of md.bhuktis) if (b.start <= iso && iso < b.end) {
        const s = Date.parse(b.start), len = Date.parse(b.end) - s, i0 = J.DL.indexOf(b.lord);
        let t = s, an = null;
        for (let k = 0; k < 9; k++) {
          const A = J.DL[(i0 + k) % 9], e = t + (len * J.DY[A]) / 120;
          if (Date.parse(iso) < e) { an = { lord: A, end: new Date(e).toISOString().slice(0, 10) }; break; }
          t = e;
        }
        return { dasa: md.lord, bhukti: b.lord, antara: an && an.lord, bhuktiEnd: b.end, antaraEnd: an && an.end };
      }
    return {};
  }

  /* day: {y, m, d}; place: {lat, lon, tz} */
  function today(r, day, place) {
    const tz = place.tz ?? 5.5, lat = place.lat, lon = place.lon;
    const mid = new Date(Date.UTC(day.y, day.m - 1, day.d) - tz * H);
    const rise = J.sunEvent(mid, lat, lon, +1), set = J.sunEvent(mid, lat, lon, -1), nrise = J.sunEvent(add(mid, DAY), lat, lon, +1);
    const at = add(rise, 6e3);
    const pan = J.panchangam(at, { y: day.y, m: day.m, d: day.d, lat, lon }, tz, sunLon(at), moonLon(at));
    const n0 = nakOf(rise), t0 = tithiOf(rise);
    const nakEnd = nakOf(add(rise, 1.2 * DAY)) !== n0 ? crossing(nakOf, rise, add(rise, 1.2 * DAY)) : null;
    const tithiEnd = tithiOf(add(rise, 1.3 * DAY)) !== t0 ? crossing(tithiOf, rise, add(rise, 1.3 * DAY)) : null;
    const until = (d) => d && { time: hm(d, tz), nextDay: local(d, tz).toISOString().slice(0, 10) > isoDay(day.y, day.m, day.d) };
    const part = (set - rise) / 8, wd = new Date(Date.UTC(day.y, day.m - 1, day.d)).getUTCDay();
    const seg = (k) => `${hm(add(rise, (k - 1) * part), tz)}–${hm(add(rise, k * part), tz)}`;
    const midday = (rise.getTime() + set.getTime()) / 2, half = (set - rise) / 30;
    const birth = r.nakshatra.i, ms = r.rasi.sign;
    const taraOf = (n) => ((((n - birth) % 27) + 27) % 27) % 9;
    const tara = taraOf(n0), ch = house(ms, signOf("Moon", rise));
    let score = TARA_V[tara] + (CH_GOOD.includes(ch) ? 1 : CH_BAD[ch] || 0);
    if (tara === 0) score -= 0.5;
    const ashtama = intervals(rise, nrise, (d) => signOf("Moon", d), (ms + 7) % 12);
    const iso = isoDay(day.y, day.m, day.d);
    const npart = (nrise - set) / 8, gd = [], gn = [];
    for (let k = 0; k < 8; k++) {
      gd.push([GOWRI_DAY[wd][k], add(rise, k * part), add(rise, (k + 1) * part)]);
      gn.push([GOWRI_NIGHT[wd][k], add(set, k * npart), add(set, (k + 1) * npart)]);
    }
    const goodSpans = (rows, skip) => {
      const out = [];
      rows.forEach(([c, a, b], k) => {
        if (!"UALDS".includes(c) || skip.includes(k)) return;
        if (out.length && Math.abs(out[out.length - 1][1] - a) < 1000) out[out.length - 1][1] = b; else out.push([a, b]);
      });
      return out.map(([a, b]) => `${hm(a, tz)}–${hm(b, tz)}`);
    };
    const gRow = ([c, a, b]) => ({ code: c, ta: GOWRI[c][0], en: GOWRI[c][1], time: `${hm(a, tz)}–${hm(b, tz)}`, good: "UALDS".includes(c), from: a, to: b });
    const gowri = { day: gd.map(gRow), night: gn.map(gRow) };
    const nalla = { day: goodSpans(gd, [RAHU[wd] - 1, YAMA[wd] - 1]), night: goodSpans(gn, []) };
    return {
      gowri, nalla,
      date: iso, weekday: wd, pan, sunrise: hm(rise, tz), sunset: hm(set, tz),
      tithi: t0, tithiUntil: until(tithiEnd), nak: n0, nakUntil: until(nakEnd),
      rahu: seg(RAHU[wd]), yama: seg(YAMA[wd]), kuli: seg(KULI[wd]),
      abhijit: wd === 3 ? null : `${hm(new Date(midday - half), tz)}–${hm(new Date(midday + half), tz)}`,
      tara, taraGood: TARA_V[tara] > 0, taraNext: nakEnd ? { from: until(nakEnd), tara: taraOf((n0 + 1) % 27) } : null,
      chandra: ch, chandraGood: CH_GOOD.includes(ch),
      ashtama: ashtama.map(([a, b]) => [local(a, tz), local(b, tz)]),
      periods: periodsOn(r, iso), dayLord: DAY_LORD[wd], score,
      tone: score >= 2 ? 0 : score >= 1 ? 1 : score >= -0.5 ? 2 : 3,
    };
  }

  /* months starting at {y, m}; place {lat, lon, tz} */
  function monthPlan(r, first, months, place) {
    const tz = place.tz ?? 5.5, ms = r.rasi.sign, birth = r.nakshatra.i;
    const firstD = new Date(Date.UTC(first.y, first.m - 1, 1));
    const tl = r.P ? PR.build(r, firstD, 1, Math.ceil(months / 12) + 1) : []; // star-only profiles: transits only
    const out = [];
    let y = first.y, m = first.m;
    for (let i = 0; i < months; i++) {
      const s = new Date(Date.UTC(y, m - 1, 1) - tz * H), e = new Date(Date.UTC(y + (m === 12), m % 12, 1) - tz * H);
      const midIso = isoDay(y, m, 15), midD = new Date(Date.UTC(y, m - 1, 15, 12) - tz * H);
      const houses = {}, signs = {};
      for (const p in W) { signs[p] = signOf(p, midD); houses[p] = house(ms, signs[p]); }
      const goch = Object.keys(W).reduce((a, p) => a + (GOOD[p].includes(houses[p]) ? W[p] : -W[p]), 0);
      const per = tl.find((p) => p.start <= midIso && midIso <= p.end);
      const score = Math.round((0.6 * (per ? per.total : 0) + goch / 4) * 100) / 100;
      const moves = [];
      for (const p of ["Sun", "Mars", "Mercury", "Venus", "Jupiter", "Saturn", "Rahu"]) {
        const f = (d) => signOf(p, d);
        let j = s, prev = f(s);
        while (j < e) {
          const n = new Date(Math.min(j.getTime() + DAY, e.getTime())), v = f(n);
          if (v !== prev) moves.push({ planet: p, sign: v, date: local(crossing(f, j, n), tz).toISOString().slice(0, 10), house: house(ms, v) });
          j = n; prev = v;
        }
      }
      moves.sort((a, b) => (a.date < b.date ? -1 : 1));
      const ashtama = intervals(s, e, (d) => signOf("Moon", d), (ms + 7) % 12, 3 * H).map(([a, b]) => [local(a, tz), local(b, tz)]);
      const good = [];
      for (let d = 1; d <= 31; d++) {
        const t = new Date(Date.UTC(y, m - 1, d, 7) - tz * H);
        if (t >= e) break;
        const tara = ((((nakOf(t) - birth) % 27) + 27) % 27) % 9, ch = house(ms, signOf("Moon", t));
        if (TARA_V[tara] > 0 && CH_GOOD.includes(ch)) good.push(d);
      }
      const areas = per ? per.areas : {};
      const focus = Object.entries(areas).filter(([k, v]) => k !== "health" && v > 1.5).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => k);
      const care = [];
      if ([12, 1, 2].includes(houses.Saturn)) care.push("sade");
      if ([4, 8].includes(houses.Saturn)) care.push("ashtama_sani");
      if ([1, 8, 12].includes(houses.Rahu)) care.push("rahu");
      if ([1, 8, 12].includes(houses.Mars)) care.push("mars");
      if (per && per.areas.health < -1.5) care.push("health");
      const support = [];
      if (GOOD.Jupiter.includes(houses.Jupiter)) support.push(["jupiter", houses.Jupiter]);
      if (GOOD.Saturn.includes(houses.Saturn)) support.push(["saturn", houses.Saturn]);
      if (GOOD.Sun.includes(houses.Sun)) support.push(["sun"]);
      if (GOOD.Venus.includes(houses.Venus)) support.push(["venus"]);
      out.push({
        y, m, periods: periodsOn(r, midIso), score, tone: score >= 2.5 ? 0 : score >= 1 ? 1 : score >= -1 ? 2 : 3,
        focus, support, care, events: per ? per.events : [], houses, signs, moves, ashtama, good,
      });
      if (m === 12) { y++; m = 1; } else m++;
    }
    return out;
  }

  // ------------------------------------------------------------ words
  const TXT = {
    ta: {
      tone: ["மிக நல்ல நாள்", "நல்ல நாள்", "சாதாரண நாள்", "கவனமாக இருக்க வேண்டிய நாள்"],
      mtone: ["மிகச் சிறப்பு", "நல்லது", "கலப்பு", "கவனம் தேவை"],
      tara: ["ஜென்ம தாரை", "சம்பத் தாரை", "விபத் தாரை", "க்ஷேம தாரை", "பிரத்யக் தாரை", "சாதக தாரை", "நைதன தாரை", "மித்ர தாரை", "பரம மித்ர தாரை"],
      taraTxt: ["மனநிலை மாறும்; புதிய தொடக்கங்களை நிதானமாகச் செய்யுங்கள்.", "பண வரவு, காரிய சித்திக்கு நல்ல நாள்.", "தடைகள் வரலாம்; பயணம், பெரிய முடிவுகளில் கவனம்.", "நலமும் அமைதியும் தரும் நாள்.", "எதிர்ப்புகள், தாமதம்; வாக்குவாதம் தவிருங்கள்.", "முயற்சிகள் வெற்றி பெறும்; முக்கிய வேலைகளுக்கு நல்லது.", "சோர்வு வரலாம்; ஓய்வும் வழிபாடும் நல்லது.", "நண்பர்கள், உதவிகள் கிடைக்கும் நாள்.", "மிக நல்ல நாள்; சுப காரியங்களுக்கு ஏற்றது."],
      chandra: { 1: "மன உற்சாகம்; சுய முயற்சிகள்", 2: "செலவுகளில் கவனம்", 3: "தைரியம், வெற்றி", 4: "மன சஞ்சலம்; வீட்டு விஷயங்களில் பொறுமை", 5: "சிந்தனையில் குழப்பம்; முக்கிய முடிவுகளைத் தள்ளிப்போடுங்கள்", 6: "எதிர்ப்புகள் விலகும்; உடல்நலம் சீர்", 7: "உறவுகள், கூட்டு முயற்சிகளுக்கு நல்லது", 8: "சந்திராஷ்டமம்: புதிய முயற்சி, பயணம், வாக்குவாதம் தவிருங்கள்", 9: "சிறு தடைகள்; பெரியோர் ஆலோசனை உதவும்", 10: "வேலையில் முன்னேற்றம், பாராட்டு", 11: "லாபம், விருப்பங்கள் நிறைவேறும்", 12: "செலவு, சோர்வு; ஓய்வு தேவை" },
      colour: { Sun: "சிவப்பு, ஆரஞ்சு", Moon: "வெள்ளை", Mars: "சிவப்பு", Mercury: "பச்சை", Jupiter: "மஞ்சள்", Venus: "வெள்ளை, இளஞ்சிவப்பு", Saturn: "நீலம்" },
      care: { sade: "ஏழரைச் சனி: உழைப்பும் பொறுமையும்", ashtama_sani: "அர்த்தாஷ்டம/அஷ்டமச் சனி: அவசர முடிவுகள் வேண்டாம்", rahu: "ராகு கோசாரம்: மனக் குழப்பம், அவசரம் தவிருங்கள்", mars: "செவ்வாய் கோசாரம்: கோபம், வாகனம், சிறு காயங்களில் கவனம்", health: "உடல்நலம்: ஓய்வும் நேரத்துக்கு உணவும்" },
      support: { jupiter: (h) => `குரு ராசிக்கு ${h}ம் இடம் (குரு பலம்)`, saturn: (h) => `சனி ராசிக்கு ${h}ம் இடம்: உழைப்புக்கு பலன்`, sun: () => "சூரியன் சாதகம்: வேலை, அரசு காரியங்கள்", venus: () => "சுக்கிரன் சாதகம்: குடும்ப மகிழ்ச்சி, வசதி" },
      area: { career: "தொழில், வேலை", finance: "பணம், வருமானம்", marriage: "திருமணம், உறவு", education: "கல்வி", property: "வீடு, வாகனம், சொத்து", children: "குழந்தைகள்", travel: "பயணம், வெளிநாடு" },
      ev: { marriage: "திருமண வாய்ப்பு", career: "தொழில் உயர்வு", property: "வீடு/வாகனம்/சொத்து", children: "குழந்தை பாக்கியம்", travel: "வெளியூர்/வெளிநாடு", education: "கல்வி முன்னேற்றம்" },
      mon: ["ஜனவரி", "பிப்ரவரி", "மார்ச்", "ஏப்ரல்", "மே", "ஜூன்", "ஜூலை", "ஆகஸ்ட்", "செப்டம்பர்", "அக்டோபர்", "நவம்பர்", "டிசம்பர்"],
      monSh: ["ஜன", "பிப்", "மார்", "ஏப்", "மே", "ஜூன்", "ஜூலை", "ஆக", "செப்", "அக்", "நவ", "டிச"],
      week: ["ஞாயிறு", "திங்கள்", "செவ்வாய்", "புதன்", "வியாழன்", "வெள்ளி", "சனி"],
      tomorrow: "நாளை", rasi: J.RASI_TA, planet: J.PTA,
    },
    en: {
      tone: ["A very good day", "A good day", "An ordinary day", "A day to go carefully"],
      mtone: ["Excellent", "Good", "Mixed", "Needs care"],
      tara: ["Janma tara", "Sampat tara", "Vipat tara", "Kshema tara", "Pratyak tara", "Sadhaka tara", "Naidhana tara", "Mitra tara", "Parama mitra tara"],
      taraTxt: ["Mood may swing; start new things calmly.", "Good for money and getting things done.", "Obstacles possible; care with travel and big decisions.", "A day of wellbeing and peace.", "Opposition or delays; avoid arguments.", "Efforts succeed; good for important work.", "You may feel tired; rest and prayer help.", "Friends and help come your way.", "A very good day; suits auspicious work."],
      chandra: { 1: "enthusiasm; your own efforts", 2: "watch spending", 3: "courage and success", 4: "restless mind; patience at home", 5: "unclear thinking; postpone big decisions", 6: "opposition fades; health steady", 7: "good for relationships and partnerships", 8: "chandrashtamam: avoid new ventures, travel and arguments", 9: "small obstacles; elders' advice helps", 10: "progress and praise at work", 11: "gains; wishes come true", 12: "expenses, tiredness; rest needed" },
      colour: { Sun: "red, orange", Moon: "white", Mars: "red", Mercury: "green", Jupiter: "yellow", Venus: "white, pink", Saturn: "blue" },
      care: { sade: "Sade sati: hard work and patience", ashtama_sani: "Saturn in 4th/8th: no hasty decisions", rahu: "Rahu transit: avoid confusion and haste", mars: "Mars transit: care with anger, driving, small injuries", health: "Health: rest and regular meals" },
      support: { jupiter: (h) => `Jupiter in ${h}th from your Moon (guru balam)`, saturn: (h) => `Saturn in ${h}th from your Moon: effort pays`, sun: () => "Sun favourable: work, official matters", venus: () => "Venus favourable: family happiness, comforts" },
      area: { career: "career", finance: "money", marriage: "marriage, relationships", education: "education", property: "home, vehicle, property", children: "children", travel: "travel, abroad" },
      ev: { marriage: "marriage chance", career: "career rise", property: "home/vehicle/property", children: "children", travel: "travel/abroad", education: "education progress" },
      mon: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
      monSh: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
      week: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      tomorrow: "tomorrow", rasi: ["Mesham", "Rishabam", "Mithunam", "Kadagam", "Simmam", "Kanni", "Thulam", "Viruchigam", "Dhanusu", "Makaram", "Kumbam", "Meenam"],
      planet: { Sun: "Sun", Moon: "Moon", Mars: "Mars", Mercury: "Mercury", Jupiter: "Jupiter", Venus: "Venus", Saturn: "Saturn", Rahu: "Rahu", Ketu: "Ketu" },
    },
  };
  const span = (a, b, L) => {
    const f = (d) => `${d.getUTCDate()} ${TXT[L].monSh[d.getUTCMonth()]} ${d.toISOString().slice(11, 16)}`;
    return `${f(a)} – ${f(b)}`;
  };
  const untilTxt = (u, L) => (u ? (u.nextDay ? TXT[L].tomorrow + " " : "") + u.time : "");

  // Thirukkural couplets on effort and courage (public domain), with a plain meaning
  const KURAL = [
    [619, "தெய்வத்தான் ஆகா தெனினும் முயற்சிதன்\nமெய்வருத்தக் கூலி தரும்", "முயற்சி செய்த உழைப்புக்கு ஏற்ற பலன் நிச்சயம் கிடைக்கும்.", "Even when fate does not help, effort always pays the wage of its toil."],
    [620, "ஊழையும் உப்பக்கம் காண்பர் உலைவின்றித்\nதாழாது உஞற்று பவர்", "சோர்வில்லாமல் தொடர்ந்து உழைப்பவர் விதியையும் வெல்வர்.", "Those who strive without tiring and without delay can overcome even fate."],
    [611, "அருமை உடைத்தென்று அசாவாமை வேண்டும்\nபெருமை முயற்சி தரும்", "கடினம் என்று தளராதீர்கள்; முயற்சியே பெருமை தரும்.", "Do not lose heart because a task is hard; effort brings greatness."],
    [666, "எண்ணிய எண்ணியாங் கெய்துப எண்ணியார்\nதிண்ணியர் ஆகப் பெறின்", "மன உறுதி இருந்தால் நினைத்ததை நினைத்தபடியே அடையலாம்.", "With a firm mind you reach what you planned, as you planned it."],
    [595, "வெள்ளத் தனைய மலர்நீட்டம் மாந்தர்தம்\nஉள்ளத் தனைய துயர்வு", "நீரின் அளவே மலரின் உயரம்; மனதின் அளவே மனிதரின் உயர்வு.", "As the water rises, so does the lotus; as the mind rises, so does the person."],
    [596, "உள்ளுவ தெல்லாம் உயர்வுள்ளல் மற்றது\nதள்ளினுந் தள்ளாமை நீர்த்து", "எப்போதும் உயர்வையே நினையுங்கள்; தோல்வியிலும் அந்த எண்ணம் தளராது.", "Always think of rising; even if it slips away, the thought itself keeps you up."],
    [621, "இடுக்கண் வருங்கால் நகுக அதனை\nஅடுத்தூர்வது அஃதொப்ப தில்", "துன்பம் வரும்போது புன்னகையுங்கள்; அதை வெல்ல அதைவிடச் சிறந்த வழியில்லை.", "Smile when trouble comes; nothing defeats it better."],
    [467, "எண்ணித் துணிக கருமம் துணிந்தபின்\nஎண்ணுவம் என்பது இழுக்கு", "நன்றாக யோசித்து முடிவெடுங்கள்; முடிவெடுத்த பின் தயங்காதீர்கள்.", "Think well, then act; doubting after you have started is a fault."],
    [664, "சொல்லுதல் யார்க்கும் எளிய அரியவாம்\nசொல்லிய வண்ணம் செயல்", "சொல்வது எளிது; சொன்னபடி செய்வதே பெருமை.", "Saying is easy for anyone; doing as you said is rare."],
    [391, "கற்க கசடறக் கற்பவை கற்றபின்\nநிற்க அதற்குத் தக", "கற்பதை முழுமையாகக் கற்று, அதன்படி நடவுங்கள்.", "Learn thoroughly what is worth learning, then live by it."],
    [100, "இனிய உளவாக இன்னாத கூறல்\nகனியிருப்பக் காய்கவர்ந் தற்று", "இனிய சொல் இருக்கும்போது கடுஞ்சொல் சொல்வது, கனி இருக்கக் காயைப் பறிப்பது போல.", "Using harsh words when kind ones are at hand is like picking raw fruit when ripe fruit is there."],
  ];
  const TIP = {
    ta: ["இன்றைய நல்ல நேரத்தை முக்கிய வேலைக்குப் பயன்படுத்துங்கள்; நம்பிக்கையுடன் தொடங்குங்கள்.",
      "சிறு அடிகளும் பெரிய பயணத்தை முடிக்கும்; இன்று ஒரு நல்ல செயலைத் தொடங்குங்கள்.",
      "நிதானமாக ஒவ்வொன்றாகச் செய்யுங்கள்; பொறுமை இன்று உங்கள் பலம்.",
      "இன்று அவசரம் வேண்டாம்; ஓய்வு, வழிபாடு, இனிய சொல் நாளை நல்ல நாளாக்கும்."],
    en: ["Use today's good hours for what matters most; begin with confidence.",
      "Small steps finish long journeys; start one good thing today.",
      "Take things one at a time; patience is your strength today.",
      "No hurry today; rest, prayer and kind words make tomorrow better."],
  };
  function motivation(date, tone, L) {
    const doy = Math.floor((Date.UTC(date.y, date.m - 1, date.d) - Date.UTC(date.y, 0, 0)) / DAY);
    const k = KURAL[doy % KURAL.length];
    return { no: k[0], kural: k[1], meaning: L === "en" ? k[3] : k[2], tip: TIP[L][tone ?? 1] };
  }


  // ---- அருள்வாக்கு: a blessing in a divine voice, shaped by the person's work (website only)
  const JOBS = {
    it: { ic: "💻", ta: "IT / மென்பொருள்", en: "IT / software",
      a: { ta: ["புதிய project-ஐயும் முக்கிய meeting-ஐயும்", "இன்றைய code-ஐயும் task-களையும் ஒவ்வொன்றாக", "deploy, release போன்ற பெரிய முடிவுகளை இரண்டு முறை சரிபார்த்து", "கடினமான வேலையை நாளைக்கு வைத்து, இன்று கற்றலிலும் ஓய்விலும்"],
           en: ["your new project and key meetings", "today's code and tasks one by one", "big steps like a deploy or release, after checking twice,", "hard work for tomorrow; spend today on learning and rest, and"] },
      good: { ta: "interview, appraisal, release, புதிய வேலை முயற்சி", en: "interviews, appraisals, releases, job moves" } },
    biz: { ic: "🏪", ta: "சொந்தத் தொழில் / வியாபாரம்", en: "Own business / trade",
      a: { ta: ["புதிய ஆர்டரையும் புதிய வாடிக்கையாளரையும்", "இன்றைய விற்பனையையும் கணக்கையும் நேர்மையாக", "பெரிய முதலீடு, கடன் போன்றவற்றை ஆலோசித்து", "பெரிய பண முடிவுகளைத் தள்ளிவைத்து, இன்று உறவுகளைப் பலப்படுத்துவதில்"],
           en: ["new orders and new customers", "today's sales and accounts honestly", "big investments or loans, after advice,", "big money decisions for later; build relationships today, and"] },
      good: { ta: "கடை திறப்பு, புதிய ஒப்பந்தம், முதலீடு", en: "openings, new deals, investments" } },
    govt: { ic: "🏛️", ta: "அரசு வேலை", en: "Government job",
      a: { ta: ["மேலதிகாரியிடம் உங்கள் கோரிக்கையையும் புதிய பொறுப்பையும்", "இன்றைய கோப்புகளையும் கடமைகளையும் பொறுமையாக", "கையெழுத்திடும் ஆவணங்களைக் கவனமாகப் படித்து", "வாக்குவாதங்களைத் தவிர்த்து, அமைதியான மனதுடன் கடமையில்"],
           en: ["your request to seniors and new duties", "today's files and duties patiently", "documents you sign, reading them carefully,", "arguments aside; do your duty with a calm mind, and"] },
      good: { ta: "பதவி உயர்வு கோரிக்கை, இடமாற்ற விண்ணப்பம், தேர்வு", en: "promotion requests, transfer applications, exams" } },
    pvt: { ic: "🏢", ta: "தனியார் வேலை", en: "Private job",
      a: { ta: ["உங்கள் புதிய யோசனையையும் முக்கியப் பேச்சையும்", "இன்றைய இலக்குகளை ஒவ்வொன்றாக", "முக்கிய மின்னஞ்சல்களையும் வாக்குறுதிகளையும் யோசித்து", "சண்டைகளைத் தவிர்த்து, இன்று உங்கள் வேலையை அமைதியாக"],
           en: ["your new idea and important talks", "today's targets one by one", "important emails and promises, after thinking,", "quarrels aside; do your work quietly today, and"] },
      good: { ta: "interview, சம்பள உயர்வு பேச்சு, புதிய பொறுப்பு", en: "interviews, salary talks, new roles" } },
    student: { ic: "🎓", ta: "மாணவர்", en: "Student",
      a: { ta: ["கடினமான பாடத்தையும் புதிய முயற்சியையும்", "இன்றைய பாடங்களை ஒவ்வொன்றாக", "தேர்வுக்கு முன் மீண்டும் ஒருமுறை திருப்பிப் படித்து", "கவனச்சிதறலைத் தவிர்த்து, இன்று திருப்புதலிலும் நல்ல தூக்கத்திலும்"],
           en: ["the hardest subject and new efforts", "today's lessons one by one", "your revision once more before the exam,", "distractions aside; revise and sleep well today, and"] },
      good: { ta: "தேர்வு, விண்ணப்பம், புதிய படிப்பு தொடக்கம்", en: "exams, applications, starting a new course" } },
    home: { ic: "🏡", ta: "இல்லத்தரசி / குடும்பம்", en: "Homemaker / family",
      a: { ta: ["குடும்பத்தின் நல்ல காரியங்களையும் சுப திட்டங்களையும்", "இன்றைய வீட்டுப் பணிகளை அன்புடன்", "செலவுகளையும் பேச்சையும் கவனத்துடன்", "சிறு மனவருத்தங்களை விட்டு, இன்று உங்களையும் கவனித்துக்கொள்வதில்"],
           en: ["family plans and good functions", "today's home work with love", "spending and words with care", "small hurts aside; care for yourself too today, and"] },
      good: { ta: "சுப காரியம், பொருள் வாங்குதல், பயணம்", en: "functions, purchases, trips" } },
    farm: { ic: "🌾", ta: "விவசாயம்", en: "Farming",
      a: { ta: ["விதைப்பையும் புதிய முயற்சியையும்", "இன்றைய வயல் வேலைகளை ஒவ்வொன்றாக", "விற்பனை, கடன் போன்றவற்றை ஆலோசித்து", "பெரிய முடிவுகளைத் தள்ளிவைத்து, இன்று கருவிகளையும் உடலையும் பேணுவதில்"],
           en: ["sowing and new efforts", "today's field work one by one", "selling or borrowing, after advice,", "big decisions for later; care for your tools and body today, and"] },
      good: { ta: "விதைப்பு, அறுவடை விற்பனை, கால்நடை வாங்குதல்", en: "sowing, selling the harvest, buying livestock" } },
    health: { ic: "🩺", ta: "மருத்துவம் / செவிலியர்", en: "Doctor / nurse / health",
      a: { ta: ["உங்கள் சேவையையும் புதிய பொறுப்பையும்", "ஒவ்வொரு நோயாளியையும் பொறுமையாக", "முக்கிய முடிவுகளை இரண்டு முறை சரிபார்த்து", "உங்கள் சொந்த ஓய்வுக்கும் நேரம் தந்து, இன்று சேவையில்"],
           en: ["your service and new responsibilities", "each patient patiently", "key decisions, checking twice,", "time for your own rest too; serve today, and"] },
      good: { ta: "கிளினிக் தொடக்கம், புதிய பணி, தேர்வு", en: "opening a clinic, new posts, exams" } },
    teach: { ic: "📚", ta: "ஆசிரியர்", en: "Teacher",
      a: { ta: ["புதிய பாடத்தையும் புதிய முயற்சியையும்", "இன்றைய வகுப்புகளை அன்புடன்", "மாணவர்களிடம் பேசும் சொற்களைக் கவனத்துடன்", "அதிக வேலைப்பளுவைக் குறைத்து, இன்று பொறுமையுடன்"],
           en: ["new lessons and new efforts", "today's classes with love", "your words to students with care", "the extra load aside; teach with patience today, and"] },
      good: { ta: "புதிய வகுப்பு, எழுத்து, தேர்வு", en: "new classes, writing, exams" } },
    seek: { ic: "🔍", ta: "வேலை தேடுகிறேன்", en: "Looking for a job",
      a: { ta: ["விண்ணப்பங்களையும் interview-ஐயும்", "இன்று ஒரு புதிய திறனை ஒவ்வொரு படியாக", "வேலை வாய்ப்புகளை நன்கு விசாரித்து", "மனம் தளராமல், இன்று தயாரிப்பிலும் கற்றலிலும்"],
           en: ["your applications and interviews", "one new skill, step by step today", "job offers, checking them well,", "without losing heart; prepare and learn today, and"] },
      good: { ta: "interview, விண்ணப்பம், புதிய வேலை சேர்தல்", en: "interviews, applications, joining a job" } },
    retired: { ic: "🌿", ta: "ஓய்வு பெற்றவர்", en: "Retired",
      a: { ta: ["ஆன்மிகப் பயணத்தையும் நல்ல காரியங்களையும்", "இன்றைய நாளை அமைதியாக", "பண முடிவுகளையும் உடல்நலத்தையும் கவனத்துடன்", "அலைச்சலைக் குறைத்து, இன்று வழிபாட்டிலும் ஓய்விலும்"],
           en: ["a pilgrimage and good deeds", "today calmly", "money matters and health with care", "rushing aside; spend today in prayer and rest, and"] },
      good: { ta: "கோயில் பயணம், தானம், குடும்ப விழா", en: "temple trips, giving, family functions" } },
  };
  const ARUL = {
    ta: { open: ["என் அன்புக் குழந்தையே,", "என் அருமைப் பிள்ளையே,", "கேள் என் குழந்தையே,", "என் அன்பே,", "நம்பிக்கையுள்ள என் குழந்தையே,"],
      tone: ["இன்று என் முழு அருள் உன்மேல் இருக்கிறது. {a} தயங்காமல் தொடங்கு.", "இன்று நல்ல வழி உனக்குத் திறந்திருக்கிறது. {a} செய்; ஒவ்வொரு அடியிலும் நான் உடன் இருக்கிறேன்.", "இன்று நிதானமே உன் பலம். {a} செய்; அவசரம் வேண்டாம், நான் உன்னைக் காக்கிறேன்.", "இன்று உனக்கு ஓய்வின் நாள். {a} நாளைய வெற்றிக்கு விதை விதை; இந்தக் கணமும் கடந்து போகும்."],
      close: ["நான் எப்போதும் உன்னுடன் இருக்கிறேன்.", "உன் உழைப்பு வீண் போகாது.", "நம்பிக்கையுடன் நட; வழி தானே திறக்கும்.", "உன் நல்ல மனமே உன் பெரும் பலம்.", "புன்னகையுடன் தொடங்கு; நாள் இனிதாகும்."],
      head: "இன்றைய அருள்வாக்கு", forJob: (j) => `${j} அன்பருக்கு` },
    en: { open: ["My dear child,", "Beloved one,", "Listen, my child,", "My dear,", "Faithful one,"],
      tone: ["Today my full grace is upon you. Begin {a} without hesitation.", "Today the good path is open to you. Do {a}; I walk with you at every step.", "Today calm is your strength. Handle {a}; no hurry, I am protecting you.", "Today is a day to rest. Leave {a} sow seeds for tomorrow's success; this moment too shall pass."],
      close: ["I am always with you.", "Your effort will not be wasted.", "Walk with faith; the way will open.", "Your good heart is your greatest strength.", "Begin with a smile; the day will be sweet."],
      head: "Today's blessing", forJob: (j) => `for ${j}` },
  };
  function arul(date, tone, job, L) {
    const A = ARUL[L], jb = JOBS[job] || null, k = Math.floor(Date.UTC(date.y, date.m - 1, date.d) / DAY);
    const tn = tone ?? 1;
    const act = jb ? jb.a[L][tn] : (L === "en" ? ["what matters most", "your work one step at a time", "important steps carefully", "heavy tasks for tomorrow; rest today, and"] : ["முக்கியமான வேலையை", "உங்கள் வேலையை ஒவ்வொரு படியாக", "முக்கிய முடிவுகளைக் கவனமாக", "பெரிய வேலைகளை நாளைக்கு வைத்து, இன்று ஓய்விலும் வழிபாட்டிலும்"])[tn];
    const text = `${A.open[k % 5]} ${A.tone[tn].replace("{a}", act)} ${A.close[(k + tn) % 5]}`.replace(/,\s*([;.])/g, "$1");
    return { head: A.head, sub: jb ? A.forJob(jb[L]) : "", text, ic: jb ? jb.ic : "🙏", good: jb ? jb.good[L] : "" };
  }

  root.JathagamForecast = { arul, JOBS, today, monthPlan, periodsOn, motivation, TXT, span, untilTxt, KURAL };
})(typeof self !== "undefined" ? self : this);
