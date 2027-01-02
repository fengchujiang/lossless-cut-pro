# AGENTS.md — Lossless Cut Pro 批量剪辑版 · 项目说明与协作规范

> 本文件是 AI 助手与开发者在本项目工作的**唯一入口文档**：启动方式、架构与功能逻辑、界面与控件清单、改动历史都在这里维护。
> 视觉/组件规格的详细口径见 `design.md`；回归用例见 `../lossless-cut-测试用例.md`；改造期的原始设计见 `../lossless-cut-批量剪辑改造设计文档.md`。

---

## 0. 强制更新规则（红线，先读这一条）

1. **任何代码变动，必须先更新本文件，再动代码。** 先在本文件中把将要改动的部分（启动方式 / 功能逻辑 / 界面控件 / 改动历史）改成"改动后的最新内容"，然后再实施代码修改。
2. **更新方式是"替换"，不是"备注"。** 对应章节里旧的、错误的、已失效的内容**直接删除并写成最新事实**。禁止出现以下写法：
   - ~~旧内容~~ + 新内容并存；
   - 「注：原来是……现在改成……」「（旧版已废弃）」这类在旧描述上打补丁的备注；
   - 同一件事在文档里出现两个版本的说法。
   - 例外：§5「改动历史总览」是按时间记录历史的地方，新条目**追加**在该表末尾；但该表**只登记一行摘要**，不影响其他章节的正文必须始终保持"当前最新事实"。
3. 改动完成后，本文件描述的行为必须与真实代码一致。发现文档与代码不符（无论谁造成的），先修正文档，再继续其他工作。
4. 同步责任：涉及视觉/组件规格的改动还必须同步更新 `design.md`（其 §11 变更记录按时间追加）；涉及测试行为的同步更新 `../lossless-cut-测试用例.md`。

---

## 1. 项目概览

| 项 | 内容 |
|---|---|
| 基础 | `fengchujiang/lossless-cut-pro`（mifi/lossless-cut 3.36 的 fork），Electron 9 + React 17 + react-scripts 4 + ffmpeg/ffprobe |
| 版本 / 产品名 | `package.json` version `3.36.0`，`productName` `Lossless Cut Pro`（2027-01-01 由 LosslessCut 品牌改名而来） |
| 改造目标 | 一次导入约 50 条视频，每条独立设置入点/出点、共用单一预览窗口、一键批量导出 |
| 本仓库新增/重构 | 任务队列与批量导出（`src/task.js`、`src/TaskQueue.jsx`、`App.jsx` 任务层）、Material Design 3 暗色 UI 全套（`src/theme.js`、`src/components/ui.jsx`、`src/components/Icons.jsx`、`src/main.css`）、中英文切换、报错日志系统、全部外链与问题报告功能的移除 |
| 定位 | 单用户桌面工具（Windows），离线可用，无云端/账号/遥测 |
| 交付状态 | 已打包发布 Windows 绿色版（GitHub Release `v3.36.0-pro`）；开发/测试缓存已清理，git 工作区干净 |

**不改动上游的部分**：ffmpeg 命令拼装逻辑（`-ss/-t/-c copy/-map`）、单文件剪辑的核心编辑逻辑、不升级到上游 4.x/5.x 架构。

---

## 2. 启动与运行方式

### 2.1 前置条件

| 项 | 要求 |
|---|---|
| Node | **必须用 Node 16**（便携版在工作区 `../tools/node16/node-v16.20.2-win-x64/`）。系统 Node 22 与 react-scripts 4 不兼容（`ERR_PACKAGE_PATH_NOT_EXPORTED`），不能用来跑 dev/build |
| 依赖 | 项目根已装好 `node_modules`；如重装：用 Node 16 执行 `yarn install`（postinstall 会跑 patch-package 与 electron-builder install-app-deps） |
| Electron | `node_modules/electron/dist/electron.exe`（9.4.4，内含 Node 12.14.1 / Chromium 83） |
| ffmpeg | `node_modules/ffmpeg-ffprobe-static/`（4.3.1），开发模式直接从这里调用 |

### 2.2 开发模式启动（两步，推荐）

```bash
# 第 1 步：启动前端开发服务器（在 lossless-cut 目录下，用 Node 16）
# 下例假设 Node 16 便携版位于工作区的 ../tools/node16/node-v16.20.2-win-x64/
<NODE16_DIR>/npx.cmd cross-env BROWSER=none PORT=3001 DISABLE_ESLINT_PLUGIN=true react-scripts start

# 第 2 步：dev server 就绪后（http://localhost:3001 返回 200），启动 Electron 窗口
env -u ELECTRON_RUN_AS_NODE ./node_modules/electron/dist/electron.exe .
```

**已踩实的坑（必须遵守）：**

1. **`ELECTRON_RUN_AS_NODE` 必须清除。** WorkBuddy 环境注入了 `ELECTRON_RUN_AS_NODE=1`，带着它启动 electron.exe 会以纯 Node 模式运行，`electron-is-dev` 抛 `TypeError: Not running in an Electron environment!` 后秒退。启动命令必须 `env -u ELECTRON_RUN_AS_NODE`。
2. **不要用 `yarn start` 一键启动再杀窗口。** `yarn start` 用 `concurrently -k` 组合两个进程，kill electron 会连带杀掉 dev server。分两步启动，kill electron 不影响 dev server。
3. **Electron 要以受管理的后台任务方式运行**（如 Bash 的 run_in_background）。用"分离进程"方式（如 PowerShell `Start-Process`）拉起的窗口会被会话环境回收。
4. dev 模式下 `public/electron.js` 加载 `http://localhost:3001`（`isDev` 判定）；打包模式加载 `build/index.html`。

### 2.3 测试

| 命令 | 说明 |
|---|---|
| Jest | `react-scripts test`（用 Node 16 的 npx 调用）。**跑之前先停掉 Electron 与 dev server**，否则 50 文件 ffprobe 用例会 5s 超时假失败。现有 5 个套件 19 条：`batch.test.js`、`edlFormats.test.js`、`util/duration.test.js`、`util/language.test.js`、`util/outNames.test.js` |
| CDP 端到端 | Electron 加 `--remote-debugging-port=9222` 启动（`curl --noproxy '*'` 连 9222，系统代理会拦截）。测试钩子 `window.__lcTest`（`openFiles`/`activateTask`/`exportAll`/`setCutTime`/`updateTask`/`renameTask`/`clearAllTasks` 等，仅 dev 可用）。用例清单见测试用例文档 |
| ESLint | `eslint --ext .jsx --ext .js <文件>`。仓库存量约 2800+ 错误（上游遗留 + CRLF 噪声），只要求**改动文件无新增问题**；跑全量时加 `--rule 'linebreak-style: off'` 消 CRLF 噪声 |

### 2.4 打包与产物

| 命令 | 说明 |
|---|---|
| `yarn build` | 产出 `build/`（react-scripts build，需 Node 16） |
| `yarn pack-win` | electron-builder 打 Windows 包（portable/zip/appx），ffmpeg 随 extraResources 打入 |
| 运行日志 | 打包后写在程序目录（便携版为 exe 所在目录）`logs/`，不可写则回退 `userData/logs/`；**开发模式写在项目根 `logs/error-YYYY-MM-DD.log`**（已 gitignore） |

**已实测的完整打包链（Node 16 便携版 `../tools/node16/node-v16.20.2-win-x64/node.exe`，三阶段，约 3 分钟）：**

1. 生成图标：`svg2png/bin/svg2png-cli.js src/icon.svg -o icon-build/app-512.png -w 512 -h 512`
2. 编译前端：`CI=false DISABLE_ESLINT_PLUGIN=true react-scripts build`（约 31s）
3. 打 Windows 包：`CSC_IDENTITY_AUTO_DISCOVERY=false electron-builder/out/cli/cli.js --win portable zip`（约 2m37s）

**打包注意：**

- 本项目运行期完全离线，但**打包需联网**：electron-builder 22.10.4 首次打 win 包仍需单独下载 `electron-v9.4.4-win32-x64.zip`（约 70MB）及 winCodeSign/nsis 工具包到 `%LOCALAPPDATA%/electron-builder/Cache`（即使本机 `node_modules/electron/dist/electron.exe` 已存在）。
- `package.json` 的 `win.extraResources` 把 `ffmpeg.exe`/`ffprobe.exe` 放到 `resources/node_modules/ffmpeg-ffprobe-static/`，与 `src/ffmpeg.js` 的 `join(resourcesPath, 'node_modules/ffmpeg-ffprobe-static/...')` 匹配。
- 打包版 `public/electron.js` 的 `ignoreFirstArgs = 1` 且过滤 `-` 开头参数，故 `dist/win-unpacked/Lossless Cut Pro.exe --remote-debugging-port=9223` 不会把该参数误当文件打开。
- GitHub Release 资产上传会把文件名中的空格替换为点：`Lossless Cut Pro-win.zip` → `Lossless.Cut.Pro-win.zip`。

---

## 3. 架构与功能逻辑

### 3.1 任务队列模型（本项目核心改造）

采用「**单文件状态机保留 + 任务快照层**」的低风险方案：上游的单文件编辑逻辑零改动，任务以快照形式进出编辑器。

- **数据结构**（`src/task.js`）：每个任务 `createTask({ id, filePath, customOutDir })`，含 `status`、媒体信息（`duration`/`mainStreams`/`fileFormat`…）、剪辑数据（`cutSegments`/`disabledSegmentIds`/`copyStreamIdsForPath`）、导出设置（`keyframeCut`/`rotation`/`outSegTemplate`）、显示名 `displayName`、导出结果（`status`/`exportedAt`/`outputFiles`）。
- **状态机**：`queued → probing → ready/error`；`ready → exporting → done/failed`。单文件失败不中断批量。
- **App 级状态**（`src/App.jsx`）：`tasks[]` + `activeTaskId`。切换任务 = `commitCurrentTask()`（把编辑器状态经 `captureTaskFromState` 拍快照、`mergeTaskSnapshot` 合并回任务，编辑字段未变则保留原导出状态）→ `activateTask()` + `hydrateFromTask()`（把任务字段灌回编辑器 state）。
- **导入**（`userOpenFiles`）：多选/拖入/菜单/顶栏「打开」统一入口。路径归一化（Windows 小写）去重；显式打开时保存当前快照并激活首个新任务；重复打开已入队文件 → 跳转到该任务并提示「已在任务队列中」；**重复导入处于 error 状态的任务改为重新探测**（回 queued、清 `probeError`、重新入探测队列，显式打开时切到该任务），文件恢复可用/改回原名后直接重导即可，不会再卡在「已在任务队列中」；队列「导入更多」传 `activateFirst: false` 只追加不打断。
- **后台探测队列**（`runProbeQueue`/`probeTask`）：并发 4，入列即显示、探测完置 ready 并自动 hydrate；失败任务标 error，其余继续。**探测失败分类**（`ffmpeg.js` 的 `isProbeFileMissingError`）：ffprobe 报文件不在（stderr `No such file or directory`，常见于下载器尚未落盘 / 正在改名搬移）时先等 600ms 重试一次，仍失败才置 error 并记 `task.probeError = 'not-found'`；ffprobe 退出码 1 且非缺失 → `'unsupported'`；其他 → `'error'`。对应 toast 改为一行可读文案（缺失：`文件不存在，或正在被其他程序移动/改名。请稍后重新导入：{{name}}`；不支持：`无法识别该文件（格式不支持或已损坏）：{{name}}`），**不再把 ffprobe 整段版本横幅与堆栈塞进 toast**；完整 stderr/堆栈仍写入日志 `renderer:probe` 的 details。`onVideoError` 里取时长加 try/catch，避免文件缺失时再抛未捕获 rejection。
- **批量导出**（`exportAll`）：先快照当前编辑 → 筛 ready 且有可导出片段的任务 → 未切割文件一次性弹「XX 视频还没切割」确认 → 整批共用一个导出时间戳，逐任务调 `cutMultiple`（`src/hooks/useFfmpegOperations.js`，显式收 `filePath` 参数），加权总进度（按总片段数），失败隔离（failed 不中断、已产出保留）。
- **懒加载缓存**：dummy video / 关键帧 / 波形只对激活任务生成，LRU 上限 5；其他任务时间轴用简化显示。
- **持久化**：每个任务的片段自动存 `*-llc-edl.csv`（`src/edlStore.js`，按 `customOutDir` 隔离，`customOutDir` 未设则落源文件目录）；偏好存 `%APPDATA%/LosslessCut/config.json`（`public/configStore.js`，含各默认值表）。

### 3.2 预览

- 简单模式的普通 mp4 走 HTML5 `<video>`；dummy video、旋转、canvas 模式启用 `CanvasPlayer`（ffmpeg 逐帧解码 RGBA 写 canvas），构造按 `path` 参数化，换文件自动 dispose/重建。
- 损坏/不支持的格式生成 `*-html5ified-dummy.mkv` 预览代理（懒生成）。

### 3.3 导出命名

- 默认模板 `${FILENAME}-${TIMESTAMP}${SEG_SUFFIX}${EXT}`：`FILENAME` = 队列显示名（不含扩展名），`TIMESTAMP` = 导出时刻 `YYYYMMDD-HHmmss`（整批共用），多段无标签时 `SEG_SUFFIX` 为 `-1`/`-2`；重名自动 `-1`、`-2` 递增并避让磁盘已有文件（`src/util.js` 的 `buildOutSegFileNames`/`uniqueFileName`）。旧模板 `${CUT_FROM}` 等变量仍支持；用户在 config 里存着旧默认模板时会一次性迁移到新默认并写回 config。
- 队列重命名只改 `task.displayName`，不动磁盘源文件；非法字符（`<>:"/\|?*` 与控制字符）清洗，最长 120，空名恢复原文件名。
- 自动合并产物名 `-cut-merged-<ts>.mp4`。

### 3.4 报错日志系统

- 主进程 `public/errorLog.js`：初始化清理 30 天前旧日志；捕获 `console.error/warn`、`gpu-process-crashed`、渲染进程 `render-process-gone`/`unresponsive`/`did-fail-load`、`will-quit`；IPC `log-error`。
- 渲染进程 `src/errorLog.js`：捕获 `console.error/warn`、window `error`（含资源加载失败）、`unhandledrejection`；`ErrorBoundary` 记录 React 崩溃；导出/批量导出/探测/视频错误写入带上下文的分类条目。
- 写入每日文件 `logs/error-YYYY-MM-DD.log`（结构化 `details` JSON）；已知噪声（Electron 安全警告、ResizeObserver loop）被过滤。工具菜单「报错日志」用 `shell.openPath` 打开日志目录。

### 3.5 中英文与菜单

- 语言仅 `zh` / `en` 两项（`src/util/language.js` 的 `getUiLanguage()` 把任何历史值折叠为二者）；顶栏分段按钮与设置下拉写同一偏好，原生菜单（`public/menu.js`）同源切换；SweetAlert 按钮文字运行期取当前语言（`src/swalLocalize.js`）。
- 已移除：全部外链（版本检查、mifi 横幅/iframe、GitHub/mailto 链接、devtools 联网安装）与「报告错误」整套功能；`public/electron.js` 的 `webPreferences.spellcheck: false` 关闭 Chromium 内置拼写检查（避免按需从 Google CDN 下载词典）；13 个语言包中 5 个已无引用的联网文案键（`Learn More`、`New version!`、`Download {{version}}`、`For more help and issues, please go to:`、`For usage help and issues, please go to:`）已清除；`See <1>Help</1>` 仍被导出失败弹窗使用、`Press <1>H</1> for help` 仍被空态使用，均保留。程序运行期不发任何外部请求。

---

## 4. 界面与控件功能清单

> 布局尺寸与视觉规格以 `design.md` 为准；此处登记**每个控件的归属与功能**。控件改动时必须同步更新本表与 design.md。

### 4.1 空状态（`src/NoFileLoaded.jsx`）

| 控件 | 功能 |
|---|---|
| 拖放区 | 拖入文件即入队并打开（无外部跳转层，整块区域安全点击） |
| 「打开」文字按钮 | 等同「文件 ▸ 打开」（Ctrl+O），多选入队 |
| 「I/O 设置切入点」提示行 | 快捷键说明；「显示简单视图 / 高级视图」整行切换（内部图标已 stopPropagation 防双触发） |
| 「按 H 获取帮助」 | 打开帮助弹层 |

### 4.2 顶栏（`src/TopMenu.jsx`，48px）

| 控件 | 功能 |
|---|---|
| 状态 chip 组 | 输出格式（锁定/解锁下拉）、轨道 `(n/m)`、音频保留/丢弃切换；宽度 <900 时只留图标 |
| 「打开」 | tonal 纯文字按钮（28×44，无图标，任意宽度保留「打开」二字），等同文件菜单打开（Ctrl+O） |
| 「设置」 | 打开设置弹层（`SettingsSheet`） |
| 「中 / EN」 | 语言切换分段按钮（`LanguageToggle`） |
| 「关闭文件并清理」 | 红色 danger 图标按钮，固定最右端；高级视图常显（含空态）、简单模式隐藏。确认弹窗后：按选项将**整个队列**所有任务的 EDL CSV / 预览代理文件 /（可选）源文件移入回收站（失败项合并弹一次「永久删除」确认兜底 unlink），并**清空任务列表**回空态；不勾选删除项也清空队列。快捷键 `d` |

### 4.3 任务队列面板（`src/TaskQueue.jsx`，宽 230，可折叠为 24 竖条）

| 控件 | 功能 |
|---|---|
| 标题 `任务队列 (n)` | 面板标题；「n 项就绪」徽标显示 ready 数 |
| 「导入更多」按钮 | 追加文件入队（不切换当前编辑） |
| 「清空任务队列」`DeleteSweep`（danger） | 确认弹窗（提示未导出片段数、声明磁盘文件不删）后清空整个队列与编辑器，不删磁盘文件 |
| 「收起」`ChevronLeft` | 折叠为左侧竖条，再点展开（状态由 App 管理，底栏宽度联动） |
| 队列行（点击激活） | 状态点（probing/ready/error/exporting/done/failed）+ 文件名 + 时长·片段数副行；error 行副行状态按 `task.probeError` 显示「找不到文件」/「不支持的文件格式」，其余仍为「打开失败」 |
| 行内「编辑文件名」铅笔图标（名称前） | 进入行内重命名；双击名称同效。Enter/失焦提交、Esc 取消、清空恢复原名 |
| 行内「从队列移除」按钮 | 移除单个任务（有未导出片段时确认）；移除激活任务自动切到相邻任务 |

### 4.4 预览区与时间轴（`Canvas.jsx` / `Timeline.jsx`）

悬浮胶囊：轨道显示切换（波形 `GraphicEq` / 缩略图 `ViewCarousel` / 关键帧 `Key`）。时间轴支持滚轮缩放（方向可在设置反转）、拖动播放头、片段拖拽调点；时间码胶囊 12px 等宽数字。

波形：有音轨且时长有效时，点击「显示波形」必定出图，无需先放大。可见时长 ≤30 分钟（`waveformDetailWindow=1800`）时渲染**整个可见时间轴**（窗口 = `max(60, zoomedDuration)`，锚点 `zoomWindowStartTime + window/2`），随滚动/缩放 500ms 防抖重渲染（渲染期间旧波形保留；`pendingRerunRef` 保存最新一轮 `run`，依赖变化不丢失也不使用陈旧闭包）；可见时长 >30 分钟（如 48 分钟长视频在 1x 缩放下）改为**整段概览**一次渲染（`window = duration`、锚点 `duration/2`），PNG 铺满全时间轴，缩放进入 30 分钟内自动切回细节渲染。首次出图前时间轴行内显示「正在渲染波形…」，ffmpeg 失败时显示「无法生成波形」；两个提示均 `bottom:0` 贴时间轴行、`pointerEvents:none` 不挡点击。

### 4.5 控制条（`TimelineControls.jsx`，44px；高级视图第二行 32px）

| 控件 | 功能 |
|---|---|
| 主播放按钮（36，filled） | 播放/暂停 |
| 逐帧后退 / 前进（28） | 单击 1 帧；**长按连续**：按下立即走 1 帧 → 350ms 后按 90ms 节拍重复，**串行 seek**（上一帧呈现后才发下一次，预览逐帧跟随）；松开即停；键盘 `,` `.` 单步 |
| 时间码输入框 | 手动输入切点起止；非法输入保留红色原文本并弹错误 toast |
| 设切点起点/终点（`SetCutpointButton`） | 把当前位置设为剪切起点/终点（快捷键 `i` / `o`） |
| 跳上一/下一关键帧（`Key`） | 高级视图 |
| 第二行跳转组（高级视图且控制条宽 <780） | 跳至视频开头/末尾、跳至剪切起点/终点、上/下一个片段编号（`Select previous/next segment`） |

### 4.6 菜单行（`LeftMenu.jsx` + `RightMenu.jsx`，56px 含 16px 底部留白）

| 控件 | 功能 |
|---|---|
| 「舒适缩放」`FitScreen`（28，左侧） | 在 1x 与自动比例（时长/100）间切换；生效时主色高亮；快捷键 Z |
| 「缩放级别」下拉 | 绝对缩放级别（滚轮/Ctrl+↑↓ 产生的非 2 幂级别会内联注入选项） |
| 「保留/丢弃所选片段」切换（左） | 正常/倒转两种剪切模式（倒转=删除所选片段保留间隙） |
| 「输出目录」chip（右簇首位） | 选择自定义输出目录；选中态显示目录状态；compact 档只留图标（title 为完整路径） |
| 「旋转」图标（ValueTuner） | 输出旋转角度调节 |
| 「捕获帧」（C） | 截取当前帧为图片 |
| 「导出前显示选项」开关（ToggleExportConfirm） | 控制导出是否先弹确认页 |
| 「简单模式」切换 | 隐藏高级控件 |
| 「全部导出」（success-tonal，带绿色数字徽标） | 一键批量导出队列全部就绪任务；未切割文件一次性确认提醒 |
| 「导出所选」/「导出所选并合并」（filled） | 只导出当前打开视频；多段且开自动合并时文案带「并合并」 |

密度档位：`compact <720` / `ultra <640`（再藏舒适缩放+截屏格式 chip）/ `micro <540`（再藏旋转/捕获帧/导出前选项），两个导出按钮与保留/丢弃、简单模式、缩放级别恒保留。

### 4.7 弹层与对话框

| 弹层 | 内容 |
|---|---|
| 设置（`SettingsSheet`，720） | 通用 / 输出与剪辑 / 时间轴 / 提示与确认 / 高级选项 分区；含语言、批量导出并发数、时间轴滚动反转、模板等；语言下拉与顶栏切换双向联动 |
| 导出选项（`ExportConfirm`，660） | 输出格式、轨道选择 chip、文件名模板编辑器（`OutSegTemplateEditor`，含 `${TIMESTAMP}` 等变量与文件名预览）、MOV 快速开始、保留 MOV 数据等；底部「导出」 |
| 帮助（`HelpSheet`，780） | 快捷键与说明；打开途径：H 键、应用菜单「帮助 → 查看帮助和快捷键」（顶栏已无帮助按钮） |
| 轨道（`StreamsSelector`） | 每条流的拷贝开关、主/外轨选择、元数据查看编辑 |
| 导出进度浮层（`working`） | 居中卡片：Lottie 动画（裁剪 viewBox）、状态文字、进度条、百分比；无遮罩不可关闭。直接条件渲染 `{working && <motion.div …>}`（只用 `initial`/`animate` 入场，**不用 `AnimatePresence`/`exit`**）：本仓库 framer-motion 4 的 `AnimatePresence` 退出动画 `onExitComplete` 偶发不触发，节点会以 `opacity:0` 永久残留并拦截中部点击；同理侧边栏、`Sheet` 弹层、`TimelineSeg` 删除图标均直出条件渲染 |
| SweetAlert 对话框（`dialogs.jsx`） | 确认/输入/单选/错误等；M3 统一暗色主题，图标为 CSS mask 渲染的同源描边路径 |

---

## 5. 改动历史总览（新条目追加在此表末尾，每项一行摘要）

| 版本 | 日期 | 摘要 |
|---|---|---|
| v1.0 | 2026-12-30 | 批量剪辑改造实施：`task.js`/`TaskQueue.jsx` 新增，App.jsx 任务层（探测队列并发 4 / exportAll / 快照 hydrate），Node 16 实测 50 文件 23/23 通过；修复 `copyStreamIdsByFile` 字段名错误（流拷贝开关被清空） |
| — | 2026-12-30 | 修复底栏/进度条与队列宽度不一致（collapsed 状态提升到 App）；全 UI 重构为 Material Design 3 暗色（theme.js/ui.jsx/Icons.jsx/main.css，本地打包 Roboto）；修复空状态快捷键重叠；建立 design.md + 设置/导出弹层重排 |
| — | 2026-12-31 | 图标系统整体替换（Swal 内置图标改 CSS mask 渲染同源描边路径，修复导出/错误图标错位；全库统一描边、唯一填充图标为 Play） |
| v1.9 轮 | 2026-12-31 | 中英文切换（第 9 轮）：LanguageToggle、语言收敛 zh/en、原生菜单 i18n、语言包补齐 ~515 条 |
| — | 2026-12-31 | 修复高级视图按钮丢失（隐藏改换行第二行）；底部留白（菜单行 56px）；真实视频回归修复「无法导入」（去重+激活+跳转提示）；测试用例文档建立 + 17 项缺陷修复；单/多文件全流程测试 + 4 项修复（D-18~21：浮点毫秒、导出状态回写、合并产物记录）；全控件遍历 + 3 项修复（D-22~24）；移除空态横幅与外链跳转；彻底移除全部外链与版本检查 |
| v1.6~1.17 | 2026-12-31 | 底部两导出按钮 + 未切割一次性提醒（D-28/29）；「关闭文件并清理」移顶栏右上角红色样式；全部弹窗 SweetAlert M3 统一美化；清理改队列级+清空任务列表；队列「清空任务队列」按钮；队列行内重命名 + 导出「文件名-时间戳」命名；两个缩放控件澄清（舒适缩放/缩放级别）；顶栏「打开」+ 输出目录移右下；打开改纯文字 + 逐帧长按连续；导出进度浮层重做（裁剪 viewBox）；移除「报告错误」功能；队列名前「编辑」图标 |
| v1.18 | 2027-01-01 | 工具菜单新增「报错日志」；建立主/渲染进程全套报错日志系统（每日文件、结构化、30 天清理） |
| v1.19 | 2027-01-01 | 逐帧长按改串行 seek（上一帧呈现后再发下一次），预览逐帧跟随 |
| v1.20 | 2027-01-01 | 顶栏移除「帮助」图标（帮助弹层仅经 H 键与应用菜单打开） |
| v1.21 | 2027-01-01 | 全量端到端测试 t0~t7（405 项断言全 PASS）并修复 10 项缺陷：空 video src 资源错误、invertTimelineScroll 默认值、倒转 0ms 空片段、多层 Sheet zIndex、模板拦 `/\`、导出失败残留清理、编辑已导出任务 outputFiles、日志噪声过滤 ×2、删除片段后 currentSegIndex 越界 |
| v1.22 | 2027-01-01 | 离线加固：`webPreferences.spellcheck: false` 关闭内置拼写检查词典下载；清除 13 个语言包中 5 个失效联网文案键（30 条） |
| v1.23 | 2027-01-01 | 探测鲁棒性：ffprobe 报文件缺失（`No such file or directory`）先等 600ms 重试一次再失败；探测失败分类 `probeError`（not-found/unsupported/error）+ 一行 toast 替代 ffprobe 整段横幅（完整 stderr 仍进日志）；重新导入 error 任务改为重新探测（不再卡「已在任务队列中」）；`onVideoError` 取时长加 try/catch |
| v1.24 | 2027-01-01 | 修复工作浮层不卸载：导出（单个/批量/合并）或关闭弹层后「正在导出…」卡片/弹层以 `opacity:0` 永久残留并拦截中部点击——根因 framer-motion 4 `AnimatePresence` 的 `onExitComplete` 不触发；彻底移除 `App.jsx`/`Sheet.jsx`/`TimelineSeg.jsx` 中全部 4 处 `AnimatePresence`，改直接条件渲染（保留 `motion` 入场动画） |
| v1.25 | 2027-01-01 | 修复「显示波形」长素材不出波形：原阈值要求可见时长 <480s（60×8），600s 素材点击后只有一行空白 + 提示条错位悬浮在视频上；改为波形覆盖整个可见时间轴（窗口 = `max(60, zoomedDuration)`，跟随 `zoomWindowStartTime`，上限 `waveformMaxWindow=1800`），提示条改贴时间轴行内，新增「正在渲染波形…」加载提示（en/zh_Hans 各 +1 键） |
| v1.26 | 2027-01-01 | 修复「显示波形」对超长视频（实测 2920s）仍只显示「放大以查看波形」：取消放大前置门槛，可见时长 >1800s 时一次渲染整段概览波形并铺满全时间轴，≤1800s 时按可见窗渲染细节；`pendingRerunRef` 改存最新 `run` 杜绝陈旧闭包；ffmpeg 失败新增「无法生成波形」提示（en/zh_Hans 各 +1 键） |
| v1.27 | 2027-01-01 | 品牌改名 `Lossless Cut Pro`（23 文件 47+/47-，commit `a6a310f`）并同步 README/description/topics；GitHub 仓库重命名 `fengchujiang/lossless-cut` → `fengchujiang/lossless-cut-pro`（commit `037f002`）；打包 Windows 绿色版并发布 Release `v3.36.0-pro`（zip 157MB + portable exe 97MB）；发布后清空全部打包/测试缓存 |

> 各项的详细改动内容与验证数据见 `design.md` §11 变更记录与 `../lossless-cut-测试用例.md` §7。

---

## 6. GitHub 仓库与发布情况

### 6.1 仓库信息

| 项 | 内容 |
|---|---|
| 仓库 | `https://github.com/fengchujiang/lossless-cut-pro`（旧地址 `fengchujiang/lossless-cut` 301 自动跳转） |
| clone | `https://github.com/fengchujiang/lossless-cut-pro.git` |
| 默认分支 | `master`；本地 `master` 与 `origin/master` HEAD 一致，工作区干净 |
| 本地 remote | `origin` → 上述 clone 地址 |
| 简介 | `Lossless Cut Pro · 离线批量无损音视频剪辑工具：多视频任务队列、共用预览、一键批量导出（基于 LosslessCut 改造，无下载/无联网）` |
| Topics | `batch-processing`, `electron`, `ffmpeg`, `lossless-cut`, `offline`, `react`, `video-editor` |
| 上游来源 | `mifi/lossless-cut` 3.36（经 `fengchujiang` fork 后改造；上游致谢与 `mifi/lossless-cut` issue 链接保留） |
| 认证方式 | 仓库为个人私有 token 推送；调 GitHub REST API 时 token 经 `git credential fill` 临时读取、**不落盘**；Git Bash 调 API 需加 `--noproxy '*'` 绕开系统代理 |

### 6.2 本地 HEAD 之后的提交链（改造版全部提交）

| commit | 内容 |
|---|---|
| `8d72215` | Feat: batch multi-video cutting and UI refinements（批量剪辑主体） |
| `966d794` | Docs: rewrite all repo descriptions for offline batch-editing fork（README 全中文重写等 8 文件） |
| `5c5bc44` | Fix: offline hardening, robust probing, and overlay unmount（v1.22~1.24） |
| `0223ba2` / `f7747da` | Fix: 波形覆盖可见时间轴 / 超长视频概览波形（v1.25 / v1.26） |
| `a6a310f` | Rename: brand app as Lossless Cut Pro across UI, metadata, docs and locales |
| `037f002` | Chore: update self-repo URLs after GitHub rename to lossless-cut-pro（当前 HEAD） |

> 上游 3.36 之前的历史提交仍在 git log 中；上游 tag 止于 `v3.36.0`，本 fork 未改这些 tag。

### 6.3 Release 与绿色版产物

| 项 | 内容 |
|---|---|
| Release | `v3.36.0-pro` — 「Lossless Cut Pro v3.36.0 · Windows 绿色版」，发布于 2027-01-01 |
| 地址 | `https://github.com/fengchujiang/lossless-cut-pro/releases/tag/v3.36.0-pro` |
| 资产 1（绿色 zip，推荐） | `Lossless.Cut.Pro-win.zip`，163,580,299 B（约 156 MB），解压即用，含 ffmpeg/ffprobe；SHA256 `6bb1da0172d0bcf3ba6b70c2829c5ac81f9580676df2eee186277291ccebf760` |
| 资产 2（单文件便携版） | `Lossless.Cut.Pro-win.exe`，101,658,878 B（约 97 MB），双击直接运行；SHA256 `7e79fe37016f49441700452262f39eff5773bdab3fc9ad758cf4d0f01841c023` |

### 6.4 CI 工作流与发布策略

- `.github/workflows/build.yml`：`push tags v*` / 每周日定时 / `workflow_dispatch` 触发；`release: is_tag == 'true'`，即仅打 tag 时才由 CI 建 Release。
- `.github/workflows/pr.yml`：push 时跑 lint + test（仓库存量约 2800+ lint 错误，CI 可能红，但不影响 master）。
- 常规代码推送只推 `master`、不打 tag，不触发 CI 打包发布；前述 Release 是本地打包后通过 REST API 手工创建并上传资产。
- `developer-notes.md` 保留「不提供自动发布/在线下载渠道、不生成 Release」的口径，与手工发布绿色版并不冲突（无自动渠道）。

---

## 7. 本地目录约定与保留依赖

> 以下均为相对仓库的约定路径，不记录任何个人机器的绝对路径。

| 相对位置 | 用途 |
|---|---|
| 仓库根（本目录） | 项目根 |
| `../tools/node16/node-v16.20.2-win-x64/` | Node 16 便携版（`node.exe` / `npx.cmd`，解压即用）；亦可自行准备任意 Node 16 |
| `../start-lossless-cut.bat` | 可选的一键启动脚本（检测 3001 端口并拉起 dev server + Electron，已清 `ELECTRON_RUN_AS_NODE`） |
| `.workbuddy/memory/` | 本地开发/测试/打包过程日志（仅本机保留，不随仓库分发） |

> 打包与测试产生的 `dist/`、`build/`、`icon-build/`、`logs/`、`test-media/`、`.codegraph/`、临时 PNG/脚本、`tools/node16.zip`（安装包备份）、`%LOCALAPPDATA%/electron-builder/Cache` 已全部直接删除，不保留备份；`node_modules/`（约 937MB）与 `tools/node16`（约 75MB）为运行/再打包所需依赖，予以保留。

---

## 8. 相关文档索引

| 文档 | 内容 | 更新时机 |
|---|---|---|
| `AGENTS.md`（本文件） | 启动方式、功能逻辑、界面控件、改动摘要、GitHub/发布/本地环境 | **任何代码变动之前，替换式更新对应章节** |
| `design.md` | 视觉/组件规格唯一口径 + §11 详细变更记录 | 视觉、布局、组件规格变动 |
| `../lossless-cut-测试用例.md` | 全量回归用例（A~H/S/M）与执行结果（§7 含每轮缺陷复现/验证） | 新增功能、修复缺陷后 |
| `../lossless-cut-批量剪辑改造设计文档.md` | 改造期原始设计（历史参考） | 一般不更新 |
| `README.md` | 面向用户的中文功能说明、快速上手、快捷键、开发运行 | 功能/使用说明变动 |
| `developer-notes.md` | 环境要求、测试与构建命令、发布口径 | 构建流程变动 |

---

## 9. 接手指南（给下一位 Agent）

1. **先读 §0 红线**：任何代码改动前，先替换式更新本文件对应章节（启动/功能/控件/改动历史），禁止旧新并存或打补丁式备注；仅 §5 按时间追加一行摘要。
2. **确认目标产物**：用户日常使用的是已发布的绿色版（见 §6.3 Release，解压双击即用），改代码需回到项目根按 §2 两步启动。
3. **跑 dev 的三条铁律**：Node 16 便携版；`env -u ELECTRON_RUN_AS_NODE` 清变量；dev server 与 Electron 分两步、Electron 用受管理后台任务启动（勿用 `Start-Process`）。
4. **测试与验证**：Jest 需先停 Electron/dev server 且走 `react-scripts test` 入口（裸 `npx jest` 会因 `.babelrc` 缺插件全挂）；CDP 端到端加 `--remote-debugging-port=9222` 并用 `curl --noproxy '*'`；测试钩子 `window.__lcTest` 仅 dev 可用；`batch.test.js` 硬编码 50 个测试素材，勿往 `test-media/` 随意加文件。
5. **改 UI 同步三处**：`AGENTS.md` §4 控件表 + `design.md`（含 §11 变更记录）+ 必要时 `../lossless-cut-测试用例.md`。
6. **重新打包发布**：按 §2.4 实测三步链（需联网下载 electron 辅助包）→ 产出 `dist/Lossless Cut Pro-win.zip` 与 `-win.exe` → 建/更新 Release 上传（资产名空格会被规范化为点）→ 发布后按用户要求清理缓存与测试数据；GitHub API token 用 `git credential fill` 临时取、不落盘。
7. **红线勿破**：不改动上游 ffmpeg 命令拼装（`-ss/-t/-c copy/-map`）、不升级到 4.x/5.x、不引入任何外链/联网/遥测/自动更新。
