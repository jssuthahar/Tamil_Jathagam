import json
import os
import subprocess
import sys
from pathlib import Path

S = Path(__file__).resolve().parents[1] / "skills" / "tamil-jathagam" / "scripts"


def run(*args, env=None):
    return subprocess.run([sys.executable, *args], cwd=S, capture_output=True, text=True, env=env, check=True).stdout


def test_predict_json():
    out = run("predict.py", "--date", "14/03/1998", "--time", "6:45AM", "--place", "Madurai",
              "--today", "2026-01-01", "--from", "2024", "--to", "2028", "--format", "json")
    t = json.loads(out)
    text = json.dumps(t, ensure_ascii=False)
    assert "past" in text or "present" in text or "future" in text


def test_profile_roundtrip(tmp_path):
    env = dict(os.environ, TAMIL_JATHAGAM_HOME=str(tmp_path))
    chart = tmp_path / "c.json"
    chart.write_text(run("jathagam.py", "--date", "14/03/1998", "--time", "6:45AM", "--place", "Madurai",
                         "--format", "json"), encoding="utf-8")
    run("profile.py", "save", "--name", "Test Person", "--chart", str(chart), env=env)
    run("profile.py", "event", "Test Person", "--date", "2020-06-01", "--text", "new job", env=env)
    assert "Test Person" in run("profile.py", "list", env=env)
    assert "new job" in run("profile.py", "show", "Test Person", env=env)
    run("profile.py", "delete", "Test Person", env=env)
    assert "Test Person" not in run("profile.py", "list", env=env)


BIRTH = ["--birth-date", "14/03/1998", "--birth-time", "6:45AM", "--birth-place", "Madurai"]


def test_forecast_today_json():
    d = json.loads(run("forecast.py", "today", *BIRTH, "--date", "2026-12-08", "--place", "Chennai", "--format", "json"))
    assert d["weekday_ta"] and d["rahu_kalam"].count(":") == 2
    assert d["tarabalam"]["name"].endswith("தாரை")
    assert 1 <= d["chandrabalam"]["house_from_moon"] <= 12
    assert d["tone"] and d["periods"]["dasa"]
    # Gowri panchangam: Tuesday day starts with Rogam, night with Soram; 8 + 8 parts
    assert [g["name"] for g in d["gowri"]["day"]][:2] == ["ரோகம்", "லாபம்"] and d["gowri"]["night"][0]["name"] == "சோரம்"
    assert len(d["gowri"]["night"]) == 8 and d["nalla_neram"]["day"]


def test_forecast_month_json():
    plan = json.loads(run("forecast.py", "month", *BIRTH, "--from", "2027-01", "--months", "3", "--format", "json"))
    assert [m["month"] for m in plan] == ["2027-01", "2027-02", "2027-03"]
    for m in plan:
        assert m["tone"] and m["dasa"] and isinstance(m["good_days"], list)
        assert all(1 <= d <= 31 for d in m["good_days"])


def test_chart_image_svg(tmp_path):
    chart = tmp_path / "c.json"
    chart.write_text(run("jathagam.py", "--date", "14/03/1998", "--time", "6:45AM", "--place", "Madurai",
                         "--format", "json"), encoding="utf-8")
    out = tmp_path / "c.svg"
    run("chart_image.py", str(chart), "--out", str(out))
    svg = out.read_text(encoding="utf-8")
    assert svg.startswith("<svg") and "ராசி" in svg and "நவாம்சம்" in svg


def test_report_with_forecast(tmp_path):
    chart = tmp_path / "c.json"
    chart.write_text(run("jathagam.py", "--date", "14/03/1998", "--time", "6:45AM", "--place", "Madurai",
                         "--format", "json"), encoding="utf-8")
    out = tmp_path / "j.html"
    run("report.py", str(chart), "--out", str(out), "--date", "2026-12-08", "--months", "2")
    h = out.read_text(encoding="utf-8")
    for sec in ('id="overview"', 'id="inru"', 'id="maadham"', 'id="kaalam"', 'id="kattam"'):
        assert sec in h
