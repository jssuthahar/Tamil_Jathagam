/* Jothida Udhavi: a rule-based helper (no AI, no server). It asks for birth details, keeps them
 * only in this browser (localStorage), and answers "how is today", this month, a 12-month plan,
 * timing questions, and helps install the site as an app. MIT License. */
(function () {
  "use strict";
  const SCRIPT = document.currentScript;
  const BASE = new URL(".", SCRIPT ? SCRIPT.src : location.href);
  const ROOT = new URL("../", BASE);
  const PLACES = [["Chennai", 13.0827, 80.2707], ["Madurai", 9.9252, 78.1198], ["Coimbatore", 11.0168, 76.9558], ["Tiruchirappalli", 10.7905, 78.7047], ["Salem", 11.6643, 78.146], ["Tirunelveli", 8.7139, 77.7567], ["Thanjavur", 10.787, 79.1378], ["Pudukkottai", 10.3797, 78.8205], ["Vellore", 12.9165, 79.1325], ["Erode", 11.341, 77.7172], ["Tiruppur", 11.1085, 77.3411], ["Thoothukudi", 8.7642, 78.1348], ["Dindigul", 10.3673, 77.9803], ["Karur", 10.9601, 78.0766], ["Kanchipuram", 12.8342, 79.7036], ["Kumbakonam", 10.9617, 79.3881], ["Nagercoil", 8.1833, 77.4119], ["Kanyakumari", 8.0883, 77.5385], ["Sivakasi", 9.4533, 77.8024], ["Virudhunagar", 9.568, 77.9624], ["Ramanathapuram", 9.3639, 78.8395], ["Sivaganga", 9.8433, 78.4809], ["Karaikudi", 10.0735, 78.7732], ["Nagapattinam", 10.7672, 79.8449], ["Tiruvarur", 10.7661, 79.6344], ["Mayiladuthurai", 11.1018, 79.6521], ["Cuddalore", 11.748, 79.7714], ["Villupuram", 11.9401, 79.4861], ["Tiruvannamalai", 12.2253, 79.0747], ["Namakkal", 11.2189, 78.1674], ["Krishnagiri", 12.5186, 78.2137], ["Dharmapuri", 12.1211, 78.1582], ["Hosur", 12.7409, 77.8253], ["Ooty", 11.4102, 76.695], ["Theni", 10.0104, 77.4768], ["Perambalur", 11.232, 78.8806], ["Ariyalur", 11.1401, 79.0786], ["Puducherry", 11.9416, 79.8083], ["Kallakurichi", 11.7376, 78.9597], ["Tenkasi", 8.9594, 77.3152], ["Chengalpattu", 12.6819, 79.9888], ["Tiruvallur", 13.1231, 79.912], ["Ranipet", 12.9273, 79.3333], ["Tirupattur", 12.4955, 78.573], ["Bengaluru", 12.9716, 77.5946], ["Mumbai", 19.076, 72.8777], ["Delhi", 28.6139, 77.209], ["Hyderabad", 17.385, 78.4867], ["Kolkata", 22.5726, 88.3639], ["Thiruvananthapuram", 8.5241, 76.9366], ["Kochi", 9.9312, 76.2673], ["Mysuru", 12.2958, 76.6394], ["Tirupati", 13.6288, 79.4192], ["Pune", 18.5204, 73.8567], ["Colombo", 6.9271, 79.8612], ["Jaffna", 9.6615, 80.0255], ["Singapore", 1.3521, 103.8198], ["Kuala Lumpur", 3.139, 101.6869]];
  const ZONE8 = ["Singapore", "Kuala Lumpur"];
  const H = 36e5;
  const KEY = { prof: "tj-last", star: "tj-star", now: "tj-now", log: "tj-chat", lang: "tj-lang", onb: "tj-onb" };
  const SITE = "https://jssuthahar.github.io/Tamil_Jathagam/";
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} },
  };
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let lang = (window.TJLang && window.TJLang.get()) || (() => { try { return localStorage.getItem(KEY.lang); } catch (e) { return null; } })() || "ta";
  if (lang !== "en") lang = "ta";
  const L = () => lang;

  // ------------------------------------------------------------ load the calculators
  function load(src) { return new Promise((ok, no) => { const s = document.createElement("script"); s.src = new URL(src, BASE).href; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  async function ready() {
    if (!window.Astronomy) await load("astronomy.browser.min.js");
    if (!window.Jathagam) await load("jathagam.js");
    if (!window.JathagamPredict) await load("predict.js");
    if (!window.JathagamForecast) await load("forecast.js");
    return window.JathagamForecast;
  }

  // ------------------------------------------------------------ words
  const T = {
    ta: {
      title: "ஜோதிட உதவி", open: "ஜோதிட உதவி", close: "மூடு", send: "அனுப்பு", ph: "கேளுங்கள்: இன்று எப்படி? இந்த மாதம்? திருமணம் எப்போது?",
      hello: (n) => `வணக்கம்${n ? " " + n : ""}! 🙏 நான் உங்கள் ஜோதிட உதவியாளர். உங்கள் பிறப்பு விவரங்களைக் கொண்டு இன்றைய பலன், மாத பலன், 12 மாத திட்டம் சொல்வேன். எல்லாக் கணக்கும் உங்கள் கைபேசி/கணினியிலேயே நடக்கும்.`,
      privacy: "உங்கள் விவரங்கள் இந்த உலாவியில் மட்டும் சேமிக்கப்படும்; எங்கும் அனுப்பப்படாது. எப்போது வேண்டுமானாலும் \"விவரங்களை நீக்கு\" அழுத்தலாம்.",
      qName: "உங்கள் பெயர் என்ன?", qGender: "நீங்கள்?", male: "ஆண்", female: "பெண்",
      qDate: "பிறந்த தேதி? (உதா: 14/03/1998)", qTime: "பிறந்த நேரம்? (உதா: காலை 6:45 அல்லது 18:40)", qPlace: "பிறந்த ஊர்? பட்டியலில் தேர்வு செய்யுங்கள் அல்லது பெயரைத் தட்டச்சு செய்யுங்கள்.",
      qLatLon: "அட்சரேகை, தீர்க்கரேகை தாருங்கள் (உதா: 10.38, 78.82)", qNow: "இன்று நீங்கள் எந்த ஊரில் இருக்கிறீர்கள்? (நேரங்கள் அந்த ஊருக்குக் கணக்கிடப்படும்)",
      other: "வேறு ஊர் (அட்ச/தீர்க்க ரேகை)", ok: "சரி", choose: "தேர்வு",
      badDate: "தேதி புரியவில்லை. இப்படித் தாருங்கள்: 14/03/1998", badTime: "நேரம் புரியவில்லை. இப்படித் தாருங்கள்: காலை 6:45 அல்லது 18:40",
      badPlace: "இந்த ஊர் பட்டியலில் இல்லை. அருகிலுள்ள ஊரைத் தேர்வு செய்யுங்கள், அல்லது \"வேறு ஊர்\" தேர்வு செய்து ரேகைகளைத் தாருங்கள்.",
      badLL: "இப்படித் தாருங்கள்: 10.38, 78.82",
      saved: (p) => `நன்றி! சேமித்தேன்: ${p}.`,
      need: "இதற்கு உங்கள் பிறப்பு விவரம் தேவை. தொடங்கலாமா?",
      chips: { today: "இன்று எப்படி?", tomorrow: "நாளை?", month: "இந்த மாதம்", next: "அடுத்த மாதம்", year: "12 மாத திட்டம்", chart: "என் ஜாதகச் சுருக்கம்", marriage: "திருமணம் எப்போது?", career: "வேலை, தொழில்", money: "பணம்", place: "இப்போது இருக்கும் ஊர்", fresh: "புதிய நபர்", forget: "விவரங்களை நீக்கு", install: "📲 App ஆக நிறுவு", start: "தொடங்கு", calc: "முழு ஜாதகம்" },
      todayH: (n) => `${n ? n + ", " : ""}இன்று எப்படி?`, tomorrowH: (n) => `${n ? n + ", " : ""}நாளை எப்படி?`,
      tithi: "திதி", star: "நட்சத்திரம்", until: "வரை", rise: "சூரிய உதயம்", set: "அஸ்தமனம்", rahu: "ராகு காலம்", yama: "எமகண்டம்", kuli: "குளிகை", abhijit: "நல்ல நேரம் (அபிஜித்)",
      noAbhijit: "புதன் அன்று அபிஜித் தவிர்க்கப்படுகிறது", tara: "தாராபலம்", chandra: (h) => `சந்திரபலம்: ராசிக்கு ${h}ம் இடம்`,
      ashtama: "சந்திராஷ்டமம்", period: "நடப்பு காலம்", dasa: (d, b, a) => `${d} தசை, ${b} புக்தி${a ? ", " + a + " அந்தரம்" : ""}`, colour: "உகந்த நிறம்",
      from: (t, x) => `${t} முதல் ${x}`, kural: (n) => `திருக்குறள் ${n}`, at: (p) => `இடம்: ${p}`,
      monthH: (m) => `${m} பலன்`, support: "சாதகம்", care: "கவனம்", chances: "வாய்ப்புகள்", good: "நல்ல நாட்கள்", moves: "ராசி மாற்றங்கள்", focus: "முக்கிய துறைகள்", none: "இல்லை",
      moveTxt: (p, s, d) => `${p} → ${s} (${d})`, yearH: "அடுத்த 12 மாதங்கள்", more: "ஒரு மாதத்தைத் தொட்டால் விவரம்.",
      ov: (r, c) => `<b>${esc(r.lagna.ta)} லக்னம், ${esc(r.rasi.ta)} ராசி, ${esc(r.nakshatra.ta)} ${r.nakshatra.pada}ம் பாதம்.</b>${c}`,
      ovNow: (d, b, e) => ` இப்போது ${d} தசை, ${b} புக்தி (${e} வரை).`,
      ev: { marriage: "திருமண வாய்ப்புள்ள காலங்கள்", career: "தொழில் உயர்வுக்கான காலங்கள்", finance: "பண வரவுக்கு நல்ல காலங்கள்", property: "வீடு/வாகனம் வாங்க நல்ல காலங்கள்", children: "குழந்தை பாக்கியத்துக்கான காலங்கள்", travel: "வெளிநாடு/பயணத்துக்கான காலங்கள்", education: "கல்விக்கு நல்ல காலங்கள்" },
      evNone: "அடுத்த சில ஆண்டுகளில் இதற்குத் தனியாக வலுவான காலம் தெரியவில்லை. முழு ஜாதகத்தில் காலவரிசையைப் பாருங்கள்.",
      hint: "குறிப்பு: இவை வழிகாட்டல்கள் மட்டுமே; உறுதியான முன்கணிப்பு அல்ல.",
      unknown: "மன்னிக்கவும், அது புரியவில்லை. கீழே உள்ளவற்றில் ஒன்றைத் தேர்வு செய்யுங்கள், அல்லது \"இன்று\", \"இந்த மாதம்\", \"ஜூன் மாதம்\", \"திருமணம்\", \"வேலை\" போலக் கேளுங்கள்.",
      forgot: "உங்கள் விவரங்களையும் உரையாடலையும் இந்த உலாவியிலிருந்து நீக்கிவிட்டேன்.",
      thanks: "மகிழ்ச்சி! 🙏 பிடித்திருந்தால் ஒரு காபி வாங்கிக் கொடுத்து ஆதரியுங்கள் ☕ <a href=\"https://buymeacoffee.com/jssuthahar\" target=\"_blank\" rel=\"noopener\">buymeacoffee.com/jssuthahar</a>",
      installed: "இந்த app ஏற்கனவே நிறுவப்பட்டுள்ளது. 👍",
      iosHow: "iPhone/iPad: Safari-ல் பகிர் (Share) ⬆️ பொத்தானை அழுத்தி \"Add to Home Screen\" தேர்வு செய்யுங்கள்.",
      otherHow: "உலாவியின் மெனுவில் (⋮) \"Install app\" அல்லது \"Add to Home screen\" தேர்வு செய்யுங்கள். நிறுவிய பின் இணையம் இல்லாமலும் வேலை செய்யும்.",
      greetToday: "இன்றைய பலன் இதோ:", nowAt: (p) => `சரி, இனி நேரங்கள் ${p} ஊருக்கு.`, generalH: "இன்றைய பஞ்சாங்கம்",
      cta: "உங்கள் பிறப்பு விவரம் தந்தால், உங்களுக்கான இன்றைய பலன், மாத பலன் இங்கேயே வரும்.",
    },
    en: {
      title: "Jothida Udhavi", open: "Ask", close: "Close", send: "Send", ph: "Ask: how is today? this month? when is marriage?",
      hello: (n) => `Hello${n ? " " + n : ""}! 🙏 I'm your astrology helper. From your birth details I'll tell you how today looks, this month, and a 12-month plan. Everything is calculated on your own device.`,
      privacy: "Your details are saved only in this browser and are never sent anywhere. Tap \"Forget my details\" any time.",
      qName: "What is your name?", qGender: "You are", male: "Male", female: "Female",
      qDate: "Date of birth? (e.g. 14/03/1998)", qTime: "Time of birth? (e.g. 6:45 AM or 18:40)", qPlace: "Place of birth? Pick from the list or type the town.",
      qLatLon: "Give latitude, longitude (e.g. 10.38, 78.82)", qNow: "Which town are you in today? (times are calculated for it)",
      other: "Other place (latitude/longitude)", ok: "OK", choose: "Choose",
      badDate: "I couldn't read the date. Please write it like 14/03/1998", badTime: "I couldn't read the time. Please write it like 6:45 AM or 18:40",
      badPlace: "That town isn't in my list. Pick a nearby town, or choose \"Other place\" and give the coordinates.",
      badLL: "Please write it like: 10.38, 78.82",
      saved: (p) => `Thank you! Saved: ${p}.`,
      need: "I need your birth details for this. Shall we start?",
      chips: { today: "How is today?", tomorrow: "Tomorrow?", month: "This month", next: "Next month", year: "12-month plan", chart: "My chart summary", marriage: "When is marriage?", career: "Career", money: "Money", place: "Where I am now", fresh: "New person", forget: "Forget my details", install: "📲 Install app", start: "Start", calc: "Full jathagam" },
      todayH: (n) => `${n ? n + ", " : ""}how is today?`, tomorrowH: (n) => `${n ? n + ", " : ""}how is tomorrow?`,
      tithi: "Tithi", star: "Star", until: "until", rise: "Sunrise", set: "Sunset", rahu: "Rahu kalam", yama: "Yamagandam", kuli: "Kuligai", abhijit: "Good time (Abhijit)",
      noAbhijit: "Abhijit is skipped on Wednesday", tara: "Tarabalam", chandra: (h) => `Chandrabalam: Moon in ${h}th from your rasi`,
      ashtama: "Chandrashtamam", period: "Running period", dasa: (d, b, a) => `${d} dasa, ${b} bhukti${a ? ", " + a + " antara" : ""}`, colour: "Lucky colour",
      from: (t, x) => `from ${t}: ${x}`, kural: (n) => `Thirukkural ${n}`, at: (p) => `Place: ${p}`,
      monthH: (m) => `${m}`, support: "Supports", care: "Take care", chances: "Chances", good: "Good days", moves: "Sign changes", focus: "Focus", none: "none",
      moveTxt: (p, s, d) => `${p} → ${s} (${d})`, yearH: "The next 12 months", more: "Tap a month for details.",
      ov: (r, c) => `<b>Lagna ${esc(EN_R[r.lagna.sign])}, rasi ${esc(EN_R[r.rasi.sign])}, star ${esc(r.nakshatra.en)} pada ${r.nakshatra.pada}.</b>${c}`,
      ovNow: (d, b, e) => ` Now ${d} dasa, ${b} bhukti (until ${e}).`,
      ev: { marriage: "Periods with a marriage chance", career: "Periods for a career rise", finance: "Good periods for money", property: "Good periods for home/vehicle", children: "Periods for children", travel: "Periods for travel/abroad", education: "Good periods for studies" },
      evNone: "No especially strong period shows for this in the next few years. See the timeline in the full jathagam.",
      hint: "Note: this is guidance, not certainty.",
      unknown: "Sorry, I didn't get that. Pick one below, or ask like \"today\", \"this month\", \"June\", \"marriage\", \"career\".",
      forgot: "I've removed your details and this chat from this browser.",
      thanks: "Glad to help! 🙏 If you like it, buy the author a coffee ☕ <a href=\"https://buymeacoffee.com/jssuthahar\" target=\"_blank\" rel=\"noopener\">buymeacoffee.com/jssuthahar</a>",
      installed: "The app is already installed. 👍",
      iosHow: "iPhone/iPad: in Safari tap Share ⬆️ and choose \"Add to Home Screen\".",
      otherHow: "Open your browser menu (⋮) and choose \"Install app\" or \"Add to Home screen\". Once installed it works offline too.",
      greetToday: "Here is today for you:", nowAt: (p) => `OK, times are now for ${p}.`, generalH: "Today's panchangam",
      cta: "Give your birth details and your own day and month forecast appear right here.",
    },
  };
  const TITHI_EN = ["Prathama", "Dvitiya", "Tritiya", "Chaturthi", "Panchami", "Shashti", "Saptami", "Ashtami", "Navami", "Dashami", "Ekadashi", "Dvadashi", "Trayodashi", "Chaturdashi"];
  const tithiEn = (i) => (i === 14 ? "Pournami (full moon)" : i === 29 ? "Amavasai (new moon)" : `${i < 15 ? "Shukla" : "Krishna"} ${TITHI_EN[i % 15]}`);
  const EN_R = ["Mesham", "Rishabam", "Mithunam", "Kadagam", "Simmam", "Kanni", "Thulam", "Viruchigam", "Dhanusu", "Makaram", "Kumbam", "Meenam"];
  const t = () => T[L()];

  // ------------------------------------------------------------ profile
  const profile = () => store.get(KEY.prof) || store.get(KEY.star);
  function nowPlace() {
    const n = store.get(KEY.now); if (n) return n;
    const p = profile(); if (p && p.lat != null) return { name: placeName(p), lat: p.lat, lon: p.lon, tz: p.tz ?? 5.5 };
    return { name: "Chennai", lat: 13.0827, lon: 80.2707, tz: 5.5 };
  }
  function placeName(p) { const x = PLACES[p.place]; return x ? x[0] : p.placeName || `${p.lat}, ${p.lon}`; }
  function localDay(tz, plus = 0) { const n = new Date(Date.now() + tz * H + plus * 864e5); return { y: n.getUTCFullYear(), m: n.getUTCMonth() + 1, d: n.getUTCDate() }; }
  let chartCache = null;
  function chart() {
    const p = profile(); if (!p) return null;
    const k = JSON.stringify(p), J = window.Jathagam;
    if (!chartCache || chartCache.k !== k) chartCache = { k, r: p.lat == null
      ? { starOnly: true, nakshatra: { i: p.nak, ta: J.NAK_TA[p.nak], en: J.NAK_EN[p.nak], pada: "" }, rasi: { sign: p.rasi, ta: J.RASI_TA[p.rasi] }, dasa: { list: [], cur: {} } }
      : J.compute(Object.assign({}, p, { on: new Date() })) };
    return chartCache.r;
  }

  // ------------------------------------------------------------ renderers
  const PN = (p) => (L() === "en" ? p : window.Jathagam.PTA[p] || p);
  const GLYPH = { Sun: "☉", Moon: "☽", Mars: "♂", Mercury: "☿", Jupiter: "♃", Venus: "♀", Saturn: "♄", Rahu: "☊", Ketu: "☋" };
  const TONE_IC = ["🌟", "😊", "🙂", "🙏"];
  const tone = (i, month) => `<span class="tjc-tone t${i}">${TONE_IC[i]} ${esc((month ? window.JathagamForecast.TXT[L()].mtone : window.JathagamForecast.TXT[L()].tone)[i])}</span>`;
  const dmy = (iso) => { const [y, m, d] = iso.split("-").map(Number); return `${d} ${window.JathagamForecast.TXT[L()].monSh[m - 1]} ${y}`; };
  const dm = (iso) => { const [, m, d] = iso.split("-").map(Number); return `${d} ${window.JathagamForecast.TXT[L()].monSh[m - 1]}`; };
  const meter = (pct, cls) => `<div class="tjc-meter ${cls}" role="img" aria-label="${Math.round(pct)}%"><i style="width:${Math.max(6, Math.min(100, pct)).toFixed(0)}%"></i></div>`;
  const W = { ta: { score: "மதிப்பெண்", timing: "இன்றைய நேரங்கள்", avoid: "தவிர்க்க", good: "நல்லது", calendar: "மாத நாள்காட்டி", legendG: "நல்ல நாள்", legendA: "சந்திராஷ்டமம்", legendT: "இன்று", wk: ["ஞா", "தி", "செ", "பு", "வி", "வெ", "ச"], forYou: "உங்களுக்கு", planets: "கிரக நகர்வுகள்", tap: "விவரத்துக்கு மாதத்தைத் தொடுங்கள்" },
    en: { score: "Score", timing: "Today's timings", avoid: "Avoid", good: "Good", calendar: "Month at a glance", legendG: "Good day", legendA: "Chandrashtamam", legendT: "Today", wk: ["S", "M", "T", "W", "T", "F", "S"], forYou: "For you", planets: "Planet moves", tap: "Tap a month for details" } };
  const w = () => W[L()];

  function dayHTML(d, name, place, head) {
    const F = window.JathagamForecast, X = F.TXT[L()], x = t(), J = window.Jathagam, ww = w();
    const nakName = L() === "en" ? J.NAK_EN[d.nak] : J.NAK_TA[d.nak];
    const tithiName = L() === "en" ? tithiEn(d.tithi) : `${d.pan.paksha} ${d.pan.tithi}`;
    const upto = (u) => (L() === "en" ? `until ${F.untilTxt(u, "en")}` : `${F.untilTxt(u, "ta")} வரை`);
    const per = d.periods, mo = F.motivation({ y: +d.date.slice(0, 4), m: +d.date.slice(5, 7), d: +d.date.slice(8) }, d.tone, L());
    const personal = d.tone != null && d.tara != null;
    let h = `<div class="tjc-card tjc-day">`;
    h += `<div class="tjc-hero t${personal ? d.tone : 2}"><div class="tjc-date"><b>${+d.date.slice(8)}</b><span>${esc(X.monSh[+d.date.slice(5, 7) - 1])}</span></div>`
      + `<div class="tjc-hh"><div class="tjc-h">${esc(head)}</div><small>${esc(X.week[d.weekday])} • ${esc(d.pan.month)} ${d.pan.date} • 📍 ${esc(place)}</small>`
      + (personal ? `<div>${tone(d.tone)}</div>${meter(((d.score + 3) / 5) * 100, "t" + d.tone)}` : "") + `</div></div>`;
    if (personal) {
      h += `<div class="tjc-grid2">`
        + `<div class="tjc-tile ${d.taraGood ? "ok" : "warn"}"><span class="tjc-ic">⭐</span><b>${esc(X.tara[d.tara])}</b><p>${esc(X.taraTxt[d.tara])}</p>${d.taraNext ? `<small>${esc(x.from(F.untilTxt(d.taraNext.from, L()), X.tara[d.taraNext.tara]))}</small>` : ""}</div>`
        + `<div class="tjc-tile ${d.chandraGood ? "ok" : d.chandra === 8 ? "bad" : "warn"}"><span class="tjc-ic">🌙</span><b>${esc(x.chandra(d.chandra))}</b><p>${esc(X.chandra[d.chandra])}</p></div></div>`;
      if (d.ashtama.length) h += `<p class="tjc-alert">🌑 <b>${esc(x.ashtama)}:</b> ${esc(d.ashtama.map((a) => F.span(a[0], a[1], L())).join("; "))}</p>`;
    }
    h += `<div class="tjc-sec">⏰ ${esc(ww.timing)}</div><div class="tjc-times">`
      + `<div class="bad"><small>${esc(x.rahu)}</small><b>${d.rahu}</b></div><div class="bad"><small>${esc(x.yama)}</small><b>${d.yama}</b></div>`
      + `<div class="warn"><small>${esc(x.kuli)}</small><b>${d.kuli}</b></div><div class="ok"><small>${esc(x.abhijit)}</small><b>${d.abhijit || "—"}</b></div></div>`;
    h += `<div class="tjc-pills"><span>📿 ${esc(x.tithi)}: <b>${esc(tithiName)}</b>${d.tithiUntil ? ` <small>${esc(upto(d.tithiUntil))}</small>` : ""}</span>`
      + `<span>✨ ${esc(x.star)}: <b>${esc(nakName)}</b>${d.nakUntil ? ` <small>${esc(upto(d.nakUntil))}</small>` : ""}</span>`
      + `<span>🌅 ${d.sunrise} · 🌇 ${d.sunset}</span><span>🎨 ${esc(x.colour)}: <b>${esc(X.colour[d.dayLord])}</b></span>`
      + (per && per.dasa ? `<span>🪐 ${esc(x.dasa(PN(per.dasa), PN(per.bhukti), per.antara && PN(per.antara)))}</span>` : "") + `</div>`;
    h += `<blockquote class="tjc-kural"><span>${esc(mo.kural).replace("\n", "<br>")}</span><small>— ${esc(x.kural(mo.no))}</small><p>${esc(mo.meaning)}</p></blockquote>`;
    h += `<p class="tjc-tip">✨ ${esc(mo.tip)}</p>`;
    if (personal) {
      const X2 = X, lines = [`🌞 ${head} (${X.week[d.weekday]}, ${dmy(d.date)})`, `${TONE_IC[d.tone]} ${X.tone[d.tone]}`, `⭐ ${X2.tara[d.tara]}: ${X2.taraTxt[d.tara]}`,
        `🌙 ${X.chandra[d.chandra]}`, `⏰ ${x.rahu}: ${d.rahu} • ${x.yama}: ${d.yama}`, d.abhijit ? `✅ ${x.abhijit}: ${d.abhijit}` : "", "", `📖 ${mo.kural.replace("\n", " ")}`];
      h += shareBar(lines.filter((l) => l !== null).join("\n"));
    }
    h += `</div>`;
    return h;
  }

  function calendar(m) {
    const ww = w(), first = new Date(Date.UTC(m.y, m.m - 1, 1)).getUTCDay(), days = new Date(Date.UTC(m.y, m.m, 0)).getUTCDate();
    const np = nowPlace(), td = localDay(np.tz);
    const ash = new Set();
    for (const [a, b] of m.ashtama) for (let dd = 1; dd <= days; dd++) {
      const s = Date.UTC(m.y, m.m - 1, dd), e = s + 864e5, ov = Math.min(e, b.getTime()) - Math.max(s, a.getTime());
      if (ov > 3 * 36e5) ash.add(dd);
    }
    let h = `<div class="tjc-sec">📅 ${esc(ww.calendar)}</div><div class="tjc-cal">` + ww.wk.map((x) => `<b>${esc(x)}</b>`).join("");
    for (let i = 0; i < first; i++) h += "<span></span>";
    for (let dd = 1; dd <= days; dd++) {
      const c = [ash.has(dd) ? "a" : m.good.includes(dd) ? "g" : "", td.y === m.y && td.m === m.m && td.d === dd ? "now" : ""].join(" ");
      h += `<span class="${c}">${dd}</span>`;
    }
    return h + `</div><div class="tjc-legend"><span class="g">${esc(ww.legendG)}</span><span class="a">${esc(ww.legendA)}</span><span class="now">${esc(ww.legendT)}</span></div>`;
  }
  function monthHTML(m) {
    const F = window.JathagamForecast, X = F.TXT[L()], x = t(), p = m.periods, ww = w();
    let h = `<div class="tjc-card tjc-month"><div class="tjc-hero t${m.tone}"><div class="tjc-date mo"><b>${esc(X.monSh[m.m - 1])}</b><span>${m.y}</span></div>`
      + `<div class="tjc-hh"><div class="tjc-h">${esc(x.monthH(`${X.mon[m.m - 1]} ${m.y}`))}</div>`
      + (p.dasa ? `<small>🪐 ${esc(x.dasa(PN(p.dasa), PN(p.bhukti), p.antara && PN(p.antara)))}</small>` : "")
      + `<div>${tone(m.tone, true)}</div>${meter(((m.score + 3) / 6.5) * 100, "t" + m.tone)}</div></div>`;
    if (m.focus.length) h += `<div class="tjc-tags">🎯 ${m.focus.map((k) => `<span>${esc(X.area[k])}</span>`).join("")}</div>`;
    if (m.events.length) h += `<div class="tjc-tags ev">🌱 ${m.events.map((k) => `<span>${esc(X.ev[k])}</span>`).join("")}</div>`;
    h += `<div class="tjc-grid2">`;
    h += `<div class="tjc-tile ok"><span class="tjc-ic">👍</span><b>${esc(x.support)}</b>${m.support.length ? `<ul>${m.support.map(([k, n]) => `<li>${esc(X.support[k](n))}</li>`).join("")}</ul>` : `<p>—</p>`}</div>`;
    h += `<div class="tjc-tile warn"><span class="tjc-ic">⚠️</span><b>${esc(x.care)}</b>${m.care.length ? `<ul>${m.care.map((k) => `<li>${esc(X.care[k])}</li>`).join("")}</ul>` : `<p>—</p>`}</div></div>`;
    h += calendar(m);
    if (m.ashtama.length) h += `<p class="tjc-alert">🌑 <b>${esc(x.ashtama)}:</b> ${esc(m.ashtama.map((a) => F.span(a[0], a[1], L())).join("; "))}</p>`;
    if (m.moves.length) h += `<div class="tjc-sec">🔄 ${esc(ww.planets)}</div><ol class="tjc-tl">${m.moves.map((v) => `<li><time>${esc(dm(v.date))}</time><span class="gl">${GLYPH[v.planet]}</span> ${esc(PN(v.planet))} → <b>${esc(X.rasi[v.sign])}</b> <small>(${v.house})</small></li>`).join("")}</ol>`;
    h += shareBar([`📅 ${x.monthH(`${X.mon[m.m - 1]} ${m.y}`)}: ${TONE_IC[m.tone]} ${X.mtone[m.tone]}`, m.support.length ? `👍 ${m.support.map(([k, n]) => X.support[k](n)).join("; ")}` : "",
      m.care.length ? `⚠️ ${m.care.map((k) => X.care[k]).join("; ")}` : "", m.good.length ? `✅ ${x.good}: ${m.good.join(", ")}` : "",
      m.ashtama.length ? `🌑 ${x.ashtama}: ${m.ashtama.map((a) => F.span(a[0], a[1], L())).join("; ")}` : ""].filter(Boolean).join("\n"));
    return h + "</div>";
  }
  function shareBar(text) {
    const en = L() === "en", tail = en ? `\n\nSee your own day and month free 👉 ${SITE}?utm_source=whatsapp` : `\n\nஉங்கள் இன்றைய, மாத பலனை இலவசமாகப் பாருங்கள் 👉 ${SITE}?utm_source=whatsapp`;
    const full = text + tail;
    return `<div class="tjc-share"><a class="wa" href="https://wa.me/?text=${encodeURIComponent(full)}" target="_blank" rel="noopener">🟢 ${en ? "Share on WhatsApp" : "WhatsApp-ல் பகிர்"}</a><button type="button" class="sh" data-share="${esc(full)}">🔗 ${en ? "Share" : "பகிர்"}</button></div>`;
  }
  function yearHTML(plan) {
    const X = window.JathagamForecast.TXT[L()], x = t();
    const bars = plan.map((m, i) => {
      const pct = Math.max(8, Math.min(100, ((m.score + 3) / 6.5) * 100));
      return `<button type="button" class="tjc-yr t${m.tone}" data-month="${i}"><span class="mn">${esc(X.monSh[m.m - 1])}<small>${String(m.y).slice(2)}</small></span><span class="bar"><i style="width:${pct.toFixed(0)}%"></i></span><span class="lb">${TONE_IC[m.tone]} ${esc(X.mtone[m.tone])}</span></button>`;
    }).join("");
    return `<div class="tjc-card"><div class="tjc-h">📆 ${esc(x.yearH)}</div><div class="tjc-year">${bars}</div><p class="tjc-small">👆 ${esc(w().tap)}</p></div>`;
  }
  function overviewHTML(r) {
    const c = r.dasa.cur, x = t(), en = L() === "en";
    const tile = (ic, k, v) => `<div class="tjc-ov"><span>${ic}</span><small>${esc(k)}</small><b>${esc(v)}</b></div>`;
    let h = `<div class="tjc-card"><div class="tjc-ovs">${r.lagna ? tile("⬆️", en ? "Lagna" : "லக்னம்", en ? EN_R[r.lagna.sign] : r.lagna.ta) : ""}${tile("🌙", en ? "Rasi" : "ராசி", en ? EN_R[r.rasi.sign] : r.rasi.ta)}${tile("⭐", en ? "Star" : "நட்சத்திரம்", `${en ? r.nakshatra.en : r.nakshatra.ta} ${r.nakshatra.pada}`)}</div>`;
    if (c.dasa) h += `<p class="tjc-small">🪐 ${esc(x.ovNow(PN(c.dasa.lord), PN(c.bhukti.lord), dmy(c.bhukti.end)).trim())}</p>`;
    return h + "</div>";
  }
  function eventsHTML(r, key) {
    const x = t();
    const tl = window.JathagamPredict.build(r, new Date(), 0, 12).filter((p) => p.when !== "past");
    const hits = tl.filter((p) => (key === "finance" ? p.areas.finance > 1.5 && p.tone <= 1 : p.events.includes(key))).slice(0, 3);
    if (!hits.length) return `<p>${esc(x.evNone)}</p>`;
    return `<div class="tjc-card"><div class="tjc-h">🌱 ${esc(x.ev[key])}</div><ol class="tjc-tl">${hits.map((p) => `<li><time>${esc(dmy(p.start))}<br>– ${esc(dmy(p.end))}</time><span>${esc(x.dasa(PN(p.D), PN(p.B)))}<br>${tone(p.tone, true)}</span></li>`).join("")}</ol><p class="tjc-small">${esc(x.hint)}</p></div>`;
  }

  // ------------------------------------------------------------ chat UI
  let ui = null, step = null, draft = {}, lastPlan = null, uid = 0;
  const CSS = `
.tjc-fab{position:fixed;right:16px;bottom:16px;z-index:9998;display:flex;align-items:center;gap:8px;min-height:54px;padding:0 20px 0 14px;border-radius:28px;border:2px solid #ffd76a;background:linear-gradient(135deg,#c0183a,#7a0d1f);color:#fff;font-weight:700;font-size:16px;font-family:inherit;box-shadow:0 8px 22px rgba(90,0,20,.4);cursor:pointer}
.tjc-fab .av{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:#f4b400;font-size:19px}
@media(prefers-reduced-motion:no-preference){.tjc-fab .av{animation:tjcGlow 2.4s ease-in-out infinite}@keyframes tjcGlow{50%{box-shadow:0 0 0 7px rgba(244,180,0,.25)}}}
.tjc-fab:focus-visible,.tjc button:focus-visible,.tjc input:focus-visible,.tjc select:focus-visible,#tj-today button:focus-visible{outline:3px solid #f4b400;outline-offset:2px}
.tjc{position:fixed;right:16px;bottom:16px;z-index:9999;width:min(430px,calc(100vw - 24px));height:min(720px,calc(100vh - 32px));display:none;flex-direction:column;background:#fffdf5;color:#1d1013;border-radius:20px;box-shadow:0 20px 60px rgba(60,0,10,.4),0 0 0 2px #a3122a;overflow:hidden;font-size:15px;line-height:1.5}
.tjc.on{display:flex}
@media(prefers-reduced-motion:no-preference){.tjc.on{animation:tjcUp .22s ease-out}@keyframes tjcUp{from{opacity:0;transform:translateY(16px) scale(.98)}}}
.tjc-top{display:flex;align-items:center;gap:10px;padding:12px 14px;background:linear-gradient(135deg,#a3122a,#6e0b1c);color:#fff}
.tjc-top .av{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:#f4b400;font-size:22px;flex:none;box-shadow:inset 0 -3px 0 rgba(0,0,0,.12)}
.tjc-top .nm{flex:1;min-width:0}.tjc-top .nm b{display:block;font-size:17px}.tjc-top .nm small{display:block;font-size:12px;color:#ffe3a0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tjc-top button{min-height:36px;padding:0 12px;border-radius:18px;border:1px solid rgba(255,215,106,.8);background:rgba(255,255,255,.08);color:#fff;font:inherit;font-size:14px;cursor:pointer}
.tjc-log{flex:1;overflow-y:auto;padding:14px 12px;display:flex;flex-direction:column;gap:12px;background:#fff8dc radial-gradient(circle at 20px 20px,rgba(163,18,42,.05) 2px,transparent 3px) 0 0/28px 28px}
.tjc-m{max-width:94%;padding:9px 13px;border-radius:16px;word-wrap:break-word}
@media(prefers-reduced-motion:no-preference){.tjc-m{animation:tjcIn .25s ease-out}@keyframes tjcIn{from{opacity:0;transform:translateY(6px)}}}
.tjc-m.bot{align-self:flex-start;background:#fff;border:1px solid #f0e0b8;border-top-left-radius:4px;box-shadow:0 2px 6px rgba(120,60,0,.06)}
.tjc-m.bot:has(.tjc-card){width:94%}
.tjc-m.me{align-self:flex-end;background:linear-gradient(135deg,#b8163a,#8a0f24);color:#fff;border-top-right-radius:4px}
.tjc-m p{margin:4px 0}
.tjc-typing{align-self:flex-start;display:flex;gap:4px;padding:12px 14px;background:#fff;border:1px solid #f0e0b8;border-radius:16px;border-top-left-radius:4px}
.tjc-typing i{width:7px;height:7px;border-radius:50%;background:#c9a96a;animation:tjcDot 1s infinite}.tjc-typing i:nth-child(2){animation-delay:.15s}.tjc-typing i:nth-child(3){animation-delay:.3s}
@keyframes tjcDot{50%{transform:translateY(-4px);background:#a3122a}}
.tjc-chips{display:flex;gap:6px;overflow-x:auto;padding:8px 10px;border-top:1px solid #f0e0b8;background:#fffdf5;scrollbar-width:thin}
.tjc-chips button,.tjc-w button{flex:none;min-height:38px;padding:0 14px;border-radius:19px;border:1.5px solid #e4c98a;background:#fff;color:#7a0d1f;font-weight:600;font-size:14px;font-family:inherit;cursor:pointer;white-space:nowrap;box-shadow:0 1px 0 #f0e0b8}
.tjc-chips button:hover,.tjc-w button:hover{background:#fff4cc;border-color:#a3122a}
.tjc-in{display:flex;gap:6px;padding:8px 10px 12px;background:#fffdf5}
.tjc-in input{flex:1;min-width:0;min-height:46px;padding:0 16px;border:1.5px solid #e4c98a;border-radius:23px;font:inherit;background:#fff}
.tjc-in button{min-width:46px;min-height:46px;padding:0 16px;border-radius:23px;border:0;background:linear-gradient(135deg,#c0183a,#7a0d1f);color:#fff;font-weight:700;font-size:15px;font-family:inherit;cursor:pointer}
.tjc-w{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.tjc-w input,.tjc-w select{min-height:40px;padding:0 8px;border:1.5px solid #e4c98a;border-radius:10px;font:inherit;background:#fff;max-width:100%}
.tjc-card{display:block}
.tjc-h{font-weight:800;color:#7a0d1f;font-size:16px;line-height:1.3}
.tjc-hero{display:flex;gap:12px;align-items:center;margin:-9px -13px 10px;padding:12px 13px;border-radius:16px 16px 0 0;border-top-left-radius:4px;background:linear-gradient(135deg,#fff4cc,#ffe8a3)}
.tjc-hero.t0{background:linear-gradient(135deg,#e6f6ea,#c9ecd2)}.tjc-hero.t1{background:linear-gradient(135deg,#eef8e6,#d7efc4)}.tjc-hero.t3{background:linear-gradient(135deg,#fdecee,#f8d3d8)}
.tjc-date{flex:none;display:grid;place-items:center;width:58px;height:62px;border-radius:12px;background:#fff;box-shadow:0 2px 0 #a3122a,0 0 0 1.5px #a3122a;line-height:1.05;text-align:center}
.tjc-date b{font:800 22px/1 Catamaran,sans-serif;color:#a3122a}.tjc-date.mo b{font-size:15px;line-height:1.2;padding:0 2px}.tjc-date span{font-size:12px;color:#6b5a5d}
.tjc-hh{flex:1;min-width:0;display:grid;gap:3px}.tjc-hh small{color:#5b4a4d;font-size:12.5px}
.tjc-tone{display:inline-block;font-size:13px;font-weight:700;padding:1px 10px;border-radius:12px;background:#fff;border:1px solid currentColor}
.t0 .tjc-tone,.tjc-tone.t0{color:#137333}.tjc-tone.t1{color:#2e7d32}.tjc-tone.t2{color:#9a6a00}.tjc-tone.t3{color:#a3122a}
.tjc-meter{height:7px;border-radius:4px;background:rgba(0,0,0,.08);overflow:hidden}.tjc-meter i{display:block;height:100%;border-radius:4px;background:#d9a400}
.tjc-meter.t0 i{background:linear-gradient(90deg,#7cc48d,#137333)}.tjc-meter.t1 i{background:linear-gradient(90deg,#a7d78a,#2e7d32)}.tjc-meter.t2 i{background:linear-gradient(90deg,#f4d27a,#c98a00)}.tjc-meter.t3 i{background:linear-gradient(90deg,#f2a3ad,#a3122a)}
.tjc-grid2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}
.tjc-tile{position:relative;padding:8px 10px 8px 10px;border-radius:12px;background:#fffaf0;border:1px solid #f0e0b8;font-size:13.5px}
.tjc-tile b{display:block;font-size:13.5px;line-height:1.3;padding-right:20px}.tjc-tile p{margin:3px 0 0}.tjc-tile small{color:#6b5a5d}
.tjc-tile ul{margin:4px 0 0;padding-left:16px}.tjc-tile li{margin:2px 0}
.tjc-tile .tjc-ic{position:absolute;right:8px;top:6px;font-size:15px}
.tjc-tile.ok{background:#f1faf3;border-color:#bfe3c8}.tjc-tile.warn{background:#fff8e6;border-color:#f1d999}.tjc-tile.bad{background:#fdecee;border-color:#f2b8c0}
.tjc-alert{background:#fdecee;border:1px solid #f2b8c0;border-radius:10px;padding:6px 10px;font-size:13.5px}
.tjc-sec{margin:12px 0 6px;font-weight:800;font-size:13px;letter-spacing:.02em;color:#7a0d1f;text-transform:uppercase}
.tjc-times{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.tjc-times div{padding:6px 4px;border-radius:10px;text-align:center;background:#fffaf0;border:1px solid #f0e0b8}
.tjc-times small{display:block;font-size:11.5px;color:#6b5a5d;line-height:1.2;min-height:2.4em}.tjc-times b{display:block;font-size:12.5px;font-variant-numeric:tabular-nums}
.tjc-times .bad{background:#fdecee;border-color:#f2b8c0}.tjc-times .warn{background:#fff8e6;border-color:#f1d999}.tjc-times .ok{background:#f1faf3;border-color:#bfe3c8}
.tjc-pills{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.tjc-pills span{padding:4px 10px;border-radius:14px;background:#fff4cc;font-size:13px}.tjc-pills small{color:#6b5a5d}
.tjc-tags{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0}.tjc-tags span{padding:2px 10px;border-radius:12px;background:#fff4cc;border:1px solid #f1d999;font-size:13px;font-weight:600}
.tjc-tags.ev span{background:#e9f5ff;border-color:#b9d8f2;color:#0b4f8a}
.tjc-cal{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;text-align:center;font-size:12.5px}
.tjc-cal b{font-size:11px;color:#6b5a5d}.tjc-cal span{display:grid;place-items:center;aspect-ratio:1/1;border-radius:8px;background:#fffaf0;font-variant-numeric:tabular-nums}
.tjc-cal span:empty{background:none}.tjc-cal .g{background:#c9ecd2;color:#0d5a26;font-weight:700}.tjc-cal .a{background:#f8d3d8;color:#8a0f24;font-weight:700}
.tjc-cal .now{box-shadow:0 0 0 2px #a3122a}
.tjc-legend{display:flex;gap:10px;flex-wrap:wrap;margin-top:6px;font-size:12px;color:#5b4a4d}.tjc-legend span::before{content:"";display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:4px;vertical-align:-1px}
.tjc-legend .g::before{background:#c9ecd2}.tjc-legend .a::before{background:#f8d3d8}.tjc-legend .now::before{box-shadow:inset 0 0 0 2px #a3122a}
.tjc-tl{list-style:none;margin:4px 0 0;padding:0 0 0 12px;border-left:2px dashed #e4c98a}
.tjc-tl li{position:relative;display:flex;gap:8px;align-items:baseline;padding:4px 0;font-size:13.5px}
.tjc-tl li::before{content:"";position:absolute;left:-18px;top:10px;width:10px;height:10px;border-radius:50%;background:#f4b400;border:2px solid #fff;box-shadow:0 0 0 1px #c9a96a}
.tjc-tl time{flex:none;min-width:52px;font-weight:700;color:#7a0d1f;font-size:12.5px}.tjc-tl .gl{font-size:15px;color:#a3122a}.tjc-tl small{color:#6b5a5d}
.tjc-year{display:grid;gap:5px;margin-top:6px}
.tjc-yr{display:grid;grid-template-columns:70px 1fr 9.8em;gap:8px;align-items:center;width:100%;min-height:36px;padding:4px 8px;border-radius:10px;border:1px solid #f0e0b8;background:#fffaf0;font:inherit;font-size:13px;color:inherit;text-align:left;cursor:pointer}
.tjc-yr:hover{border-color:#a3122a;background:#fff4cc}
.tjc-yr .mn{font-weight:700;color:#7a0d1f;white-space:nowrap}.tjc-yr .mn small{font-weight:400;color:#6b5a5d;margin-left:2px}
.tjc-yr .bar{height:9px;border-radius:5px;background:rgba(0,0,0,.07);overflow:hidden}.tjc-yr .bar i{display:block;height:100%;border-radius:5px}
.tjc-yr.t0 .bar i{background:#137333}.tjc-yr.t1 .bar i{background:#5aa864}.tjc-yr.t2 .bar i{background:#e0a800}.tjc-yr.t3 .bar i{background:#c0183a}
.tjc-yr .lb{font-size:12px;color:#5b4a4d;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tjc-ovs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.tjc-ov{display:grid;justify-items:center;padding:8px 4px;border-radius:12px;background:linear-gradient(180deg,#fff4cc,#fffaf0);border:1px solid #f1d999;text-align:center}
.tjc-ov span{font-size:18px}.tjc-ov small{font-size:11.5px;color:#6b5a5d}.tjc-ov b{font-size:14px;color:#7a0d1f;line-height:1.25}
.tjc-kural{margin:12px 0 4px;padding:10px 12px 10px 14px;border-left:4px solid #f4b400;background:linear-gradient(135deg,#fff4cc,#fffaf0);border-radius:0 12px 12px 0}
.tjc-kural span{display:block;font-weight:700;color:#7a0d1f;line-height:1.55}.tjc-kural small{color:#6b5a5d}.tjc-kural p{margin:4px 0 0;font-size:14px}
.tjc-tip{font-weight:600;margin-top:8px!important}.tjc-small{font-size:13px;color:#6b5a5d}
.tjc-link{border:0;background:none;color:#a3122a;font-weight:700;font-size:14px;font-family:inherit;text-decoration:underline;cursor:pointer;padding:4px 0;min-height:32px}
.tjc ul{margin:4px 0;padding-left:20px}
#tj-today .tjc-hero{margin:-16px -18px 12px;border-radius:10px 10px 0 0}
.tjc-share{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.tjc-share a,.tjc-share button{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 14px;border-radius:20px;font-weight:700;font-size:14px;font-family:inherit;text-decoration:none;cursor:pointer}
.tjc-share .wa{background:#25d366;color:#05371b;border:0}.tjc-share .sh{background:#fff;color:#7a0d1f;border:1.5px solid #e4c98a}
#tj-rasi12{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,200px),1fr));gap:12px}
#tj-rasi12 .rz{position:relative;display:grid;text-decoration:none;gap:4px;justify-items:start;text-align:left;padding:14px 14px 12px;border-radius:16px;border:1.5px solid #f0e0b8;background:#fffdf5;color:#1d1013;font:inherit;cursor:pointer;transition:transform .15s,box-shadow .15s}
#tj-rasi12 .rz:hover,#tj-rasi12 .rz:focus-visible{transform:translateY(-2px);box-shadow:0 10px 24px rgba(122,13,31,.14);border-color:#a3122a;outline:none}
#tj-rasi12 .rz .zs{position:absolute;right:12px;top:8px;font-size:30px;color:#a3122a;opacity:.85}
#tj-rasi12 .rz b{font:800 18px/1.2 Catamaran,"Noto Sans Tamil",sans-serif;color:#7a0d1f}
#tj-rasi12 .rz small{font-size:13px;color:#5b4a4d;line-height:1.4}
#tj-rasi12 .rz em{font-style:normal;font-size:11.5px;font-weight:700;color:#fff;background:#a3122a;padding:1px 8px;border-radius:8px}
#tj-rasi12 .rz.mine{border-color:#a3122a;box-shadow:0 0 0 2px #f4b400}
#tj-rasi12 .rz.t0{background:linear-gradient(160deg,#eaf7ee,#fffdf5 60%)}#tj-rasi12 .rz.t3{background:linear-gradient(160deg,#fdecee,#fffdf5 60%)}
@media(max-width:560px){.tjc{right:0;bottom:0;width:100vw;height:100dvh;border-radius:0;box-shadow:none}.tjc-fab{right:12px;bottom:12px}.tjc-times{grid-template-columns:repeat(2,1fr)}}
@media(max-width:380px){.tjc-grid2{grid-template-columns:1fr}}
@media print{.tjc,.tjc-fab{display:none!important}}
`;
  function build() {
    if (ui) return ui;
    const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    const fab = document.createElement("button");
    fab.type = "button"; fab.className = "tjc-fab"; fab.setAttribute("aria-haspopup", "dialog");
    const box = document.createElement("div");
    box.className = "tjc"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "false");
    box.innerHTML = `<div class="tjc-top"><span class="av" aria-hidden="true">🪔</span><div class="nm"><b></b><small></small></div><button type="button" class="tjc-lang"></button><button type="button" class="tjc-x"></button></div>
<div class="tjc-log" aria-live="polite"></div><div class="tjc-chips"></div>
<form class="tjc-in"><input type="text" autocomplete="off" enterkeyhint="send"><button type="submit"></button></form>`;
    document.body.appendChild(fab); document.body.appendChild(box);
    ui = { fab, box, log: box.querySelector(".tjc-log"), chips: box.querySelector(".tjc-chips"), input: box.querySelector("input"), form: box.querySelector("form") };
    fab.addEventListener("click", () => open());
    box.querySelector(".tjc-x").addEventListener("click", close);
    box.querySelector(".tjc-lang").addEventListener("click", () => setLang(L() === "en" ? "ta" : "en"));
    box.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    ui.form.addEventListener("submit", (e) => { e.preventDefault(); const v = ui.input.value.trim(); if (!v) return; ui.input.value = ""; me(v); handle(v); });
    ui.log.addEventListener("click", (e) => {
      const b = e.target.closest("[data-month]"); if (b && lastPlan) { const m = lastPlan[+b.dataset.month]; me(b.textContent); bot(monthHTML(m)); }
    });
    labels();
    return ui;
  }
  function labels() {
    if (!ui) return;
    const x = t();
    ui.fab.innerHTML = `<span class="av" aria-hidden="true">🪔</span> ${esc(x.open)}`;
    ui.box.setAttribute("aria-label", x.title);
    ui.box.querySelector(".tjc-top .nm b").textContent = x.title;
    ui.box.querySelector(".tjc-top .nm small").textContent = L() === "en" ? "No AI • runs on your device • free" : "AI இல்லை • உங்கள் கைபேசியிலேயே • இலவசம்";
    ui.box.querySelector(".tjc-lang").textContent = L() === "en" ? "தமிழ்" : "English";
    ui.box.querySelector(".tjc-x").textContent = x.close;
    ui.input.placeholder = x.ph; ui.form.querySelector("button").textContent = x.send;
    if (!step) chips();
  }
  function setLang(l) {
    lang = l === "en" ? "en" : "ta";
    if (window.TJLang) window.TJLang.set(lang); else { try { localStorage.setItem(KEY.lang, lang); } catch (e) {} }
    labels(); renderHome(); navRefresh(); renderRasiPage(); renderPanchangam();
    const lb = document.getElementById("lang"); if (lb && !window.TJLang) lb.textContent = lang === "en" ? "தமிழ்" : "English";
  }
  document.addEventListener("tj-lang", (e) => { if (e.detail && e.detail !== lang) { lang = e.detail; labels(); renderHome(); navRefresh(); renderRasiPage(); renderPanchangam(); } });

  function save() {
    const items = [...ui.log.querySelectorAll(".tjc-m")].slice(-40).map((n) => ({ c: n.classList.contains("me") ? "me" : "bot", h: n.dataset.keep || n.innerHTML }));
    store.set(KEY.log, { day: new Date().toISOString().slice(0, 10), items });
  }
  function add(cls, html, widget) {
    const n = document.createElement("div");
    n.className = "tjc-m " + cls; n.innerHTML = html + (widget || "");
    if (widget) n.dataset.keep = html;
    ui.log.appendChild(n); ui.log.scrollTop = ui.log.scrollHeight;
    save(); return n;
  }
  const bot = (h, w) => add("bot", h, w);
  const me = (txt) => add("me", esc(txt));

  function chips(list) {
    if (!ui) return;
    const c = t().chips, has = !!profile();
    list = list || (has ? ["today", "month", "year", "tomorrow", "next", "marriage", "career", "money", "chart", "place", "install", "fresh", "forget"] : ["start", "install", "calc"]);
    if (isStandalone()) list = list.filter((k) => k !== "install");
    ui.chips.innerHTML = list.map((k) => `<button type="button" data-k="${k}">${esc(c[k])}</button>`).join("");
    ui.chips.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { me(b.textContent); intent(b.dataset.k); }));
  }

  async function open(ask) {
    build(); await ready();
    ui.box.classList.add("on"); ui.fab.style.display = "none"; ui.fab.setAttribute("aria-expanded", "true");
    if (!ui.log.children.length) {
      const old = store.get(KEY.log), today = new Date().toISOString().slice(0, 10), p = profile();
      const had = old && old.items && old.items.length;
      if (had) old.items.forEach((m) => add(m.c, m.h));
      else bot(`<p>${esc(t().hello(p && p.name))}</p><p class="tjc-small">${esc(t().privacy)}</p>`);
      if (!ask) {
        if (!p) { if (!had) startDetails(); }
        else if (!had || old.day !== today) { if (had) bot(`<p>${esc(t().hello(p.name))}</p>`); bot(`<p>${esc(t().greetToday)}</p>`); intent("today"); }
      }
    }
    if (!step) chips();
    if (ask) { me(t().chips[ask] || ask); intent(ask); }
    setTimeout(() => ui.input.focus(), 50);
  }
  function close() { if (!ui) return; ui.box.classList.remove("on"); ui.fab.style.display = ""; ui.fab.setAttribute("aria-expanded", "false"); ui.fab.focus(); }

  // ------------------------------------------------------------ asking for details
  function startDetails() { draft = {}; ask("name"); }
  function ask(s) {
    step = s; const x = t(), id = "tjc" + ++uid;
    if (s === "name") { bot(`<p>${esc(x.qName)}</p>`); chips([]); }
    if (s === "gender") { bot(`<p>${esc(x.qGender)}</p>`, `<div class="tjc-w"><button type="button" data-g="M">${esc(x.male)}</button><button type="button" data-g="F">${esc(x.female)}</button></div>`); wire((b) => answer(b.textContent, b.dataset.g), "[data-g]"); }
    if (s === "date") { bot(`<p>${esc(x.qDate)}</p>`, `<div class="tjc-w"><input type="date" id="${id}" min="1900-01-01" max="2100-12-31"><button type="button" data-ok>${esc(x.ok)}</button></div>`); wireInput(id); }
    if (s === "time") { bot(`<p>${esc(x.qTime)}</p>`, `<div class="tjc-w"><input type="time" id="${id}"><button type="button" data-ok>${esc(x.ok)}</button></div>`); wireInput(id); }
    if (s === "place" || s === "now") {
      const opts = PLACES.map((p, i) => `<option value="${i}">${esc(p[0])}</option>`).join("") + `<option value="x">${esc(x.other)}</option>`;
      bot(`<p>${esc(s === "now" ? x.qNow : x.qPlace)}</p>`, `<div class="tjc-w"><select id="${id}">${opts}</select><button type="button" data-ok>${esc(x.choose)}</button></div>`);
      const n = ui.log.lastElementChild;
      n.querySelector("[data-ok]").addEventListener("click", () => { const v = n.querySelector("select").value; answer(v === "x" ? x.other : PLACES[v][0], v); });
      chips([]);
    }
    if (s === "latlon" || s === "nowlatlon") { bot(`<p>${esc(x.qLatLon)}</p>`); chips([]); }
  }
  function wire(fn, sel) { const n = ui.log.lastElementChild; n.querySelectorAll(sel).forEach((b) => b.addEventListener("click", () => fn(b))); chips([]); }
  function wireInput(id) {
    const n = ui.log.lastElementChild, inp = n.querySelector("#" + id);
    n.querySelector("[data-ok]").addEventListener("click", () => { if (inp.value) answer(inp.value, inp.value); });
    chips([]);
  }
  function answer(shown, value) { me(shown); handleStep(value); }

  function parseDate(s) {
    s = s.trim(); let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/), y, mo, d;
    if (m) [y, mo, d] = [+m[1], +m[2], +m[3]];
    else if ((m = s.match(/^(\d{1,2})[\/.\- ](\d{1,2})[\/.\- ](\d{4})$/))) [d, mo, y] = [+m[1], +m[2], +m[3]];
    else return null;
    const t0 = new Date(Date.UTC(y, mo - 1, d));
    if (t0.getUTCMonth() !== mo - 1 || y < 1900 || y > 2100) return null;
    return { y, m: mo, d };
  }
  function parseTime(s) {
    s = s.trim().toLowerCase();
    const pm = /(pm|p\.m|மாலை|இரவு|மதியம்|evening|night)/.test(s), am = /(am|a\.m|காலை|அதிகாலை|morning)/.test(s);
    const m = s.match(/(\d{1,2})[:.](\d{2})/) || s.match(/(\d{1,2})\s*(?:am|pm|மணி)/);
    if (!m) return null;
    let hh = +m[1]; const mm = m[2] && /^\d{2}$/.test(m[2]) ? +m[2] : 0;
    if (hh > 23 || mm > 59) return null;
    if (pm && hh < 12) hh += 12; if (am && hh === 12) hh = 0;
    return { hh, mm };
  }
  function findPlace(s) {
    const q = s.trim().toLowerCase(); if (!q) return -1;
    let i = PLACES.findIndex((p) => p[0].toLowerCase() === q);
    if (i < 0) i = PLACES.findIndex((p) => p[0].toLowerCase().startsWith(q) || q.startsWith(p[0].toLowerCase()));
    if (i < 0) i = PLACES.findIndex((p) => p[0].toLowerCase().includes(q));
    return i;
  }
  function handleStep(v) {
    const x = t();
    if (step === "name") { draft.name = /^(-|skip)$/i.test(v) ? "" : v.slice(0, 60); return ask("gender"); }
    if (step === "gender") {
      const g = /^(M|ஆண்|male|man|boy|m)$/i.test(v) ? "M" : /^(F|பெண்|female|woman|girl|f)$/i.test(v) ? "F" : null;
      if (!g) return ask("gender"); draft.gender = g; return ask("date");
    }
    if (step === "date") { const d = parseDate(v); if (!d) { bot(`<p>${esc(x.badDate)}</p>`); return ask("date"); } Object.assign(draft, d); return ask("time"); }
    if (step === "time") { const tm = parseTime(v); if (!tm) { bot(`<p>${esc(x.badTime)}</p>`); return ask("time"); } Object.assign(draft, tm); return ask("place"); }
    if (step === "place" || step === "now") {
      const i = v === "x" ? "x" : /^\d+$/.test(v) && PLACES[+v] ? +v : findPlace(v);
      if (i === "x") return ask(step === "now" ? "nowlatlon" : "latlon");
      if (i < 0) { bot(`<p>${esc(x.badPlace)}</p>`); return ask(step); }
      const p = PLACES[i], tz = ZONE8.includes(p[0]) ? 8 : 5.5;
      if (step === "now") { store.set(KEY.now, { name: p[0], lat: p[1], lon: p[2], tz }); step = null; bot(`<p>${esc(x.nowAt(p[0]))}</p>`); return intent("today"); }
      Object.assign(draft, { place: String(i), lat: p[1], lon: p[2], tz });
      return finish();
    }
    if (step === "latlon" || step === "nowlatlon") {
      const m = v.match(/(-?\d+(?:\.\d+)?)\s*[, ]\s*(-?\d+(?:\.\d+)?)/);
      if (!m || Math.abs(+m[1]) > 66 || Math.abs(+m[2]) > 180) { bot(`<p>${esc(x.badLL)}</p>`); return; }
      if (step === "nowlatlon") { store.set(KEY.now, { name: `${m[1]}, ${m[2]}`, lat: +m[1], lon: +m[2], tz: 5.5 }); step = null; bot(`<p>${esc(x.nowAt(`${m[1]}, ${m[2]}`))}</p>`); return intent("today"); }
      Object.assign(draft, { place: "x", lat: +m[1], lon: +m[2], tz: 5.5, placeName: `${m[1]}, ${m[2]}` });
      return finish();
    }
  }
  function finish() {
    step = null;
    const p = { name: draft.name || "", gender: draft.gender || "F", y: draft.y, m: draft.m, d: draft.d, hh: draft.hh, mm: draft.mm, place: draft.place, lat: draft.lat, lon: draft.lon, tz: draft.tz, placeName: draft.placeName };
    store.set(KEY.prof, p); store.del(KEY.star); store.del(KEY.now); chartCache = null; navRefresh();
    const when = `${p.d}/${p.m}/${p.y}, ${String(p.hh).padStart(2, "0")}:${String(p.mm).padStart(2, "0")}, ${placeName(p)}`;
    bot(`<p>${esc(t().saved(when))}</p>`);
    bot(overviewHTML(chart()));
    intent("today"); renderHome();
  }

  // ------------------------------------------------------------ intents
  const KW = [
    ["forget", /(நீக்கு|மறந்து|அழி|forget|delete|clear)/i], ["install", /(install|app\b|செயலி|நிறுவ)/i],
    ["fresh", /(புதிய நபர்|மாற்ற|new person|change details|another)/i], ["place", /(இருக்கும் ஊர்|இப்போது.*ஊர்|where i am|location|my place|current place)/i],
    ["thanks", /(நன்றி|thank)/i], ["tomorrow", /(நாளை|tomorrow)/i], ["next", /(அடுத்த மாத|next month)/i],
    ["year", /(12|வருட|ஆண்டு|year|plan|திட்ட)/i], ["month", /(இந்த மாத|this month|^மாத|month|மாதம்)/i],
    ["today", /(இன்று|இன்றைக்கு|today|my day|ராகு|rahu|நல்ல நேரம்|good time)/i],
    ["marriage", /(திருமண|கல்யாண|marriage|wedding|marry)/i], ["career", /(வேலை|தொழில்|career|job|business|promotion)/i],
    ["money", /(பணம்|வருமான|money|finance|wealth|income)/i], ["property", /(வீடு|வாகன|சொத்து|house|property|vehicle|car)/i],
    ["children", /(குழந்தை|child|baby)/i], ["travel", /(வெளிநாடு|பயண|abroad|travel|foreign)/i], ["education", /(படிப்பு|கல்வி|education|study|exam)/i],
    ["chart", /(ஜாதக|சுருக்கம்|chart|summary|horoscope|lagna|லக்ன)/i], ["start", /(தொடங்கு|start|begin)/i], ["calc", /(calculator|முழு)/i],
    ["hello", /(வணக்கம்|hello|hi\b|hey|help|உதவி)/i],
  ];
  function monthFromText(s) {
    const X = window.JathagamForecast.TXT, toks = s.toLowerCase().split(/[\s,?.!]+/).filter(Boolean);
    for (let i = 0; i < 12; i++) {
      const names = [X.ta.mon[i], X.en.mon[i].toLowerCase(), X.en.monSh[i].toLowerCase()];
      if (toks.some((tk) => names.some((n) => tk === n || (n.length > 3 && tk.startsWith(n))))) return i + 1;
    }
    return 0;
  }
  function handle(text) {
    if (step) return handleStep(text);
    const mo = monthFromText(text);
    if (mo && !/(12|year|வருட)/i.test(text)) return showMonth(mo);
    const low = text.toLowerCase(), pi = PLACES.findIndex((pl) => new RegExp(`(^|[^a-z])${pl[0].toLowerCase()}([^a-z]|$)`).test(low));
    if (pi >= 0 && profile() && !/(born|பிறந்த)/i.test(text)) { step = "now"; return handleStep(String(pi)); }
    const hit = KW.find(([, re]) => re.test(text));
    intent(hit ? hit[0] : "unknown");
  }
  function showMonth(mo) {
    const r = chart(); if (!r) return needDetails();
    const np = nowPlace(), d = localDay(np.tz); let y = d.y; if (mo < d.m) y++;
    bot(monthHTML(window.JathagamForecast.monthPlan(r, { y, m: mo }, 1, np)[0])); chips();
  }
  function needDetails() { bot(`<p>${esc(t().need)}</p>`); startDetails(); }
  function intent(k) {
    const x = t(), F = window.JathagamForecast, p = profile();
    if (k === "start" || k === "fresh") return startDetails();
    if (k === "calc") { location.href = new URL("jathagam/", ROOT).href; return; }
    if (k === "install") return installApp();
    if (k === "forget") { [KEY.prof, KEY.star, KEY.now, KEY.log].forEach(store.del); chartCache = null; ui.log.innerHTML = ""; bot(`<p>${esc(x.forgot)}</p>`); renderHome(); navRefresh(); return chips(); }
    if (k === "thanks") { bot(`<p>${x.thanks}</p>`); return chips(); }
    if (k === "hello") { bot(`<p>${esc(x.hello(p && p.name))}</p>`); if (!p) return startDetails(); return chips(); }
    if (k === "place") { if (!p) return needDetails(); return ask("now"); }
    if (k === "unknown") { bot(`<p>${esc(x.unknown)}</p>`); return chips(); }
    const r = chart(); if (!r) return needDetails();
    const np = nowPlace();
    if (r.starOnly && !["today", "tomorrow", "month", "next", "year"].includes(k)) { if (k === "chart") bot(overviewHTML(r)); bot(`<p>${esc(s().needFull)}</p>`); return startDetails(); }
    if (k === "today" || k === "tomorrow") {
      const day = localDay(np.tz, k === "tomorrow" ? 1 : 0);
      bot(dayHTML(F.today(r, day, np), p.name, np.name, (k === "today" ? x.todayH : x.tomorrowH)(p.name)));
    } else if (k === "month" || k === "next") {
      const d = localDay(np.tz); let y = d.y, m = d.m; if (k === "next") { if (m === 12) { y++; m = 1; } else m++; }
      bot(monthHTML(F.monthPlan(r, { y, m }, 1, np)[0]));
    } else if (k === "year") {
      const d = localDay(np.tz); lastPlan = F.monthPlan(r, { y: d.y, m: d.m }, 12, np); bot(yearHTML(lastPlan));
    } else if (k === "chart") {
      bot(overviewHTML(r) + `<p><a href="${new URL("jathagam/", ROOT).href}">${esc(x.chips.calc)} →</a></p>`);
    } else if (k === "money") bot(eventsHTML(r, "finance"));
    else bot(eventsHTML(r, k));
    chips();
  }

  // ------------------------------------------------------------ app install
  let deferred = null;
  const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e; document.querySelectorAll(".tj-install").forEach((b) => (b.hidden = false)); });
  window.addEventListener("appinstalled", () => { deferred = null; document.querySelectorAll(".tj-install").forEach((b) => (b.hidden = true)); });
  async function installApp() {
    const x = t();
    if (isStandalone()) { if (ui) bot(`<p>${esc(x.installed)}</p>`); return; }
    if (deferred) { deferred.prompt(); try { await deferred.userChoice; } catch (e) {} deferred = null; return; }
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (!ui || !ui.box.classList.contains("on")) await open();
    bot(`<p>${esc(ios ? x.iosHow : x.otherHow)}</p>`); chips();
  }
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener("load", () => navigator.serviceWorker.register(new URL("sw.js", ROOT).href, { scope: new URL("./", ROOT).pathname }).catch(() => {}));
  }

  // ------------------------------------------------------------ site menu and welcome dialog
  const S = {
    ta: {
      welcome: "வணக்கம்! 🙏", sub: "உங்களுக்கான இன்றைய பலன், மாத பலன், 12 மாத திட்டம்: 30 வினாடிகளில் தொடங்கலாம். இலவசம், பதிவு தேவையில்லை.",
      name: "உங்கள் பெயர்", namePh: "உதா: கவியா", next: "தொடரலாம் →", later: "பிறகு பார்க்கலாம்", back: "← பின்செல்",
      how: (n) => `${n ? n + ", " : ""}எப்படித் தொடங்கலாம்?`,
      optStar: "ராசி, நட்சத்திரம் மட்டும்", optStarS: "விரைவு: இன்றைய பலன், மாத பலன், சந்திராஷ்டமம்",
      optDob: "பிறந்த தேதி, நேரம், ஊர்", optDobS: "முழு ஜாதகம்: லக்னம், தசா புக்தி, திருமணம், தொழில் காலங்களும்",
      rasi: "உங்கள் ராசி", star: "உங்கள் நட்சத்திரம்", pick: "தேர்வு செய்யுங்கள்", pickRasi: "முதலில் ராசியைத் தேர்வு செய்யுங்கள்",
      noStar: "ராசி, நட்சத்திரம் தெரியவில்லையா? பிறந்த விவரம் மூலம் கண்டுபிடிக்கலாம்",
      date: "பிறந்த தேதி", time: "பிறந்த நேரம்", place: "பிறந்த ஊர்", gender: "பாலினம்", lat: "அட்சரேகை", lon: "தீர்க்கரேகை", other: "வேறு ஊர் (அட்ச/தீர்க்க ரேகை)",
      save: "என் பலனைக் காட்டு ✨", errName: "", errStar: "ராசியும் நட்சத்திரமும் தேர்வு செய்யுங்கள்.", errDob: "பிறந்த தேதியும் நேரமும் தேவை.", errLL: "சரியான அட்ச, தீர்க்க ரேகை தாருங்கள்.",
      priv: "உங்கள் விவரங்கள் இந்த உலாவியில் மட்டுமே சேமிக்கப்படும். எங்கும் அனுப்பப்படாது.",
      hi: (n) => `வணக்கம் ${n}! உங்கள் இன்றைய பலன் தயார்.`, me: "தொடங்கு", close: "மூடு",
      menu: { today: "🌞 இன்று எப்படி?", month: "📅 இந்த மாத பலன்", year: "📆 12 மாத திட்டம்", edit: "✏️ விவரம் மாற்று", full: "🪐 முழு ஜாதக விவரம் சேர்", forget: "🗑️ விவரங்களை நீக்கு" },
      who: (p) => (p.lat != null ? `${p.d}/${p.m}/${p.y} • ${placeName(p)}` : `${window.Jathagam.RASI_TA[p.rasi]} ராசி • ${window.Jathagam.NAK_TA[p.nak]}`),
      needFull: "இதற்கு பிறந்த தேதி, நேரம், ஊர் தேவை (லக்னம், தசை கணக்கிட). தருகிறீர்களா?",
    },
    en: {
      welcome: "Welcome! 🙏", sub: "Your day, your month and a 12-month plan, in 30 seconds. Free, no sign-up.",
      name: "Your name", namePh: "e.g. Kavya", next: "Continue →", later: "Maybe later", back: "← Back",
      how: (n) => `${n ? n + ", h" : "H"}ow would you like to start?`,
      optStar: "Just my rasi and star", optStarS: "Quick: today, this month, chandrashtamam",
      optDob: "Birth date, time and place", optDobS: "Full jathagam: lagna, dasa, and timing for marriage and career too",
      rasi: "Your rasi (Moon sign)", star: "Your nakshatra (star)", pick: "Choose", pickRasi: "Choose your rasi first",
      noStar: "Don't know your rasi or star? Find them from your birth details",
      date: "Date of birth", time: "Time of birth", place: "Place of birth", gender: "Gender", lat: "Latitude", lon: "Longitude", other: "Other place (lat/long)",
      save: "Show my forecast ✨", errName: "", errStar: "Please choose your rasi and star.", errDob: "Date and time of birth are needed.", errLL: "Please give a valid latitude and longitude.",
      priv: "Your details are saved only in this browser. Nothing is sent anywhere.",
      hi: (n) => `Hello ${n}! Your day is ready.`, me: "Start", close: "Close",
      menu: { today: "🌞 How is today?", month: "📅 This month", year: "📆 12-month plan", edit: "✏️ Change details", full: "🪐 Add full birth details", forget: "🗑️ Forget my details" },
      who: (p) => (p.lat != null ? `${p.d}/${p.m}/${p.y} • ${placeName(p)}` : `${EN_R[p.rasi]} rasi • ${window.Jathagam.NAK_EN[p.nak]}`),
      needFull: "This needs your birth date, time and place (for lagna and dasa). Shall we add them?",
    },
  };
  const s = () => S[L()];
  const isHome = () => !!document.getElementById("tj-today");

  function toast(msg) {
    const n = document.createElement("div"); n.className = "tj-toast"; n.setAttribute("role", "status"); n.textContent = msg;
    document.body.appendChild(n); setTimeout(() => n.remove(), 3200);
  }

  let ob = { step: 1, name: "" };
  async function onboard(startAt, rasi) {
    await ready();
    if (typeof HTMLDialogElement !== "function") return open("start");
    let dlg = document.getElementById("tjo");
    if (!dlg) {
      dlg = document.createElement("dialog"); dlg.id = "tjo"; dlg.className = "tjo"; dlg.setAttribute("aria-labelledby", "tjo-h");
      document.body.appendChild(dlg);
      dlg.addEventListener("cancel", () => store.set(KEY.onb, 1));
    }
    const p = profile();
    ob = { step: startAt || 1, name: (p && p.name) || ob.name || "", rasi };
    store.set(KEY.onb, 1);
    paint(dlg);
    if (!dlg.open) dlg.showModal();
  }
  function paint(dlg) {
    const x = s(), J = window.Jathagam, en = L() === "en", st = ob.step;
    const dots = [1, 2, 3].map((i) => `<i class="${(st === "star" || st === "dob" ? 3 : st) >= i ? "on" : ""}"></i>`).join("");
    let body = "";
    if (st === 1) {
      body = `<label for="tjo-name">${esc(x.name)}</label><input id="tjo-name" autocomplete="given-name" placeholder="${esc(x.namePh)}" value="${esc(ob.name)}" maxlength="60">
<div class="tjo-btns"><button type="button" class="p" data-go="2">${esc(x.next)}</button><button type="button" class="l" data-go="close">${esc(x.later)}</button></div>`;
    } else if (st === 2) {
      body = `<h3>${esc(x.how(ob.name))}</h3><div class="tjo-opt">
<button type="button" data-go="star"><span class="ic">⭐</span><b>${esc(x.optStar)}</b><small>${esc(x.optStarS)}</small></button>
<button type="button" data-go="dob"><span class="ic">📅</span><b>${esc(x.optDob)}</b><small>${esc(x.optDobS)}</small></button></div>
<div class="tjo-btns"><button type="button" class="l" data-go="1">${esc(x.back)}</button></div>`;
    } else if (st === "star") {
      const rs = (en ? EN_R : J.RASI_TA).map((r, i) => `<option value="${i}">${esc(r)}</option>`).join("");
      body = `<div class="row"><div><label for="tjo-rasi">${esc(x.rasi)}</label><select id="tjo-rasi"><option value="">${esc(x.pick)}</option>${rs}</select></div>
<div><label for="tjo-star">${esc(x.star)}</label><select id="tjo-star" disabled><option value="">${esc(x.pickRasi)}</option></select></div></div>
<p class="hint"><button type="button" class="tjo-linkbtn" data-go="dob" style="border:0;background:none;color:#a3122a;text-decoration:underline;font:inherit;cursor:pointer;padding:0">${esc(x.noStar)}</button></p>
<p class="tjo-err" role="alert"></p><div class="tjo-btns"><button type="button" class="p" data-save="star">${esc(x.save)}</button><button type="button" class="l" data-go="2">${esc(x.back)}</button></div>`;
    } else if (st === "dob") {
      const pl = PLACES.map((q, i) => `<option value="${i}">${esc(q[0])}</option>`).join("") + `<option value="x">${esc(x.other)}</option>`;
      const g = en ? ["Female", "Male"] : ["பெண்", "ஆண்"];
      body = `<div class="row"><div><label for="tjo-date">${esc(x.date)}</label><input id="tjo-date" type="date" min="1900-01-01" max="2100-12-31"></div>
<div><label for="tjo-time">${esc(x.time)}</label><input id="tjo-time" type="time"></div></div>
<div class="row"><div><label for="tjo-place">${esc(x.place)}</label><select id="tjo-place">${pl}</select></div>
<div><label for="tjo-g">${esc(x.gender)}</label><select id="tjo-g"><option value="F">${esc(g[0])}</option><option value="M">${esc(g[1])}</option></select></div></div>
<div class="row" id="tjo-ll" hidden><div><label for="tjo-lat">${esc(x.lat)}</label><input id="tjo-lat" inputmode="decimal" placeholder="10.38"></div><div><label for="tjo-lon">${esc(x.lon)}</label><input id="tjo-lon" inputmode="decimal" placeholder="78.82"></div></div>
<p class="tjo-err" role="alert"></p><div class="tjo-btns"><button type="button" class="p" data-save="dob">${esc(x.save)}</button><button type="button" class="l" data-go="2">${esc(x.back)}</button></div>`;
    }
    dlg.innerHTML = `<div class="tjo-top"><button type="button" class="tjo-x" data-go="close" aria-label="${esc(x.close)}">✕</button>
<img src="${new URL("icons/icon-192.png", ROOT).href}" alt="" width="64" height="64"><h2 id="tjo-h">${esc(st === 1 ? x.welcome : ob.name ? (en ? "Hi " : "வணக்கம் ") + ob.name + " 🙏" : x.welcome)}</h2><p>${esc(x.sub)}</p><div class="tjo-dots" aria-hidden="true">${dots}</div></div>
<div class="tjo-body">${body}<div class="tjo-priv">🔒 <span>${esc(x.priv)}</span></div></div>`;
    dlg.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => go(dlg, b.dataset.go)));
    dlg.querySelectorAll("[data-save]").forEach((b) => b.addEventListener("click", () => saveOb(dlg, b.dataset.save)));
    const nm = dlg.querySelector("#tjo-name");
    if (nm) { nm.addEventListener("keydown", (e) => { if (e.key === "Enter") go(dlg, "2"); }); setTimeout(() => nm.focus(), 30); }
    const rs = dlg.querySelector("#tjo-rasi");
    if (rs) rs.addEventListener("change", () => {
      const sel = dlg.querySelector("#tjo-star"), r = rs.value;
      if (r === "") { sel.disabled = true; sel.innerHTML = `<option value="">${esc(x.pickRasi)}</option>`; return; }
      const opts = [];
      for (let i = 0; i < 27; i++) if ([1, 2, 3, 4].some((pd) => J.starSign(i, pd) === +r)) opts.push(`<option value="${i}">${esc(en ? J.NAK_EN[i] : J.NAK_TA[i])}</option>`);
      sel.innerHTML = `<option value="">${esc(x.pick)}</option>` + opts.join(""); sel.disabled = false; sel.focus();
    });
    if (rs && ob.rasi != null) { rs.value = String(ob.rasi); rs.dispatchEvent(new Event("change")); }
    const pl = dlg.querySelector("#tjo-place");
    if (pl) { const prev = profile(); if (prev && prev.place != null) pl.value = prev.place; pl.addEventListener("change", () => { dlg.querySelector("#tjo-ll").hidden = pl.value !== "x"; }); }
  }
  function go(dlg, to) {
    const nm = dlg.querySelector("#tjo-name"); if (nm) ob.name = nm.value.trim().slice(0, 60);
    if (to === "close") { dlg.close(); return; }
    ob.step = /^\d$/.test(to) ? +to : to; paint(dlg);
  }
  function saveOb(dlg, kind) {
    const x = s(), err = dlg.querySelector(".tjo-err");
    if (kind === "star") {
      const r = dlg.querySelector("#tjo-rasi").value, n = dlg.querySelector("#tjo-star").value;
      if (r === "" || n === "") { err.textContent = x.errStar; return; }
      store.set(KEY.star, { name: ob.name, rasi: +r, nak: +n }); store.del(KEY.prof);
    } else {
      const dv = dlg.querySelector("#tjo-date").value, tv = dlg.querySelector("#tjo-time").value, pv = dlg.querySelector("#tjo-place").value;
      if (!dv || !tv) { err.textContent = x.errDob; return; }
      const [y, m, d] = dv.split("-").map(Number), [hh, mm] = tv.split(":").map(Number);
      let lat, lon, tz = 5.5, placeNm;
      if (pv === "x") {
        lat = parseFloat(dlg.querySelector("#tjo-lat").value); lon = parseFloat(dlg.querySelector("#tjo-lon").value);
        if (!isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 66 || Math.abs(lon) > 180) { err.textContent = x.errLL; return; }
        placeNm = `${lat}, ${lon}`;
      } else { const q = PLACES[+pv]; lat = q[1]; lon = q[2]; tz = ZONE8.includes(q[0]) ? 8 : 5.5; }
      store.set(KEY.prof, { name: ob.name, gender: dlg.querySelector("#tjo-g").value, y, m, d, hh, mm, place: pv, lat, lon, tz, placeName: placeNm });
      store.del(KEY.star);
    }
    store.del(KEY.now); chartCache = null; dlg.close();
    const p = profile();
    toast(x.hi(p.name || (L() === "en" ? "friend" : "நண்பரே")));
    navRefresh(); renderHome();
    if (isHome()) document.getElementById("inru").scrollIntoView({ behavior: "smooth", block: "start" });
    else open("today");
  }

  // menu
  function navRefresh() {
    const me = document.querySelector(".tjnav-me"); if (!me) return;
    const p = profile(), x = s();
    if (p && p.name) me.innerHTML = `<span class="ini" aria-hidden="true">${esc(p.name.trim()[0].toUpperCase())}</span><span class="lbl">${esc(p.name.length > 12 ? p.name.slice(0, 11) + "…" : p.name)}</span>`;
    else if (p) me.innerHTML = `<span class="ini" aria-hidden="true">🙂</span><span class="lbl">${esc(L() === "en" ? "Me" : "நான்")}</span>`;
    else me.innerHTML = `👤 <span class="lbl">${esc(x.me)}</span>`;
    document.querySelectorAll(".tj-install").forEach((b) => (b.hidden = isStandalone()));
  }
  function navInit() {
    const nav = document.querySelector(".tjnav"); if (!nav) return;
    const path = location.pathname.replace(/index\.html$/, "");
    nav.querySelectorAll("ul a").forEach((a) => {
      const k = a.dataset.k, hit = k === "jathagam" ? /\/jathagam\/$/.test(path) : k === "porutham" ? /\/porutham\/$/.test(path) : k === "rasi-palan" ? /\/(rasi-palan|rasi\/[a-z]+)\/$/.test(path) : k === "panchangam" ? /\/panchangam\/$/.test(path) : k === "articles" ? /\/articles\//.test(path) : false;
      if (hit) a.setAttribute("aria-current", "page");
      a.addEventListener("click", () => { nav.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); });
    });
    const burger = nav.querySelector(".tjnav-burger");
    burger.addEventListener("click", () => { const o = nav.classList.toggle("open"); burger.setAttribute("aria-expanded", String(o)); });
    const lb = document.getElementById("lang");
    if (lb && !window.TJLang) lb.textContent = L() === "en" ? "தமிழ்" : "English";
    if (lb) lb.addEventListener("click", () => setLang(L() === "en" ? "ta" : "en"));
    nav.querySelectorAll("[data-ask]").forEach((b) => b.addEventListener("click", () => (b.dataset.ask === "install" ? installApp() : open(b.dataset.ask))));
    const me = nav.querySelector(".tjnav-me");
    const pop = document.createElement("div"); pop.className = "tjnav-pop"; pop.setAttribute("role", "menu"); nav.appendChild(pop);
    const closePop = () => { pop.classList.remove("on"); me.setAttribute("aria-expanded", "false"); };
    me.addEventListener("click", (e) => {
      e.stopPropagation();
      const p = profile();
      if (!p) return onboard(1);
      const x = s(), items = ["today", "month", "year", "edit"].concat(p.lat == null ? ["full"] : [], ["forget"]);
      pop.innerHTML = `<div class="who"><b>${esc(p.name || (L() === "en" ? "My forecast" : "என் பலன்"))}</b>${esc(x.who(p))}</div>` +
        items.map((k) => `<button type="button" role="menuitem" data-m="${k}"${k === "forget" ? ' class="danger"' : ""}>${esc(x.menu[k])}</button>`).join("");
      pop.querySelectorAll("[data-m]").forEach((b) => b.addEventListener("click", () => {
        closePop(); const k = b.dataset.m;
        if (k === "edit") return onboard(1);
        if (k === "full") return onboard("dob");
        if (k === "forget") { [KEY.prof, KEY.star, KEY.now, KEY.log].forEach(store.del); chartCache = null; if (ui) ui.log.innerHTML = ""; navRefresh(); renderHome(); return toast(t().forgot); }
        open(k);
      }));
      pop.classList.toggle("on"); me.setAttribute("aria-expanded", String(pop.classList.contains("on")));
      const f = pop.querySelector("button"); if (f) f.focus();
    });
    document.addEventListener("click", (e) => { if (!pop.contains(e.target)) closePop(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closePop(); nav.classList.remove("open"); } });
    navRefresh();
  }

  const ZS = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];
  function rasi12HTML(day, np) {
    const F = window.JathagamForecast, J = window.Jathagam, X = F.TXT[L()], en = L() === "en", p = profile();
    const d0 = F.today({ nakshatra: { i: 0 }, rasi: { sign: 0 }, dasa: { list: [] } }, day, np);
    const moon = (d0.chandra - 1) % 12, now = new Date(), js = Math.floor(J.sidereal("Jupiter", now) / 30), ss = Math.floor(J.sidereal("Saturn", now) / 30);
    const hf = (a, b) => ((b - a + 12) % 12) + 1;
    const cards = [];
    for (let r = 0; r < 12; r++) {
      const ch = hf(r, moon), jh = hf(r, js), sh = hf(r, ss);
      let sc = [1, 3, 6, 7, 10, 11].includes(ch) ? 1 : { 8: -2, 12: -1, 4: -0.5, 5: -0.5 }[ch] || 0;
      sc += [2, 5, 7, 9, 11].includes(jh) ? 1 : 0; sc += [3, 6, 11].includes(sh) ? 0.5 : [12, 1, 2, 8].includes(sh) ? -0.5 : 0;
      const tn = sc >= 2 ? 0 : sc >= 1 ? 1 : sc >= -0.5 ? 2 : 3, mine = p && p.rasi === r || (p && p.lat != null && chart() && chart().rasi.sign === r);
      cards.push(`<a class="rz t${tn}${mine ? " mine" : ""}" href="${new URL(`rasi/${SLUGS[r]}/`, ROOT).href}"><span class="zs" aria-hidden="true">${ZS[r]}</span><b>${esc(en ? EN_R[r] : J.RASI_TA[r])}</b>${mine ? `<em>${en ? "Your rasi" : "உங்கள் ராசி"}</em>` : ""}<span class="tjc-tone t${tn}">${TONE_IC[tn]} ${esc(X.mtone[tn])}</span><small>${esc(ch === 8 ? (en ? "Chandrashtamam today" : "இன்று சந்திராஷ்டமம்") : X.chandra[ch])}</small></a>`);
    }
    return cards.join("");
  }

  // ------------------------------------------------------------ rasi pages and panchangam page
  const SLUGS = ["mesham", "rishabam", "mithunam", "kadagam", "simmam", "kanni", "thulam", "viruchigam", "dhanusu", "makaram", "kumbam", "meenam"];
  const firstStar = (r) => { for (let n = 0; n < 27; n++) if ([1, 2, 3, 4].some((p) => window.Jathagam.starSign(n, p) === r)) return n; return 0; };
  const fakeChart = (r) => ({ nakshatra: { i: firstStar(r) }, rasi: { sign: r }, dasa: { list: [] } });
  function rasiScore(r, moonSign, when) {
    const J = window.Jathagam, js = Math.floor(J.sidereal("Jupiter", when) / 30), ss = Math.floor(J.sidereal("Saturn", when) / 30);
    const hf = (a, b) => ((b - a + 12) % 12) + 1, ch = hf(r, moonSign), jh = hf(r, js), sh = hf(r, ss);
    let sc = [1, 3, 6, 7, 10, 11].includes(ch) ? 1 : { 8: -2, 12: -1, 4: -0.5, 5: -0.5 }[ch] || 0;
    sc += [2, 5, 7, 9, 11].includes(jh) ? 1 : 0; sc += [3, 6, 11].includes(sh) ? 0.5 : [12, 1, 2, 8].includes(sh) ? -0.5 : 0;
    return { tone: sc >= 2 ? 0 : sc >= 1 ? 1 : sc >= -0.5 ? 2 : 3, ch, jh, sh, score: sc };
  }
  function addDays(day, n) { const t0 = new Date(Date.UTC(day.y, day.m - 1, day.d) + n * 864e5); return { y: t0.getUTCFullYear(), m: t0.getUTCMonth() + 1, d: t0.getUTCDate() }; }
  function timesHTML(d) {
    const x = t();
    return `<div class="tjc-times"><div class="bad"><small>${esc(x.rahu)}</small><b>${d.rahu}</b></div><div class="bad"><small>${esc(x.yama)}</small><b>${d.yama}</b></div>`
      + `<div class="warn"><small>${esc(x.kuli)}</small><b>${d.kuli}</b></div><div class="ok"><small>${esc(x.abhijit)}</small><b>${d.abhijit || "—"}</b></div></div>`;
  }
  function rasiDayHTML(r, d, np) {
    const F = window.JathagamForecast, X = F.TXT[L()], x = t(), J = window.Jathagam, en = L() === "en";
    const sc = rasiScore(r, (r + d.chandra - 1) % 12, new Date());
    const mo = F.motivation({ y: +d.date.slice(0, 4), m: +d.date.slice(5, 7), d: +d.date.slice(8) }, sc.tone, L());
    const name = en ? EN_R[r] : J.RASI_TA[r];
    let h = `<div class="tjc-hero t${sc.tone}"><div class="tjc-date"><b>${+d.date.slice(8)}</b><span>${esc(X.monSh[+d.date.slice(5, 7) - 1])}</span></div><div class="tjc-hh"><div class="tjc-h">${esc(en ? `${name}: today` : `${name}: இன்று`)}</div><small>${esc(X.week[d.weekday])} • ${esc(d.pan.month)} ${d.pan.date} • 📍 ${esc(np.name)}</small><div>${tone(sc.tone)}</div>${meter(((sc.score + 3) / 5.5) * 100, "t" + sc.tone)}</div></div>`;
    h += `<div class="tjc-grid2"><div class="tjc-tile ${d.chandraGood ? "ok" : d.chandra === 8 ? "bad" : "warn"}"><span class="tjc-ic">🌙</span><b>${esc(x.chandra(d.chandra))}</b><p>${esc(X.chandra[d.chandra])}</p></div>`
      + `<div class="tjc-tile ${[2, 5, 7, 9, 11].includes(sc.jh) ? "ok" : "warn"}"><span class="tjc-ic">🪐</span><b>${esc(en ? `Jupiter ${sc.jh}th, Saturn ${sc.sh}th` : `குரு ${sc.jh}ம் இடம், சனி ${sc.sh}ம் இடம்`)}</b><p>${esc([2, 5, 7, 9, 11].includes(sc.jh) ? (en ? "Guru balam: support from Jupiter." : "குரு பலம் உண்டு.") : (en ? "Steady effort brings results." : "நிதான உழைப்பு பலன் தரும்."))}${[12, 1, 2].includes(sc.sh) ? esc(en ? " Sade sati: patience." : " ஏழரைச் சனி: பொறுமை.") : ""}</p></div></div>`;
    if (d.ashtama.length) h += `<p class="tjc-alert">🌑 <b>${esc(x.ashtama)}:</b> ${esc(d.ashtama.map((a) => F.span(a[0], a[1], L())).join("; "))}</p>`;
    h += `<div class="tjc-sec">⏰ ${esc(w().timing)}</div>` + timesHTML(d);
    h += `<blockquote class="tjc-kural"><span>${esc(mo.kural).replace("\n", "<br>")}</span><small>— ${esc(x.kural(mo.no))}</small><p>${esc(mo.meaning)}</p></blockquote><p class="tjc-tip">✨ ${esc(mo.tip)}</p>`;
    h += shareBar([`${ZS[r]} ${name} ${en ? "today" : "இன்று"} (${dmy(d.date)}): ${TONE_IC[sc.tone]} ${X.mtone[sc.tone]}`, `🌙 ${X.chandra[d.chandra]}`, `⏰ ${x.rahu}: ${d.rahu}`, d.abhijit ? `✅ ${x.abhijit}: ${d.abhijit}` : ""].filter(Boolean).join("\n"))
      .replace(encodeURIComponent(SITE + "?utm_source=whatsapp"), encodeURIComponent(SITE + `rasi/${SLUGS[r]}/?utm_source=whatsapp`)).replace(`${SITE}?utm_source=whatsapp`, `${SITE}rasi/${SLUGS[r]}/?utm_source=whatsapp`);
    return h;
  }
  async function renderRasiPage() {
    const root = document.getElementById("rp-root"); if (!root) return;
    await ready();
    const F = window.JathagamForecast, X = F.TXT[L()], x = t(), en = L() === "en";
    const r = +root.dataset.rasi, np = nowPlace(), day = localDay(np.tz), fc = fakeChart(r);
    document.getElementById("rp-today").innerHTML = rasiDayHTML(r, F.today(fc, day, np), np);
    let rows = "";
    for (let i = 0; i < 7; i++) {
      const dd = addDays(day, i), d = F.today(fc, dd, np), sc = rasiScore(r, (r + d.chandra - 1) % 12, new Date(Date.UTC(dd.y, dd.m - 1, dd.d, 6)));
      rows += `<tr><td><b>${esc(X.week[d.weekday].slice(0, en ? 3 : 10))}</b><br><small>${esc(dmy(d.date))}</small></td><td>${tone(sc.tone, true)}<br><small>${esc(d.chandra === 8 ? (en ? "🌑 Chandrashtamam" : "🌑 சந்திராஷ்டமம்") : X.chandra[d.chandra])}</small></td><td><small>${esc(x.rahu)}</small><br>${d.rahu}</td></tr>`;
    }
    document.getElementById("rp-week").innerHTML = `<table class="rp-week"><tbody>${rows}</tbody></table>`;
    const m = F.monthPlan(fc, { y: day.y, m: day.m }, 1, np)[0];
    const days = new Date(Date.UTC(m.y, m.m, 0)).getUTCDate(), good = [];
    for (let dd = 1; dd <= days; dd++) { const t0 = new Date(Date.UTC(m.y, m.m - 1, dd, 7) - np.tz * 36e5), ch = ((Math.floor(window.Jathagam.sidereal("Moon", t0) / 30) - r + 12) % 12) + 1; if ([1, 3, 6, 7, 10, 11].includes(ch)) good.push(dd); }
    m.good = good;
    document.getElementById("rp-month").innerHTML = monthHTML(m).replace('<div class="tjc-card tjc-month">', '<div class="tjc-card tjc-month">');
  }
  async function renderPanchangam() {
    const root = document.getElementById("pc-root"); if (!root) return;
    await ready();
    const sel = document.getElementById("pc-place"), dt = document.getElementById("pc-date");
    if (!sel.options.length) {
      sel.innerHTML = PLACES.map((q, i) => `<option value="${i}">${esc(q[0])}</option>`).join("");
      const np = nowPlace(), i = PLACES.findIndex((q) => q[0] === np.name); sel.value = String(i >= 0 ? i : 0);
      const d = localDay(nowPlace().tz); dt.value = `${d.y}-${String(d.m).padStart(2, "0")}-${String(d.d).padStart(2, "0")}`;
      sel.addEventListener("change", () => { const q = PLACES[+sel.value]; store.set(KEY.now, { name: q[0], lat: q[1], lon: q[2], tz: ZONE8.includes(q[0]) ? 8 : 5.5 }); renderPanchangam(); });
      dt.addEventListener("change", () => renderPanchangam());
    }
    const F = window.JathagamForecast, J = window.Jathagam, X = F.TXT[L()], x = t(), en = L() === "en";
    const q = PLACES[+sel.value], np = { name: q[0], lat: q[1], lon: q[2], tz: ZONE8.includes(q[0]) ? 8 : 5.5 };
    const [y, m, d0] = dt.value.split("-").map(Number), day = { y, m, d: d0 };
    const d = F.today(fakeChart(0), day, np);
    const g = Object.assign({}, d, { tone: null, tara: null, periods: {} });
    document.getElementById("pc-day").innerHTML = dayHTML(g, "", np.name, x.generalH) + `<p class="tjc-small">${esc(en ? "Yoga" : "யோகம்")}: ${esc(d.pan.yoga)} • ${esc(en ? "Karana" : "கரணம்")}: ${esc(d.pan.karana)} • ${esc(d.pan.year)} ${en ? "year" : "வருடம்"}</p>`;
    // chandrashtamam rasi today: the Moon's sign is the 8th from that rasi
    const mid = new Date(Date.UTC(y, m - 1, d0) - np.tz * 36e5), rise = J.sunEvent(mid, np.lat, np.lon, +1), nrise = J.sunEvent(new Date(mid.getTime() + 864e5), np.lat, np.lon, +1);
    const ms0 = Math.floor(J.sidereal("Moon", rise) / 30), ms1 = Math.floor(J.sidereal("Moon", nrise) / 30);
    let change = null;
    if (ms1 !== ms0) { let lo = rise.getTime(), hi = nrise.getTime(); while (hi - lo > 6e4) { const md = (lo + hi) / 2; if (Math.floor(J.sidereal("Moon", new Date(md)) / 30) === ms0) lo = md; else hi = md; } change = new Date(hi); }
    const ashR = (s) => (s + 5) % 12;
    const starsOf = (r) => { const out = []; for (let n = 0; n < 27; n++) if ([1, 2, 3, 4].some((p) => J.starSign(n, p) === r)) out.push(en ? J.NAK_EN[n] : J.NAK_TA[n]); return out.join(", "); };
    const rn = (r) => (en ? EN_R[r] : J.RASI_TA[r]), link = (r) => `<a href="${new URL(`rasi/${SLUGS[r]}/`, ROOT).href}">${esc(rn(r))}</a>`;
    let ah = `<div class="pc-ash">🌑 <b>${esc(en ? "Chandrashtamam today" : "இன்று சந்திராஷ்டமம்")}:</b> ${link(ashR(ms0))} ${esc(en ? "rasi" : "ராசி")} <small>(${esc(starsOf(ashR(ms0)))})</small>`;
    if (change) ah += `<br>${esc(en ? `From ${local(change, np.tz)}: ` : `${local(change, np.tz)} முதல்: `)}${link(ashR(ms1))} <small>(${esc(starsOf(ashR(ms1)))})</small>`;
    document.getElementById("pc-ash").innerHTML = ah + "</div>";
    let rows = "";
    for (let i = 0; i < 7; i++) {
      const dd = addDays(day, i), e2 = F.today(fakeChart(0), dd, np), mm = Math.floor(J.sidereal("Moon", new Date(Date.UTC(dd.y, dd.m - 1, dd.d, 6) - np.tz * 36e5)) / 30);
      rows += `<tr><td><b>${esc(X.week[e2.weekday].slice(0, en ? 3 : 10))}</b><br><small>${esc(dmy(e2.date))}</small></td><td><small>${esc(x.rahu)}</small><br>${e2.rahu}</td><td><small>${esc(x.yama)}</small><br>${e2.yama}</td><td><small>${esc(x.ashtama)}</small><br>${esc(rn(ashR(mm)))}</td></tr>`;
    }
    document.getElementById("pc-week").innerHTML = `<table class="rp-week"><tbody>${rows}</tbody></table>`;
  }
  const local = (d, tz) => new Date(d.getTime() + tz * 36e5).toISOString().slice(11, 16);

  // ------------------------------------------------------------ home page card
  async function renderHome() {
    const box = document.getElementById("tj-today"); if (!box) return;
    await ready();
    const F = window.JathagamForecast, x = t(), p = profile(), np = nowPlace(), day = localDay(np.tz);
    let h;
    if (p) {
      const r = chart();
      h = dayHTML(F.today(r, day, np), p.name, np.name, x.todayH(p.name));
      h += `<div class="tjc-w"><button type="button" data-ask="month">${esc(x.chips.month)}</button><button type="button" data-ask="year">${esc(x.chips.year)}</button><button type="button" data-ask="tomorrow">${esc(x.chips.tomorrow)}</button><button type="button" data-ask="place">${esc(x.chips.place)}</button></div>`;
    } else {
      const fake = { nakshatra: { i: 0 }, rasi: { sign: 0 }, dasa: { list: [] } };
      const d = F.today(fake, day, np);
      const g = Object.assign({}, d, { tone: null, tara: null, periods: {} });
      h = dayHTML(g, "", np.name, x.generalH);
      h += `<p><b>${esc(x.cta)}</b></p><div class="tjc-w"><button type="button" data-ask="start">${esc(x.chips.start)}</button></div>`;
    }
    h += `<div class="tjc-w"><button type="button" class="tj-install" data-ask="install"${isStandalone() ? " hidden" : ""}>${esc(x.chips.install)}</button></div>`;
    box.innerHTML = h;
    box.querySelectorAll("[data-ask]").forEach((b) => b.addEventListener("click", () => (b.dataset.ask === "start" ? onboard(1) : b.dataset.ask === "install" ? installApp() : open(b.dataset.ask))));
    const rz = document.getElementById("tj-rasi12");
    if (rz) {
      rz.innerHTML = rasi12HTML(day, np);

    }
  }

  function init() {
    build(); navInit();
    const q = new URLSearchParams(location.search).get("ask");
    renderHome().catch(() => {}); renderRasiPage().catch(() => {}); renderPanchangam().catch(() => {});
    document.querySelectorAll("[data-onboard-rasi]").forEach((b) => b.addEventListener("click", () => onboard("star", +b.dataset.onboardRasi)));
    if (q && T.ta.chips[q]) open(q);
    else if (isHome() && !profile() && !store.get(KEY.onb) && !/bot|crawl|spider|lighthouse/i.test(navigator.userAgent)) setTimeout(() => { if (!profile()) onboard(1); }, 1800);
    document.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-share]"); if (!b) return;
      const text = b.dataset.share;
      if (navigator.share) { try { await navigator.share({ text }); } catch (er) {} return; }
      try { await navigator.clipboard.writeText(text); toast(L() === "en" ? "Copied. Paste it anywhere to share." : "நகலெடுத்தேன். எங்கும் ஒட்டிப் பகிரலாம்."); } catch (er) {}
    });
  }
  window.TJChat = { open, install: installApp, onboard };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
