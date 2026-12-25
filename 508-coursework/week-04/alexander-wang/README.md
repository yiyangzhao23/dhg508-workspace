# Alexander Wang, 2005–present: an archive of lines and dated, credited images

A week-3/week-4 project: turn real material into **rows**, put the rows in a
**relational SQLite database**, and write a **skill** that turns the database
into an agent (the **Archivist**) with proof that everything it says is
grounded.

Every image here is real and carries a **date** and an **author**. The
author is usually the **photographer/credit printed by the source** (e.g.
`Gorunway.com`, `Yannis Vlamos / Indigital.tv`, `Juergen Teller`); the
product's own author is the designer, **Alexander Wang**. Where the source
prints no credit, the row stores `NULL` and says so — nothing is guessed.

## What is in the database

`alexander-wang.db` — six tables, 3317 rows:

| table | rows | what |
|---|---|---|
| `sources` | 24 | every document consulted: publication, author, date, URL |
| `lines` | 14 | every Alexander Wang line/label since 2005, with launch wording |
| `collaborations` | 6 | H&M, adidas Originals, Uniqlo, Bvlgari, Trojan, Linda Farrow |
| `collections` | 106 | every runway collection (74 main + 32 T by Alexander Wang) |
| `looks` | 3154 | every runway look image, with URL, date and credit |
| `featured_images` | 13 | images for lines Vogue Runway does not cover (bags, shoes, eyewear, OBJECTS, collabs) |
| `checks` | 20 | the verification sample (written by `code/check_db.py`) |

Foreign keys: `lines.source_id → sources.id`,
`collaborations.source_id → sources.id`, `collections.line_id → lines.id`,
`looks.collection_id → collections.id`,
`featured_images.{line_id, collaboration_id, source_id} → …`.

## Coverage of "every line"

| line | images |
|---|---|
| Women's ready-to-wear (main) | 61 collections / 2204 looks |
| Men's ready-to-wear (main) | 13 collections / 251 looks |
| Women's T by Alexander Wang | 31 collections / 685 looks |
| Men's T by Alexander Wang | 1 collection / 14 looks |
| Handbags, Footwear, Eyewear, OBJECTS, collaborations | `featured_images` (13 sourced, dated, credited) |
| Denim, Jewelry, Bodywear, small leather goods, fragrance | documented in `lines`, **no attributable image found** (see `questions.md`) |

## How to rebuild

```bash
python3 code/extract_vogue.py   # pull every look from Vogue Runway (cached)
python3 code/build_db.py        # build alexander-wang.db from the JSON
python3 code/check_db.py        # re-check 20 random rows vs. the originals
```

`artifacts/` holds the 305 MB HTML cache and the extraction JSON; it is
git-ignored and can be deleted and rebuilt. Raw originals are never edited in
place; the extracted facts live as JSON under `research/data/`.

## Files

| file | what |
|---|---|
| `research/data/*.json` | curated, sourced facts (sources, lines, collaborations, featured images) |
| `research/method.md` | the steps, so new material is added the same way |
| `research/checks.md` | the 20-row check against the originals |
| `skills/alexander-wang/SKILL.md` | the single skill file: what the DB is, how to cite and refuse, schema, example queries, date/name/credit rules, and how to grow the archive |
| `rubric.md`, `test-questions.md` | how answers are scored, and 12 scored tests |
| `improvement-log.md` | three-plus before/change/after entries |
| `questions.md` | unresolved questions |

## Sources

Vogue Runway (collections, dates, image credits), the CFDA member profile
(line launches), H&M Group press releases, WWD, British Vogue, Hypebeast and
Vogue articles for the collaborations. All are listed with author and date in
`research/data/sources.json`.
