## 开发、构建与运行

本项目基于 Electron 9 + React 17 构建，使用随 `node_modules/ffmpeg-ffprobe-static` 附带的 ffmpeg/ffprobe。

环境要求：**Node 16**（`react-scripts 4` 兼容性要求，高版本 Node 会报 `ERR_PACKAGE_PATH_NOT_EXPORTED`）、`yarn`。

```bash
# 安装依赖（首次）
yarn

# 启动前端开发服务器
npx cross-env BROWSER=none PORT=3001 DISABLE_ESLINT_PLUGIN=true react-scripts start

# 另一个终端启动 Electron 窗口（需清除 ELECTRON_RUN_AS_NODE）
env -u ELECTRON_RUN_AS_NODE ./node_modules/electron/dist/electron.exe .
```

> 若某些运行环境注入了 `ELECTRON_RUN_AS_NODE=1`，必须先清除，否则 Electron 会以纯 Node 模式启动并立即退出。

### 测试与检查

- Jest 单元测试：`react-scripts test`（跑之前建议先关闭 Electron 与 dev server）
- ESLint：`eslint --ext .jsx --ext .js <文件>`

### 构建

- `yarn build`：构建前端产物
- `yarn pack-win` / `yarn pack-mac` / `yarn pack-linux`：按平台打包（ffmpeg 通过 `extraResources` 一并打入）

### 关于发布

本仓库**不提供自动发布 / 在线下载渠道，也不生成 Release**。若需要分发，请自行本地打包后离线交付；`build.yml` 仅在手动触发或 `v*` tag 时执行，正常提交代码不会触发打包发布。
