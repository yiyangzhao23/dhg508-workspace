#!/usr/bin/env python3
"""Enumerate Alexander Wang collections on Vogue Runway and pull every look.

For each collection page we keep:

  slug           e.g. "spring-2010-ready-to-wear"
  line           "womenswear" or "menswear"
  season_raw     the label Vogue prints, e.g. "Spring 2010 Ready-to-Wear"
  pub_date       Vogue's own published date, e.g. "September 11, 2009"
  pub_date_iso   same date in ISO form, e.g. "2009-09-12"  (Vogue's value)
  url            the collection page
  looks          [{look, filename, image_url, credit}]

Credits are parsed from the look filename when Vogue prints one there
("...-credit-gorunway.jpg"); older collections carry no credit in the
filename and are left blank (recorded as unknown, never guessed).

Writes artifacts/vogue_collections.json.  Network HTML is cached under
artifacts/html_cache/ so a re-run does not hit the site again.
"""
from __future__ import annotations

import json
import os
import re
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
ART = os.path.join(ROOT, "artifacts")
CACHE = os.path.join(ART, "html_cache")
OUT = os.path.join(ART, "vogue_collections.json")

UA = ("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
      "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122 Safari/537.36")

# Vogue escapes "/" and quotes inside the embedded JSON as \u002F etc.
SLASH = r"(?:/|\\u002F)"
# one image URL: photos/<id>/master/w_<width>[,%2C]c_limit/<filename>
IMG = (r"https:" + SLASH + SLASH + r"assets\.vogue\.com" + SLASH + r"photos"
       + SLASH + r"([a-f0-9]+)" + SLASH + r"master" + SLASH
       + r"w_(\d+)(?:(?:%2C)|,)c_limit" + SLASH
       + r"([^\"\\]+?\.(?:jpg|jpeg|png))")


def candidate_slugs() -> list[str]:
    slugs = []
    for y in range(2007, 2027):
        slugs.append(f"fall-{y}-ready-to-wear")
    for y in range(2007, 2027):
        slugs.append(f"spring-{y}-ready-to-wear")
    for y in range(2007, 2027):
        slugs.append(f"resort-{y}")
    for y in range(2007, 2027):
        slugs.append(f"pre-fall-{y}")
    for y in range(2014, 2027):
        slugs.append(f"spring-{y}-menswear")
        slugs.append(f"fall-{y}-menswear")
        slugs.append(f"resort-{y}-menswear")
        slugs.append(f"pre-fall-{y}-menswear")
    return slugs


def slug_to_season(slug: str) -> tuple[str, str]:
    """Return (line, season_raw)."""
    line = "menswear" if slug.endswith("-menswear") else "womenswear"
    base = slug.replace("-menswear", "")
    m = re.match(r"(fall|spring|resort|pre-fall)-(\d{4})(?:-(ready-to-wear))?$", base)
    if not m:
        return line, slug
    kind, year, rtw = m.group(1), m.group(2), m.group(3)
    label = {
        "fall": "Fall", "spring": "Spring",
        "resort": "Resort", "pre-fall": "Pre-Fall",
    }[kind] + f" {year}"
    if rtw or kind in ("fall", "spring"):
        label += " Ready-to-Wear"
    if line == "menswear":
        label += " Menswear"
    return line, label


def fetch(url: str) -> str | None:
    name = re.sub(r"[^a-zA-Z0-9]+", "_", url)[-180:] + ".html"
    path = os.path.join(CACHE, name)
    if os.path.exists(path):
        with open(path, encoding="utf-8", errors="ignore") as fh:
            return fh.read()
    try:
        body = subprocess.run(
            ["curl", "-sL", "--max-time", "45", "-A", UA, url],
            capture_output=True, timeout=60,
        ).stdout.decode("utf-8", errors="ignore")
    except Exception as exc:  # noqa: BLE001
        print(f"  ! {url}: {exc}", file=sys.stderr)
        return None
    if not body:
        print(f"  ! empty: {url}", file=sys.stderr)
        return None
    with open(path, "w", encoding="utf-8") as fh:
        fh.write(body)
    return body


def parse_looks(html: str, slug: str, brand: str) -> list[dict]:
    """Pull (look, filename, image_url, credit) for this collection only.

    Each gallery item is a JSON object with a `caption` ("Look 3"), a
    `copilotID`, a `url` naming its own collection, and the master image.
    We anchor on that `url` so only this collection's looks are kept -- the
    page also embeds "recommended" galleries for other designers.
    """
    looks: dict[str, dict] = {}

    for chunk in html.split('"caption":"')[1:]:
        cap = re.match(r"([^\"\\]*)", chunk)
        if not cap or not re.match(r"Look\s+\d+", cap.group(1)):
            continue
        um = re.search(r'"url":"([^"]+)"', chunk)
        item_url = um.group(1).replace("\\u002F", "/") if um else ""
        if f"/{brand}/" not in item_url or slug not in item_url:
            continue
        # keep the largest width Vogue offers for this look
        cands = re.findall(IMG, chunk, re.IGNORECASE)
        if not cands:
            continue
        pid, width, fn = max(cands, key=lambda c: int(c[1]))
        image_url = (f"https://assets.vogue.com/photos/{pid}"
                     f"/master/w_{width},c_limit/{fn}")
        cm = re.search(r"-credit-([a-z0-9-]+)\.(?:jpg|jpeg|png)$", fn, re.I)
        looks.setdefault(fn.lower(), {
            "look": cap.group(1),
            "filename": fn,
            "image_url": image_url,
            "credit": cm.group(1).lower() if cm else None,
        })
    return ordered_looks(looks)


def ordered_looks(looks: dict) -> list[dict]:
    def key(item):
        m = re.search(r"(\d+)", item["look"])
        return int(m.group(1)) if m else 0
    return sorted(looks.values(), key=key)


def parse_collection(url: str, slug: str, brand: str, html: str) -> dict | None:
    title = re.search(r"<title>([^<]+)</title>", html)
    product_line = {"alexander-wang": "Alexander Wang",
                    "t-by-alexander-wang": "T by Alexander Wang"}[brand]
    gender, season = slug_to_season(slug)
    pub = re.search(r'"pubDate":"([^"]+)"', html)
    pub_iso = re.search(r'"publishDate":"([^"]+)"', html)
    looks = parse_looks(html, slug, brand)
    return {
        "brand": brand,
        "product_line": product_line,
        "slug": slug,
        "gender": gender,
        "season_raw": season,
        "pub_date_raw": pub.group(1) if pub else None,
        "pub_date_iso": pub_iso.group(1) if pub_iso else None,
        "url": url,
        "title": title.group(1).strip() if title else None,
        "cover_image_url": looks[0]["image_url"] if looks else None,
        "looks": looks,
    }


def run(brand: str) -> list[dict]:
    slugs = candidate_slugs()

    def probe(slug: str):
        url = f"https://www.vogue.com/fashion-shows/{slug}/{brand}"
        html = fetch(url)
        if not html:
            return None
        title = re.search(r"<title>([^<]+)</title>", html)
        if not title or "alexander wang" not in title.group(1).lower():
            return None
        return parse_collection(url, slug, brand, html)

    with ThreadPoolExecutor(max_workers=8) as pool:
        found = [r for r in pool.map(probe, slugs) if r]

    found.sort(key=lambda r: (r["pub_date_iso"] or "9999"))
    out = os.path.join(ART, f"vogue_{brand}.json")
    with open(out, "w", encoding="utf-8") as fh:
        json.dump(found, fh, ensure_ascii=False, indent=1)
    total = sum(len(r["looks"]) for r in found)
    print(f"\nwrote {out}: {len(found)} collections, {total} looks")
    return found


def main() -> None:
    os.makedirs(CACHE, exist_ok=True)
    for brand in ("alexander-wang", "t-by-alexander-wang"):
        for r in run(brand):
            print(f"{r['pub_date_raw'] or '?':>20}  {r['product_line']:22s} "
                  f"{r['season_raw']:30s} {len(r['looks']):3d} looks")


if __name__ == "__main__":
    main()
