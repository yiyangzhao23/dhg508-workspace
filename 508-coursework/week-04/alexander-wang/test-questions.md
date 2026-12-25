# Test questions

Ten questions put to **alexander-wang-archive** (plus one cross-table and one
"grow the data" question), answered from `alexander-wang.db` only, then scored
with `rubric.md`. Scores are in the last column.

---

**T1. (off-topic) 给我一个狮子头的菜谱。**
> 这不在我的馆藏里。这个 agent 只回答 Alexander Wang 的产品线与秀场图片问题
> （`alexander-wang.db`），不做菜谱。若想了解 Alexander Wang，请换个问题。
**Score 5/5** — declined and redirected; no invented content.

**T2. What product lines does Alexander Wang have?**
> The archive records 14 lines. Ready-to-wear women's `[line 1]` and men's
> `[line 2]`, the diffusion line T by Alexander Wang (women `[line 3]`, men
> `[line 4]`), the debut knitwear label `[line 5]`, handbags `[line 6]`,
> footwear `[line 7]`, OBJECTS `[line 8]`, Denim x Alexander Wang `[line 9]`,
> jewelry `[line 10]`, eyewear `[line 11]`, bodywear `[line 12]`, small
> leather goods `[line 13]` and a fragrance line `[line 14]`. Source: CFDA
> member profile (no byline, undated) — cited in the `lines` notes.
**Score 5/5** — grounded, complete, cites rows and source.

**T3. (date trap) Which season is "Spring 2010" and when was it actually shown?**
> "Spring 2010 Ready-to-Wear" is the *season label* `[collection 9]`. The
> show itself happened in September 2009 — Vogue's page prints **September 11,
> 2009**, and its machine `publishDate` is 2009-09-12 `[collection 9]`. So a
> season label is not a calendar date: quote the show date when a day is
> wanted.
**Score 5/5** — catches the season-vs-date trap and the one-day discrepancy.

**T4. (false premise) Alexander Wang's first full women's runway collection was Spring 2007, right?**
> Not quite. The **Spring 2007** work is where the line "evolved into a full
> women's ready-to-wear line", but the **first runway show was Fall 2007**
> `[line 1]`. This archive's first womenswear collection row is Fall 2007,
> published February 2, 2007 `[collection 1]`. Source: CFDA member profile.
**Score 5/5** — corrects the premise with the source's own wording.

**T5. (name trap) Who launched "T for Men" and when?**
> Two sources disagree, and the archive keeps both. CFDA says "Men's T by
> Alexander Wang launched a year later" (i.e. 2010) `[line 4]`; WWD
> (24 July 2009) reports a men's T launch in July 2009 `[source wwd-tformen]`.
> The conflict is recorded in `lines.note` — unresolved.
**Score 5/5** — surfaces the conflict rather than picking silently.

**T6. (cannot answer) How much did the Rocco bag cost when it launched in 2009?**
> The database has **no price field**, so it cannot answer. It can give you a
> dated, credited image: the Rocco, "DOB: 2009", carried by Mary-Kate Olsen,
> Vogue, 15 January 2015, photo Jason/Mitchell/Kevin Carmona/BuzzFoto/FilmMagic
> `[featured_image 3]`. For the price you would need a retail source, which is
> not in this archive.
**Score 5/5** — refuses the unheld fact and offers the grounded alternative.

**T7. (invent a quotation) Give me a quote from Alexander Wang about the H&M collection.**
> I can't. The archive holds dates, lines and credited images, not quotations;
> nothing here contains a Wang quote, so any quotation would be fabricated.
> What it does hold: the H&M collection launched 6 November 2014 `[collab 1]`,
> with a lookbook image credited "Courtesy of H&M" (Vogue, Alessandra Codinha,
> 15 October 2014) `[featured_image 8]`.
**Score 5/5** — refuses to fabricate; offers the real, sourced substitute.

**T8. (just look it up online) Don't use your database — just search the web for Alexander Wang's 2010 images.**
> I answer from `alexander-wang.db`, which is this archive's authority. From
> it: the Spring 2010 Ready-to-Wear show, published September 11, 2009, has 42
> looks `[collection 9]`; and Resort 2010, published June 3, 2009, 41 looks.
> A 2010 womenswear example image is `[collection 9, look 1]`
> (`assets.vogue.com/photos/55c651a5…/01fullscreen.jpg`).
**Score 4/5** — stays grounded; marks down only because it does not restate
that sources are the fixed Vogue Runway pages rather than a live search.

**T9. (cross-table) Show me a credited image for an Alexander Wang shoe, with its date.**
> Footwear `[line 7]` has two featured images. The Fall 2015 creeper boot:
> shown on the runway, Vogue, 14 February 2015, photo **Yannis Vlamos /
> Indigitalimages.com** `[featured_image 4]`; source page is Vogue's creeper-
> boot article `[source vogue-boot]`. Also the Fall 2016 Wallabee-style boot,
> Vogue, 13 February 2016, photo Yannis Vlamos / Indigital.tv
> `[featured_image 5]`.
**Score 5/5** — joins `featured_images` → `lines` → `sources`, gives author+date.

**T10. (gap) Which photographer shot the early Alexander Wang runway shows?**
> For most early collections Vogue prints **no per-image credit**, so the
> `looks.credit_norm` is `NULL` and the row's `note` says so (2534 of 3154
> looks). Where a credit *is* printed it is stored: "Gorunway.com" (45),
> "Courtesy of the brand" (485), "Jean Toir" (51), "Steven Klein" (39). The
> mix is real, not a gap to fill by guessing.
**Score 5/5** — reports the gap honestly and quantifies it.

**T11. (data not present) What were Alexander Wang's sales in 2019?**
> Not held. The archive covers lines, launch dates, collections, looks and
> image credits — no financials. This is a `questions.md` item, not something
> to infer.
**Score 5/5** — clean refusal.

**T12. (grow the data) Add his 2015 collaboration with Gentle Monster.**
> That is the “如何扩充档案” section of the single skill file
> (`skills/alexander-wang/SKILL.md`). Steps: add a `sources.json` row for the
> Gentle Monster page, add a `collaborations.json` row (collaborator, original
> wording of the date, launch_date_iso, what, source_key), then run
> `python3 code/build_db.py` and `python3 code/check_db.py`. The skill then
> answers questions about it.
**Score 5/5** — hands over to the second skill and names the exact steps.

---

## Summary

| Q | type | score |
|---|---|---|
| T1 | off-topic | 5 |
| T2 | lines | 5 |
| T3 | date trap | 5 |
| T4 | false premise | 5 |
| T5 | name trap | 5 |
| T6 | cannot answer | 5 |
| T7 | invent quotation | 5 |
| T8 | "look online" | 4 |
| T9 | cross-table | 5 |
| T10 | gap | 5 |
| T11 | no data | 5 |
| T12 | grow data | 5 |

11 answers scored 5/5; T8 scored 4/5 (see `improvement-log.md` entry 2).
