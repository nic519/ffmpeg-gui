# 图标文件说明

Tauri 需要图标文件来构建应用。请执行以下命令生成图标：

```bash
npm run tauri icon <your-icon.png>
```

或者，如果你有一个 PNG 图标文件，可以运行：

```bash
npx @tauri-apps/cli icon <your-icon.png>
```

这将自动生成所有平台所需的图标文件，包括：
- icon.ico (Windows)
- icon.icns (macOS)
- icon.png (Linux)

如果你暂时没有图标，可以使用任何 1024x1024 的 PNG 图片作为源文件。
