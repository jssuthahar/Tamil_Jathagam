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
  const KEY = { prof: "tj-last", now: "tj-now", log: "tj-chat", lang: "tj-lang" };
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
  const profile = () => store.get(KEY.prof);
  function nowPlace() {
    const n = store.get(KEY.now); if (n) return n;
    const p = profile(); if (p) return { name: placeName(p), lat: p.lat, lon: p.lon, tz: p.tz ?? 5.5 };
    return { name: "Chennai", lat: 13.0827, lon: 80.2707, tz: 5.5 };
  }
  function placeName(p) { const x = PLACES[p.place]; return x ? x[0] : p.placeName || `${p.lat}, ${p.lon}`; }
  function localDay(tz, plus = 0) { const n = new Date(Date.now() + tz * H + plus * 864e5); return { y: n.getUTCFullYear(), m: n.getUTCMonth() + 1, d: n.getUTCDate() }; }
  let chartCache = null;
  function chart() {
    const p = profile(); if (!p) return null;
    const k = JSON.stringify(p);
    if (!chartCache || chartCache.k !== k) chartCache = { k, r: window.Jathagam.compute(Object.assign({}, p, { on: new Date() })) };
    return chartCache.r;
  }

  // ------------------------------------------------------------ renderers
  const PN = (p) => (L() === "en" ? p : window.Jathagam.PTA[p] || p);
  const tone = (i, month) => `<span class="tjc-tone t${i}">${esc((month ? window.JathagamForecast.TXT[L()].mtone : window.JathagamForecast.TXT[L()].tone)[i])}</span>`;
  const dmy = (iso) => { const [y, m, d] = iso.split("-").map(Number); return `${d} ${window.JathagamForecast.TXT[L()].monSh[m - 1]} ${y}`; };

  function dayHTML(d, name, place, head) {
    const F = window.JathagamForecast, X = F.TXT[L()], x = t(), J = window.Jathagam;
    const nakName = L() === "en" ? J.NAK_EN[d.nak] : J.NAK_TA[d.nak];
    const tithiName = L() === "en" ? tithiEn(d.tithi) : `${d.pan.paksha} ${d.pan.tithi}`;
    const upto = (u) => (L() === "en" ? `until ${F.untilTxt(u, "en")}` : `${F.untilTxt(u, "ta")} வரை`);
    const per = d.periods, mo = F.motivation({ y: +d.date.slice(0, 4), m: +d.date.slice(5, 7), d: +d.date.slice(8) }, d.tone, L());
    const row = (k, v) => `<div class="tjc-kv"><span>${esc(k)}</span><b>${v}</b></div>`;
    let h = `<div class="tjc-card"><div class="tjc-h">${esc(head)} <small>${esc(X.week[d.weekday])}, ${esc(dmy(d.date))}</small></div>`;
    if (d.tone != null && d.tara != null) {
      h += `<p>${tone(d.tone)}</p>`;
      h += `<p><b>${esc(x.tara)}: ${esc(X.tara[d.tara])}</b> – ${esc(X.taraTxt[d.tara])}${d.taraNext ? ` <small>(${esc(x.from(F.untilTxt(d.taraNext.from, L()), X.tara[d.taraNext.tara]))})</small>` : ""}</p>`;
      h += `<p><b>${esc(x.chandra(d.chandra))}</b> – ${esc(X.chandra[d.chandra])}</p>`;
      if (d.ashtama.length) h += `<p class="tjc-warn"><b>${esc(x.ashtama)}:</b> ${esc(d.ashtama.map((a) => F.span(a[0], a[1], L())).join("; "))}</p>`;
    }
    h += row(x.tithi, `${esc(tithiName)}${d.tithiUntil ? ` <small>(${esc(upto(d.tithiUntil))})</small>` : ""}`);
    h += row(x.star, `${esc(nakName)}${d.nakUntil ? ` <small>(${esc(upto(d.nakUntil))})</small>` : ""}`);
    h += row(`${x.rise} / ${x.set}`, `${d.sunrise} / ${d.sunset}`);
    h += row(x.rahu, d.rahu) + row(x.yama, d.yama) + row(x.kuli, d.kuli);
    h += row(x.abhijit, d.abhijit || `<small>${esc(x.noAbhijit)}</small>`);
    if (per && per.dasa) h += row(x.period, esc(x.dasa(PN(per.dasa), PN(per.bhukti), per.antara && PN(per.antara))));
    h += row(x.colour, esc(X.colour[d.dayLord]));
    h += `<blockquote class="tjc-kural"><span>${esc(mo.kural).replace("\n", "<br>")}</span><small>— ${esc(x.kural(mo.no))}</small><p>${esc(mo.meaning)}</p></blockquote>`;
    h += `<p class="tjc-tip">✨ ${esc(mo.tip)}</p><p class="tjc-small">${esc(x.at(place))}</p></div>`;
    return h;
  }
  function monthHTML(m) {
    const F = window.JathagamForecast, X = F.TXT[L()], x = t(), p = m.periods;
    const li = (k, v) => (v ? `<p><b>${esc(k)}:</b> ${v}</p>` : "");
    let h = `<div class="tjc-card"><div class="tjc-h">${esc(x.monthH(`${X.mon[m.m - 1]} ${m.y}`))} ${tone(m.tone, true)}</div>`;
    if (p.dasa) h += `<p class="tjc-small">${esc(x.dasa(PN(p.dasa), PN(p.bhukti), p.antara && PN(p.antara)))}</p>`;
    h += li(x.focus, esc(m.focus.map((k) => X.area[k]).join("; ")));
    h += li(x.support, esc(m.support.map(([k, n]) => X.support[k](n)).join("; ")));
    h += li(x.care, esc(m.care.map((k) => X.care[k]).join("; ")));
    h += li(x.chances, esc(m.events.map((k) => X.ev[k]).join(", ")));
    h += li(x.ashtama, esc(m.ashtama.map((a) => F.span(a[0], a[1], L())).join("; ") || x.none));
    h += li(x.good, esc(m.good.join(", ") || "-"));
    if (m.moves.length) h += li(x.moves, esc(m.moves.map((v) => x.moveTxt(PN(v.planet), X.rasi[v.sign], dmy(v.date))).join("; ")));
    return h + "</div>";
  }
  function yearHTML(plan) {
    const X = window.JathagamForecast.TXT[L()], x = t();
    const rows = plan.map((m, i) => `<tr><td><button type="button" class="tjc-link" data-month="${i}">${esc(X.monSh[m.m - 1])} ${m.y}</button></td><td>${tone(m.tone, true)}</td><td>${esc(m.focus.map((k) => X.area[k]).slice(0, 2).join("; ") || "-")}</td></tr>`).join("");
    return `<div class="tjc-card"><div class="tjc-h">${esc(x.yearH)}</div><table class="tjc-t"><tbody>${rows}</tbody></table><p class="tjc-small">${esc(x.more)}</p></div>`;
  }
  function overviewHTML(r) {
    const c = r.dasa.cur, x = t();
    return `<div class="tjc-card"><p>${x.ov(r, c.dasa ? esc(x.ovNow(PN(c.dasa.lord), PN(c.bhukti.lord), dmy(c.bhukti.end))) : "")}</p></div>`;
  }
  function eventsHTML(r, key) {
    const X = window.JathagamForecast.TXT[L()], x = t();
    const tl = window.JathagamPredict.build(r, new Date(), 0, 12).filter((p) => p.when !== "past");
    const hits = tl.filter((p) => (key === "finance" ? p.areas.finance > 1.5 && p.tone <= 1 : p.events.includes(key))).slice(0, 3);
    if (!hits.length) return `<p>${esc(x.evNone)}</p>`;
    return `<div class="tjc-card"><div class="tjc-h">${esc(x.ev[key])}</div><ul>${hits.map((p) => `<li><b>${esc(dmy(p.start))} – ${esc(dmy(p.end))}</b>: ${esc(x.dasa(PN(p.D), PN(p.B)))} ${tone(p.tone, true)}</li>`).join("")}</ul><p class="tjc-small">${esc(x.hint)}</p></div>`;
  }

  // ------------------------------------------------------------ chat UI
  let ui = null, step = null, draft = {}, lastPlan = null, uid = 0;
  const CSS = `
.tjc-fab{position:fixed;right:16px;bottom:16px;z-index:9998;display:flex;align-items:center;gap:8px;min-height:52px;padding:0 20px;border-radius:28px;border:2px solid #7a0d1f;background:#a3122a;color:#fff;font-weight:700;font-size:16px;line-height:1;font-family:inherit;box-shadow:0 6px 18px rgba(60,0,10,.35);cursor:pointer}
.tjc-fab:focus-visible,.tjc button:focus-visible,.tjc input:focus-visible,.tjc select:focus-visible{outline:3px solid #f4b400;outline-offset:2px}
.tjc{position:fixed;right:16px;bottom:16px;z-index:9999;width:min(420px,calc(100vw - 24px));height:min(680px,calc(100vh - 32px));display:none;flex-direction:column;background:#fffdf5;color:#1d1013;border:2px solid #a3122a;border-radius:14px;box-shadow:0 12px 40px rgba(60,0,10,.35);overflow:hidden;font-size:15px;line-height:1.5}
.tjc.on{display:flex}
.tjc-top{display:flex;align-items:center;gap:8px;padding:10px 12px;background:#a3122a;color:#fff}
.tjc-top b{flex:1;font-size:17px}
.tjc-top button{min-height:36px;padding:0 12px;border-radius:18px;border:1px solid #ffd76a;background:transparent;color:#fff;font:inherit;cursor:pointer}
.tjc-log{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:10px;background:#fff8dc}
.tjc-m{max-width:92%;padding:8px 12px;border-radius:12px;word-wrap:break-word}
.tjc-m.bot{align-self:flex-start;background:#fff;border:1px solid #ecd9b0}
.tjc-m.me{align-self:flex-end;background:#a3122a;color:#fff}
.tjc-m p{margin:4px 0}
.tjc-chips{display:flex;gap:6px;overflow-x:auto;padding:8px 10px;border-top:1px solid #ecd9b0;background:#fffdf5;scrollbar-width:thin}
.tjc-chips button,.tjc-w button{flex:none;min-height:38px;padding:0 14px;border-radius:19px;border:1.5px solid #a3122a;background:#fff8dc;color:#a3122a;font-weight:600;font-size:14px;line-height:1;font-family:inherit;cursor:pointer;white-space:nowrap}
.tjc-in{display:flex;gap:6px;padding:8px 10px 10px;background:#fffdf5}
.tjc-in input{flex:1;min-width:0;min-height:44px;padding:0 12px;border:1.5px solid #c9a96a;border-radius:22px;font:inherit;background:#fff}
.tjc-in button{min-height:44px;padding:0 16px;border-radius:22px;border:0;background:#a3122a;color:#fff;font-weight:700;font-size:15px;line-height:1;font-family:inherit;cursor:pointer}
.tjc-w{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.tjc-w input,.tjc-w select{min-height:40px;padding:0 8px;border:1.5px solid #c9a96a;border-radius:8px;font:inherit;background:#fff;max-width:100%}
.tjc-card{display:block}
.tjc-h{font-weight:800;color:#a3122a;font-size:16px;margin-bottom:4px}
.tjc-h small{color:#6b5a5d;font-weight:600;font-size:13px}
.tjc-kv{display:flex;justify-content:space-between;gap:10px;border-bottom:1px dashed #ecd9b0;padding:3px 0;font-size:14px}
.tjc-kv span{color:#6b5a5d}.tjc-kv b{text-align:right;font-weight:600}
.tjc-tone{display:inline-block;font-size:13px;font-weight:700;padding:1px 9px;border-radius:10px;border:1px solid currentColor}
.t0{color:#137333}.t1{color:#2e7d32}.t2{color:#9a6a00}.t3{color:#a3122a}
.tjc-warn{background:#fdecee;border-radius:6px;padding:4px 8px}
.tjc-kural{margin:10px 0 4px;padding:8px 12px;border-left:4px solid #f4b400;background:#fff4cc;border-radius:4px}
.tjc-kural span{display:block;font-weight:600;color:#7a0d1f}.tjc-kural small{color:#6b5a5d}.tjc-kural p{margin:4px 0 0}
.tjc-tip{font-weight:600}.tjc-small{font-size:13px;color:#6b5a5d}
.tjc-t{width:100%;border-collapse:collapse;font-size:14px}.tjc-t td{padding:4px 4px;border-bottom:1px dashed #ecd9b0;vertical-align:top}
.tjc-link{border:0;background:none;color:#a3122a;font-weight:700;font-size:14px;line-height:1.3;font-family:inherit;text-decoration:underline;cursor:pointer;padding:4px 0;min-height:32px}
.tjc ul{margin:4px 0;padding-left:20px}
@media(max-width:560px){.tjc{right:0;bottom:0;width:100vw;height:100dvh;border-radius:0;border:0}.tjc-fab{right:12px;bottom:12px}}
@media print{.tjc,.tjc-fab{display:none!important}}
`;
  function build() {
    if (ui) return ui;
    const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    const fab = document.createElement("button");
    fab.type = "button"; fab.className = "tjc-fab"; fab.setAttribute("aria-haspopup", "dialog");
    const box = document.createElement("div");
    box.className = "tjc"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "false");
    box.innerHTML = `<div class="tjc-top"><b></b><button type="button" class="tjc-lang"></button><button type="button" class="tjc-x"></button></div>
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
    ui.fab.innerHTML = `<span aria-hidden="true">💬</span> ${esc(x.open)}`;
    ui.box.setAttribute("aria-label", x.title);
    ui.box.querySelector(".tjc-top b").textContent = "🪔 " + x.title;
    ui.box.querySelector(".tjc-lang").textContent = L() === "en" ? "தமிழ்" : "English";
    ui.box.querySelector(".tjc-x").textContent = x.close;
    ui.input.placeholder = x.ph; ui.form.querySelector("button").textContent = x.send;
    if (!step) chips();
  }
  function setLang(l) {
    lang = l === "en" ? "en" : "ta";
    if (window.TJLang) window.TJLang.set(lang); else { try { localStorage.setItem(KEY.lang, lang); } catch (e) {} }
    labels(); renderHome();
  }
  document.addEventListener("tj-lang", (e) => { if (e.detail && e.detail !== lang) { lang = e.detail; labels(); renderHome(); } });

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
    store.set(KEY.prof, p); store.del(KEY.now); chartCache = null;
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
    if (k === "forget") { [KEY.prof, KEY.now, KEY.log].forEach(store.del); chartCache = null; ui.log.innerHTML = ""; bot(`<p>${esc(x.forgot)}</p>`); renderHome(); return chips(); }
    if (k === "thanks") { bot(`<p>${x.thanks}</p>`); return chips(); }
    if (k === "hello") { bot(`<p>${esc(x.hello(p && p.name))}</p>`); if (!p) return startDetails(); return chips(); }
    if (k === "place") { if (!p) return needDetails(); return ask("now"); }
    if (k === "unknown") { bot(`<p>${esc(x.unknown)}</p>`); return chips(); }
    const r = chart(); if (!r) return needDetails();
    const np = nowPlace();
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
    box.querySelectorAll("[data-ask]").forEach((b) => b.addEventListener("click", () => open(b.dataset.ask)));
  }

  function init() {
    build();
    const q = new URLSearchParams(location.search).get("ask");
    renderHome().catch(() => {});
    if (q && T.ta.chips[q]) open(q);
  }
  window.TJChat = { open, install: installApp };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
