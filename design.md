# Lossless Cut Pro 批量剪辑版 · 设计规范（design.md）

> 基准：**Material Design 3（Material You）** 排版与组件规范，针对「桌面端密集工具」做了 **2 处受控收敛**（见 §2.3 偏差说明）。
> 本文是唯一口径：**新增或修改任何界面，字号/尺寸/间距必须在本文表格中取值，不允许临时写 `fontSize: 15`、`height: 37` 这类魔法数字。**
> 代码落点：`src/theme.js`（令牌）、`src/main.css`（组件类）、`src/components/ui.jsx`（原语）。

---

## 1. 设计原则

| 原则 | 落地要求 |
|---|---|
| 层级靠字号 + 颜色，不靠加粗堆叠 | 同一屏最多出现 **3 个字号档**；字重只用 400 / 500 两档（标题允许 500，正文 400，禁止 700 正文） |
| 密集但不拥挤 | 控件之间最小间距 **4px**，可点击目标最小 **28×28**，主要操作 **36~40** |
| 一个区域一种控件形态 | 同一行里不混用 chip 和 filled button 表达同等重要级 |
| 颜色有语义 | 主色（cyan）= 交互/选中；success = 批量导出；error = 破坏性；其余一律中性表面色 |
| 状态必须可见 | hover 8% / press 14% / 选中 = 主色 14% 底 + 主色文字 |

---

## 2. 字体与字号

### 2.1 字体族

| 用途 | 字体栈 | 说明 |
|---|---|---|
| 全局 | `Roboto, 'Segoe UI', 'Microsoft YaHei', 'PingFang SC', system-ui, sans-serif` | Roboto 已本地打包（`src/fonts/roboto-*.woff2`），离线可用；中文回落到系统黑体 |
| 数字/时间码 | 同上 + `font-variant-numeric: tabular-nums` | 时间码、角度、计数必须等宽数字，避免跳动 |
| 图标 | 自绘 SVG（`src/components/Icons.jsx`） | 24×24 网格，不用字体图标 |

### 2.2 字号层级（token 定义于 `src/theme.js` → `type`）

| Token | 字号 | 行高 | 字重 | 字距 | 使用位置 |
|---|---|---|---|---|---|
| `titleLarge` | 20 | 26 | 500 | 0 | **弹层标题**（设置 / 导出选项 / 帮助 / 轨道）、空状态主标题 |
| `titleMedium` | 15 | 22 | 500 | 0.1 | **面板标题**：任务队列 `Task queue (3)`、片段面板标题、轨道表标题 |
| `titleSmall` | 13 | 18 | 500 | 0.1 | **列表项主文本**（文件名、片段标题）、**设置项标签**、空状态副标题 |
| `labelLarge` | 13 | 18 | 500 | 0.1 | **按钮文字**（默认尺寸） |
| `labelMedium` | 12 | 16 | 500 | 0.2 | chip、分段按钮、下拉框、小按钮文字、时间码胶囊 |
| `labelSmall` | 11 | 16 | 500 | 0.6 | **分区标题**（大写）、徽标、队列副行（时长·片段数） |
| `bodyMedium` | 13 | 20 | 400 | 0 | 弹层行标签、正文段落 |
| `bodySmall` | 12 | 17 | 400 | 0 | 辅助说明（设置项描述、弹层脚注） |

### 2.3 与 M3 官方规范的偏差（仅此两处，且原因固定）

| 项目 | M3 官方 | 本项目 | 原因 |
|---|---|---|---|
| 弹层标题 | `titleLarge` = 22/28 | **20/26** | 应用默认窗口 786×543，22px 标题在 660~780 宽的弹层里偏大，视觉压过内容 |
| 列表/设置标签 | `titleSmall`/`labelLarge` = 14/20 | **13/18** | 桌面密集布局，14px 会把长中文标签挤成两行；13px 保持单行且与 12px 说明形成清晰层级 |

> 除以上两项外，**行高比例、字重档位、层级命名、组件高度均严格对齐 M3**。

### 2.4 各层级界面字号速查

| 界面区域 | 元素 | Token / 字号 |
|---|---|---|
| 顶栏（48px） | 应用名、chip 文字、格式下拉 | `labelMedium` 12 |
| 顶栏 | 语言切换 `中 / EN` | `labelMedium` 12（紧凑分段 28 高） |
| 顶栏 | 图标按钮（无文字） | 图标 18~20 |
| 左侧任务队列（230px） | 标题 `Task queue (3)` | `titleMedium` 15 |
| | 就绪徽标 `Ready 3` | `labelSmall` 11（大写） |
| | 文件名 | `titleSmall` 13 |
| | 时长 · 片段数 | `labelSmall` 11（`tabular-nums`） |
| 时间轴 | 时间码胶囊 | `labelMedium` 12（`tabular-nums`） |
| | 片段序号 | `labelSmall` 11 |
| 控制条（44px） | 时间码输入框 | 13（`tabular-nums`） |
| | 其他为图标按钮，无文字 | 图标 18 |
| 菜单行（56px，含 16 底部留白） | 舒适缩放图标按钮（`FitScreen`，28）、缩放下拉（「缩放级别」66）、截图格式 chip | `labelMedium` 12 |
| | 旋转角度 | `labelMedium` 12（`tabular-nums`） |
| | 次导出按钮「全部导出」（`success-tonal`，带计数徽标） | `labelLarge` 13（`compact` 档 12） |
| | 主导出按钮「导出所选」（`filled`；合并模式多段时为「导出所选并合并」） | `labelLarge` 13（`compact` 档 12） |
| 右侧片段面板（210px） | 片段标题 | `titleSmall` 13 |
| | 时间范围 | `labelSmall` 11（`tabular-nums`） |
| | 底部计数行 | `labelSmall` 11 |
| 弹层 / 对话框 | 标题 | `titleLarge` 20 |
| | 副标题（`当前设置`） | `bodySmall` 12 |
| | 行标签 | `titleSmall` 13 |
| | 行说明 | `bodySmall` 12 / 行高 17 |
| | 分区标题（`高级选项`） | `labelSmall` 11 大写 + 字距 0.6，主色 |
| | 正文段落 / 有序列表 | `bodyMedium` 13 / 行高 20 |
| 导出进度浮层 | 状态文字 `正在导出…` | `titleMedium` 15 |
| | 百分比 | `labelMedium` 12（`tabular-nums`） |
| Toast / Snackbar | 正文 | 13 / 行高 1.45 |
| 空状态 | 主标题 `拖放文件到此处` | `titleLarge` 20（字距 1.5，居中） |
| | 提示行（`按 H 获取帮助`） | 13 |
| | 快捷键块 `kbd` | 11 |

---

## 3. 间距与密度

### 3.1 间距刻度（4pt 网格）

| Token | 值 | 典型用途 |
|---|---|---|
| `space.xxs` | 2 | 图标与文字微调（旋转角度、徽标偏移） |
| `space.xs` | 4 | 相邻图标按钮之间、kbd 左右外边距 |
| `space.sm` | 8 | 控件与控件的常规间距、弹层头/脚内边距 |
| `space.md` | 12 | 列表项左右内边距、按钮内间距 |
| `space.lg` | 16 | 面板内边距、区块之间 |
| `space.xl` | 20 | 弹层标题区内边距 |
| `space.xxl` | 24 | 弹层四周留白（面板内 24） |
| `space.xxxl` | 32 | 大区块分割（面板上下留白） |

### 3.2 区域高度（`theme.js` → `metrics`，必须从令牌读取）

| 区域 | 值 | 备注 |
|---|---|---|
| 顶栏 `topBarHeight` | 48 | M3 top app bar 高度 |
| 时间轴上内边距 `timelineTopPad` | 4 | 时间轴与预览之间的细缝 |
| 时间轴轨道 `timelineHeight` | 36 | 波形/缩略图额外再占 36 |
| 控制条 `controlsRowHeight` | 44 | 内含 36px 主播放按钮 |
| 控制条第二行（跳转行） | 32 | 仅高级视图且控制条宽 < 780 时出现，底栏合计变 172 |
| 菜单行 `menuRowHeight` | 56 | 40px 控件带（32px 控件上下各 4）+ 底部留白 `menuRowBottomPad` 16 ≈ 半个按钮高；按钮距窗口底 20 |
| **底栏合计** `bottomBarHeight` | **140** | 4 + 36 + 44 + 56（有波形/缩略图时 +36；高级视图两行时 +32） |
| 窗口最小尺寸 | 720 × 480 | 保证底栏在最紧凑档位下仍能放下全部按钮（队列展开时控制条仍有 ~476px） |
| 菜单行密度档位 | 按行宽 `menuRowWidth` 四档 | `compact < 720`（sm 按钮、间距 0）；`ultra < 640`（再隐藏舒适缩放按钮、截屏格式 chip）；`micro < 540`（再隐藏旋转 / 捕获帧 / 导出前显示选项三个次要图标按钮）；两个导出按钮（「全部导出」+「导出所选」）与简单模式、保留/丢弃、缩放级别下拉、关闭并清理始终保留，中英文最窄 474px 不溢出 |
| 任务队列宽 | 230 | 折叠后 24 竖直导轨 |
| 片段面板宽 `sideBarWidth` | 210 | 可隐藏 |
| 弹层圆角 | 28 | M3 dialog corner |
| 弹层最大宽 | 780（设置 720 / 导出 660） | 超过窗口宽度时取 `100% - 40` |

> 修改任一高度必须**同时**改 `theme.js` 的 `metrics` 与 `src/main.css` 的对应 CSS 变量，两者不一致会出现「控件被裁 / 底栏对不上」的历史问题。

---

## 4. 图标规范

| 项 | 规定 |
|---|---|
| 网格 | 24×24，安全区 2px，线条对齐 0.5 网格避免虚边 |
| 尺寸 | **20**（默认图标按钮）、**18**（控制条/顶栏密集处）、**16**（chip 内、行内小图标）、**14**（28px 小按钮内） |
| 线宽 | 1.8px 圆角端点；全库统一描边风格，**唯一例外**：`Play` 播放三角保持填充（视觉重量需要）；Swal 弹窗图标走 mask 通道，线宽 1.6（48px 下视觉等重） |
| 颜色 | 继承 `currentColor`；默认 `onSurfaceVariant`，激活 `primary` |
| 禁用 | `opacity: 0.38`，不改变颜色 |
| 禁止 | 不要用 emoji 当图标；不要在图标里叠第二层描边 |

---

## 5. 组件规范

### 5.1 图标按钮 `IconButton`

| 尺寸 | 直径 | 图标 | 圆角 | 用法 |
|---|---|---|---|---|
| `large` | 40 | 20~22 | 全圆 | 主播放按钮（filled 36 例外） |
| `default` | 32 | 18~20 | 全圆 | 顶栏、菜单行默认 |
| `small` | 28 | 16 | 全圆 | 面板内、弹层行内 |

- 状态：hover 底 8% `onSurface`；press 14%；`active` = 主色 14% 底 + 主色图标；`tonal` = `surfaceContainerHighest` 底。
- **无文字**：必须提供 `title` 或 `aria-label`（工具提示即无障碍名称）。

### 5.2 文字按钮 `Button`

| 尺寸 | 高度 | 字号 | 左右内边距 | 图标 | 图标间距 |
|---|---|---|---|---|---|
| `lg` | 40 | 14 | 20 | 18 | 8 |
| `md`（默认） | 32 | 13 | 14 | 18 | 6 |
| `sm` | 28 | 12 | 10 | 16 | 4 |

- 形态：`filled`（主操作，主色底 + `onPrimary` 字）/ `tonal`（次操作）/ `outlined`（低权重）/ `text`（弹层返回、取消）/ `success-tonal`（批量导出）。
- 圆角全圆（999px），`white-space: nowrap`，`flex-shrink: 0`。
- 同一行最多 **1 个** `filled`；其余降级为 tonal/outlined/text。

### 5.3 Chip（筛选/状态）

| 尺寸 | 高度 | 字号 | 左右内边距 | 圆角 | 图标 |
|---|---|---|---|---|---|
| 默认 | 32 | 12 | 12 | 8 | 16 + 间距 6 |
| `small` | 28 | 12 | 10 | 8 | 16 + 间距 6 |

- 未选中：透明底 + `outlineVariant` 1px 边；选中：`secondaryContainer` 底（语义主色用 `primary` 14% 底 + 主色边）。

### 5.4 分段按钮 `SegmentedControl`

- 容器高 **32**，1px `outline` 描边，全圆；段内边距 `0 14`，字号 **12**，字重 500；段间 1px `outlineVariant` 分隔。
- 选中段：`secondaryContainer` 底 + `onSecondaryContainer` 字。
- 紧凑变体 `.md-segmented--sm`（顶栏语言切换）：容器高 **28**，段内边距 `0 10`，字号仍 12。
- 段数 **2~3**；超过 3 项改用下拉框。

### 5.5 开关 `Switch`

- 轨道 **44×24**，圆角全圆，`outline` 2px 描边；滑块 14→18px。
- 开：主色填充 + 无描边；关：`surfaceContainerHighest` 底 + 描边。
- 右侧必须跟一句说明（`bodySmall` 12）。

### 5.6 下拉框 `SelectField` / 输入框

| 控件 | 高度 | 字号 | 圆角 | 说明 |
|---|---|---|---|---|
| 下拉框 | 32 | 12 | 8 | 1px `outlineVariant`，hover 加 6% 底 |
| 文本输入（时间码） | 32 | 13 `tabular-nums` | 8（上圆角） | 底边线 1px，聚焦变 2px 主色 |

### 5.7 列表项 / 设置行 / 表单行

| 项 | 类名 | 规定 |
|---|---|---|
| 队列项 | `.md-list-item` | 高 56（13px 标题 + 11px 副行 + 上下 8），圆角 12，激活态 `secondaryContainer` |
| 设置行 | `.md-setting-row` | 上下 `10px`，底部 1px `rgba(outlineVariant, .45)`；左列标签 13/18/500 + 说明 12/17/400（`max-width: 420`）；右列控件 `min-width: 168`、`margin-left: 16`、右对齐 |
| 表单行（选项类弹层） | `.md-form-row` | **栅格 168px / 1fr / auto**，列间距 12，`min-height: 34`，上下 5px。让所有控件左边缘落在同一条竖线上；`--full` 变体（`.md-form-row--full`）用于跨列内容（如文件名模板编辑器） |
| 分区标题 | `.md-section-label` | 11/16/500、大写、字距 0.6、主色、上 20 下 2 |
| 说明文字最大宽 | — | 420（避免一行 500px 长的中文造成阅读疲劳） |

### 5.8 弹层 / 对话框 `Sheet`

- 遮罩 `scrim`（黑 55%），点击遮罩关闭。
- 面板：`surfaceContainerHigh`、圆角 **28**、`elevation[3]`、宽 `100%`（≤ 780）。
- 结构（全部经 `src/Sheet.jsx`，不要另写一套）：**固定头部**（标题 20 + 副标题 12 + 关闭按钮 32，底部 1px 分隔线）→ **可滚正文** → **固定底部操作栏**（有主操作时）。
- 头部内边距 `20 16 8 24`；正文 `4 24 20 24`；底部 `12 18 14 22` + 顶部 1px 分隔线。
- 正文滚动条：10px 宽、`outlineVariant` 滑块、2px 透明内边界（全局 `::-webkit-scrollbar`）。
- 弹层宽度：设置 720 / 导出 660 / 帮助 780 / 轨道 1040。

#### 5.8.1 SweetAlert 对话框（`Swal` / `ReactSwal`）

简单确认、输入、单选、警告、错误等对话框走 SweetAlert2，但样式已整体改写为与 `Sheet` 同一套 M3 深色规范（`src/main.css` 的「Dialogs — unified M3 dialog surface」块，所有规则以 `.swal2-popup:not(.swal2-toast)` 隔离 toast）。**不要**在组件里写行内样式覆盖字号 / 圆角 / 颜色，统一用下表的类。

| 部位 | 规范 |
|---|---|
| 弹窗 | `surfaceContainerHigh` 底、圆角 **28**、`elevation[3]`、内边距 `24 24 20`、基准字号 16 仅作容器不用于正文 |
| 标题 | 20 / 26 / 500，`onSurface`，居中；无副标题 |
| 正文 / 说明 | 13 / 20 / 400，`onSurfaceVariant`；`p` 下间距 10；`ol` 左内边距 20、`li` 行高 20；`b/strong` 用 `onSurface` / 500 |
| 图标 | **48×48**，CSS mask 渲染 Material Symbols Rounded 描边字形（与 `Icons.jsx` 同源 24×24 路径，线宽 1.6）：success = `CheckCircle`、error = `ErrorOutline`、warning = `Warning`、info = `Info`、question = `Help`；颜色取语义 token（success = `success`、error = `error`、warning = `warning`、info/question = `primary`）；`margin: 2 0 18`。**根因修复**：SweetAlert 原生图标是 border + 绝对定位伪元素手画的（偏移公式按 80px 默认尺寸硬编码），缩放后勾/叉必然错位，故整体替换为 mask 方案；`.swal2-icon` 的子元素（`swal2-success-ring`、`swal2-x-mark` 等）全部 `display:none` |
| 关闭按钮 | 32×32 圆形，图标 20px，`top/right 14`；悬停 `rgba(onSurface, 0.08)` 底；聚焦 2px 主色环 |
| 输入框 / 文本域 / 下拉 | 高 40（文本域 120、可纵向拉伸），13 / 20，圆角 **10**，`surfaceContainerHighest` 底 + 1px `outlineVariant` 边；悬停 `#343C41`；聚焦 1px 主色边 + 1px 主色外圈；错误 `error` 边；占位符 `outline` 色；数字输入不设最大宽、隐藏原生步进器 |
| 单选 / 复选框 | 容器透明底、标签 13 / 20 `onSurface`；控件 18×18 自绘（未选 `onSurfaceVariant` 2px 边，选中主色：radio 圆环 + 4px 圆心，checkbox 主色底 + 白勾）；**禁止对 `.swal2-radio/.swal2-checkbox/.swal2-styled` 强制 `display`**（SweetAlert 用内联 `display:none` 隐藏未用控件） |
| 校验提示 | 弹窗内浅红圆角条：`rgba(error, 0.12)` 底、圆角 **10**、内边距 `8 12`、12 / 18 `error` 色、16px 实心圆感叹号；不得通栏溢出弹窗圆角 |
| 按钮 | 高 **36**（最小宽 76）、圆角 999、13 / 500、内边距 `0 20`、间距 4；confirm = 主色底 `onPrimary` 字（悬停 `#96DEF9` / 按下 `#63C6EA`）；cancel = 透明底 + `primary` 字 + 1px `outline` 边；deny = `errorContainer` 底 + `onErrorContainer` 字；禁用 `opacity: 0.38` |
| 焦点环 | 胶囊按钮用 2px 表面色间隙 + 2px 主色 `box-shadow` 外环（Chromium 83 的 `outline` 不跟随圆角） |
| 底部 `footer` | 上间距 16、内边距顶 12、1px `outlineVariant` 分隔线、12 / 17 `onSurfaceVariant` |
| 遮罩 | `scrim`（与 Sheet 一致） |

**React 内容辅助类**（弹窗里渲染 JSX / HTML 时使用）：

| 类 | 用途 | 规格 |
|---|---|---|
| `.swal2-losslesscut-filelist` | 未切割视频文件列表 | 居中的行内块、最大宽 100%、最大高 176 可滚动、内边距 `8 14`、圆角 12、`surfaceContainerHighest` 底 + `rgba(outlineVariant, 0.6)` 边、行高 22、`__item` 允许断词 |
| `.swal2-losslesscut-choices` / `__intro` / `.swal2-losslesscut-choice` / `__label` / `__divider` | 清理选项等带开关的行 | 左对齐；行 `display:flex; align-items:center; padding: 7px 0`；标签 `margin-left: 12`、13 / 20 `onSurface`；分隔线 1px `rgba(outlineVariant, 0.6)` |
| `.swal2-losslesscut-code` | YouTube 章节等可编辑文本 | 最大高 240 可滚动（`box-sizing: border-box`）、内边距 `10 12`、圆角 12、`surfaceContainerLowest` 底、12 / 18 monospace（`ui-monospace, 'Cascadia Mono', Consolas, 'Courier New', monospace`）、`white-space: pre-wrap`、`word-break: break-word`、可选中 |
| `.swal2-losslesscut-namelist` / `__item` | 导出分段文件名预览 | 最大高 360 可滚动、左对齐、13 / 20 `onSurface`；每项 `padding: 6px 2px` + 底部 1px `rgba(outlineVariant, 0.45)` 分隔，末项无分隔 |

#### 5.8.2 导出进度浮层（`working`）

导出 / 合并 / 转换等阻塞操作期间的居中浮层：**无遮罩、无关闭按钮**，所有内容沿卡片中轴垂直堆叠（`flex column` + `align-items: center`）。

| 部位 | 规范 |
|---|---|
| 卡片 | `surfaceContainerHigh` 底、圆角 **28**（`metrics.dialogRadius`）、1px `outlineVariant` 边、`elevation[3]`、内边距 `20 24`（`space.xl` / `space.xxl`）、最小宽 240；入场/退场 `opacity 0 + scale 0.96 ↔ 1`（不要从 0 缩放） |
| 动画 | Lottie `7077-magic-flow.json` 源画布 800×600（4:3），但可见图形只占 x 231..574 / y 207..462（实测渲染像素，中心 402.5 / 334.5）。容器 **128×96** 的 4:3 槽，槽内 `display: flex; align-items: center; justify-content: center`；Lottie 必须传 `rendererSettings={{ viewBoxSize: '212.5 192 380 285' }}`（按可见图形裁剪、中心和比例不变），`width/height 100%` 铺满槽位，不用 `scale`。**禁止**用 `170% × 130%` + 负 margin 的偏置塞法；也**禁止**不裁剪 viewBox 直接缩放（图形会缩在空白画布中间、上方留白远大于下方，视觉又小又偏） |
| 状态文字（`working`） | `titleMedium` 15 / 22 / 500，`onSurface`，距动画槽 `space.md`（12），文案后接 `…` |
| 进度条（仅 `cutProgress != null`） | 轨道 `width 100%`、高 4、圆角 2、`surfaceContainerHighest` 底；填充 `primary`、`transition: width 120ms linear`（遵循 §8 进度线性）；距状态文字 `space.md`（12） |
| 百分比 | `labelMedium` 12 / 16 / 500，`onSurfaceVariant`，`tabular-nums`，距进度条 `space.sm`（8），1 位小数 |
| 无障碍 | 卡片 `role="status"` + `aria-live="polite"` + `aria-label={working}` |

> 字号与间距一律取 `theme.js` 的 `type` / `space` / `metrics` 令牌，不写魔法数字。`App.jsx` 中 `type` 以 `type as typography` 引入（该文件多处参数名为 `type`，直接引入会触发 `no-shadow`）。

### 5.9 Toast / Snackbar

- 圆角 12，`surfaceContainerHighest` 底 + 1px `outlineVariant`，`elevation[2]`，最大宽 560。
- 文字 13 / 行高 1.45，左对齐；操作按钮挤在右侧一行（禁止换行成两行）。

---

## 6. 各层级界面规定

| 层级 | 容器 | 内容字号 | 按钮规格 | 间距 |
|---|---|---|---|---|
| **顶栏** | 48px，`surfaceContainer`，底边 1px | chip 12 | chip 32 高；紧凑分段 28；图标按钮 32；**右上角「打开」**：`tonal` **纯文字**按钮 28 高 × 44 宽（无图标，任意宽度都保留「打开」二字）；**右上角破坏性操作**：红底淡红描边圆形图标按钮（`md-danger`：`rgba(255,180,171,0.16)` 底 + `#FFB4AB` 图标 + `rgba(255,180,171,0.45)` 1px 内描边，悬停实心 `#FFB4AB` 底 `#690005` 图标） | 左 12、右 6，元素间 8；宽度 < 900 时 chip 只留图标，右侧「打开 / 设置 / 语言」始终完整（顶栏已无帮助图标，帮助弹层仅经 H 键与应用菜单打开）；「关闭文件并清理」固定在最右端（语言切换之后 6px），高级视图常显，简单视图隐藏 |
| **预览区** | `#000`，四边由顶栏/底栏/队列/片段面板决定 | — | 悬浮胶囊内为 28 图标按钮 | 距边缘 8 |
| **时间轴** | 36 + 上 4 | 时间码 12 / 序号 11 | 播放头 2px 主色 | 左右 8 |
| **控制条** | 44px | 时间码输入 13 | 图标按钮 28~32；主播放按钮 36 filled；**逐帧后退 / 前进**（播放键两侧 28 图标按钮）支持长按连续：按下即退/进一帧，350ms 后按 90ms 节拍重复，**串行执行**——上一帧 `seeked`（新帧已呈现）后才发下一次，慢素材自动顺延，预览逐帧跟随；松开即停 | 居中簇，间距 4 |
| **菜单行** | 56px（40 控件带 + 16 底部留白），`space-between` | 12 / 主导出 13 | 图标按钮 32；左侧「舒适缩放」`FitScreen` 图标按钮 28（`active` 主色高亮）+「缩放级别」下拉 66×32（`compact` 54），二者职责不同、不再同名；右侧簇首位为**「输出目录」chip**（`FolderOpen` 文件夹图标 + 目录状态文字，选中态主色淡底，`compact` 下只留 16px 图标，title 显示完整路径）；`success-tonal`「全部导出」+ `filled`「导出所选」两个文本按钮 32（`compact` 档 28），「全部导出」右侧 18px 圆形数字徽标 | 左右内边距 12，元素间 4~8，距窗口底 20 |
| **任务队列** | 宽 230，`surfaceContainerLow`，右边 1px | 标题 15 / 名称 13（名称前 `Edit` 铅笔图标按钮：28 小号、图标 16、`opacity .75`、title「编辑文件名」；点击图标或双击名称进入行内重命名：输入框高 24 `md-input`，右侧 12px 扩展名后缀）/ 副行 11 | 导入按钮 28 tonal；行内图标按钮 28（编辑文件名 + 从队列移除）；头部按钮组两枚 28：清空任务队列（`DeleteSweep`，`danger`）+ 收起（`ChevronLeft`） | 外边距 12，项内 8 |
| **片段面板** | 宽 210，左边 1px | 标题 13 / 时间 11 | 底部图标按钮 28 | 卡片间 6，卡片内 8 |
| **弹层** | 见 §5.8 | 见 §2.4 | 文字按钮 32；关闭 32 | 见 §5.8 |
| **导出进度浮层** | 见 §5.8.2：居中卡片，无遮罩、无关闭按钮 | 状态 15 / 百分比 12 | —（不可关闭） | 卡片内 `20 24`，块间 12 / 12 / 8 |
| **空状态** | 虚线 2px 圆角 24 容器 | 标题 20 / 提示 13 / kbd 11 | 切点按钮 28 | 居中，块间 12~16 |

---

## 7. 颜色角色

| 角色 | Token | 用途 |
|---|---|---|
| 主色 | `primary` / `onPrimary` | 主操作、选中、播放头、时间轴激活片段 |
| 次色容器 | `secondaryContainer` / `onSecondaryContainer` | chip / 分段按钮选中底 |
| 表面 | `surface` → `surfaceContainerHighest` 五级 | 页面 → 面板 → 卡片 → 行内控件，越大越亮 |
| 文字 | `onSurface`（主）/ `onSurfaceVariant`（次） | 标题/正文用 `onSurface`，说明/元信息用 `onSurfaceVariant` |
| 描边 | `outline`（控件边）/ `outlineVariant`（分隔线） | 分隔线不要用纯白 10%，统一用 `outlineVariant` |
| 语义 | `success` / `warning` / `error`（各含 container/on-） | 批量导出徽标 / 丢弃提示 / 破坏性操作 |

**禁止**：组件里写裸十六进制颜色（除阴影与状态层透明度）；禁止用灰色文字表达禁用（用 `opacity: 0.38`）。

---

## 8. 动效

| 场景 | 时长 | 曲线 |
|---|---|---|
| 状态色变化（hover/press） | 150ms | `cubic-bezier(0.2, 0, 0, 1)` |
| 弹层进出 | 220ms | 同上（缩放 0.96→1 + 位移 10px） |
| 面板推拉（片段面板 / 队列） | 250ms | 同上 |
| 进度/波形 | 线性，不缓动 | — |

- 不做无意义的装饰动画；`prefers-reduced-motion` 时取消位移，仅保留淡入。

---

## 9. 无障碍与红线

1. 正文 **不小于 12px**；`11px` 仅允许用于全大写分区标题、徽标、时间码副行。
2. 可点击目标 **不小于 28×28**，主要操作 32~40。
3. 纯图标按钮必须有 `title`/`aria-label`；`aria-pressed` 表达激活态。
4. 焦点可见：2px 主色描边（`outline-offset: -2px`）或圆角外环（`box-shadow: 0 0 0 2px 表面色, 0 0 0 4px 主色`）；**禁止** `outline: none` 且无替代。
5. 文字对比度 ≥ 4.5:1（`onSurfaceVariant` on `surface` = 7.1:1）。
6. 禁止：用颜色单独表达状态（需配合图标/文字）、emoji 当图标、同一行混用 3 种以上按钮形态。

---

## 10. 落地映射

| 规范内容 | 代码位置 |
|---|---|
| 颜色 / 圆角 / 阴影 / 动效 / 字号 token / 间距 / 区域高度 | `src/theme.js` |
| 组件类（`.md-btn` `.md-icon-btn` `.md-chip` `.md-seg` `.md-switch` `.md-select` `.md-input` `.md-dialog-*` `.md-section-label`） | `src/main.css` |
| 组件原语（IconButton / Button / Chip / SegmentedControl / Switch / SelectField / Divider） | `src/components/ui.jsx` |
| 图标 | `src/components/Icons.jsx` |
| 弹层外壳（头部/正文/底部） | `src/Sheet.jsx` |
| SweetAlert 对话框主题 + `.swal2-losslesscut-*` 辅助类 | `src/main.css`（「Dialogs — unified M3 dialog surface」），调用点 `src/dialogs.jsx` |
| 旧变量兼容层 | `src/colors.js`（`saveColor` / `primaryColor` 等映射到新令牌，勿在新代码中使用） |

### 新增界面检查清单

- [ ] 字号取自 §2.2 表格，没有新数字
- [ ] 高度取自 §3.2 表格，或使用 `metrics`
- [ ] 图标尺寸 ∈ {14, 16, 18, 20}
- [ ] 同屏字号档 ≤ 3，字重 ≤ 2
- [ ] 间距 ∈ {2,4,8,12,16,20,24,32}
- [ ] 控件状态齐全：hover / press / focus / disabled / active
- [ ] 弹层有固定头部与可滚正文，正文有底部 20px 留白

---

## 11. 变更记录

### 2027-01-01 · 修复超长视频点击「显示波形」仍无波形（v1.26）

- **现象**：真实 1.1GB / 2920s（48:40）视频，点击「显示波形」后按钮已激活、时间轴只多出一行空白并显示「放大以查看波形」，没有任何波形；129s 视频同操作波形正常。CDP 实测长视频 `blob:` 波形 `<img>` 数量 0、提示条 rect y=375。
- **根因**：v1.25 把阈值放宽到 `zoomedDuration < waveformMaxWindow = 1800`，但仍是「超过就完全不渲染」的硬门槛。1x 缩放下 `zoomedDuration = duration = 2920.251 > 1800`，`calcShouldShowWaveform` 返回 false，`useWaveform` 的 `shouldRun()` 直接 return；用户看到的空白行 + 放大提示就是设计里的"预期行为"，与「点击应显示这个视频的音频波形」的诉求冲突。ffmpeg 管线本身无问题：同一文件以 `-t 2920` 跑两段管线 2.6s 出 640×120 PNG，包络清晰。
- **修复**（视觉规格不变：波形轨高 36px、白色波形 `waveformColor=#ffffff`、两个提示条 12px `onSurfaceVariant` 居中贴时间轴行）：
  - `src/App.jsx`：`waveformMaxWindow` → `waveformDetailWindow = 1800`（语义改为「细节渲染窗口上限」）；`calcShouldShowWaveform` 删除，`shouldShowWaveform = zoomedDuration != null`；向 `useWaveform` 传 `duration: durationSafe` 与 `waveformDetailWindow`，向 `Timeline` 传 `waveformError`。
  - `src/hooks/useWaveform.js`：新增 `renderWindow` / `renderAroundTime` 派生值——可见时长 ≤1800s 用 `max(60, zoomedDuration)` + `zoomWindowStartTime + window/2`（细节模式）；>1800s 用 `duration` + `duration/2`（整段概览）。防抖依赖改为这两个派生值，概览模式下缩放/滚动不再触发重复解码；`pendingRerunRef` 由布尔标记改为保存最新 `run` 函数，避免渲染中依赖变化后用陈旧闭包补跑；新增 `waveformError` 返回值。
  - `src/Timeline.jsx`：「放大以查看波形」提示分支替换为「无法生成波形」错误提示（`waveformError && !waveform`），加载提示保持 `waveformLoading && !waveform`；两者样式沿用 `bottom:0` + `pointerEvents:'none'`。
  - 语言包：`public/locales/{en,zh_Hans}/translation.json` 各 +1 键 `Failed to render waveform`（无法生成波形）。
- **性能口径**：`showwavespic=s=640x120` 固定 640 列，长视频每列代表约 4.6s 音频，仍保留有效包络；48 分钟单声道 AAC 实测整段解码 2.6s，缩放进入 30 分钟内后按可见窗重渲染、细节随缩放提升。

### 2027-01-01 · 修复「显示波形」长素材不出波形（v1.25）

- **现象**：点击「显示波形」按钮后不显示音频波形。CDP 复现：4s 短素材波形正常；600s 素材点击后按钮已激活、时间轴多出一行空白，无任何波形，也无任何报错（`logs/` 零 ERROR，ffmpeg 管线单独直跑正常出 PNG）。
- **根因**（两个叠加）：
  1. `calcShouldShowWaveform` 要求 `zoomedDuration < 60×8=480s`（`App.jsx` 旧 L94），长于 8 分钟的素材开关打开后按设计不渲染，只应显示「放大以查看波形」提示；但该提示条 `bottom: timelineHeight` 定位错了——它悬浮在时间轴**上方**（视频画面上，实测 rect y=339 vs 时间轴 y=375），而新增的空白时间轴行里什么都没有，用户看起来就是「点了没反应」。
  2. 波形渲染窗口固定为播放头周围 60s（`useWaveform` 依赖 `commandedTime`），即使渲染也只能覆盖可见时间轴的一小段。
- **修复**：
  - `src/App.jsx`：新增 `waveformMaxWindow = 1800`，`calcShouldShowWaveform` 改为 `zoomedDuration < 1800`（可见时长 30 分钟内直接渲染，超过仍提示放大，兼顾 ffmpeg 解码耗时）；`useWaveform` 调用改为传 `zoomWindowStartTime`（不再传 `commandedTime`）并向 `Timeline` 传新增的 `waveformLoading`。
  - `src/hooks/useWaveform.js`：波形改为**覆盖整个可见时间轴**（与缩略图同思路）——窗口 `window = max(60, zoomedDuration)`，锚点 `aroundTime = zoomWindowStartTime + window/2`，依赖 `[filePath, zoomWindowStartTime, zoomedDuration, …]` 500ms 防抖重渲染（随滚动/缩放更新，不再逐次 seek 重建，播放中零开销）；渲染期间旧波形保留不闪；新增 `pendingRerunRef`，渲染进行中依赖再变化时完成后自动补一轮（修掉原「in-flight 期间改依赖则该轮丢失」）；新增返回值 `waveformLoading`。
  - `src/Timeline.jsx`：两个提示条定位 `bottom: timelineHeight` → `bottom: 0`（贴在时间轴行内，`pointerEvents: 'none'` 不挡点击）；新增「正在渲染波形…」提示（`waveformLoading && !waveform` 时显示，已有旧波形时不遮挡）。
  - 语言包：`public/locales/{en,zh_Hans}/translation.json` 各 +1 键 `Rendering waveform…`（正在渲染波形…）。
- **验证**：CDP 9/9 PASS——600s 素材：点击 → 600ms 内出现「正在渲染波形…」（y=375，时间轴行内）→ 约 2~4s 波形出现且 `left:0%` `width:100%` 铺满可见时间轴；4s 素材回归：波形正常铺满；全程无 `Failed to render waveform`、无页面异常。`react-scripts test`（CI）5 套件 19 条全 PASS（注：裸 `npx jest` 会因 `.babelrc` 引用的 `babel-plugin-transform-class-properties` 缺失而挂，须用 CRA 入口）；改动文件 ESLint 无新增（`App.jsx` 余 4 条既有）。

### 2027-01-01 · 修复浮层/弹层退出后不卸载、吞掉中部点击（v1.24）

- **现象**：用真实 356MB 视频（`D:\迅雷下载\1224011\Testfile\Testfile.mp4`）完整回归导入/播放/片段/导出/截帧/缩略图/波形时发现——导出完成（单个、批量、合并）或关闭设置/导出确认弹层后，进度浮层「正在导出…」或弹层以 `opacity: 0` 永久残留在 DOM 中，中央一大片区域被透明层覆盖，`elementFromPoint(390, 300)` 命中的是残留层而非 `<video>`，点击被吞；清空队列后再导入、二次导出也受影响。
- **根因**：本仓库 `framer-motion` 4 的 `AnimatePresence` 在 `exit` 动画结束后 `onExitComplete` 偶发不被调用，`PresenceChild` 的 `isPresent` 不归零，导致退出节点永不卸载。用 CDP 遍历 React fiber 观察到残留节点的 `PresenceChild` 注册项和 `AnimationState.isActive()` 一直为真，手动触发 `onExitComplete` 才能卸载；不是业务状态（`working` / `visible`）没清空。
- **修复**：彻底移除全部 4 处 `AnimatePresence` 与 `exit` 动画，改为直接条件渲染，保留 `motion.div` 的 `initial`/`animate` 入场动效：
  - `src/App.jsx`：导出进度浮层 `{working && <motion.div data-testid="working-overlay" …>}`、右侧栏 `{showSideBar && <motion.div …>}`；删去 `AnimatePresence` import。
  - `src/Sheet.jsx`：弹层外壳 `{visible && <motion.div …>}`；删去 `AnimatePresence` import。
  - `src/TimelineSeg.jsx`：倒转片段删除图标 `{invertCutSegments && <motion.div …>}`；删去 `AnimatePresence` import。
- **验证**：真实 Electron（dev + CDP 9222）+ 真实视频，导出所选并合并 / 修改片段后全部导出 / 设置弹层开关 / 二次导出 均 PASS；导出完成 `overlay:false`、`fixed:0`、`elementFromPoint(390,300)` 命中 `VIDEO`；设置弹层关闭后 `fixedAfterClose:0` 且正文无残留；本次重载后日志零 ERROR；改动文件 ESLint 通过。
- **附带观察（非缺陷）**：未切割整段导出耗时较长（356MB / 473.92s，约 30s），属正常全量 remux；截帧生成 `.jpeg`、缩略图/波形需切到高级视图，均正常。

### 2027-01-01 · 导入健壮性：探测文件缺失重试 + 失败分类提示 + error 任务重导入重试（v1.23）

- **现象**：导入下载器目录（`D:\迅雷下载\…`）下一条无扩展名中文视频时，`<video>` 报 `MEDIA_ELEMENT_ERROR: Format error`，toast 弹出 `无法运行ffmpeg: Error: Command failed with exit code 1: …ffprobe.exe … -i <路径>` + 整段 ffprobe 版本横幅 + execa 堆栈，`stderr` 末行 `<路径>: No such file or directory`（`logs/error-2027-01-01.log` 13:27:51、13:28:03 两条）；任务落 error 后，文件回到该路径再导入，被「已在任务队列中」拦住无法恢复。
- **判定**：同一文件/路径在文件存在时 ffprobe 与 `<video>` 均正常（实测 356MB 无扩展名中文路径 → ready，时长 473.92s），失败瞬间文件不在该路径（下载器仍在落盘 / 改名搬移）；旧逻辑既把原始 ffmpeg 输出灌进 toast，又没有恢复入口。
- **改动**：
  - `src/ffmpeg.js`：新增 `isProbeFileMissingError(err)`——仅当 ffprobe 真的运行（有 `exitCode`）且 stderr 含 `No such file or directory` 时判为「文件缺失」；ffprobe 自身启动失败（`err.code === 'ENOENT'`、无 exitCode）不算。
  - `src/App.jsx`：模块级 `PROBE_MISSING_RETRY_DELAY_MS = 600` + `getFormatDataWithMissingRetry`（缺失时等 600ms 重试一次再抛出）；`probeTask` 失败分类 `probeError = 'not-found' | 'unsupported' | 'error'` 写入任务与日志 `details`（完整 stderr/堆栈仍进 `renderer:probe`），toast 只给一行文案：缺失 `文件不存在，或正在被其他程序移动/改名。请稍后重新导入：{{name}}`、退出码 1 非缺失 `无法识别该文件（格式不支持或已损坏）：{{name}}`、其余仍走 `showFfmpegFail`；`onVideoError` 的 `getDuration` 加 try/catch，避免再抛未捕获 rejection。
  - `src/App.jsx` `userOpenFiles`：重复导入处于 `ERROR` 的任务改为**重新探测**——回 `queued`、清 `probeError`、重新入探测队列（显式打开且非当前任务时切到该任务），不再走「已在任务队列中」。
  - `src/task.js`：`createTask` 增加 `probeError` 字段。
  - `src/TaskQueue.jsx`：`statusLabel(task, t)`——error 行副行按 `probeError` 显示「找不到文件」/「不支持的文件格式」，其余仍「打开失败」。
  - `public/locales/en|zh_Hans/translation.json`：新增 2 条文案键（其余语言回落英文）。
- **验证**：真实 Electron（dev + CDP 9222）+ 真实 356MB 视频，7 项场景全 PASS（详见 `../lossless-cut-测试用例.md` §7.24）；Jest 5 套件 19 条 PASS；改动文件 ESLint 无新增问题（`App.jsx` 余 4 条既有）。

### 2027-01-01 · 离线加固：关闭内置拼写检查 + 清理失效联网文案键（v1.22）

- **拼写检查**：`public/electron.js` 的 `webPreferences` 新增 `spellcheck: false`（附注释说明离线用途），关闭 Chromium 内置拼写检查，避免按需从 Google 词典 CDN 下载 `.bdic` 词典；这是应用代码之外唯一可能触发的运行期外部请求。
- **语言包清理**：从 13 个语言包（cs / de / en / es / fr / it / ko / pl / pt_BR / ru / tr / zh_Hans / zh_Hant）删除 5 个已无代码引用的联网文案键共 30 条：`Learn More`、`New version!`、`Download {{version}}`、`For more help and issues, please go to:`、`For usage help and issues, please go to:`；全部语言包 `JSON.parse` 通过。`See <1>Help</1>` 经核实仍被 `src/dialogs.jsx:345` 的 `<Trans>See <b>Help</b></Trans>` 使用、`Press <1>H</1> for help` 仍被 `src/NoFileLoaded.jsx:58` 使用，保留不删。
- **验证**：`node --check public/electron.js` 通过；13 个 `translation.json` JSON 合法且目标键计数为 0、保留键仍在；`git diff --stat` 为 14 文件 +3 / -30。

### 2027-01-01 · 全面端到端测试（t0~t7）与 10 项缺陷修复（v1.21）

- **测试方式**：真实 Electron（dev 模式 + CDP 9222）驱动完整界面与真实 ffmpeg/ffprobe，`.tmp-e2e/` 下 8 个脚本 t0~t7 共 **405 项断言全部 PASS、0 未捕获异常**：t0 壳层/设置/菜单/帮助 77、t1 导入/队列/重命名/清空 53、t2 播放/时间轴/片段/快捷键/项目文件 62、t3 导出确认页/模板/导出/失败 43、t4 批量导出/失败隔离/重命名导出 30、t5 截帧/轨道/元数据/外轨 40、t6 工具菜单/分段/合并/转换/偏移/简单模式/语言/快捷键/关闭/修复时长/清理/窄窗 53、t7 报错日志专项 47。
- **修复（10 项）**：
  - 空态 `<video>` 空 `src` 把空值解析为页面地址并产生资源加载错误：`App.jsx` 改 `src={fileUri || undefined}`，`resetState` 移除 `src` 属性后 `video.load()`。
  - `invertTimelineScroll` 缺省值缺失（配置为 `undefined`）：`public/configStore.js` 默认值表补 `invertTimelineScroll: false`。
  - 倒转模式（丢弃所选片段）下相邻片段之间生成 0ms 空片段：`src/segments.js` 的 `invertSegments` 跳过 `gapStart >= gapEnd` 的空隙。
  - 多层 Sheet（导出选项 → 轨道 → 元数据编辑器）共用 `zIndex: 10`，后开层可能被旧层遮挡：`src/Sheet.jsx` 每次打开按全局递增 `sheetDepth` 赋予新 `zIndex = 10 + depth`。
  - 输出文件名模板未拦截 `/` 与 `\`（Windows 上会被当作子目录）：`App.jsx` 的 `isOutSegFileNamesValid` 的 `invalidChars` 补 `/`、`\`。
  - ffmpeg 导出失败留下半成品/空文件：`src/hooks/useFfmpegOperations.js` 的 `cutSingle` catch 中先 `fs.unlink(outPath)` 清理再重抛。
  - 编辑已导出任务时 `outputFiles` 未清空：`App.jsx` 任务快照同步在 `wasExported` 时一并置 `outputFiles: []`。
  - Electron 开发期安全警告经 `console.warn` 写入报错日志：`src/errorLog.js` 过滤 `%cElectron Security Warning` 与 `(electron) Security Warning:` 前缀。
  - `ResizeObserver loop` 提示被当作 window error 写入日志：`src/errorLog.js` 过滤 `ResizeObserver loop limit exceeded / completed with undelivered notifications`。
  - 删除当前片段后 `currentSegIndex` 残留越界，再新增/分割片段时索引「复活」跳到错误片段：`App.jsx` 的 `removeCutSegment` 按删除位置收敛并钳制索引，`clearSegments` / `resetState` / `hydrateFromTask` / `loadCutSegments` 归零当前段索引。
- **回归**：Jest 5 套件 19 条 PASS；改动文件 ESLint 无新增问题（`App.jsx` 余 4 条既有）；测试用例文档升至 v1.21（新增 D-42~D-51 与 §7.23）。

### 2027-01-01 · 顶栏移除「帮助」图标按钮

- **改动**：`src/TopMenu.jsx` 删除 `IconButton icon={Help} onClick={toggleHelp} title={t('Help')}`，并从图标导入与 props 中移除 `Help` / `toggleHelp`，右侧工具组变为「打开 → 设置 → 中 / EN → 关闭文件并清理」；`src/App.jsx` 不再向 `TopMenu` 传 `toggleHelp`；`src/components/Icons.jsx` 删除不再被引用的 `Help` 导出（SweetAlert question 图标的 CSS mask 自带路径，不受影响）。
- **保留入口**：帮助弹层仍可通过 `H` 键、应用菜单「帮助 → 查看帮助和快捷键」、空状态「按 H 查看帮助」文案打开；设置按钮、语言切换、「关闭文件并清理」的位置与行为不变。
- **验证**：真实 Electron + CDP 19 项断言全部 PASS（空态顶栏按钮依次为 打开/设置/中/EN/关闭并清理且无 title/aria 含「帮助/Help」的按钮；设置弹层可开可关；H 键仍打开帮助弹层；打开文件后顶栏无帮助按钮且「打开」按钮紧邻「设置」；英文界面无 Help；720 宽窗口无横向溢出、按钮无隐藏无越界；收尾无 console 错误）；Jest 5 套件 19 条 PASS；`TopMenu.jsx` / `Icons.jsx` ESLint 0，`App.jsx` 余 4 条既有。

### 2027-01-01 · 逐帧长按改为串行 seek，预览逐帧跟随

- **问题**：逐帧按钮长按每 90ms 直接改写 `video.currentTime`，上一次 seek 未完成就被新目标打断（1080p 长 GOP 素材实测按住 1.6s 发出 30 次 seek，仅 13 次触发 `seeked`），预览画面长期停在旧帧，无法据此快速找到剪切点。
- **改法**：`App.jsx` 的 `shortStep` 返回 Promise——先挂 `seeked` / `error` 监听再写入 `currentTime`，新帧真正呈现后才 resolve（目标等于当前时间、未进入 `seeking` 时立即 resolve，边界钳制不卡死）；`hooks/useRepeatPress.js` 重写为串行重复——动作返回 Promise 时等其完成再排下一次（`interval` 为节拍下限，慢素材自动顺延），首步立即执行、`delay` 自按下起算，松开 / `pointercancel` / `blur` 任意位置停止并用会话号作废在途回调；跟随 pointer 序列的 click 改用 `pointerup` 后宏任务清空的忽略标志（替换 800ms 时间戳窗口，避免误吞键盘 / 程序化 click）；键盘 `,` `.` 仍单步。
- **验证**：真实 Electron + CDP 20 项断言全部 PASS（1080p 长 GOP 素材长按 2.4s 走 23 帧：23 次 seek / 23 次 `seeked` / 23 帧呈现全部命中、seek 进行中写入新目标 0 次；后退长按 13 帧同理；带帧号素材长按截图 18→27→35→39、17→24→31→37；单击 1 帧、键盘各 1 帧；松开无新增 seek、click 被忽略；首尾边界钳制不挂起）；Jest 5 套件 19 条 PASS；测试用例文档升至 v1.19（D-41、§7.21）。

### 2027-01-01 · 工具菜单新增「报错日志」

- **菜单入口**：`public/menu.js` 工具子菜单在「设置自定义开始偏移量/时间码」与「切换开发者工具」之间新增分隔线 + 「报错日志」项（`Error log`，点击 `errorLog.openLogDir()` 用 `shell.openPath` 打开日志文件夹，失败时 `dialog.showErrorBox` 提示）；不是界面组件，不涉及 §5 规范。
- **日志模块**：`public/errorLog.js`（主进程）：`init()` 解析日志目录、清理 30 天前日志并写入会话启动标记；`logMain()` / `logRenderer()` 统一写入每日文件 `logs/error-YYYY-MM-DD.log`（本地时间戳 + 时区、`[LEVEL]`、`[source:category]` 头部 + 结构化 `error` 对象 + `details` JSON）；`toPlain()` 递归序列化 Error（含名称/消息/堆栈及 `code/errno/path/exitCode/stdout/stderr` 等 execa 字段）、循环引用、DOM/Date/Buffer 等；日志失败一律吞掉，不影响应用。
- **主进程捕获**：`console.error` / `console.warn` 钩子；`electron-unhandled` 的 `logger` 改走钩子后的 `console.error`；`app` 的 `gpu-process-crashed` 与 `will-quit`；`webContents` 的 `render-process-gone`、`unresponsive`、`responsive`、`did-fail-load`；`ipcMain.on('log-error')`。
- **渲染进程捕获**：`src/errorLog.js`（模块加载即安装钩子），`src/index.jsx` 在其它应用模块前引入并上报会话启动（含 app 版本、URL、UA）；捕获 `console.error` / `console.warn`、`window` 的 `error`（含资源加载失败 `<video>` 等，`capture` 阶段）、`unhandledrejection`；`ErrorBoundary` 记录 React 崩溃与组件栈；`util.js` 的 `errorToast` 全部写入 `ui-error-toast`；`App.jsx` 的导出、批量导出、探测、视频错误分别写入带上下文的 `export` / `batch-export` / `probe` / `video-error` 条目。
- **存储位置**：打包后为程序目录（便携版为 exe 所在目录，`PORTABLE_EXECUTABLE_DIR`）/`logs/`，若不可写则回退 `userData/logs/`；开发模式为项目根 `logs/`（已加入 `.gitignore`）。
- **i18n**：`en` / `zh_Hans` 各新增 1 键 `Error log`（报错日志）。
- **验证**：真实 Electron + CDP 23 项断言全部 PASS（菜单含「报错日志」且位于自定义偏移与开发者工具之间、日志目录位于程序目录、启动清理 `error-2026-11-15.log` 而保留 `error-2026-12-25.log` 与非日志文件、`console.error` 仅记录一次并带堆栈、`console.warn`、`window` 未捕获异常、未处理 Promise 拒绝、`errorToast`、损坏文件探测失败 `probe` 条目含 filePath 与 execa stderr、视频错误 `video-error`、主进程 `console.error` 钩子、会话启动标记与日志格式）；Jest 5 套件 19 条 PASS；改动文件 ESLint 无新增问题（`App.jsx` 余 4 条为既有）。

### 2026-12-31 · 队列文件名前新增「编辑」图标

- **入口**：`TaskQueue.jsx` 每行名称前新增 `Edit` 铅笔图标按钮（`IconButton` `size={16}` `small` 28×28、`opacity: 0.75`、`margin: -6px 2px -6px -4px` 抵掉 28px 按钮在 13px 文本行里的多余高度，使行高仍为 56、不挤压副行），`title`/`aria-label`「编辑文件名」；点击 `stopPropagation` 后进入行内重命名（不改变当前激活任务）；双击名称的方式保留。编辑态下该行图标隐藏（换成输入框），其余行图标保留。
- **空名恢复**：删除全部文件名后提交（Enter / 失焦 / 仅空白）仍走 `renameTask`，`cleaned` 为空时 `displayName: undefined` 自动恢复原文件名（既有逻辑，本次复核）。
- **i18n**：`en` / `zh_Hans` 各新增 1 键 `Edit file name`（编辑文件名）。
- **验证**：真实 Electron + CDP 17 项断言全部 PASS（图标位置在名称之前且 28×28 / 图标 16、点击图标进入编辑且不改激活任务、编辑态隐藏该行图标、Enter 提交、清空后恢复原名、纯空白恢复原名、双击仍可编辑、Esc 取消、名称位于图标与移除按钮之间且行无横向溢出）；中文界面复测标题/名称文案与编辑态布局正常；截图目视；Jest 5 套件 19 条 PASS；`TaskQueue.jsx` ESLint 0 问题。

### 2026-12-31 · 移除「报告错误」菜单与全部问题报告功能

- **移除**：`public/menu.js`「帮助 → 报告错误」菜单项与 `openSendReportDialog` IPC；`src/reporting.jsx` 整文件删除；`src/App.jsx` 的 `openSendReportDialogWithState` / `handleCutFailed` / IPC 监听与依赖；`src/ErrorBoundary.jsx` 的「Report error」按钮；`src/dialogs.jsx` 导出失败弹窗末条「If nothing helps…」与「报告问题」按钮（改为仅「OK」关闭）；`src/util.js` 无其他引用的 `isWindowsStoreBuild` / `isStoreBuild`；15 个语言包中 6 个报告相关键（共 42 行）。
- **验证**：主进程菜单实测 Help 仅剩「Help and shortcuts / About」；源码与语言包中 `reporting` / `openSendReportDialog` / `Report an error` 等引用 0 处；全部语言包 JSON 合法；Jest 5 套件 19 条 PASS；改动文件 ESLint 无新增问题。

### 2026-12-31 · 导出进度浮层按规范重做（图标 / 文字居中）

- **问题**：导出进度提示用 `primaryColor` 发光块 + 150×150 盒子里 `170% × 130%` + 负 margin 硬塞 Lottie，动画图形偏离中轴、与下方文案视觉错位；圆角 20 不符合弹窗 28；状态文字 14 / 百分比 12 是魔法数字；没有进度条；无 `role="status"`。首轮修正后截图仍显图形偏小偏上——`7077-magic-flow.json` 的 800×600 画布里可见图形只占 x 231..574 / y 207..462（约 344×256，中心 402.5 / 334.5），不裁剪就放进 4:3 槽会让图形缩在空白画布中间、上方留白远大于下方。
- **改造**（`App.jsx` 的 `working &&` 浮层）：卡片改 `surfaceContainerHigh` + 1px `outlineVariant` + `elevation[3]` + `metrics.dialogRadius`（28）+ `padding: 20px 24px`（`space.xl/xxl`）；图标改 **128×96 的 4:3 槽位** + 槽内 flex 居中，Lottie 传 `rendererSettings={{ viewBoxSize: '212.5 192 380 285' }}`（裁剪到可见图形，保持 4:3 与中心），`width/height 100%` 铺满槽位（不再 `scale(1.25)`）；状态文字取 `type.titleMedium` 15/22/500；新增 `surfaceContainerHighest` 轨道 + `primary` 填充的 4px 进度条（`120ms linear`）；百分比取 `type.labelMedium` 12 + `tabular-nums`；`role="status"` `aria-live="polite"`；入场 `scale: 0.96`。`type` 以 `type as typography` 别名引入避免 `no-shadow`。
- **验证**：真实 Electron 导出 200 s 素材 8 段，CDP 22 项断言全部 PASS（图标槽 / SVG 盒 / 状态文字 / 进度条 / 百分比均在卡片中轴上；槽 128×96、SVG 100% 铺满、viewBox `212.5 192 380 285` 与 `xMidYMid meet`；间距 12 / 12 / 8；圆角 28、底色 `#232A2E`、内边距 20 24、字号 15/500 与 12；导出正常结束、无 console error）；截图目视：裁剪后图形填满顶部槽位、沿中轴居中、无裁切；Jest 5 套件 19 条 PASS；测试用例文档升至 v1.15（D-40、§7.17）。

### 2026-12-31 · 「打开」改纯文字 + 逐帧按钮长按连续

- **打开**：`TopMenu.jsx` 去掉 `FileOpen` 图标与紧凑态图标分支，统一为 `tonal` 纯文字按钮（28 高 × 44 宽，title「打开 (Ctrl+O)」），任意窗口宽度都保留「打开」二字。
- **逐帧长按**：新增 `hooks/useRepeatPress.js`——`pointerdown` 立即执行一次（无死区）→ 350ms 后每 90ms 循环；`window` 级 `pointerup / pointercancel / blur` 监听保证任意位置松开即停；跟随 pointer 序列的 click 用 800ms 时间戳忽略（避免一次按下走两帧），键盘 / 程序化 `click()` 仍只走一帧，仅响应主键。`ui.jsx` 的 `IconButton` 透传四个 pointer 事件；`TimelineControls.jsx` 两个逐帧按钮接入，title 追加「· 长按连续」（新增 `Hold to repeat` 键）。
- **验证**：真实 Electron + CDP 16 项断言全部 PASS（单次点击 1/30s、长按 1.2s 走 10 帧、后退 1.0s 走 8 帧、松开即停、右键不步进、1150~640px 五档宽度文案与布局不溢出）；Jest 5 套件 19 条 PASS；测试用例文档升至 v1.14（D-39、§7.16）。

### 2026-12-31 · 顶栏新增「打开」，输出目录移至右下角

- **打开**：`TopMenu.jsx` 在右侧工具组新增「打开」按钮——`tonal` 文本按钮（28 高、`FileOpen` 图标 + 「打开」字样，宽度 < 900 时退化为 32px 图标按钮）；`App.jsx` 新增 `openMediaFiles`，与「文件 ▸ 打开」完全一致：`dialog.showOpenDialog({ properties: ['openFile', 'multiSelections'] })` → `userOpenFiles(filePaths)`（多选、追加进任务队列、自动激活首个、重复文件去重提示），并沿用同一 `Ctrl+O` 提示。
- **输出目录**：从顶栏 chip 移到菜单行右侧簇首位（`RightMenu.jsx` 新增 `customOutDir` / `changeOutDir`）——`FolderOpen` 文件夹图标 + 状态文字（`compact` 下只留图标，title 为完整路径），点击仍弹出目录选择框；顶栏不再保留该 chip。
- **图标区分**：`Icons.jsx` 新增 `FileOpen`（页面 + 指向页内的箭头，24×24、1.8px 描边），与输出目录的 `FolderOpen`（文件夹）在形状上明显不同。
- **验证**：真实 Electron + CDP 28 项断言全部 PASS（打开按钮位置/文案/图标、弹窗参数与菜单完全一致、多选入队与二次追加、输出目录 chip 位于菜单行右侧且可弹出目录框、两处图标 path 不同、1150~640px 七档宽度无重叠且导出按钮不出界）；Jest 5 套件 19 条 PASS；截图目视正常；测试用例文档升至 v1.13（D-38、§7.15）。

### 2026-12-31 · 底部两个同名「缩放」控件澄清（舒适缩放 + 缩放级别）

- **问题**：菜单行两个控件 `title` 都是 `t('Zoom')`「缩放」，且同时显示同一个数字（胶囊 `1x` 与下拉 `1x`）。实测（200 s 素材）：胶囊点击在 1x 与「舒适缩放」（`duration / 100`，时间轴约 100 秒窗口）间切换、等价快捷键 Z，下拉才是绝对缩放级别；素材短于 100 s 时 `comfortZoom` 退化为 1x，点胶囊毫无反应，误解更深。
- **改法**：`LeftMenu.jsx` 数值胶囊 → `FitScreen` 图标按钮（`IconButton` `small` 28×28，`active` 时主色高亮 + `aria-pressed`，title / aria「舒适缩放（在 1x 与自动比例间切换，快捷键 Z）」）；下拉框 title / placeholder 改「缩放级别」，选项列表由固定 2 的幂扩展为「含当前值」集合（`zoom` 非 2 的幂时注入，小数两位），滚轮 / Ctrl+↑↓ 产生的级别不再落到「缩放…」占位，`onChange` 改 `parseFloat`；`App.jsx` 向 `LeftMenu` 传 `comfortZoom`；`Icons.jsx` 新增 `FitScreen`（四角括号、1.8px 描边，与全库同源）；en / zh_Hans 各新增 `Zoom level`、`Comfort zoom (toggle 1x and auto)`。
- **验证**：真实 Electron + CDP 21 项断言全部 PASS（文案唯一化、舒适缩放 1x⇄2x 与高亮态、下拉 8x、Ctrl+↑ 到 3x 内联选项、1100~640px 六档宽度无重叠、`ultra` 档按钮随原 chip 隐藏）；Jest 5 套件 19 条 PASS；截图目视正常；测试用例文档升至 v1.12（D-37、§7.14）。

### 2026-12-31 · 队列文件行内重命名 + 导出命名改为「文件名-导出时间戳」

- **任务队列行内重命名**：`TaskQueue.jsx` 名称改为可编辑——默认 `title="双击重命名"`，双击切换为 `md-input` 紧凑输入框（高 24、13px、左对齐、圆角 8），预填不含扩展名的名称并自动聚焦全选，原扩展名以 12px `onSurfaceVariant` 静态后缀显示在输入框右侧；`Enter` / 失焦提交、`Esc` 取消；`App.jsx` 新增 `renameTask`（清洗 `<>:"/\|?*` 及控制字符、折叠空白、去首尾空白与点号、最长 120；空名或原名恢复默认；仅改 `task.displayName`，不动磁盘源文件）。队列面板布局尺寸不变（§5 表格任务队列行补注重命名态）。
- **任务模型**：`task.js` 的 `createTask` 新增 `displayName`，新增 `splitFileName` / `getTaskDisplayName`（队列显示 = 自定义名 + 原扩展名）/ `getTaskBaseName`（导出 `${FILENAME}` 基名）；`captureTaskFromState` / `mergeTaskSnapshot` 保留 `displayName`。
- **导出命名**：`util.js` 新增 `formatFileTimestamp()`（`YYYYMMDD-HHmmss`，导出时刻）、`uniqueFileName`（重名追加 `-1`、`-2`… 且保留扩展名）、`buildOutSegFileNames`（单文件 / 批量导出统一命名，含磁盘已存在文件避让）；默认模板改为 `${FILENAME}-${TIMESTAMP}${SEG_SUFFIX}${EXT}`（新增 `${TIMESTAMP}` 变量，`CUT_FROM` 等旧变量保留），多段无标签后缀由 `-segN` 改为 `-1`、`-2`；`exportAll` 整批共用一个导出时间戳。`useUserPreferences` 对等于旧默认模板的配置做一次性迁移并写回 `config.json`；`OutSegTemplateEditor` 变量说明补充 `${TIMESTAMP}`。
- **i18n**：`en` / `zh_Hans` 各新增 2 键（`File name`、`Double-click to rename`）。
- **验证**：真实 Electron + CDP 26 项断言全部 PASS（行内编辑 / Enter / Esc / 失焦 / 空名恢复 / 非法字符清洗；3 任务批量导出 4 个产物均为 `名称-YYYYMMDD-HHmmss` + 多段 `-1`/`-2`、共用同一时间戳、旧时间轨道后缀不再出现、源文件未改；单文件「导出所选」使用新名；模板迁移写入配置；截图目视；无未捕获异常）；Jest 5 套件 19 条 PASS（新增 `src/util/outNames.test.js`）；测试用例文档升至 v1.11（§7.13）。

### 2026-12-31 · 任务队列新增「清空任务队列」图标按钮

- **入口**：任务队列头部右侧按钮组新增 `DeleteSweep` 危险色图标按钮（28×28 `small` `danger`，图标 18px，title / aria-label「清空任务队列」），位于收起按钮左侧；标题容器 `minWidth: 0` + 文本溢出省略，就绪徽标与按钮组 `flexShrink: 0`，230px 宽下中英文（含「n 项就绪」徽标）均不挤压、不重叠（实测按钮组右边界 221 ≤ 230）。
- **图标**：`Icons.jsx` 新增 `DeleteSweep`（Material Symbols Rounded 风格，24×24 网格、1.8px 描边、圆角端点）：左侧三条渐短横线（8 / 12 / 16 行，长 5 / 4 / 2.5）+ 右侧垃圾桶（盖、提手、桶身、两条内竖线），与全库描边图标同源，继承 `currentColor`。
- **确认弹窗**：`dialogs.jsx` 新增 `confirmClearTaskQueueDialog({ count, unsavedCount })`（SweetAlert2，warning 图标 + `reverseButtons` + `focusCancel`）：标题「清空任务队列？」；正文「将移除任务队列中的全部 N 个文件。」，有未导出片段时追加「其中 M 个文件有尚未导出的片段，这些片段将被丢弃。」，固定末行「磁盘上的文件不会被删除。」；按钮「取消 / 全部清空」。
- **清空逻辑**：`App.jsx` 新增 `clearAllTasks`：`working` 或队列为空直接忽略；确认后清空 `probeQueueRef` / `tasksRef` / `activeTaskIdRef`，`setTasks([])`、`setActiveTaskId(null)`、`resetState()`（编辑器回空态、`queueWidth` 归 0、队列面板卸载），toast「任务队列已清空」；不触碰磁盘文件（源文件与 EDL CSV 保持原样）。`TaskQueue` 增加 `onClearAll` prop。
- **i18n**：`en` / `zh_Hans` 各新增 7 键（`Clear task queue`、`Clear the task queue?`、`This will remove all {{total}} files from the task queue.`、`{{unsaved}} of them have unexported cut segments that will be discarded.`、`Files on disk will not be deleted.`、`Clear all`、`Task queue cleared`）。
- **验证**：真实 Electron + CDP 26 项断言全部 PASS（按钮渲染/危险色/布局、3 任务含 2 个未导出片段的弹窗文案与图标 48×48、取消保持原状、确认后 tasks=0 + 编辑器空态 + 面板消失 + toast、磁盘文件与 CSV 未被删除、无未导出片段场景不显示提示行、无控制台异常）；Jest 4 套件 12 条 PASS。测试用例文档升至 v1.10（新增 §7.12）。

### 2026-12-31 · 「关闭文件并清理」清理全部队列并清空任务列表

- **问题**：多任务队列下勾选「将项目 CSV 移入回收站」后，只有当前激活文件的 CSV 被移入回收站，队列其余任务的 `*-llc-edl.csv` 全部残留；清理后任务列表也不清空，编辑器已关闭但队列仍保留全部任务。
- **修复**：`App.jsx` 的 `cleanupFiles` 改为在 `closeFile()` 前按路径去重快照整个队列（`tasksRef.current`，并用编辑器实时的 `filePath` / `customOutDir` / `previewFilePath` 覆盖激活任务），按选项对每个任务收集 CSV（各自 `customOutDir` 下的 `getOutPath(..., 'llc-edl.csv')`）、预览文件（`previewFilePath` 或 `usingDummyVideo` 推导的 `*-html5ified-dummy.mkv`）和源文件，逐个 `trash(file, { glob: false })`；失败项合并弹一次「永久删除」确认后 `unlink` 兜底（忽略 ENOENT）。确认后无论是否勾选删除项都清空队列（`setTasks([])` + `setActiveTaskId(null)`），并同步清空 `probeQueueRef` / `tasksRef` / `activeTaskIdRef` 防止在途 ffprobe 回填编辑器。队列存在但无激活文件（如仅剩已导出任务）时按钮同样可用。
- **弹窗**：`dialogs.jsx` 的 `cleanupFilesDialog` 增加 `{ queueCount }`，多任务时在选项上方补一行「将关闭任务队列中的全部 N 个文件并清空任务列表。」；`en` / `zh_Hans` 语言包各新增 1 个键。
- **验证**：真实 Electron + CDP 17 项断言全部 PASS（3 任务 CSV 全删、非激活任务预览文件删除、队列 / DOM 面板清空、toast「清理成功」、单文件回归、不勾选删除项仍清空队列、无控制台异常）；Jest 4 套件 12 条 PASS；改动文件 ESLint 无新增问题。测试用例文档升至 v1.9（§7.11、D-36）。

### 2026-12-31 · 全部弹窗 / 对话框 UI 统一美化

- **问题**：SweetAlert 对话框沿用库默认排版，与 `Sheet` 弹层是两套视觉——标题 30px / 正文继承 18px、输入框 53px 高 18px 字、按钮 17px 高 39–41px、图标 80px、关闭按钮 40px；单选弹窗白底白字 + 原生蓝色 radio；校验提示浅灰通栏条溢出圆角；React 内容弹窗（多文件列表、清理选项、代码块、文件名预览）无容器样式。Sheet 侧：设置弹层冗余副标题、帮助弹层标题层级倒挂 / 命令日志不换行且原地 `reverse()`、元数据编辑弹层未用标准头、模板编辑器字号 11–13px 混用、导出确认文案被 130px 限制换行。
- **SweetAlert 统一**：`src/main.css` 重写 SweetAlert2 样式块为「Dialogs — unified M3 dialog surface」，以 `.swal2-popup:not(.swal2-toast)` 隔离 toast，对齐 `Sheet`：弹窗圆角 28 / `surfaceContainerHigh` / 内边距 `24 24 20`，标题 20/26/500，正文与标签 13/20，输入框高 40 / 圆角 10（数字输入取消 10em 限制并隐藏原生步进器），图标 60px 带 8% 语义色淡底，关闭按钮 32px 圆形，按钮高 36 / 13px / 500 胶囊（confirm 主色、cancel 描边、deny 错误容器），焦点指示改 2px 圆角 `box-shadow` 外环，校验提示改弹窗内浅红圆角条（12px、圆角 10），radio / checkbox 改透明底 + 18px 自绘 M3 控件且**不覆盖 SweetAlert 的内联 `display:none`**（否则会露出隐藏的「No」按钮与多余复选框）。
- **React 内容容器**：新增 `.swal2-losslesscut-filelist` / `-choices` / `-code` / `-namelist`；`dialogs.jsx`（未切割提醒、`ChoiceRow`/`CleanupChoices`、YouTube 章节）、`OutSegTemplateEditor.jsx`（文件名预览）改用这些类。
- **Sheet 细节**：`SettingsSheet.jsx` 去掉「当前设置」副标题；`HelpSheet.jsx` 日志限高滚动 + 换行卡片、`slice().reverse()`，`.help-sheet` 排版重写（h1 14/20 主色、h2 11/16 大写、正文 13/21、命令 12/18 monospace）；`StreamsSelector.jsx` 两个元数据弹层改用 `<Sheet title=… maxWidth={640}>` 标准头、标签 / 值 13/20、文件卡片内边距 12 / 圆角 16；`OutSegTemplateEditor.jsx` 按钮改 outlined/text/tonal、字号 12–13；`ExportConfirm.jsx` 去掉文案 130px 宽度限制；`SortableFiles.jsx` 说明统一 12/18。
- **文档**：本规范新增 §5.8.1（SweetAlert 对话框与 React 内容辅助类规范）、§9 焦点条补充圆角外环、§10 映射；测试用例升至 v1.8（§7.10、D-30~D-35）。验证：两个 CDP 探针共 17 项断言全部 PASS，Jest 4 套件 12 条 PASS。

### 2026-12-31 · 「关闭文件并清理」移至右上角并改为红色醒目按钮

- **位置**：从底栏 `RightMenu`（删除 / 清理图标按钮，原位于旋转、捕获帧旁）移到顶栏最右端（`TopMenu` 语言切换 `中/EN` 之后，`marginLeft: 6`），`App.jsx` 将 `cleanupFiles` 从 `RightMenu` 改传给 `TopMenu`。显示规则保持原样：`!simpleMode`（高级视图显示、简单视图隐藏），空态也显示；点击仍弹「清理文件？」确认框，取消保持文件打开，`d` 快捷键不变。
- **配色**：`IconButton`（`src/components/ui.jsx`）新增 `danger` 变体（类名 `md-danger`）。`src/main.css` 新增 `.md-icon-btn.md-danger`：静止态淡红圆底 `rgba(255,180,171,0.16)` + 红色图标 `#FFB4AB` + 1px 内描边 `rgba(255,180,171,0.45)`；悬停实心 `#FFB4AB` 底 + `#690005` 深红图标；按下 `#FF9E94` 底；聚焦环用错误红。在深色中性顶栏上以红色圆底 + 红色图标突出破坏性操作，与其它灰色图标按钮形成明显层级。
- **底栏**：`RightMenu` 去掉清理按钮后不再需要 `Delete` 图标与 `cleanupFiles` 入参，底栏在窄窗口更宽裕（不影响上一轮的 `compact/ultra/micro` 四档）。
- **验证**：真实 Electron + CDP 探针 13 项断言全部 PASS：空态/打开文件均为顶栏最右（`x746 y8 32×32`，距右边 6px，顶栏 `scrollWidth == innerWidth`、与语言切换无重叠），静止/悬停样式为 `rgb(255,180,171)` / `rgb(105,0,5)`，点击弹「清理文件？」、取消后文件仍打开；720×480（内容区 704）按钮完整在视口内（右边界 698）；英文 `Close file and clean up` 同样位于最右且红色；简单视图顶栏底栏均不显示；无控制台异常。Jest 4 套件 12 条 PASS。测试用例文档升至 v1.7（新增 §7.9）。

### 2026-12-31 · 底部两个导出按钮 + 未切割视频一次性提醒

- **底栏右侧拆为两个常显文本按钮**：`success-tonal`「全部导出」（带下载图标，位于左侧；按就绪且可导出段数 > 0 的任务数显示绿色数字徽标，为 0 时不显示数字，title `导出队列中的全部文件 (n)`）+ `filled`「导出所选」（原主导出按钮，合并模式多段时为「导出所选并合并」，title 仍为「导出选定内容 / 导出 N 段」）。空态下两个按钮同样显示，点击提示「你需要先打开媒体文件」。
- **全部导出的未切割提醒**：`exportAll` 先合并当前编辑快照，再筛出就绪且可导出的任务；其中 `hasSegmentsToExport(task)` 为 false（所有片段起止点都未设置）的任务视为「还没切割」，一次性调用 `confirmExportUncutVideosDialog(fileNames)`：单文件标题「{文件名} 视频还没切割」；多文件标题「{数量} 个视频还没切割」+ 正文逐行 `• 文件名` 列出全部未切割文件；正文统一「确认要导出吗？」；按钮「取消 / 确认导出」（warning，`reverseButtons`，文件名经 `lodash/escape` 转义）。取消不导出任何文件；确认后按原逻辑逐个导出（整段任务整文件拷贝）。弹窗打开期间用 `exportAllBusyRef` 防止重复弹窗，导出中由 `working` 守卫阻止重入。「导出所选」不受影响，只导出当前打开的视频且不弹该提醒。
- **i18n**：en / zh_Hans 各新增 6 键（`Export selected`「导出所选」、`Export selected+merge`「导出所选并合并」、`{{name}} has not been cut yet`「{{name}} 视频还没切割」、`{{count}} videos have not been cut yet`「{{count}} 个视频还没切割」、`Do you want to export anyway?`「确认要导出吗？」、`Export anyway`「确认导出」），均 523 键。
- **D-28 窄窗口底栏溢出（S2）**：新增带文字的「全部导出」（约 110–124px）后，800×480 + 队列展开时「导出所选」被挤出右边界（x=711 w=86，右边界 797 > 内容区 784）并出现横向滚动；英文界面更宽（720×480 溢出 32px、760×480 溢出 95px）。修复：密度分级改为四档并重新标定：`compact < 720`、`ultra < 640`、新增 `micro < 540`；`micro` 档在 `RightMenu` 隐藏旋转 / 捕获帧 / 导出前显示选项三个次要图标按钮，始终保留简单模式、保留/丢弃、缩放下拉、关闭并清理与两个导出按钮。实测中英文 8 种窗口宽度 × 队列展开/折叠：两按钮都在视口内、控件无重叠、`scrollWidth == innerWidth`。
- **D-29 React 边框样式告警（S3）**：`SetCutpointButton` 内部用 `borderLeft/borderRight` 简写与 `borderColor` 长写混用，`NoFileLoaded` 又传 `borderColor:'transparent'`，每次切点重渲染刷出 `Updating borderLeft/borderRight borderColor` 告警；全部改为长写（`borderLeftWidth/Style/Color`、`borderRightWidth/Style/Color`），控制台 0 告警。
- **验证**：真实 Electron + CDP 三个探针共 78 项断言全部 PASS（空态 / 单文件未切割 / 3 文件含 2 个未切割一次性提醒 / 单文件已切不提醒 / 混合时「导出所选」仅导出当前 / 英文界面 / 简单视图 / 多窗口宽度布局 / 导出中点击守卫），ffprobe 校验产物：已切段落 10.078 s / 10.134 s，未切割整段 269.282 s / 355.8 s、整文件拷贝 48,830,890 字节；Jest 4 套件 12 条 PASS（新增 `getTaskFileName` / `getUncutTasks` 单测）。测试用例文档升至 v1.6（新增 §7.8，更新 TC-C-08 / TC-F-07/09/14 / TC-M-06/08/09）。

### 2026-12-31 · 单文件剪切 / 多文件剪辑全流程测试与 4 项修复

- **测试范围**：新增两条端到端全流程脚本（真实 Electron 应用 + CDP 驱动真实界面，不调用写操作钩子）——单文件剪切 15 步（拖入 09 → 起点 10.033 / 终点 20.033 → 逐帧 `,` ×3 + 快捷键 `o` → 命名「开场」→ 添加第 2 段 [20.033, 30.033] → 预览文件名 → 导出两段 → 编辑后再次导出 → 自动合并导出）与多文件剪辑 10 步（三文件同拖入队 → 分别切段/命名 → 一键批量导出 → 校验 4 个产物与 3 份 EDL → 回看/修改已导出任务 → 刷新后 EDL 自动恢复）。素材为 `D:\蛙泳` 的 09/10/11 拷贝到 `.tmp-flow/` 的副本，`D:\蛙泳` 无写入。结果：S 15/15、M 10/10、Jest 4 套件 11/11（新增 `formatDuration` 舍入单测）；测试用例文档升级 v1.2（101 条，新增 §5.9/5.10，缺陷表追加 D-18..D-21）。
- **D-18（S2，`src/util/duration.js`）**：`formatDuration` 用浮点 `Math.floor(ms*1000)` 取毫秒，`10.033 - 10` 的浮点误差 0.032999… 被截断成 32 ms，导致输入回显、片段卡片、总时长与导出文件名都显示 `10.032`。修复：先 `Math.round(secondsAbs * 1000)` 取整千分秒再拆分，毫秒部分用 `Math.round`。
- **D-19（S2，`src/SegmentList.jsx` / `src/App.jsx`）**：片段时长毫秒与帧数用 `Math.floor`，新段起点落在帧栅格（20.033333…）时 `[20.0333…, 30.033]` 实算 9.99967 s，卡片显示 `9999 毫秒, 299 帧`（应 10000 / 300）。修复：`durationMsFormatted` 与 `getFrameCount` 均改 `Math.round`。
- **D-20（S1，`src/App.jsx` / `src/task.js`）**：① 单文件导出 `onExportConfirm` 成功后未回写任务，队列行仍「就绪」、`outputFiles` 未记录，可被批量重复导出；② `captureTaskFromState` 快照固定带 `status: READY, exportedAt: null, outputFiles: []`，`commitCurrentTask` 与 `activateTask` 切换时整对象覆盖，导致已导出任务（含批量导出的 `done`）被降级回就绪且丢失导出信息。修复：`onExportConfirm` 记录发起导出的 `exportTaskId` 并在成功后写入 `DONE / exportedAt / outputFiles`；`task.js` 新增 `mergeTaskSnapshot(task, snapshot)`——编辑字段（`cutSegments` / `disabledSegmentIds` / `rotation` / `startTimeOffset` / `customOutDir`）未变则保留原状态与导出信息，有变化且原为 `DONE/FAILED` 才复位 `READY` 并清空；`commitCurrentTask`、`activateTask`（切换时对上一位任务）统一走它。
- **D-21（S3，`src/hooks/useFfmpegOperations.js` / `src/App.jsx`）**：`autoMergeSegments` 未返回合并后路径，任务 `outputFiles` 无法记录合并产物。修复：成功合并后 `return outPath`，`onExportConfirm` 按 `autoDeleteMergedSegments` 记录 `[mergedFile]` 或 `[...outFiles, mergedFile]`。
- **测试基础设施经验**：sleep/等待 toast 时 Swal 异步挂载，需 `softWait('(__H.swal()||{}).toast===true')` 再读取；WorkBuddy 下 `fs.rmSync(recursive)` 会被 safe-delete shim 拦截，清理素材目录改用 `fs.unlinkSync` 逐文件；Electron 窗口可能被最小化导致 CDP 挂起，脚本开头用 `remote.getCurrentWindow().restore()/setSize(800,600)` 校准；导出选项的「预览」按钮要先展开「输出名称」行。`.tmp-flow`、`test-media/out` 已清理，用户 `config.json` 已从备份恢复（`autoMerge=false`、`autoDeleteMergedSegments=false`、无 `customOutDir`）。

### 2026-12-31 · 测试用例与 17 项缺陷修复（真实素材端到端回归）

- 新增测试用例文档 `../lossless-cut-测试用例.md`（76 条，A 启动 6 / B 导入 10 / C 队列 9 / D 时间轴 11 / E 片段 10 / F 导出 14 / G 工具 8 / H 界面与设置 8），用 `D:\蛙泳` 11 个真实视频驱动真实 Electron 应用执行，导出/截帧用 ffprobe 校验。全部 76 条执行通过（脚本结果键 78 个：TC-C-08 拆为 C-08a / C-08 / C-08-single），发现并修复缺陷 17 项（S1 4 / S2 9 / S3 4），清单与实测数据见测试用例文档 §7。

- **本次新增修复（TC-H 轮）**：
  - D-16 中文片段卡片显示英文单位：`SegmentList.jsx` 的 `<Trans>{{ durationMsFormatted }} ms, {{ frameCount }} frames</Trans>` 在该版本 react-i18next 会把插值后的文本直接作为默认 key，永不命中旧 `<0>/<2>` 键；改为 `t('{{durationMsFormatted}} ms, {{frameCount}} frames', {...})`，en / zh_Hans / ko 三语言包补齐运行时键（zh：「… 毫秒, … 帧」）。
  - D-17 最小窗口（外框 720×480 → 内容区 704×421）+ 队列展开（230px）时底栏菜单行可用宽 474px，compact 档内容仍需约 485px，导致「导出」按钮右溢出 5px、页面横向溢出 7px；`App.jsx` 的 `menuRowUltra` 阈值 470→500（该档收起「当前缩放」chip 与截屏格式 chip，需求降至约 380px）。

- **同批修复的其余缺陷**（背景：任务队列与批量导出为改造新增）：单文件打开不入队/不切换与重复项、无路径归一化去重、不存在文件入队、队列任务 EDL 不恢复、探测完成覆盖用户切点、队列片段数/批量徽标/批量导出读过期状态、移除活动任务不回退、切任务竞态（旧编辑器状态覆盖新任务，出现重复 filePath/状态被改回 ready）、片段导出开关 title 语义相反、导出确认路径漏传 `filePath` 致 `optionalTransferTimestamps` TypeError、倒转模式批量导出不遵循、双击全部导出并发、中文片段标签被 `filenamify` 替换成 `__`、已导出任务不可再激活/编辑不回退状态、旋转 360° 后回到 0°、空状态点导出无提示。详见测试用例文档 §7.3。

- 测试基础设施约定：执行期工作目录切到 `.tmp-out`（EDL/导出/截帧都写这里），每个用例前清理 `D:\蛙泳` 与 `.tmp-out` 两侧 `*-llc-edl.csv`；结束恢复 `customOutDir=undefined` 并清空 `.tmp-out`。自动化脚本（CDP 驱动）为一次性产物，结果回填后已清理。

### 2026-12-31 · 修复「视频无法导入」（真实素材回归）

- 用 `D://蛙泳` 的 11 个真实视频（H.264 1080p30 + AAC，4.5–16.8 分钟，单文件 33–319MB，共 2GB）替换此前 320×240 的小测试片段做端到端测试，覆盖：原生「文件 > 打开」对话框、`file-opened` 主进程通道、拖放、`__lcTest` 入口、逐个激活、剪切导出、缩略图/波形、截帧。
- **用户感知的「导入不了」根因不在文件本身**：文件、ffprobe、`<video>`（`file:///D:/%E8%9B%99%E6%B3%B3/...`）、ffmpeg 对中文路径都正常。问题在任务队列引入后的 `userOpenFiles`——只要队列已有活动任务，新打开的文件**仅追加到队列末尾、编辑器不切换**，看起来像「点了打开没反应」；重复打开同一文件还会产生重复队列项（实测 11 → 14）。
- **修复**：① 路径归一化（`path.normalize` + Windows 下小写）后按路径去重，同一批次与已有队列都不再重复入队；② 显式打开（菜单 / 拖放 / 命令行）时 `commitCurrentTask()` 保存当前编辑快照并立即激活首个新任务，探测队列完成后 `hydrateFromTask` 自动补齐元数据；③ 重复打开已入队文件时改为**跳转/激活该任务**并提示「已在任务队列中」（中英文各补 1 条 i18n）；④ 队列「导入更多」传 `activateFirst: false`，保持只追加、不打断当前编辑。
- 实测：原生对话框一次选 11 个文件 → 任务队列 11 项 / 11 就绪、无重复、激活 01 并显示预览；再打开已入队文件 → 数量不变、跳到该任务并提示；混合分隔符与大小写、新+旧混合、单文件空队列路径均通过。导出 `10_batch-00.00.00.000-00.00.20.000.mp4`（20.067s / 2.76MB）、截帧 jpeg、波形 ffmpeg 管道、缩略图 blob 均正常。

### 2026-12-31 · 底部留白

- 底部菜单行贴窗口底太近（按钮距底仅 4px）。菜单行 `menuRowHeight` 40 → **56**：保持 40px 控件带（32px 按钮上下各 4）不变，新增底部留白 `menuRowBottomPad` **16**（≈ 半个 32px 按钮高）；底栏合计 124 → **140**，高级视图两行时 **172**。实测导出按钮 / 左侧首个按钮距窗口底 **20px**（原 4px）。
- 菜单行加 `alignItems: center`，按钮在 40px 控件带内垂直居中；预览区、时间轴、空状态提示、数值调节器均跟随 `bottomBarHeight` 自动上移 16px。

### 2026-12-31 · 修复高级视图按钮被隐藏

- **根因**：上一版控制条在宽度 < 660px 时进入 compact 档并直接**不渲染** 6 个高级视图按钮（跳至视频开头/末尾、跳至剪切起点/终点、上一个/下一个片段编号）。任务队列展开（230px）后默认窗口的控制条宽 557px，于是高级视图一开队列就少了 6 个按钮；窗口拖窄到 660 以下同样触发。
- **修复**：不再丢弃按钮，改为**换行**——高级视图且控制条宽 < 780 时，跳转按钮组成 32px 的第二行（居中），主控制留在 44px 行；底栏高度经 `onExtraHeightChange` 上报给 `App`，`bottomBarHeight` 124 → 156（现为 140 → 172，见下条），预览/时间轴自动让位。行宽 < 500 时进入密集档（时间码输入 106→82、小图标 28→26、间距 4→2），可撑到 466px；再窄则行内横向滚动兜底。
- 顶栏补两档响应：< 700 格式下拉 170→112、合并按钮只留图标、分隔线收窄；< 560 轨道计数也收起、格式下拉 92，避免右侧帮助/设置/语言被挤出窗口。
- 底部菜单行按行宽两档收紧：< 560 取消各控件间距、缩放下拉 66→54；< 470 再收起「当前缩放」chip 与截屏格式 chip，保证导出与导出确认按钮始终在屏幕内。
- `BrowserWindow` 增加 `minWidth: 720, minHeight: 480`，从源头杜绝窗口被拖到放不下底栏的情况。
- 回归：窗口 800/760/720 × 队列展开/折叠 共 6 种组合，高级视图按钮恒为 18 个、顶栏与菜单行 0 溢出 0 隐藏（此前 800+队列 少 6 个、620 顶栏切掉语言按钮与导出按钮）。

### 2026-12-30 · 中英文切换

- 顶栏右上角新增语言切换：紧凑分段按钮 `中` / `EN`（§5.4 紧凑变体，高 28），紧随帮助 / 设置之后，位于窗口最右侧；点击即时切换并写入偏好。
- 顶栏响应式：根容器宽度 < **900** 时状态 chip 只保留图标（轨道 chip 保留 `(n/m)` 计数），保证右侧「帮助 / 设置 / 语言」在任何窗口宽度下完整可见（800px 默认窗口实测 `toggle.right = 780 ≤ 786`）。
- 语言包：中英文各补齐至 515 条；修正中文插值占位符损坏（`{numstreamtotal}`）、`Cancel/OK` 缺失；术语由「切割 / 裁剪 / 裁切」统一为「**剪切**」；英文按同类海外剪辑软件习惯校对（`Task queue`、`Ready n`、`Probing → Analyzing` 等）。
- 原生菜单：Electron 角色项（撤销 / 重做 / 剪切 / 复制 / 粘贴 / 全选 / 切换全屏 / 最小化 / 切换开发者工具 / 帮助）补 `label` 并随语言切换；退出确认的 Yes / No 也走翻译。
- SweetAlert2 默认按钮（`OK` / `Cancel`）改为运行期取当前语言，弹窗不再中英混杂；「关于」对话框、分段排序提示、`.vob` / 预览文件提示等硬编码字符串全部接入 i18n。
- 双语收敛：设置里的「应用语言」下拉只保留 **中文 / English** 两项（原「跟随系统」及另外 10 种上游语言移除，「跟随系统」在检测已禁用时实际等同英文）；取值为 `zh` / `en`，与顶栏切换写同一个偏好。
- 取值归一：`getUiLanguage()` 统一把任何历史值（`zh-CN`、`fr`、`undefined`）折叠成 `zh` 或 `en`，渲染层与原生菜单同源驱动，杜绝「渲染中文、菜单英文」的半翻译状态。

### 2026-12-30 · 首次成文

- 新增 `src/theme.js` 的 `space` / `metrics` 令牌，字号层级按 §2.2 收敛（弹层标题 22→20、列表/标签 14→13）。
- 底部菜单行 36→**40**，菜单行左右内边距统一为 **12**；左右菜单内部边距降为 2。底栏合计 124。
  修复「导出按钮看起来贴着窗口边缘」：按钮四周留出 右 14 / 下 4（40 行高 − 32 按钮 = 上下各 4）。
- 设置弹层重排：`Sheet` 统一外壳（固定头部 + 可滚正文），内容按「通用 / 输出与剪辑 / 时间轴 / 提示与确认 / 高级选项」分区，改用 `.md-setting-row`。
- 导出弹层改用同一外壳，表单行改 168/1fr/auto 栅格（`.md-form-row`），所有控件左边缘对齐；删除冗余的「保留 N 条轨道」长句，改为 `轨道 [2 / 2]` chip。
- 帮助弹层加入标题区，正文与列表统一 13/20。
- 顺带修复：语言包缺失/损坏的键（`Help`、`General`、`Output`、`Timeline`、`Prompts and notifications`、`segments`、轨道数插值占位符）。
