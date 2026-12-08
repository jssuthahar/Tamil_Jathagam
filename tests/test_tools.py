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
