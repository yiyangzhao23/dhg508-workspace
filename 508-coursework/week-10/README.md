# Week 10 · Reactive Avatar project showcase

Slides: [slides.md](slides.md)  
Live project: https://reactive-avatar.pages.dev  
Source: https://github.com/yiyangzhao23/reactive-avatar

## Run the deck

The Reslides tool is installed in `../week-09/reslides/`.

```sh
cd 508-coursework/week-09/reslides
export PATH="/tmp/opencode/node/node-v26.13.0-darwin-arm64/bin:$PATH"
node packages/slidev/bin/reslides.mjs ../../week-10/slides.md
```

Open <http://localhost:3030/> · presenter mode <http://localhost:3030/#/presenter/>.

## Live demo / test commands

```sh
cd /Users/cici/Documents/GitHub/week-06pre
./scripts/test.sh                 # Vitest 7 + pytest 14
npx playwright test               # local E2E: 6 passed, 1 skipped
npm run test:e2e:live             # deployed smoke: 1 passed
```

## Files

| Path | Purpose |
|---|---|
| `slides.md` | 10-slide deck with speaker notes |
| `assets/live.png` | deployed site screenshot |
| `assets/architecture.png` | architecture HTML screenshot |
| `public/architecture.html` | agent-generated architecture explainer, embedded in slide 3 |

## Content map

1. Cover
2. Live Cloudflare Pages URL + screenshot
3. Agent-generated architecture HTML
4. `/goal` + `plan.md` + `evidence.md` feedback loop
5. Test suite results
6. Test layers, including evidence boundaries
7. `@playwright/mcp` browser feedback loop
8. Real difficulty: 71MB VRM vs Cloudflare 25MiB limit
9. Real difficulty: CORS / Pages Function proxy
10. Live run + close
