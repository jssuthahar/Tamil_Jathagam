/* Weekly rasi palan from real transits (Lahiri), all 12 rasis. MIT License. */
(function () {
  "use strict";
  const J = window.Jathagam, $ = (id) => document.getElementById(id);
  const TZ = 5.5, DAY = 864e5;
  const lang = () => (document.documentElement.lang === "en" ? "en" : "ta");
  const RASI_EN = ["Mesham (Aries)", "Rishabam (Taurus)", "Mithunam (Gemini)", "Kadagam (Cancer)", "Simmam (Leo)", "Kanni (Virgo)", "Thulam (Libra)", "Viruchigam (Scorpio)", "Dhanusu (Sagittarius)", "Makaram (Capricorn)", "Kumbam (Aquarius)", "Meenam (Pisces)"];
  const P_EN = { Sun: "Sun", Moon: "Moon", Mars: "Mars", Mercury: "Mercury", Jupiter: "Jupiter", Venus: "Venus", Saturn: "Saturn", Rahu: "Rahu", Ketu: "Ketu" };
  const WD = { ta: ["ஞாயிறு", "திங்கள்", "செவ்வாய்", "புதன்", "வியாழன்", "வெள்ளி", "சனி"], en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] };
  const MON = { ta: ["ஜன", "பிப்", "மார்", "ஏப்", "மே", "ஜூன்", "ஜூலை", "ஆக", "செப்", "அக்", "நவ", "டிச"], en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] };
  // Classical gochara: houses from the Moon sign that are favourable for each planet
  const GOOD = { Sun: [3, 6, 10, 11], Mars: [3, 6, 11], Mercury: [2, 4, 6, 8, 10, 11], Jupiter: [2, 5, 7, 9, 11], Venus: [1, 2, 3, 4, 5, 8, 9, 11, 12], Saturn: [3, 6, 11], Rahu: [3, 6, 11] };
  const W = { Sun: 1, Mars: 1, Mercury: 1, Jupiter: 2, Venus: 1, Saturn: 2, Rahu: 1 };
  const T = {
    ta: {
      week: (a, b) => `${a} – ${b}`, chandra: "சந்திராஷ்டமம்", lucky: "அதிர்ஷ்ட நாள்", career: "தொழில்", money: "பணம்", family: "குடும்பம்", health: "உடல்நலம்", remedy: "பரிகாரம்", none: "இந்த வாரம் இல்லை",
      area: {
        career: ["பணியில் பாராட்டு, முன்னேற்றம்; புதிய பொறுப்புகளை ஏற்கலாம்.", "வழக்கமான பணி; பொறுமையான உழைப்பு பலன் தரும்.", "பணியில் கூடுதல் கவனம்; மேலதிகாரிகளுடன் இணக்கமாக இருங்கள்."],
        money: ["பண வரவு நன்று; சேமிப்புக்கு நல்ல வாரம்.", "வரவும் செலவும் சமம்; திட்டமிட்டுச் செலவிடுங்கள்.", "எதிர்பாராத செலவுகள்; கடன், பெரிய முதலீடுகளைத் தள்ளிப்போடுங்கள்."],
        family: ["குடும்பத்தில் மகிழ்ச்சி, உறவுகளில் நெருக்கம்.", "சிறு கருத்து வேறுபாடுகள் பேச்சில் தீரும்.", "பொறுமையாகப் பேசுங்கள்; வாக்குவாதங்களைத் தவிருங்கள்."],
        health: ["உடல்நலம் சீராக இருக்கும்; உற்சாகம் கூடும்.", "ஓய்வும் நேரத்துக்கு உணவும் முக்கியம்.", "சோர்வு வரலாம்; ஓய்வு, உடற்பயிற்சியில் கவனம்."],
      },
      jup: { 1: "குரு ஜென்ம ராசியில்: புதிய பொறுப்புகள், மன அமைதிக்கு முயற்சி தேவை.", 2: "குரு 2ல்: பண வரவு, குடும்ப மகிழ்ச்சி.", 3: "குரு 3ல்: முயற்சிகளில் தாமதம்; பொறுமை உதவும்.", 4: "குரு 4ல்: வீடு, வாகன விஷயங்களில் கவனம்.", 5: "குரு 5ல்: குழந்தைகள், கல்வியில் மகிழ்ச்சி.", 6: "குரு 6ல்: செலவு, கடன் விஷயங்களில் கவனம்.", 7: "குரு 7ல்: திருமணம், கூட்டாண்மைக்கு நல்ல காலம்.", 8: "குரு 8ல்: திட்டமிட்ட செலவு, உடல்நலத்தில் கவனம்.", 9: "குரு 9ல்: அதிர்ஷ்டம், பெரியோர் ஆசி.", 10: "குரு 10ல்: பணியில் மாற்றங்கள்; நிதானம் தேவை.", 11: "குரு 11ல்: லாபம், விருப்பங்கள் நிறைவேறும்.", 12: "குரு 12ல்: ஆன்மிகம், பயணம், செலவுகள்." },
      sat: { 1: "ஜென்மச் சனி: உழைப்பு கூடும்; ஓய்வில் கவனம்.", 2: "பாதச் சனி: பேச்சிலும் பணத்திலும் கவனம்.", 3: "சனி 3ல்: தைரியம், முயற்சிக்கு வெற்றி.", 4: "அர்த்தாஷ்டமச் சனி: வீட்டு விஷயங்களில் பொறுமை.", 5: "சனி 5ல்: முதலீடுகளில் நிதானம்.", 6: "சனி 6ல்: எதிர்ப்புகள் விலகும்.", 7: "கண்டச் சனி: உறவுகளில் புரிதல் தேவை.", 8: "அஷ்டமச் சனி: அவசர முடிவுகளைத் தவிருங்கள்.", 9: "சனி 9ல்: பெரியோர் விஷயங்களில் பொறுமை.", 10: "சனி 10ல்: பொறுப்பும் உழைப்பும் கூடும்.", 11: "சனி 11ல்: நிலையான லாபம்.", 12: "விரயச் சனி (ஏழரை தொடக்கம்): செலவுகளைத் திட்டமிடுங்கள்." },
      rem: { Saturn: "சனிக்கிழமை ஆஞ்சநேயர் அல்லது சனீஸ்வரர் வழிபாடு, எள் தீபம்.", Jupiter: "வியாழக்கிழமை தட்சிணாமூர்த்தி வழிபாடு.", Rahu: "ராகு காலத்தில் துர்க்கை வழிபாடு.", Mars: "செவ்வாய்க்கிழமை முருகன் வழிபாடு.", Sun: "காலை சூரிய நமஸ்காரம், ஆதித்ய ஹ்ருதயம்.", Venus: "வெள்ளிக்கிழமை மகாலட்சுமி வழிபாடு.", Mercury: "புதன்கிழமை பெருமாள் வழிபாடு." },
      moves: "இந்த வாரம் ராசி மாறும் கிரகங்கள்: ", into: (p, r, d) => `${p} ${d} அன்று ${r} ராசிக்கு`,
      sky: (p, r) => `${p}: ${r}`, tone: ["மிகச் சிறப்பு", "நல்லது", "கலப்பு", "கவனம் தேவை"],
    },
    en: {
      week: (a, b) => `${a} – ${b}`, chandra: "Chandrashtamam", lucky: "Lucky day", career: "Career", money: "Money", family: "Family", health: "Health", remedy: "Remedy", none: "None this week",
      area: {
        career: ["Recognition and progress at work; a good week to take on responsibility.", "Routine work; steady effort pays off.", "Extra care at work; keep things smooth with seniors."],
        money: ["Good inflow; a good week to save.", "Income and spending balance out; spend to a plan.", "Unexpected expenses; postpone loans and big investments."],
        family: ["Happiness at home and closer relationships.", "Small differences settle with a talk.", "Speak patiently and avoid arguments."],
        health: ["Health stays steady and energy is good.", "Rest and regular meals matter.", "Tiredness possible; mind rest and exercise."],
      },
      jup: { 1: "Jupiter in your sign: new responsibilities; work on peace of mind.", 2: "Jupiter in 2nd: money and family joy.", 3: "Jupiter in 3rd: delays in efforts; patience helps.", 4: "Jupiter in 4th: care with home and vehicle matters.", 5: "Jupiter in 5th: joy through children and studies.", 6: "Jupiter in 6th: watch expenses and debts.", 7: "Jupiter in 7th: good for marriage and partnerships.", 8: "Jupiter in 8th: planned spending, mind your health.", 9: "Jupiter in 9th: luck and blessings of elders.", 10: "Jupiter in 10th: changes at work; stay calm.", 11: "Jupiter in 11th: gains, wishes fulfilled.", 12: "Jupiter in 12th: spirituality, travel, expenses." },
      sat: { 1: "Janma Sani: more effort needed; take rest.", 2: "Padha Sani: care with words and money.", 3: "Saturn in 3rd: courage and success in efforts.", 4: "Ardhashtama Sani: patience at home.", 5: "Saturn in 5th: be measured with investments.", 6: "Saturn in 6th: opposition fades.", 7: "Kandaka Sani: understanding needed in relationships.", 8: "Ashtama Sani: avoid hasty decisions.", 9: "Saturn in 9th: patience with elders.", 10: "Saturn in 10th: more responsibility and work.", 11: "Saturn in 11th: steady gains.", 12: "Viraya Sani (sade sati begins): plan your expenses." },
      rem: { Saturn: "Saturday prayer to Hanuman or Saneeswarar, sesame lamp.", Jupiter: "Thursday prayer to Dakshinamurthy.", Rahu: "Durga prayer during Rahu kalam.", Mars: "Tuesday prayer to Murugan.", Sun: "Surya namaskaram in the morning.", Venus: "Friday prayer to Mahalakshmi.", Mercury: "Wednesday prayer to Perumal." },
      moves: "Planets changing sign this week: ", into: (p, r, d) => `${p} enters ${r} on ${d}`,
      sky: (p, r) => `${p}: ${r}`, tone: ["Excellent", "Good", "Mixed", "Take care"],
    },
  };
  const house = (from, to) => ((to - from + 12) % 12) + 1;
  const sign = (b, d) => Math.floor(J.sidereal(b, d) / 30);
  const loc = (d) => new Date(d.getTime() + TZ * 36e5); // IST wall clock in UTC fields
  const fmtD = (d, L) => { const x = loc(d); return `${WD[L][x.getUTCDay()]} ${x.getUTCDate()} ${MON[L][x.getUTCMonth()]}`; };
  const fmtT = (d) => loc(d).toISOString().slice(11, 16);
  const rasiName = (i, L) => (L === "en" ? RASI_EN[i] : J.RASI_TA[i]);
  const pName = (p, L) => (L === "en" ? P_EN[p] : J.PTA[p]);

  function weekStart(d) { // Monday 00:00 IST
    const x = loc(d), wd = (x.getUTCDay() + 6) % 7;
    return new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate() - wd) - TZ * 36e5);
  }
  function moonTrack(start) { // hourly Moon sign through the week
    const pts = [];
    for (let h = 0; h <= 168; h++) { const d = new Date(start.getTime() + h * 36e5); pts.push([d, sign("Moon", d)]); }
    return pts;
  }
  function edge(a, b, s) { // first moment in (a, b] where Moon's sign equality with s flips, to the minute
    const inA = sign("Moon", a) === s;
    while (b - a > 6e4) { const m = new Date((a.getTime() + b.getTime()) / 2); if ((sign("Moon", m) === s) === inA) a = m; else b = m; }
    return b;
  }
  function intervals(pts, s) {
    const out = []; let a = null;
    for (let i = 0; i < pts.length; i++) {
      const [d, x] = pts[i];
      if (x === s && !a) a = i ? edge(pts[i - 1][0], d, s) : d;
      if (x !== s && a) { out.push([a, edge(pts[i - 1][0], d, s)]); a = null; }
    }
    if (a) out.push([a, pts[pts.length - 1][0]]);
    return out;
  }
  let offset = 0;
  function render() {
    const L = lang(), t = T[L];
    const start = new Date(weekStart(new Date()).getTime() + offset * 7 * DAY), end = new Date(start.getTime() + 7 * DAY - 1);
    const mid = new Date(start.getTime() + 3.5 * DAY);
    $("wk").textContent = t.week(fmtD(start, L), fmtD(end, L) + " " + loc(end).getUTCFullYear());
    const planets = ["Sun", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu"];
    const at = {}; for (const p of planets) at[p] = sign(p, mid);
    $("sky").innerHTML = [...planets, "Ketu"].map((p) => `<span>${t.sky(pName(p, L), rasiName(p === "Ketu" ? (at.Rahu + 6) % 12 : at[p], L))}</span>`).join("");
    const mv = [];
    for (const p of ["Sun", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu"]) {
      let prev = sign(p, start);
      for (let d = 1; d <= 7; d++) { const day = new Date(start.getTime() + d * DAY); const s = sign(p, day); if (s !== prev) { mv.push(t.into(pName(p, L), rasiName(s, L), fmtD(day, L))); prev = s; } }
    }
    $("moves").textContent = mv.length ? t.moves + mv.join("; ") + "." : "";
    const pts = moonTrack(start);
    const days = [...Array(7)].map((_, i) => new Date(start.getTime() + i * DAY + 12 * 36e5)); // noon IST
    let html = "";
    for (let r = 0; r < 12; r++) {
      const h = {}; for (const p of planets) h[p] = house(r, at[p]);
      const s = (ps) => ps.reduce((a, p) => a + (GOOD[p].includes(h[p]) ? W[p] : -W[p]), 0);
      const total = s(planets);
      const tone = total >= 4 ? 0 : total >= 0 ? 1 : total >= -4 ? 2 : 3;
      const lvl = (v) => (v > 0 ? 0 : v === 0 ? 1 : 2);
      const career = lvl(s(["Sun", "Saturn", "Mars"])), money = lvl(s(["Jupiter", "Venus", "Mercury"])), family = lvl(s(["Venus", "Jupiter"])), health = lvl(s(["Mars", "Saturn", "Sun"]));
      const ch = intervals(pts, (r + 7) % 12).map(([a, b]) => `${fmtD(a, L)} ${fmtT(a)} – ${fmtD(b, L)} ${fmtT(b)}`).join("; ") || t.none;
      const rank = [11, 10, 3, 6, 1, 7, 9, 5, 2, 4, 12, 8];
      const best = days.slice().sort((a, b) => rank.indexOf(house(r, sign("Moon", a))) - rank.indexOf(house(r, sign("Moon", b))))[0];
      const weak = planets.filter((p) => !GOOD[p].includes(h[p])).sort((a, b) => W[b] - W[a])[0] || "Jupiter";
      html += `<article class="rp" id="r${r}"><h2>${rasiName(r, L)}</h2><div class="meter" title="${t.tone[tone]}">${[3, 2, 1, 0].map((i) => `<i class="${tone <= i ? "on" : ""}"></i>`).join("")}</div><span class="tag">${t.tone[tone]}</span>
<dl style="margin-top:10px"><dt>${t.career}</dt><dd>${t.area.career[career]}</dd><dt>${t.money}</dt><dd>${t.area.money[money]}</dd><dt>${t.family}</dt><dd>${t.area.family[family]}</dd><dt>${t.health}</dt><dd>${t.area.health[health]}</dd>
<dt>${t.chandra}</dt><dd>${ch}</dd><dt>${t.lucky}</dt><dd>${fmtD(best, L)}</dd><dt>${t.remedy}</dt><dd>${t.rem[weak]}</dd></dl>
<p class="ca">${t.jup[h.Jupiter]} ${t.sat[h.Saturn]}</p></article>`;
    }
    $("rasis").innerHTML = html;
    if (location.hash && offset === 0) { const el = document.querySelector(location.hash); if (el) el.scrollIntoView(); }
  }
  $("prev").addEventListener("click", () => { offset--; render(); });
  $("next").addEventListener("click", () => { offset++; render(); });
  $("today").addEventListener("click", () => { offset = 0; render(); });
  document.addEventListener("tj-lang", render);
  render();
})();
