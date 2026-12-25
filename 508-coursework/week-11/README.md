# Week 11 · Final paper & post-mortem

课程要求见 [`instructions.md`](instructions.md)；`paper-template/` 是课程原模板。

## 已完成的交付件

从 `~/Documents/GitHub/reactive-avatar/week11/` 复制（2026-12-22 整理）：

| 文件 | 内容 |
|---|---|
| `paper/main.tex` | 期末设计论文（正文约 2,030 词；含表格与参考文献约 2,250 词；六节、`biblatex-chicago`） |
| `paper/design-paper.pdf` | XeLaTeX 编译出的 PDF（6 页，2026-12-25） |
| `paper/evidence.csv` | 10 条主张 / 设计要素（`claim,evidence,locator,level,limit`） |
| `paper/evidence-table.tex` | 由 `make_evidence_table.py` 自动生成的表格 |
| `paper/references.bib` | 参考文献（Weizenbaum 1966、Agre 1994、Bender et al. 2021 等） |
| `paper/make_evidence_table.py` | CSV → LaTeX 生成器 |
| `paper/outline.md` | 论文大纲 |
| `paper/schematic.png` | 小可 v0.3 架构与边界示意图（2026-12-25 重画） |
| `docs/plan.md` | 范围锁定与项目计划 |
| `docs/user-feedback.md` | 两位外部测试者反馈与回归测试 |
| `docs/schematic.png` | 架构示意图（与 paper 相同，新版） |

## 期末项目：Reactive Avatar / 小可

- 当前论文对应：小可 v0.3，源码在 `projects/xiaoke/`（独立仓库：<https://github.com/yiyangzhao23/xiaoke-v0.3>）
- 早期线上原型：<https://reactive-avatar.pages.dev>（<https://github.com/yiyangzhao23/reactive-avatar>）
- 测试（在项目仓库运行）：

```sh
./scripts/check.sh --full
npx vitest run          # 10 passed
uv run pytest           # 15 passed
npx playwright test     # 10 passed, 1 skipped
npm run test:e2e:live   # 1 passed
```

## 重新生成表格

```sh
python3 paper/make_evidence_table.py
```

## 编译说明

- `paper/design-paper.pdf` 已用 XeLaTeX（含 biblatex + biber）编译，共 6 页。
- 本机没有登录 Overleaf；若要在 Overleaf 重编，上传 `paper/` 文件夹，
  Compiler 选 XeLaTeX 即可。
- `reactive-avatar/week11/paper/` 已同步为新版（含 PDF 与 schematic.png）。
