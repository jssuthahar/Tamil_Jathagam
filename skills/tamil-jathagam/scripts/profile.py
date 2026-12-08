#!/usr/bin/env python3
"""Remember people's jathagams between conversations (only with their consent).

Profiles are plain JSON files in ~/.tamil-jathagam/profiles/ (override with TAMIL_JATHAGAM_HOME).
They hold the birth details, the computed summary, life events the person confirmed, and the
questions already answered, so a later session can continue without asking again.

  python profile.py save --name "Kavya" --chart chart.json [--relation self]
  python profile.py list
  python profile.py show kavya
  python profile.py event kavya --date 2022-06 --text "Got first job in Chennai"
  python profile.py note kavya --text "Asked about marriage timing; told 2027-2028 window"
  python profile.py delete kavya
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import re
import sys
from pathlib import Path

HOME = Path(os.environ.get("TAMIL_JATHAGAM_HOME", Path.home() / ".tamil-jathagam")) / "profiles"


def slug(name: str) -> str:
    s = re.sub(r"[^\w]+", "-", name.strip().lower(), flags=re.UNICODE).strip("-")
    return s or "profile"


def path(name: str) -> Path:
    return HOME / f"{slug(name)}.json"


def load(name: str) -> dict:
    p = path(name)
    if not p.exists():
        raise SystemExit(f"No profile {name!r}. Saved: {', '.join(x.stem for x in HOME.glob('*.json')) or 'none'}")
    return json.loads(p.read_text(encoding="utf-8"))


def write(d: dict) -> None:
    HOME.mkdir(parents=True, exist_ok=True)
    d["updated"] = dt.datetime.now().isoformat(timespec="seconds")
    p = path(d["name"])
    p.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
    try:
        os.chmod(p, 0o600)
    except OSError:
        pass
    print(f"saved {p}")


def main():
    ap = argparse.ArgumentParser(description="Saved jathagam profiles")
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("save"); s.add_argument("--name", required=True); s.add_argument("--chart", required=True)
    s.add_argument("--relation", default="", help="self, daughter, son, wife, husband, friend ...")
    sub.add_parser("list")
    for c in ("show", "delete"):
        x = sub.add_parser(c); x.add_argument("name")
    e = sub.add_parser("event"); e.add_argument("name"); e.add_argument("--date", required=True); e.add_argument("--text", required=True)
    n = sub.add_parser("note"); n.add_argument("name"); n.add_argument("--text", required=True)
    a = ap.parse_args()

    if a.cmd == "save":
        c = json.loads(Path(a.chart).read_text(encoding="utf-8"))
        old = json.loads(path(a.name).read_text(encoding="utf-8")) if path(a.name).exists() else {}
        write({"name": a.name, "relation": a.relation or old.get("relation", ""),
               "birth": c["input"],
               "summary": {"lagna": c["lagna"]["ta"], "rasi": c["rasi"]["ta"],
                           "nakshatra": f"{c['nakshatra']['ta']} {c['nakshatra']['pada']}",
                           "chevvai": c["doshas"]["chevvai"]["status"]},
               "events": old.get("events", []), "notes": old.get("notes", []),
               "created": old.get("created", dt.datetime.now().isoformat(timespec="seconds"))})
    elif a.cmd == "list":
        rows = sorted(HOME.glob("*.json")) if HOME.exists() else []
        if not rows:
            print("no saved profiles")
        for p in rows:
            d = json.loads(p.read_text(encoding="utf-8"))
            b = d["birth"]
            print(f"{p.stem}: {d['name']} ({d.get('relation') or '-'}) {b['date']} {b['time']} {b.get('place') or ''} • "
                  f"{d['summary']['rasi']} ராசி, {d['summary']['nakshatra']} • {len(d['events'])} events, {len(d['notes'])} notes")
    elif a.cmd == "show":
        print(json.dumps(load(a.name), ensure_ascii=False, indent=1))
    elif a.cmd == "event":
        d = load(a.name); d["events"].append({"date": a.date, "text": a.text}); d["events"].sort(key=lambda x: x["date"]); write(d)
    elif a.cmd == "note":
        d = load(a.name); d["notes"].append({"at": dt.date.today().isoformat(), "text": a.text}); write(d)
    elif a.cmd == "delete":
        p = path(a.name)
        if p.exists():
            p.unlink(); print(f"deleted {p}")
        else:
            print("nothing to delete")


if __name__ == "__main__":
    main()
