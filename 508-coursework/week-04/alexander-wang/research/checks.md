# Week-4 check: 20 random rows vs. the originals

Originals = the cached Vogue Runway HTML in `artifacts/html_cache/`.
Sample seed 2026; **20/20 passed**.

| # | target | db value | original value | result | cause | fix |
|---|---|---|---|---|---|---|
| 1 | collection 41 | August 11, 2016 / 2016-08-11 / Fall 2016 Ready-to-Wear Menswear | pubDate=August 11, 2016; publishDate=2016-08-11T15:45:30.012Z | PASS | — | — |
| 2 | look 2993 | 15-t-by-alexander-wang-fall-2016.jpg -> https://assets.vogue.com/photos/57b5f5e395668ebe123207f1/master/w_2560,c_limit/15-t-by-alexander-wang-fall-2016.jpg | filename found in cached page; image_url HTTP 200 | PASS | — | — |
| 3 | collection 83 | September 16, 2012 / 2012-09-17 / Spring 2013 Ready-to-Wear | pubDate=September 16, 2012; publishDate=2012-09-17T00:00:00.000Z | PASS | — | — |
| 4 | collection 80 | January 5, 2012 / 2012-01-06 / Pre-Fall 2012 | pubDate=January 5, 2012; publishDate=2012-01-06T00:00:00.000Z | PASS | — | — |
| 5 | look 3077 | 07-t-alexander-wang-fall-2017.jpg -> https://assets.vogue.com/photos/598b8d9a9ae6c01c5bf6e4db/master/w_2560,c_limit/07-t-alexander-wang-fall-2017.jpg | filename found in cached page; image_url HTTP 200 | PASS | — | — |
| 6 | look 2346 | 00021-alexander-wang-fall-2025-ready-to-wear-credit-brand.jpg -> https://assets.vogue.com/photos/68a344277695aab959c0b8b1/master/w_2560,c_limit/00021-alexander-wang-fall-2025-ready-to-wear-credit-brand.jpg | filename found in cached page; image_url HTTP 200 | PASS | — | — |
| 7 | look 1807 | _FIO0587.jpg -> https://assets.vogue.com/photos/5cf1ca64747ce181fafb8d3c/master/w_2560,c_limit/_FIO0587.jpg | filename found in cached page; image_url HTTP 200 | PASS | — | — |
| 8 | collection 29 | February 8, 2014 / 2014-02-09 / Fall 2014 Ready-to-Wear | pubDate=February 8, 2014; publishDate=2014-02-09T00:00:00.000Z | PASS | — | — |
| 9 | look 2011 | 00005-alexander-wang-prefall-2023-menswear-credit-brand.jpg -> https://assets.vogue.com/photos/6471194e62b13e5b1bb7ac39/master/w_2560,c_limit/00005-alexander-wang-prefall-2023-menswear-credit-brand.jpg | filename found in cached page; image_url HTTP 200 | PASS | — | — |
| 10 | collection 14 | January 6, 2011 / 2011-01-07 / Pre-Fall 2011 | pubDate=January 6, 2011; publishDate=2011-01-07T00:00:00.000Z | PASS | — | — |
| 11 | look 2244 | 00006-alexander-wang-resort-2025-menswear-credit-brand.jpg -> https://assets.vogue.com/photos/673daed481d12a5179dfaea7/master/w_2560,c_limit/00006-alexander-wang-resort-2025-menswear-credit-brand.jpg | filename found in cached page; image_url HTTP 200 | PASS | — | — |
| 12 | look 3147 | 00001-t-by-alexander-wang-pre-fall-19.jpg -> https://assets.vogue.com/photos/5cf1a2068adc482e6807a754/master/w_2560,c_limit/00001-t-by-alexander-wang-pre-fall-19.jpg | filename found in cached page; image_url HTTP 200 | PASS | — | — |
| 13 | look 1723 | _ALE0197.jpg -> https://assets.vogue.com/photos/5c032f018915032d5a9fb351/master/w_2560,c_limit/_ALE0197.jpg | filename found in cached page; image_url HTTP 200 | PASS | — | — |
| 14 | look 983 | Alexander_Wang_010_1366.1366x2048.JPG -> https://assets.vogue.com/photos/55c6514408298d8be21e74fe/master/w_2560,c_limit/Alexander_Wang_010_1366.1366x2048.JPG | filename found in cached page; image_url HTTP 200 | PASS | — | — |
| 15 | collection 77 | March 21, 2011 / 2011-03-22 / Fall 2011 Ready-to-Wear | pubDate=March 21, 2011; publishDate=2011-03-22T00:00:00.000Z | PASS | — | — |
| 16 | look 2403 | 00003-alexander-wang-resort-2026-credit-brand.jpg -> https://assets.vogue.com/photos/6914d3a0af18025e475f547d/master/w_2560,c_limit/00003-alexander-wang-resort-2026-credit-brand.jpg | filename found in cached page; image_url HTTP 200 | PASS | — | — |
| 17 | collection 72 | September 13, 2025 / 2025-09-13 / Spring 2026 Ready-to-Wear | pubDate=September 13, 2025; publishDate=2025-09-13T02:23:22.893Z | PASS | — | — |
| 18 | collection 66 | August 29, 2024 / 2024-08-29 / Fall 2024 Ready-to-Wear | pubDate=August 29, 2024; publishDate=2024-08-29T13:00:00.000Z | PASS | — | — |
| 19 | collection 65 | June 6, 2024 / 2024-06-06 / Pre-Fall 2024 | pubDate=June 6, 2024; publishDate=2024-06-06T16:00:00.000Z | PASS | — | — |
| 20 | collection 16 | June 14, 2011 / 2011-06-15 / Resort 2012 | pubDate=June 14, 2011; publishDate=2011-06-15T00:00:00.000Z | PASS | — | — |

Errors found in this sample: **0**.
