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
    return {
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

  root.JathagamForecast = { today, monthPlan, periodsOn, motivation, TXT, span, untilTxt, KURAL };
})(typeof self !== "undefined" ? self : this);
