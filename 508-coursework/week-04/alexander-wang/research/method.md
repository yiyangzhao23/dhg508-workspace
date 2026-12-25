# Method — how the archive is built and grown

The same five steps every time; adding material must not break old rows.

## 1. Pull the runway images (Vogue Runway)

`code/extract_vogue.py`:

1. Generates candidate season slugs (`fall-2007-ready-to-wear`,
   `resort-2017`, `spring-2013-menswear`, …) for two brand pages,
   `alexander-wang` and `t-by-alexander-wang`.
2. Fetches each collection page with `curl`, caching the HTML under
   `artifacts/html_cache/` (so a re-run does not hit the site again).
3. From the page's embedded JSON, reads each gallery item's own `url` (which
   names its collection) and pulls the look's master image URL, filename and
   the credit encoded in the filename (`-credit-gorunway`).
4. Reads the page's `pubDate` (printed) and `publishDate` (machine) for the
   date.
5. Writes `artifacts/vogue_alexander-wang.json` and
   `artifacts/vogue_t-by-alexander-wang.json`.

Only items whose `url` contains the exact `/{brand}/` and the collection slug
are kept — the page also embeds "recommended" galleries for other designers.

## 2. Curate the non-runway facts

Under `research/data/`, one row per fact, each with `source_key` and a `note`:

- `sources.json` — every document (publication, author, date, URL).
- `lines.json` — every line, with the source's **original wording** of its
  launch and a normalised year beside it.
- `collaborations.json` — collaborators, original date wording, ISO date.
- `featured_images.json` — images for lines Vogue Runway does not cover.

## 3. Build the database

`code/build_db.py` recreates `alexander-wang.db` from the two Vogue JSON files
plus the four curated files. It maps each collection to a `lines` row
(`product_line` + `gender` → `line_key`), normalises the season label and the
date, and inserts everything inside a schema with explicit foreign keys.
Because the whole file is rebuilt from JSON, a new row is just another JSON
entry.

## 4. Check

`code/check_db.py` samples 20 random rows (seed 2026), re-reads the **cached
original HTML** for each, and compares the stored value. Look rows are also
checked with a live `curl` for HTTP 200. Results go to `checks` and to
`research/checks.md`. Latest run: **20/20 passed**.

## 5. Log and grow

Any change made because an answer was wrong goes into `improvement-log.md`.
Unresolved questions go into `questions.md`. The single skill file
`skills/alexander-wang/SKILL.md` holds both the answering rules and the
“how to grow the archive” steps.

## Known limits

- Vogue Runway is the only image source with both a date and a printed credit
  for every collection; The Met Open Access had only one Alexander Wang object
  and no image; Wikimedia Commons has mostly photos of the designer, not
  products.
- The 305 MB HTML cache is git-ignored; the curated JSON and the scripts are
  enough to rebuild the database.
