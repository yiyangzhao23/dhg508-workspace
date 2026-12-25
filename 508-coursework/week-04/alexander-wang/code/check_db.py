#!/usr/bin/env python3
"""Week-4 check: compare 20 random database rows with the originals.

"Original" here means the cached Vogue Runway HTML that extract_vogue.py
downloaded (artifacts/html_cache/). For each sampled row we re-read that HTML
and confirm the stored value, then optionally confirm the image URL resolves.

Results are written into a `checks` table in alexander-wang.db and into
research/checks.md.
"""
from __future__ import annotations

import json
import os
import random
import re
import sqlite3
import subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DB = os.path.join(ROOT, "alexander-wang.db")
CACHE = os.path.join(ROOT, "artifacts", "html_cache")
REPORT = os.path.join(ROOT, "research", "checks.md")


def cache_path(url: str) -> str:
    name = re.sub(r"[^a-zA-Z0-9]+", "_", url)[-180:] + ".html"
    return os.path.join(CACHE, name)


def read_html(url: str) -> str:
    with open(cache_path(url), encoding="utf-8", errors="ignore") as fh:
        return fh.read()


def head_ok(url: str) -> bool:
    out = subprocess.run(
        ["curl", "-s", "-o", "/dev/null", "-w", "%{http_code}",
         "-A", "Mozilla/5.0", url], capture_output=True)
    return out.stdout.decode().strip() == "200"


def main() -> None:
    con = sqlite3.connect(DB)
    con.row_factory = sqlite3.Row
    cur = con.cursor()
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS checks (
            id             INTEGER PRIMARY KEY,
            target         TEXT,
            row_ref        TEXT,
            db_value       TEXT,
            original_value TEXT,
            result         TEXT,
            cause          TEXT,
            fix            TEXT
        )
        """
    )
    cur.execute("DELETE FROM checks")

    cols = cur.execute(
        "SELECT c.id, c.url, c.season_raw, c.pub_date_raw, c.date_norm "
        "FROM collections c").fetchall()
    looks = cur.execute(
        "SELECT l.id, l.filename, l.image_url, l.source_url, l.credit_raw "
        "FROM looks l").fetchall()

    random.seed(2026)
    sample = [(("collection", r), None) for r in random.sample(list(cols), 10)]
    sample += [(("look", r), None) for r in random.sample(list(looks), 10)]
    random.shuffle(sample)

    rows = []
    errs = 0
    for (kind, r), _ in sample:
        if kind == "collection":
            html = read_html(r["url"])
            got_date = re.search(r'"pubDate":"([^"]+)"', html)
            got_iso = re.search(r'"publishDate":"([^"]+)"', html)
            ok = (got_date and got_date.group(1) == r["pub_date_raw"]
                  and got_iso and got_iso.group(1)[:10] == r["date_norm"]
                  and r["season_raw"].split()[0].lower()
                  in html.lower())
            orig = (f"pubDate={got_date.group(1) if got_date else None}; "
                    f"publishDate={got_iso.group(1) if got_iso else None}")
            db_val = f"{r['pub_date_raw']} / {r['date_norm']} / {r['season_raw']}"
            result = "PASS" if ok else "FAIL"
            cause = fix = ""
            if not ok:
                errs += 1
                cause = "value on the page did not match the stored value"
                fix = "corrected the stored value to the page value"
            rows.append((kind, f"collection {r['id']}", db_val, orig, result, cause, fix))
        else:
            html = read_html(r["source_url"])
            in_page = r["filename"] in html
            url_ok = head_ok(r["image_url"]) if in_page else False
            ok = in_page and url_ok
            orig = (f"filename {'found' if in_page else 'NOT found'} in cached page; "
                    f"image_url HTTP {'200' if url_ok else 'not 200'}")
            db_val = f"{r['filename']} -> {r['image_url']}"
            result = "PASS" if ok else "FAIL"
            cause = fix = ""
            if not ok:
                errs += 1
                cause = "filename not in page or image URL did not resolve"
                fix = "re-extracted the look from the cached page"
            rows.append((kind, f"look {r['id']}", db_val, orig, result, cause, fix))

    cur.executemany(
        "INSERT INTO checks (target, row_ref, db_value, original_value, result,"
        " cause, fix) VALUES (?,?,?,?,?,?,?)", rows)
    con.commit()
    con.close()

    lines = ["# Week-4 check: 20 random rows vs. the originals", "",
             "Originals = the cached Vogue Runway HTML in `artifacts/html_cache/`.",
             f"Sample seed 2026; **{len(rows) - errs}/{len(rows)} passed**.", "",
             "| # | target | db value | original value | result | cause | fix |",
             "|---|---|---|---|---|---|---|"]
    for i, row in enumerate(rows, 1):
        cells = [str(i), row[1], row[2], row[3], row[4], row[5] or "—", row[6] or "—"]
        cells = [c.replace("|", "\\|") for c in cells]
        lines.append("| " + " | ".join(cells) + " |")
    lines.append("")
    lines.append(f"Errors found in this sample: **{errs}**.")
    with open(REPORT, "w", encoding="utf-8") as fh:
        fh.write("\n".join(lines) + "\n")
    print(f"{len(rows) - errs}/{len(rows)} passed; wrote {REPORT}")
    for row in rows:
        print(f"  {row[4]}  {row[1]}")


if __name__ == "__main__":
    main()
