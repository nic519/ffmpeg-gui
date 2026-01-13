# FFmpeg GUI

基于Tauri + React + TypeScript + HeroUI开发的FFmpeg GUI桌面应用。

## 特性

- 通过JSON配置文件动态生成功能界面
- 自动解析占位符（{file}, {file.path}, {file.name}, {param:xxx}等）
- FFmpeg远程下载，不占用安装包体积
- 实时显示执行日志

## 开发

```bash
# 安装依赖
npm install

# 开发模式
npm run tauri dev

# 构建
npm run tauri build
```

## 图标配置

如果需要打包应用，需要先生成图标文件：

```bash
# 使用 Tauri CLI 生成图标（需要一个 1024x1024 的 PNG 图片）
npm run tauri icon <your-icon.png>
```

或者查看 `src-tauri/icons/GENERATE_ICONS.md` 了解详细说明。
