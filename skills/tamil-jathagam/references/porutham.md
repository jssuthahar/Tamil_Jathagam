# Thirumana Porutham (திருமணப் பொருத்தம்)

`scripts/porutham.py` applies these rules. Counts are inclusive, from the girl's (பெண்) nakshatra/rasi to the boy's (ஆண்).

| # | Porutham | Rule used |
|---|---|---|
| 1 | தினம் | count % 9 in {2, 4, 6, 8, 0} = good |
| 2 | கணம் | same gana = உத்தமம்; Deva-Manushya = மத்திமம்; boy Rakshasa & girl not = only if count > 14; girl Rakshasa & boy not = no |
| 3 | மகேந்திரம் | count in {4, 7, 10, 13, 16, 19, 22, 25} |
| 4 | ஸ்திரீ தீர்க்கம் | count > 13 உத்தமம், > 7 மத்திமம் |
| 5 | யோனி | enemy pairs fail: horse-buffalo, elephant-lion, goat-monkey, serpent-mongoose, dog-deer, cat-rat, cow-tiger |
| 6 | ராசி | rasi count 6/8 (சஷ்டாஷ்டகம்) and 2/12 fail; 7+ உத்தமம்; same rasi ok if stars differ |
| 7 | ராசி அதிபதி | lords same or mutual friends = good; mutual or one-sided enmity = no; neutral = மத்திமம் |
| 8 | வசியம் | classical vasya table (Mesha: Simha, Vrischika; Rishaba: Kataka, Thula; Mithuna: Kanni; Kataka: Vrischika, Dhanus; Simha: Thula; Kanni: Rishaba, Meena; Thula: Makara, Kanni; Vrischika: Kataka; Dhanus: Meena; Makara: Mesha, Kumbha; Kumbha: Mesha; Meena: Makara) |
| 9 | ரஜ்ஜு | same rajju fails (most important) |
| 10 | வேதை | vedhai pairs fail: Ashwini-Jyeshtha, Bharani-Anuradha, Krittika-Vishakha, Rohini-Swati, Ardra-Shravana, Punarvasu-Uttaradam, Pushya-Pooradam, Ashlesha-Moolam, Magham-Revati, Pooram-Uttarattathi, Uttaram-Poorattathi, Hastham-Sadayam, and Mirugaseeridam-Chithirai-Avittam |

Verdict: Rajju and Vedhai must both pass. 8-10 = உத்தமம், 6-7 = மத்திமம், below 6 = அதமம்.

## Also check (with full charts)
- தோஷ சாம்யம்: papa points (Mars, Saturn, Rahu, Ketu, Sun in 1, 2, 4, 7, 8, 12 from lagna, Moon, Venus) of the boy should be equal or more than the girl's; chevvai dosham should match (dosham with dosham).
- Same nakshatra: allowed for some stars with different padas; many families avoid it. Say so.
- Dasa sandhi: both starting a new mahadasa within a year of marriage is traditionally avoided.
- Traditions vary between families and regions; present the table and let the families decide. Never call a match "doomed".
