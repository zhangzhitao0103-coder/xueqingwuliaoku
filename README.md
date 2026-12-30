# 高中全科学情物料库 · 网页版

把《【高中】全科学情物料库.xlsx》整理成一个可检索、可预览、可一键复制 / 下载的静态网站，供销售伙伴快速找到所需物料。

## 内容概览（共 358 份）

| 模块 | 数量 | 来源工作表 |
| --- | --- | --- |
| 学科规划（知识点梳理、各阶段分值、连贯性与重要性、三年规划、分年级学情、试卷结构、提分攻略） | 216 | 学科物料，另有 5 份单独补充的海报 |
| 高考考情（2025 / 2026，数学·语文·英语各卷） | 22 | 2025年高考考情、2026年高考考情 |
| 试卷拆解（高考数学逐题考点 + 点评） | 7 | 2025试卷拆解、2026试卷拆解 |
| 分值分析（2025 语文 / 数学） | 12 | 2025高考试卷模块&分值分析 |
| 学情分析与建议（学科 × 模块） | 52 | 学情分析和学科建议 |
| 分数段话术（学科 × 分数段 × 年级） | 49 | 不同分数段分析建议话术 |

隐藏工作表「副本不同分数段分析建议话术」是重复内容，未收录。

## 主要功能

- 全局搜索（快捷键 `/`）：检索标题、分类、话术正文、表格内容，支持「数学 高一」这类多关键词；分数自动对应分数段（「数学80分」→ 60-90分），兼容「新高考1卷」「3年规划」「不及格」等说法，无结果时给出相近物料
- 首页快选：年级 → 学科 → 分数，记住上次选择；未标年级的物料视为「全学段」，选任何年级都会显示
- 手机端列表分组折叠；微信内打开时，图片改为长按发送 / 保存
- 学科 / 年级 / 年份 / 分数段筛选，左侧分类导航（「学科规划」的细分类只在左侧栏显示，右侧仅保留年级、学科两行筛选），首页「沟通场景」入口与「学科 × 模块」速查矩阵
- 图片查看器：滚轮 / 双指缩放、拖拽、←→ 切换；一键复制图片（可直接粘贴到微信）、下载原图
- 话术与学情建议一键复制；考情、试卷拆解以表格还原
- 收藏、最近查看（保存在浏览器本地）；每份物料都有可分享的链接

## 目录结构

```
site/                 ← 部署这个目录即可（纯静态，无需构建）
  index.html / styles.css / app.js
  data/materials.js   ← 由脚本生成的物料数据
  media/full/*.jpg    ← 高清原图（下载、复制、放大用）
  media/thumb/*.webp  ← 缩略图
  _headers            ← Cloudflare Pages 缓存策略
scripts/
  build_media.py      ← 从 Excel 提取并压缩图片
  build_data.py       ← 从 Excel 抽取结构化数据
  extra_materials.json ← 不在 Excel 中的补充物料
  media_dims.json     ← 图片尺寸（build_media 生成）
```

## 更新物料

更新 Excel 后，在仓库根目录执行：

```bash
mkdir -p /tmp/xq && unzip -o "【高中】全科学情物料库.xlsx" 'xl/media/*' -d /tmp/xq
```

```bash
python3 scripts/build_media.py /tmp/xq/xl/media site/media
```

```bash
python3 scripts/build_data.py
```

单独补充海报（不经过 Excel）：把高清图放到 `site/media/full/名称.jpg`、宽 640 的缩略图放到 `site/media/thumb/名称.webp`，在 `scripts/extra_materials.json` 中加一条（`id` 用新的 `x` 编号），然后执行：

```bash
python3 scripts/build_data.py --extras
```

依赖：Python 3、`openpyxl`、`Pillow`。新增区域如果版式与现有工作表差别较大，需要在 `build_data.py` 中补充对应规则。

## 本地预览

```bash
python3 -m http.server 8000 --directory site
```

然后打开 http://localhost:8000 。

## 部署到 Cloudflare Pages

项目：`xueqingwuliaoku`（https://xueqingwuliaoku.pages.dev ，生产分支 `main`）。

自动部署：`.github/workflows/deploy-pages.yml` 会在 `site/` 有改动并推送到 `main` 时自动发布，也可以在 GitHub 的 Actions 页面手动运行。首次使用前，在仓库 Settings → Secrets and variables → Actions 中添加 `CLOUDFLARE_API_TOKEN`（需要 Cloudflare Pages: Edit 权限）。

手动部署（本地电脑）：

```bash
CLOUDFLARE_ACCOUNT_ID=ca6223fb785580d783aca89458b3d48d npx wrangler pages deploy site --project-name xueqingwuliaoku --branch main
```

注意：Excel 中 11 个 PDF 链接指向石墨文档，带防盗链，无法下载托管，页面中保留为「在石墨文档中打开」，需要用有权限的账号登录查看。
