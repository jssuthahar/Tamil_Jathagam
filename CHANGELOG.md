# Changelog

## 1.3.0 (2026-12)
### Website
- Site-wide menu (logo, pages, language, install app, your profile) and a full footer on every page; privacy page and 404 page.
- Welcome dialog on the first visit: name, then either rasi + nakshatra (quick) or birth date, time and place (full). Saved only in the browser; change or forget from the menu.
- Today's rasi palan for all 12 rasis on the home page; tap your rasi to personalise.
- WhatsApp and native share on day and month cards.
- SEO: shared head tags (robots, icons, preconnect), WebSite schema, x-default hreflang, privacy page in the sitemap; `docs/site_chrome.py` keeps menu, footer and head in sync.

## 1.2.0 (2026-12)
### Added
- **How is today (இன்று எப்படி?):** `forecast.py today` gives the day's panchangam with end times, Rahu kalam, Yamagandam, Kuligai, Abhijit, and for the person tarabalam, chandrabalam, chandrashtamam, the running dasa-bhukti-antara and a day rating.
- **Monthly plan (மாத பலன்):** `forecast.py month` rates each of the next 12 months from dasa-bhukti and transits from the Moon, with focus areas, what supports, what needs care, sign changes with dates, chandrashtamam windows and good days.
- **Chart image:** `chart_image.py` draws a shareable rasi + navamsa card (PNG or SVG).
- **Report:** `report.py` pages now open with an overview, then today, the monthly plan and the past/present/future timeline; `--image` adds the chart card.
- **Website, "how is today" on open:** the home page shows today's panchangam, Rahu kalam and a Thirukkural with a motivating line; with saved details it shows the person's own day (tarabalam, chandrabalam, chandrashtamam, running period).
- **Website helper chat (no AI, no server):** on every page; asks for birth details, keeps them only in the browser, and answers today, tomorrow, this month, any month, a 12-month plan, and marriage/career/money/property/children/travel/education timing. Tamil and English. `docs/assets/forecast.js` is a JS port of `forecast.py`, checked against it.
- **Install as an app:** web app manifest, icons and an offline service worker; install button in the chat and on the home page (iPhone instructions included).
- Method reference `references/daily-monthly.md` (also in the directory edition); agents handle today and monthly requests and lead with an overview.

## 1.1.0 (2026-12)
### Added
- **Predictions:** `predict.py` scores every dasa-bhukti period for career, finance, marriage, education, property, children, travel and health, using planet strength, house lordship, the dasa-bhukti relation and Jupiter/Saturn transits, and labels it past, present or future.
- **Agent workflow:** checks two or three past periods with the person before predicting, then reads the present and what is next, with event windows and numbered follow-up topics.
- **Memory:** `profile.py` saves charts, life events and notes locally (`~/.tamil-jathagam/profiles`), only with consent. The directory edition uses Claude's memory instead.
- **Website:** free in-browser jathagam calculator (`docs/jathagam/`), five Tamil guide pages with FAQ schema, social preview image.
- **Website calculator Q&A:** choose or type a question (marriage, career, money, education, property, children, abroad, next 12 months); it first checks past periods with yes/no answers and shows how reliable the birth time looks. PDF export.
- **Marriage matching page** (`docs/porutham/`): 10 poruthams from stars or birth details, with chevvai dosha samyam.
- **Weekly rasi palan** (`docs/rasi-palan/`): all 12 rasis from live transits, chandrashtamam to the minute, lucky day, remedy.
- **Languages:** Tamil and English switch on every tool page (`?lang=en`); the agent answers in the person's own language (Hindi, Telugu, Malayalam, Kannada, Sinhala and more).
- Tests (pytest) and GitHub Actions CI, CONTRIBUTING, issue templates, FUNDING.yml.

## 1.0.0 (2026-12)
- Tamil jathagam skill and agent: panchangam, rasi and navamsa charts, Vimshottari dasa, doshams, yogas, transits, 10-porutham matching, Tamil HTML/PDF report.
- Claude Code plugin and marketplace, GitHub Copilot plugin, instructions-only Claude directory edition, MIT license.
