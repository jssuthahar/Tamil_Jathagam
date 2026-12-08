# Contributing (பங்களிப்பு)

Thank you for helping keep Tamil Jathagam free and accurate. நன்றி!

## Ways to help
- **Report a wrong value.** Open a "Wrong result" issue with a reference almanac or software and the value it gives. Please use sample charts, not your own private birth details.
- **Improve the Tamil.** Wording, grammar and regional terms in `skills/tamil-jathagam/references/` and `docs/` are very welcome.
- **Add readings or rules.** Explain which tradition or book the rule comes from.

## Development
```bash
python -m venv .venv && . .venv/bin/activate
pip install -r skills/tamil-jathagam/requirements.txt pytest
pytest -q tests
```
- Calculations live in `skills/tamil-jathagam/scripts/jathagam_core.py`; the website uses a JavaScript port in `docs/assets/jathagam.js`. Change both together.
- Keep `claude-directory/` free of scripts: it is the instructions-only edition for the Claude directory. Copy reference changes there too.
- Validate the plugins: `claude plugin validate .` and `claude plugin validate claude-directory --profile directory`.
- After changing the skill, rebuild `dist/tamil-jathagam-skill.zip`.

## Principles
- Accuracy first: never guess planet positions.
- Warm, balanced readings; no predictions of death, serious illness or divorce.
- Birth details are personal: nothing is sent anywhere, and nothing is saved without consent.

By contributing you agree your work is released under the MIT License.
