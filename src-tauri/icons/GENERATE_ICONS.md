# 生成图标文件

Tauri 需要图标文件才能构建。请按以下步骤操作：

## 方法 1：使用 Tauri CLI（推荐）

如果你有一个 PNG 图标文件（建议 1024x1024 像素），运行：

```bash
npm run tauri icon <your-icon.png>
```

或者：

```bash
npx @tauri-apps/cli icon <your-icon.png>
```

## 方法 2：手动创建最小图标

如果暂时没有图标，可以：

1. 下载或创建一个 1024x1024 的 PNG 图片
2. 运行上面的命令生成所有格式的图标

## 方法 3：使用在线工具

1. 访问 https://convertio.co/png-ico/ 或类似工具
2. 上传一个 PNG 图片
3. 下载生成的 .ico 文件
4. 重命名为 `icon.ico` 并放到 `src-tauri/icons/` 目录

## 临时解决方案

如果只是想快速测试开发模式，可以暂时注释掉 `tauri.conf.json` 中的 `bundle.icon` 配置，但这可能会影响最终打包。
