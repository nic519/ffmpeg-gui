use std::collections::HashMap;
use std::process::{Command, Stdio};
use std::io::{BufRead, BufReader};
use tauri::{AppHandle, Emitter};
use crate::utils::{ffmpeg_path, placeholder};

/// 解析命令字符串，处理引号
fn parse_command(command: &str) -> Vec<String> {
    let mut parts = Vec::new();
    let mut current = String::new();
    let mut in_quotes = false;
    let mut quote_char = '\0';
    
    for ch in command.chars() {
        match ch {
            '"' | '\'' if !in_quotes => {
                in_quotes = true;
                quote_char = ch;
            }
            ch if in_quotes && ch == quote_char => {
                in_quotes = false;
                quote_char = '\0';
            }
            ' ' if !in_quotes => {
                if !current.is_empty() {
                    parts.push(current.clone());
                    current.clear();
                }
            }
            _ => {
                current.push(ch);
            }
        }
    }
    
    if !current.is_empty() {
        parts.push(current);
    }
    
    parts
}

#[tauri::command]
pub async fn execute_ffmpeg(
    app: AppHandle,
    command_template: String,
    file: Option<String>,
    params: HashMap<String, String>,
) -> Result<(), String> {
    // 获取FFmpeg路径
    let ffmpeg_path = ffmpeg_path::get_ffmpeg_path(&app)
        .ok_or_else(|| "FFmpeg not found. Please install FFmpeg or download it.".to_string())?;
    
    // 替换占位符
    let final_command = placeholder::replace_placeholders(&command_template, file.as_deref(), &params);
    
    // 解析命令（处理引号内的空格）
    let parts = parse_command(&final_command);
    if parts.is_empty() {
        return Err("Empty command".to_string());
    }
    
    // 第一个参数应该是ffmpeg，替换为实际路径
    let mut cmd = Command::new(&ffmpeg_path);
    
    // 添加其余参数
    if parts.len() > 1 {
        cmd.args(&parts[1..]);
    }
    cmd.stdout(Stdio::piped());
    cmd.stderr(Stdio::piped());
    cmd.stdin(Stdio::null());
    
    // 启动进程
    let mut child = cmd
        .spawn()
        .map_err(|e| format!("Failed to spawn FFmpeg process: {}", e))?;
    
    // 读取stdout和stderr
    let stdout = child.stdout.take().ok_or("Failed to capture stdout")?;
    let stderr = child.stderr.take().ok_or("Failed to capture stderr")?;
    
    // 在后台线程中读取输出（使用spawn_blocking处理同步I/O）
    let app_clone = app.clone();
    let app_clone2 = app.clone();
    
    tokio::task::spawn_blocking(move || {
        let reader = BufReader::new(stdout);
        for line in reader.lines() {
            if let Ok(line) = line {
                let _ = app_clone.emit("ffmpeg-output", line);
            }
        }
    });
    
    tokio::task::spawn_blocking(move || {
        let reader = BufReader::new(stderr);
        for line in reader.lines() {
            if let Ok(line) = line {
                let _ = app_clone2.emit("ffmpeg-error", line);
            }
        }
    });
    
    // 等待进程完成
    let status = child
        .wait()
        .map_err(|e| format!("Failed to wait for FFmpeg process: {}", e))?;
    
    if status.success() {
        let _ = app.emit("ffmpeg-complete", "Success");
        Ok(())
    } else {
        let _ = app.emit("ffmpeg-complete", format!("Failed with exit code: {:?}", status.code()));
        Err(format!("FFmpeg process failed with exit code: {:?}", status.code()))
    }
}
