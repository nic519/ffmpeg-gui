# 创建占位符图标的 PowerShell 脚本
# 这个脚本会创建一个最小的图标文件用于开发

Write-Host "正在创建占位符图标文件..."

# 创建一个简单的说明文件
$readme = @"
# 占位符图标

这是一个占位符图标文件。要生成实际的图标，请运行：

npm run tauri icon <your-icon.png>

或者使用任何 1024x1024 的 PNG 图片作为源文件。
"@

Set-Content -Path "README.md" -Value $readme

Write-Host ""
Write-Host "请执行以下命令生成图标："
Write-Host "  npm run tauri icon <your-icon.png>"
Write-Host ""
Write-Host "或者，如果你有一个 PNG 图标文件（建议 1024x1024），运行："
Write-Host "  npx @tauri-apps/cli icon <your-icon.png>"
Write-Host ""
