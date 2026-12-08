import datetime as dt

import jathagam_core as jc
import porutham


def chart(y, m, d, hh, mm, lat=13.08, lon=80.27):
    return jc.compute("t", "M", dt.datetime(y, m, d, hh, mm), lat, lon, 5.5, on_date=dt.date(2026, 1, 1))


def test_tamil_new_year_2020():
    p = chart(2020, 4, 14, 10, 0, 9.925, 78.12)["panchangam"]
    assert (p["tamil_year_ta"], p["tamil_month_ta"], p["tamil_date"]) == ("சார்வரி", "சித்திரை", 1)


def test_tamil_date_1985():
    p = chart(1985, 12, 31, 8, 0)["panchangam"]
    assert (p["tamil_year_ta"], p["tamil_month_ta"], p["tamil_date"]) == ("குரோதன", "மார்கழி", 16)


def test_planets_and_lagna_in_range():
    c = chart(1998, 3, 14, 6, 45, 9.925, 78.12)
    assert 0 <= c["lagna"]["lon"] < 360
    assert 0 <= c["lagna"]["sign"] < 12
    for p in c["planets"]:
        assert 0 <= p["lon"] < 360


def test_rahu_ketu_opposite():
    P = {p["name"]: p for p in chart(2005, 5, 29, 9, 22)["planets"]}
    assert abs((P["Rahu"]["lon"] - P["Ketu"]["lon"]) % 360 - 180) < 1e-6


def test_dasa_cycle_is_120_years():
    d = chart(1985, 12, 31, 8, 0)["dasa"]
    full = [m["years"] for m in d["mahadasas"][1:10]]
    assert sum(full) == 120 or len(full) < 9
    cur = d["current"]
    assert cur["dasa"]["start"] <= "2026-01-01" <= cur["dasa"]["end"]
    assert cur["bhukti"]["start"] <= "2026-01-01" <= cur["bhukti"]["end"]


def test_star_sign():
    assert porutham.star_sign(0, 1) == 0      # Aswini 1 -> Mesham
    assert porutham.star_sign(2, 1) == 0      # Karthigai 1 -> Mesham
    assert porutham.star_sign(2, 2) == 1      # Karthigai 2 -> Rishabam
    assert porutham.star_sign(26, 4) == 11    # Revathi 4 -> Meenam


def test_porutham_shape():
    r = porutham.match(0, 1, 9, 1)
    assert len(r["rows"]) == 10
    assert 0 <= r["score"] <= 10
    assert isinstance(r["rajju_vedhai_ok"], bool)
