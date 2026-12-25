#!/usr/bin/env python3
"""Build alexander-wang.db from the extracted runway data + curated facts.

Tables
  sources          one row per consulted document (publication, author, date, url)
  lines            every Alexander Wang product line / label
  collaborations   every confirmed brand collaboration
  collections      one row per runway collection (FK -> lines)
  looks            one row per runway look image (FK -> collections)
  featured_images  non-runway / collaboration images (FK -> lines/collaborations/sources)

Run the same steps again to grow the database: re-run extract_vogue.py, add
JSON rows under research/data/, then re-run this script.
"""
from __future__ import annotations

import json
import os
import sqlite3

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
ART = os.path.join(ROOT, "artifacts")
DATA = os.path.join(ROOT, "research", "data")
DB = os.path.join(ROOT, "alexander-wang.db")

VOGUE_FILES = ["vogue_alexander-wang.json", "vogue_t-by-alexander-wang.json"]

# (product_line, gender) -> line key used in research/data/lines.json
LINE_FOR = {
    ("Alexander Wang", "womenswear"): "main-womens-rtw",
    ("Alexander Wang", "menswear"): "main-mens-rtw",
    ("T by Alexander Wang", "womenswear"): "tbyaw-womens",
    ("T by Alexander Wang", "menswear"): "tbyaw-mens",
}

# Vogue encodes some credits as a slug in the look filename.
CREDIT_NORM = {
    "brand": "Courtesy of the brand (Vogue credit: “brand”)",
    "gorunway": "Gorunway.com",
    "jean-toir": "Jean Toir",
    "steven-klein": "Steven Klein",
    "henrik-blomqvist": "Henrik Blomqvist",
}


def load(path: str):
    with open(path, encoding="utf-8") as fh:
        return json.load(fh)


def parse_season(season_raw: str):
    """('Fall 2007 Ready-to-Wear') -> (kind, year)."""
    import re
    year = None
    m = re.search(r"(18|19|20)\d{2}", season_raw)
    if m:
        year = int(m.group(0))
    low = season_raw.lower()
    if low.startswith("fall"):
        kind = "ready-to-wear (fall)"
    elif low.startswith("spring"):
        kind = "ready-to-wear (spring)"
    elif low.startswith("pre-fall"):
        kind = "pre-fall"
    elif low.startswith("resort"):
        kind = "resort"
    else:
        kind = season_raw
    return kind, year


def date_note(raw, iso):
    if not iso:
        return "no machine date on the page"
    day = iso[:10]
    return (f"Vogue’s own publishDate field = {day}; the date printed on the page "
            f"reads “{raw}”.")


def main() -> None:
    sources = load(os.path.join(DATA, "sources.json"))
    lines = load(os.path.join(DATA, "lines.json"))
    collabs = load(os.path.join(DATA, "collaborations.json"))
    featured = load(os.path.join(DATA, "featured_images.json"))
    collections = []
    for fn in VOGUE_FILES:
        collections.extend(load(os.path.join(ART, fn)))

    if os.path.exists(DB):
        os.remove(DB)
    con = sqlite3.connect(DB)
    con.execute("PRAGMA foreign_keys = ON")
    cur = con.cursor()

    cur.executescript(
        """
        CREATE TABLE sources (
            id           INTEGER PRIMARY KEY,
            source_key   TEXT UNIQUE NOT NULL,
            publication  TEXT,
            author       TEXT,
            source_date  TEXT,
            url          TEXT,
            accessed     TEXT,
            note         TEXT
        );
        CREATE TABLE lines (
            id             INTEGER PRIMARY KEY,
            line_key       TEXT UNIQUE NOT NULL,
            line_name      TEXT NOT NULL,
            category       TEXT,
            launched_raw   TEXT,
            launched_year  INTEGER,
            date_basis     TEXT,
            source_id      INTEGER REFERENCES sources(id),
            runway         INTEGER,
            note           TEXT
        );
        CREATE TABLE collaborations (
            id              INTEGER PRIMARY KEY,
            collaborator    TEXT NOT NULL,
            launch_raw      TEXT,
            launch_date_iso TEXT,
            what            TEXT,
            source_id       INTEGER REFERENCES sources(id),
            note            TEXT
        );
        CREATE TABLE collections (
            id            INTEGER PRIMARY KEY,
            line_id       INTEGER NOT NULL REFERENCES lines(id),
            brand         TEXT,
            product_line  TEXT,
            gender        TEXT,
            season_raw    TEXT,
            season_kind   TEXT,
            season_year   INTEGER,
            pub_date_raw  TEXT,
            date_norm     TEXT,
            date_note     TEXT,
            url           TEXT,
            title         TEXT,
            note          TEXT
        );
        CREATE TABLE looks (
            id            INTEGER PRIMARY KEY,
            collection_id INTEGER NOT NULL REFERENCES collections(id),
            look_no       INTEGER,
            look_raw      TEXT,
            filename      TEXT,
            image_url     TEXT,
            credit_raw    TEXT,
            credit_norm   TEXT,
            source_url    TEXT,
            note          TEXT
        );
        CREATE TABLE featured_images (
            id                INTEGER PRIMARY KEY,
            label             TEXT,
            line_id           INTEGER REFERENCES lines(id),
            collaboration_id  INTEGER REFERENCES collaborations(id),
            image_url         TEXT,
            shows             TEXT,
            date_raw          TEXT,
            credit_raw        TEXT,
            source_id         INTEGER REFERENCES sources(id),
            note              TEXT
        );
        """
    )

    # sources
    src_id = {}
    for s in sources:
        cur.execute(
            "INSERT INTO sources (source_key, publication, author, source_date, url,"
            " accessed, note) VALUES (?,?,?,?,?,?,?)",
            (s["source_key"], s["publication"], s["author"], s["source_date"],
             s["url"], s["accessed"], s["note"]))
        src_id[s["source_key"]] = cur.lastrowid

    # lines
    line_id = {}
    for ln in lines:
        cur.execute(
            "INSERT INTO lines (line_key, line_name, category, launched_raw,"
            " launched_year, date_basis, source_id, runway, note)"
            " VALUES (?,?,?,?,?,?,?,?,?)",
            (ln["key"], ln["line_name"], ln["category"], ln["launched_raw"],
             ln["launched_year"], ln["date_basis"], src_id[ln["source_key"]],
             1 if ln["runway"] else 0, ln["note"]))
        line_id[ln["key"]] = cur.lastrowid

    # collaborations
    collab_id = {}
    for c in collabs:
        cur.execute(
            "INSERT INTO collaborations (collaborator, launch_raw, launch_date_iso,"
            " what, source_id, note) VALUES (?,?,?,?,?,?)",
            (c["collaborator"], c["launch_raw"], c["launch_date_iso"], c["what"],
             src_id[c["source_key"]], c["note"]))
        collab_id[c["collaborator"]] = cur.lastrowid

    # collections + looks
    c_id_by_slug = {}
    n_looks = 0
    for col in collections:
        key = LINE_FOR.get((col["product_line"], col["gender"]))
        if key is None:
            raise SystemExit(f"no line mapping for {col['product_line']}/{col['gender']}")
        kind, year = parse_season(col["season_raw"])
        iso = col.get("pub_date_iso")
        norm = iso[:10] if iso else None
        cur.execute(
            "INSERT INTO collections (line_id, brand, product_line, gender, season_raw,"
            " season_kind, season_year, pub_date_raw, date_norm, date_note, url, title, note)"
            " VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)",
            (line_id[key], col["brand"], col["product_line"], col["gender"],
             col["season_raw"], kind, year, col["pub_date_raw"], norm,
             date_note(col["pub_date_raw"], iso), col["url"], col["title"],
             "season and year read from Vogue’s collection label"))
        cid = cur.lastrowid
        c_id_by_slug[(col["brand"], col["slug"])] = cid
        for lk in col["looks"]:
            import re
            m = re.search(r"(\d+)", lk["look"])
            look_no = int(m.group(1)) if m else None
            credit = lk.get("credit")
            note = ("" if credit else
                    "Vogue prints no per-image credit for this collection.")
            cur.execute(
                "INSERT INTO looks (collection_id, look_no, look_raw, filename,"
                " image_url, credit_raw, credit_norm, source_url, note)"
                " VALUES (?,?,?,?,?,?,?,?,?)",
                (cid, look_no, lk["look"], lk["filename"], lk["image_url"],
                 credit, CREDIT_NORM.get(credit, credit), col["url"], note))
            n_looks += 1

    # featured (non-runway / collaboration) images
    for fi in featured:
        cur.execute(
            "INSERT INTO featured_images (label, line_id, collaboration_id, image_url,"
            " shows, date_raw, credit_raw, source_id, note) VALUES (?,?,?,?,?,?,?,?,?)",
            (fi["label"], line_id.get(fi.get("line_key") or ""),
             collab_id.get(fi.get("collab") or ""), fi["image_url"], fi["shows"],
             fi["date_raw"], fi["credit_raw"], src_id[fi["source_key"]], fi["note"]))

    con.commit()

    counts = {t: cur.execute(f"SELECT COUNT(*) FROM {t}").fetchone()[0]
              for t in ("sources", "lines", "collaborations", "collections",
                        "looks", "featured_images")}
    con.close()
    total = sum(counts.values())
    print(f"wrote {DB}")
    for t, n in counts.items():
        print(f"  {t:16s} {n:5d}")
    print(f"  {'TOTAL':16s} {total:5d} rows "
          f"(runway looks = {n_looks})")


if __name__ == "__main__":
    main()
