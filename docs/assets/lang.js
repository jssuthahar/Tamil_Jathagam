/* தமிழ் / English switch. Elements with data-en get English text; the Tamil original is kept in data-ta.
 * Placeholders: data-en-ph. Pages listen for the "tj-lang" event to re-render computed text. */
(function () {
  "use strict";
  const KEY = "tj-lang";
  let cur = "ta";
  try { cur = localStorage.getItem(KEY) || (new URLSearchParams(location.search).get("lang") === "en" ? "en" : "ta"); } catch (e) {}
  if (new URLSearchParams(location.search).get("lang") === "en") cur = "en";
  function apply(l) {
    cur = l === "en" ? "en" : "ta";
    document.documentElement.lang = cur;
    document.querySelectorAll("[data-en]").forEach((el) => {
      if (el.dataset.ta === undefined) el.dataset.ta = el.innerHTML;
      el.innerHTML = cur === "en" ? el.dataset.en : el.dataset.ta;
    });
    document.querySelectorAll("[data-en-ph]").forEach((el) => {
      if (el.dataset.taPh === undefined) el.dataset.taPh = el.placeholder;
      el.placeholder = cur === "en" ? el.dataset.enPh : el.dataset.taPh;
    });
    if (document.body.dataset.titleEn) {
      if (!document.body.dataset.titleTa) document.body.dataset.titleTa = document.title;
      document.title = cur === "en" ? document.body.dataset.titleEn : document.body.dataset.titleTa;
    }
    const b = document.getElementById("lang");
    if (b) { b.textContent = cur === "en" ? "தமிழ்" : "English"; b.setAttribute("aria-label", cur === "en" ? "தமிழில் காட்டு" : "Show in English"); }
    try { localStorage.setItem(KEY, cur); } catch (e) {}
    document.dispatchEvent(new CustomEvent("tj-lang", { detail: cur }));
  }
  function init() {
    const top = document.querySelector("header .wrap");
    if (top && !document.getElementById("lang")) {
      const b = document.createElement("button");
      b.id = "lang"; b.type = "button"; b.className = "btn s noprint langbtn";
      b.addEventListener("click", () => apply(cur === "en" ? "ta" : "en"));
      top.prepend(b);
    }
    apply(cur);
  }
  window.TJLang = { get: () => cur, set: apply };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
