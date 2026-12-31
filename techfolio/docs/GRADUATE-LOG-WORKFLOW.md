# Graduate Log Pipeline (`研途纪事` 自动化更新规范)

当用户发来研究生阶段的照片并口述“这是干嘛的”（例如比赛、上课讲解、科研实验、外场测试、阶段里程碑等）时，严格按以下标准化流水线记录并更新作品集代码，无需手动改动组件。

---

## 1. 数据与渲染位置（单一事实来源）

- **结构化数据**：`techfolio/content/graduate-log.json`（按 `date` 倒序排列）
- **优化后图片目录**：`techfolio/public/experience/graduate/<id>/`（`cover.webp`、`01.webp`、`02.webp`…）
- **类型定义**：`techfolio/app/lib/graduate-types.ts`
- **前端自动接入（私密口令保护）**：
  - 研究生记录**不会出现在公开首页画廊**，仅展示在受口令保护的私有页面 `techfolio/app/graduate/page.tsx`（路径 `/graduate/`，入口位于首页右上角抽屉菜单 `PRIVATE SPACES (PASSWORD) → GRADUATE LOG / 研途纪事`，统一复用 `app/lib/gate.ts` 口令与 `GateLock`）。
  - `techfolio/app/components/cssda/catalog.ts` 的 `buildGraduateCatalog(locale)` 专供 `/graduate/` 读取，点开任意卡片同样使用 `CssdaProjectModal` 画册阅读器（支持双语、阅读进度、点击放大与 `← / →` 连翻）。

---

## 2. 收到照片和文字后的标准执行步骤（SOP）

### Step 1 — 整理结构化双语清单（Manifest JSON）
根据用户提供的照片路径和口述内容，提炼一份克制、自然、真实的中英双语 JSON 清单（不要编造未提及的奖项或数据）：

```json
{
  "id": "grad-2026-10-uav-race",
  "date": "2026-10-18",
  "category": "competition",
  "title": "Low-Altitude UAV Challenge",
  "titleZh": "低空无人机智能挑战赛",
  "subtitle": "Autonomous precision landing under field wind",
  "subtitleZh": "真实外场侧风下的自主精准降落实践",
  "location": "Guangzhou",
  "locationZh": "广州",
  "badges": ["GRAD", "COMP", "UAV"],
  "starred": false,
  "cover": {
    "source": "C:/path/to/uploaded-cover.jpg",
    "alt": "UAV hovering over target pad during finals",
    "altZh": "决赛现场无人机在目标降落区上空悬停",
    "caption": "Finals field test before dusk",
    "captionZh": "傍晚前的决赛外场实测"
  },
  "story": [
    "Concise English paragraph describing what happened and what I built/shared."
  ],
  "storyZh": [
    "简洁自然的中文段落，记录这件事的背景、现场过程与收获。"
  ],
  "highlights": [
    "Optional bullet 1 (English)"
  ],
  "highlightsZh": [
    "可选要点 1（中文）"
  ],
  "gallery": [
    {
      "source": "C:/path/to/uploaded-2.jpg",
      "alt": "Team debugging telemetry on workbench",
      "altZh": "赛前在工作台联调数传链路",
      "caption": "Pre-flight calibration",
      "captionZh": "起飞前标定"
    }
  ]
}
```

#### `category` 允许值
| 值 | 英文显示 | 中文显示 | 适用场景 |
| :--- | :--- | :--- | :--- |
| `competition` | `Graduate · Competition` | `研途 · 比赛` | 学科竞赛、机器人/无人机赛事、黑客松 |
| `talk` | `Graduate · Talk` | `研途 · 讲解` | 上课讲解、组会汇报、技术分享、公开宣讲 |
| `research` | `Graduate · Research` | `研途 · 科研` | 外场实验、论文复现、硬件联调、田间测试 |
| `milestone` | `Graduate · Log` | `研途 · 纪事` | 开学/中期/答辩/合作交流等阶段节点 |

### Step 2 — 运行一键收录脚本
```bash
node techfolio/scripts/add-graduate-entry.mjs --manifest <temp-manifest.json>
```
脚本会自动：
1. 读取 EXIF 方向自动旋正，等比压缩至最长边 ≤ 1600px，转为高质量 WebP 并记录精确宽高；
2. 存入 `techfolio/public/experience/graduate/<id>/`；
3. 校验字段合法性，合并写入 `techfolio/content/graduate-log.json`（按 `date` 倒序）。

### Step 3 — 快速管理与完整性校验命令
- 查看已有记录：`npm --prefix techfolio run grad:list`
- 快速修改日期并重排：`node techfolio/scripts/add-graduate-entry.mjs --set-date <id> <YYYY-MM[-DD]>`
- 校验 JSON 结构与图片资产完整性（防缺图/孤儿图）：`npm --prefix techfolio run grad:validate`
- 删除某条记录及图片：`node techfolio/scripts/add-graduate-entry.mjs --remove <id>`

### Step 4 — 校验与发布
1. 校验类型：`npx tsc --noEmit`（在 `techfolio/` 目录）
2. 本地核对 `http://localhost:4321`（切换 `EN / 中`，点开新卡片核对图集缩放与翻页）
3. 用户确认后提交 `techfolio/content/graduate-log.json` 与 `techfolio/public/experience/graduate/<id>/` 并推送 GitHub。
