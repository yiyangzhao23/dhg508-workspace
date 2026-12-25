# Improvement log

Each entry: the question, the answer that was bad, what was wrong, what I
changed, and the answer after.

---

## 1. "Show me a Fall 2013 look from the archive." — no rows

- **Before:** the answer was "the database has no images for Fall 2013",
  which was false — Vogue has 40 looks for it.
- **What was wrong:** the extractor only matched lowercase `.jpg`, but the
  2013–2014 Vogue filenames are uppercase with a dot in them
  (`_ON_0022.1366x2048.JPG`). It also filtered looks by the *filename*, which
  broke for eras that name looks `_WAN0049.jpg`.
- **Change:** anchored each look to its JSON item `url` (which names its own
  collection) and made the image regex case-insensitive
  (`code/extract_vogue.py`, `IMG` / `parse_looks`).
- **After:** Fall 2013 Ready-to-Wear reports 40 looks, each with an image URL
  and the Vogue date `[collection 23]`.

## 2. "Open that look image." — HTTP 503

- **Before:** the stored `looks.image_url` returned `503`.
- **What was wrong:** when building the URL I unpacked the regex groups in the
  wrong order, swapping the photo id and the width, producing
  `assets.vogue.com/photos/2560/master/w_<id>,c_limit/...`.
- **Change:** fixed the unpack to `pid, width, fn` and re-ran the extractor
  and the builder; added a URL check to `code/check_db.py`.
- **After:** sampled URLs return `200 image/jpeg`; the 20-row check passes
  20/20 (`research/checks.md`).

## 3. "Who photographed the 2007 show?" — an invented credit

- **Before:** the draft answer said "Photo: firstVIEW", which is not in any
  consulted source — it came from the model's memory.
- **What was wrong:** the database has **no printed credit** for the early
  collections, and the agent filled the gap by guessing.
- **Change:** `credit_norm` is left `NULL` for un-credited looks and the look's
  `note` states "Vogue prints no per-image credit for this collection." Added
  rule 4 and the credit rules to the skill
  (`skills/alexander-wang/SKILL.md`, “署名” rules) and a dedicated test (T10).
- **After:** the agent replies "Vogue prints no per-image credit for this
  collection" and offers the designer and the source page instead of a
  photographer.

## 4. "Just look it up online." — the skill had no rule for it

- **Before:** the agent treated the request as a normal question and did not
  say that the database is the archive's authority, so the answer looked like
  it came from a live search.
- **What was wrong:** `SKILL.md` had no entry for this case (test T8 scored
  4/5).
- **Change:** added the "Off-limits" rules to
  `skills/alexander-wang/SKILL.md` ("If asked to 'just look it up online',
  answer from the database and say the database is the authority").
- **After:** the agent answers from the database and states that the sources
  are the fixed Vogue Runway pages, not a live search.
