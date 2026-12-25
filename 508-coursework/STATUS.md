# DHG508 课程作业总览

对照课程仓库 <https://github.com/boan-anbo/dhg508-workspace/tree/main/508-coursework>
的 week-01…week-11 整理（2026-12-25）。每周期望交付见各周 `instructions.md`。

图例：✅ 已保存 · ◐ 从会话日志补全 · ▢ 课上讲过

## 周次总览

| 周 | 课程日期 | 主题 | 状态 | 本地位置 / 说明 |
|---|---|---|---|---|
| 01 | 9 月 9 日 | 环境、fork/clone、自我介绍 | ✅ | `assignments/week-01/self-introduction.md`；课程日志 `week-01/course-log.md` |
| 02 | 9 月 16 日 | 历史问题 + 两个来源 + OCR | ✅ | `assignments/week-02/answer.md`；项目 `projects/pku_coeducation/` |
| 03 | 9 月 23 日 | 小数据库 + skill | ✅ | `week-03/vogue-1892/`、`week-03/vogue-riding-skirt/` |
| 04 | 9 月 30 日 | 关系数据库 + 渐进式 skill | ✅ | `week-04/vogue/`（9 期 Vogue，7 表 1876 行）、`week-04/alexander-wang/`（7 表 3337 行） |
| 05 | 10 月 6–7 日 | skill 重构 + 自己的 app | ✅ | `week-05/skill-old/`、`skill-new/`、`vogue-app/`、`README.md` |
| 06 | 10 月 14 日 | 个人任务 + 项目计划 | ✅ | `week-06/README.md`（2026-12-25 补全）；`questions.md` Week 06 |
| 07 | 10 月 21 日 | 图像与 3D 生成：有历史的物件 | ▢ 课上讲过 | `week-07/README.md` |
| 08 | 10 月 28 日 | 历史模拟：875 S Bundy | ✅ | `week-08/`（README、sources.md、evidence-table.md、prompts.md、scene/） |
| 09 | 11 月 4 日 | 学术定位 + Reslides 展示 | ✅ | `week-09/`（slides.md、speech_script.md、research/、assets/） |
| 10 | 11 月 18 日 | 反馈闭环、测试、公开部署 | ✅ | `week-10/`（slides.md、README.md、public/architecture.html、assets/）；线上 <https://reactive-avatar.pages.dev> |
| 11 | 11 月 25 日 | 期末论文 + post-mortem | ✅ | `week-11/paper/`（新版小可论文 `main.tex`、`design-paper.pdf` 6 页、`evidence.csv`、`evidence-table.tex`、`references.bib`、新版 `schematic.png`）、`week-11/docs/`、`week-11/README.md` |

## 期末项目：Reactive Avatar / 小可

- 当前论文对应：小可 v0.3，源码 `/Users/cici/Documents/xu/小可-v0.3/xiaoke-v0.3-source/`
- 早期线上原型：<https://reactive-avatar.pages.dev>
- 早期源码：`/Users/cici/Documents/GitHub/week-06pre/`
  （remote：`git@github.com:yiyangzhao23/reactive-avatar.git`）
- 对应周次：06（原型）、09（Reslides）、10（部署与测试展示）、11（论文）

## 非 DHG508 内容（已写入 .gitignore，不提交）

- `508-coursework/vogue/`：Vogue 原始 PDF（约 2 GB，Week 04/05 素材）
- `508-coursework/资治通鉴.txt` / `.epub`
- `DHG501_Final_Paper_Yiyang_Zhao.*`
- `projects/mingshi_collocations/`、`projects/triad_1960/`（DHG502 项目）
- `508-coursework/week-04/alexander-wang.zip`（重复压缩包）

## 整理记录

- 2026-12-22：恢复被删除的课程文件；补齐各周 `instructions.md`；从会话日志补写 Week 6；
  新建 Week 7 课堂记录；把 Week 11 `paper/` 与 `docs/` 复制到 `week-11/`。
- 2026-12-25：补全 `assignments/week-01/self-introduction.md` 与 Week 6 个人任务 / 项目计划；
  Week 11 换成小可新版论文（正文约 2,030 词），重做证据表与 `schematic.png`，
  用 XeLaTeX 编译出 `design-paper.pdf`（6 页）；`.gitignore` 排除大 PDF、缓存和其他课程文件。
