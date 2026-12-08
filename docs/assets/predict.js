/* Past / present / future timeline in the browser; mirrors skills/tamil-jathagam/scripts/predict.py.
 * Needs jathagam.js. MIT License. */
(function (root) {
  "use strict";
  const J = root.Jathagam;
  const LORD = J.LORD;
  const AREAS = {
    career: { houses: [10, 6, 11, 2], karaka: ["Saturn", "Sun", "Mercury"] },
    finance: { houses: [2, 11, 9, 5], karaka: ["Jupiter", "Venus"] },
    marriage: { houses: [7, 2, 11, 5], karaka: ["Venus", "Jupiter"] },
    education: { houses: [4, 5, 9, 2], karaka: ["Mercury", "Jupiter"] },
    property: { houses: [4, 11, 2], karaka: ["Mars", "Venus", "Saturn"] },
    children: { houses: [5, 9, 2], karaka: ["Jupiter"] },
    travel: { houses: [12, 9, 3, 7], karaka: ["Rahu", "Moon"] },
    health: { houses: [1, 6, 8, 12], karaka: ["Sun", "Moon"] },
  };
  const PL = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"];
  const house = (from, to) => ((to - from + 12) % 12) + 1;
  const owned = (p, ls) => [...Array(12).keys()].filter((s) => LORD[s] === p).map((s) => house(ls, s));

  function strength(p, lords) {
    let s = 0;
    const d = p.dignity || "";
    if (d === "உச்சம்" || d === "ஆட்சி") s += 2; else if (d === "நட்பு") s += 1; else if (d === "பகை") s -= 1; else if (d === "நீசம்") s -= 2;
    if (p.combust) s -= 1;
    if (p.vargottama) s += 1;
    if ([1, 4, 5, 7, 9, 10].includes(p.house)) s += 1;
    else if ([6, 8, 12].includes(p.house) && !lords.some((x) => [6, 8, 12].includes(x))) s -= 1;
    return s;
  }
  function signified(n, P, ls) {
    const hs = new Set([...owned(n, ls), P[n].house]);
    if (n === "Rahu" || n === "Ketu") owned(LORD[P[n].sign], ls).forEach((h) => hs.add(h));
    return hs;
  }
  const aspects = (sign, pl) => new Set((pl === "Jupiter" ? [1, 5, 7, 9] : [1, 3, 7, 10]).map((n) => (sign + n - 1) % 12));
  const signOn = (b, d) => Math.floor(J.sidereal(b, d) / 30);

  function build(r, today, yearsBack = 12, yearsAhead = 15) {
    const P = r.P, ls = r.lagna.sign, ms = r.rasi.sign, by = r.input.y;
    const start = new Date(Date.UTC(Math.max(today.getUTCFullYear() - yearsBack, by), 0, 1));
    const end = new Date(Date.UTC(today.getUTCFullYear() + yearsAhead, 11, 31));
    const seventh = new Set([(ls + 6) % 12, (ms + 6) % 12]), tenth = new Set([(ls + 9) % 12, (ms + 9) % 12]);
    const fourth = new Set([(ls + 3) % 12]), fifth = new Set([(ls + 4) % 12, (ms + 4) % 12]);
    const any = (a, b) => [...a].some((x) => b.has(x));
    const marL = new Set([LORD[(ls + 6) % 12], "Venus", "Rahu", r.lagna.lord, ...PL.filter((x) => P[x].house === 7)]);
    const carL = new Set([LORD[(ls + 9) % 12], "Saturn", "Sun", ...PL.filter((x) => P[x].house === 10)]);
    const out = [];
    for (const md of r.dasa.list) for (const b of md.bhuktis) {
      const s = new Date(b.start + "T00:00:00Z"), e = new Date(b.end + "T00:00:00Z");
      if (e < start || s > end) continue;
      const D = md.lord, B = b.lord;
      const rel = house(P[D].sign, P[B].sign);
      let base = strength(P[B], owned(B, ls)) + 0.5 * strength(P[D], owned(D, ls));
      base += [1, 5, 9, 10, 11].includes(rel) ? 1 : [6, 8, 12].includes(rel) ? -1 : 0;
      const hsB = signified(B, P, ls), hsD = signified(D, P, ls);
      let n = 0, jg = 0, sade = 0, j7 = 0, j10 = 0, j4 = 0, j5 = 0;
      for (let d = new Date(Math.max(s, start)); d <= e && d <= end; d = new Date(d.getTime() + 30 * 864e5)) {
        n++;
        const js = signOn("Jupiter", d), ss = signOn("Saturn", d), ja = aspects(js, "Jupiter");
        if ([2, 5, 7, 9, 11].includes(house(ms, js))) jg++;
        if ([12, 1, 2, 8].includes(house(ms, ss))) sade++;
        if (any(ja, seventh)) j7++; if (any(ja, tenth)) j10++; if (any(ja, fourth)) j4++; if (any(ja, fifth)) j5++;
      }
      n = Math.max(n, 1);
      const goch = jg / n - sade / n, areas = {};
      for (const [k, a] of Object.entries(AREAS)) {
        let hits = a.houses.filter((h) => hsB.has(h)).length + 0.5 * a.houses.filter((h) => hsD.has(h)).length;
        hits += 0.7 * a.karaka.includes(B) + 0.35 * a.karaka.includes(D);
        areas[k] = Math.round(((k === "health" ? -hits * 0.6 + 0.4 * base : hits * (1 + 0.25 * base)) + goch) * 100) / 100;
      }
      const total = Math.round((base + goch) * 100) / 100;
      const age = (s.getUTCFullYear() + e.getUTCFullYear()) / 2 - by, ev = [];
      if (age >= 20 && (marL.has(B) || marL.has(D)) && j7 / n >= 0.3) ev.push("marriage");
      if (age >= 18 && (carL.has(B) || carL.has(D)) && (j10 / n >= 0.3 || areas.career >= 3)) ev.push("career");
      if (age >= 21 && (hsB.has(4) || B === "Mars" || B === "Venus") && (j4 / n >= 0.3 || areas.property >= 3)) ev.push("property");
      if (age >= 22 && hsB.has(5) && j5 / n >= 0.3) ev.push("children");
      if ((hsB.has(12) || B === "Rahu") && areas.travel >= 2) ev.push("travel");
      if (age >= 4 && age < 26 && (hsB.has(4) || hsD.has(4)) && (hsB.has(5) || hsD.has(5))) ev.push("education");
      const when = e < today ? "past" : s <= today ? "present" : "future";
      out.push({ D, B, start: b.start, end: b.end, when, total, tone: total >= 3 ? 0 : total >= 1 ? 1 : total >= -1 ? 2 : 3, areas, events: ev, sade: sade / n, houses: [...hsB].sort((a, b) => a - b), age });
    }
    return out;
  }
  root.JathagamPredict = { build };
})(typeof self !== "undefined" ? self : this);
