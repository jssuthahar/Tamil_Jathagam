# Changelog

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
