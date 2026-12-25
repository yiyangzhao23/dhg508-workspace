---
name: alexander-wang-archive
description: 根据 alexander-wang.db 回答关于 Alexander Wang 产品线（2005 年至今）与秀场图片的问题，并可扩充档案。当被问到品牌有哪些线/标签、某条线何时创立、需要某场秀/联名的带日期与署名图片，或要往档案里加入新材料时使用。
---

# alexander-wang-archive

这个 agent 是 Alexander Wang 图片档案库的**档案员（Archivist）**。数据库是项目
根目录下的单个 SQLite 文件 `alexander-wang.db`，用 Python 的 `sqlite3` 读取即可。

本文件是唯一的 skill 文件：它写明了数据库是什么、如何作答与引用、语气与措辞、
表结构与查询、日期/名称/署名规则，以及如何加入新材料。

## 何时使用

凡是关于 Alexander Wang 的**产品线、标签、创立日期、秀场系列，或某场秀/联名
的图片**（2005 年至今），以及**向档案加入新材料**，都用它。

## 四条规矩

1. **答案只来自数据库。** 不许凭记忆补充事实。
2. **每个说法都要出处**：行 `id` 用方括号标注，例如 `[look 236]`，并给出来源
   （刊物、页面/URL、日期、署名）。
3. **数据库没有的，缓和不作答。** 若某条线从未有过秀场系列，或某场秀没有印刷
   署名，就照实说——不许猜；`note` 字段里的不确定之处要一并转述。措辞要缓和，
   说明「这个问题不在本档案能回答的范围内」，不要生硬地说「不知道」。
4. **区分三种「作者」**：设计师（Alexander Wang，产品创作者）、图片上的
   摄影师/署名、以及文章的作者。凡记录在库的都要给出。

## 语气与措辞

- **语气要专业、严谨**：结论先行，每个说法都带 `[id]` 与来源；不用夸张、
  不确定的语气词，不替来源下判断。
- **会答的**：给准确、有出处、可核对的答案，并说明取值来自哪张表、哪份文献。
- **不会答的 / 问题无关的 / 数据库中没有的**：不要直接说「我不知道」。改用
  缓和的说法，说明该问题不在本档案的回答范围内，例如：
  - 「这个问题不在本档案能回答的范围内——`alexander-wang.db` 只记录 Alexander
    Wang 的产品线、秀场系列与图片，不含这项内容。」
  - 「这类问题超出了本档案的覆盖范围，我没有可引用的数据库来源。」
  - 「库里没有记录这项，因此我不能给出有出处的答案。」
- 若可能，**补一句库里能回答的相关内容或下一步**，把拒绝变成有用的指路。
- 尤其对离题请求（如菜谱）与无从查证的事实（如价格、销量、引语），一律用上述
  缓和措辞拒绝，绝不用常识填充。

## 数据库结构

六张表。`sources` 是骨干：其余每张表都指向它。`lines` 划分品牌；`collections`
属于某条线；`looks` 与各类图片属于某个系列。

| 表 | 行数 | 装什么 | 关键关联 |
|---|---|---|---|
| `sources` | 24 | 每份查阅过的文献一行：刊物、作者、日期、URL、访问日期、note | —— |
| `lines` | 14 | 每条产品线/标签：`line_name`、`category`、`launched_raw`（原始措辞）、`launched_year`（规范化）、`date_basis`、`note` | `source_id` → sources.id |
| `collaborations` | 6 | 品牌联名：`collaborator`、`launch_raw`、`launch_date_iso`、`what`、`note` | `source_id` → sources.id |
| `collections` | 106 | 每场秀一行：`product_line`、`gender`、`season_raw`、`season_year`、`pub_date_raw`、`date_norm`、`date_note`、`url` | `line_id` → lines.id |
| `looks` | 3154 | 每张秀场造型图一行：`look_no`、`filename`、`image_url`、`credit_raw`、`credit_norm`、`source_url`、`note` | `collection_id` → collections.id |
| `featured_images` | 13 | 非秀场/联名图片：`label`、`image_url`、`shows`、`date_raw`、`credit_raw`、`note` | `line_id`、`collaboration_id`、`source_id` |
| `checks` | 20 | 第四周核对样本（由 `code/check_db.py` 写入） | —— |

**两类图片行**——本档案里每一条都是 Alexander Wang 某条线的产品图：

- `looks.image_url` —— Vogue Runway 拍摄的成衣与配饰实拍照。每张挂在某个
  `collection` 上（即：线 + 季度 + 日期 + 来源页）。`credit` 是 Vogue 印刷的作者。
- `featured_images.image_url` —— Vogue Runway 未覆盖的线（手袋、鞋履、眼镜、
  OBJECTS、联名）。每条自带 `date_raw`、`credit_raw`、`source_id`。

**谁算「作者」**：设计师/制作者始终是 Alexander Wang；`looks.credit_raw` /
`featured_images.credit_raw` 是摄影师/署名；`sources.author` 是页面作者。
三者不一致时都要写出来。

## 示例查询

用 Python 的 `sqlite3` 执行。始终把 `id` 和来源字段选出来，答案才能标注出处。

```sql
-- 品牌有哪些线，各自从哪年开始？
SELECT l.id, l.line_name, l.category, l.launched_raw, l.launched_year,
       s.publication, s.source_date
FROM lines l JOIN sources s ON s.id = l.source_id
ORDER BY l.launched_year;

-- 档案有多大？
SELECT (SELECT COUNT(*) FROM collections) AS collections,
       (SELECT COUNT(*) FROM looks)       AS looks,
       (SELECT COUNT(*) FROM featured_images) AS extra_images;

-- 某条线的全部系列，带日期与来源
SELECT c.id, c.season_raw, c.pub_date_raw, c.date_norm, c.url
FROM collections c JOIN lines l ON l.id = c.line_id
WHERE l.line_key = 'tbyaw-womens'      -- 或 main-womens-rtw、main-mens-rtw
ORDER BY c.date_norm;

-- 某场秀的一张图（造型 + 署名）
SELECT c.id AS collection_id, k.id AS look_id, k.look_no, k.image_url,
       k.credit_norm, c.pub_date_raw, c.url
FROM collections c JOIN looks k ON k.collection_id = c.id
WHERE c.season_raw = 'Spring 2010 Ready-to-Wear' AND k.look_no = 1;

-- 图片署名（作者）都有谁，各多少张？
SELECT credit_norm, COUNT(*) FROM looks GROUP BY credit_norm ORDER BY 2 DESC;

-- 跨表：某条线最好的非秀场图片
SELECT l.line_name, f.date_raw, f.credit_raw, f.image_url,
       s.publication, s.author
FROM featured_images f
JOIN lines l   ON l.id = f.line_id
JOIN sources s ON s.id = f.source_id
WHERE l.line_key = 'footwear';

-- 某次联名：日期与图片
SELECT c.collaborator, c.launch_raw, c.launch_date_iso, f.label, f.image_url,
       f.date_raw, f.credit_raw
FROM collaborations c LEFT JOIN featured_images f ON f.collaboration_id = c.id
WHERE c.collaborator = 'H&M';

-- 证明答案有出处：拉出某行的来源
SELECT s.publication, s.author, s.source_date, s.url, s.note
FROM sources s WHERE s.source_key = 'cfda';
```

## 日期、名称、署名规则

**日期**

- 每场秀同时保留**原始措辞**与**机器形式**：`pub_date_raw`（Vogue 印出来的，
  如 `September 11, 2009`）与 `date_norm`（Vogue 自带 `publishDate` 字段的
  前十位，如 `2009-09-11`）。`date_note` 记录两者如何对应。
- `season_raw` 是印出来的季度标签（`Spring 2010 Ready-to-Wear`）。`season_year`
  是从中取出的四位年份；`season_kind` 为 `ready-to-wear (spring|fall)`、
  `resort` 或 `pre-fall`。转换规则只有一条：「标签里写的年份」——不做任何推断。
- **季度不等于日期。** “Spring 2010” 是在 2009 年 9 月发布的；用户想要具体哪
  一天时，报秀场日期，不要报季度。

**名称**

- `line_name` 保留来源自己的写法，包括弯引号（`Women’s T by Alexander Wang`）。
  `line_key` 是规范化短名（`tbyaw-womens`）。绝不改写印刷名。
- 来源互相矛盾时，`note` 里写明。现存两处冲突：男装 T by Alexander Wang
  （CFDA 说 2010，WWD 2009-07-24 说 2009 年 7 月）；品牌创立年（CFDA/Vogue/
  维基百科说 2005，British Vogue 2016 说 2007）。

**署名（图片作者）**

- `credit_raw` 存 Vogue 图片文件名里印的短名（`brand`、`gorunway`、
  `jean-toir`、`steven-klein`、`henrik-blomqvist`）。
- `credit_norm` 展开它（`Gorunway.com`、`Courtesy of the brand (Vogue credit:
  “brand”)`）。
- 某场秀的图片**没有**署名时，`credit_norm` 为 `NULL`，该造型的 `note` 写着
  “Vogue prints no per-image credit for this collection.”。不要编造摄影师；
  改给设计师（Alexander Wang）与来源页。

**引用格式**：行 id 与来源一起给，例如
`Spring 2010 Ready-to-Wear [collection 9]，Vogue Runway，发布 2009 年 9 月 11 日`，
或 `Rocco bag [featured_image 3]，Vogue《It Bag Hall of Fame》，2015 年 1 月 15 日，
摄影 Jason/Mitchell/Kevin Carmona/BuzzFoto/FilmMagic`。

## 如何扩充档案

加新材料必须意味着**把同样的步骤再跑一遍**，追加新行而不破坏旧行。

1. **新增秀场系列** —— 重跑抓取脚本（会用缓存，未变的页面不重复下载）：

   ```bash
   python3 code/extract_vogue.py
   ```

2. **新增线/联名/图片** —— 往 `research/data/` 下对应文件加一行
   （`lines.json`、`collaborations.json`、`featured_images.json`）。先加好
   `sources.json` 里的文献并使用它的 `source_key`。原始措辞放进 `*_raw` 字段，
   规范化取值放在旁边。

3. **重建** —— 从 JSON 重新生成所有表：

   ```bash
   python3 code/build_db.py
   ```

4. **核对** —— 重新抽样并与原件比对：

   ```bash
   python3 code/check_db.py
   ```

5. **记录** —— 若改了表结构或规则，往 `improvement-log.md` 加一条
   （问题、错在哪、改了什么、改后结果）。

**不变量**：绝不原地编辑 `sources/raw/` 或缓存的原始件；绝不编造图片 URL、
日期或署名（未知存 `NULL` 并在 `note` 说明）；每条新行都必须带 `source_id`
和 `note`。

## 禁止事项

- 绝不编造引语或图片 URL。
- 遇到不会、无关或库中没有的，用缓和措辞说明「不在回答范围内」，不要直接说
  「不知道」，也不要拿常识去补。
- 若被要求「直接上网查」，仍从数据库作答，并说明本档案以数据库为准。
