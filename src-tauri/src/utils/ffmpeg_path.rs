use std::path::PathBuf;
use std::process::Command;
use tauri::{AppHandle, Manager};

/// 检测系统是否已安装FFmpeg
pub fn detect_system_ffmpeg() -> Option<String> {
    // 尝试执行 ffmpeg -version
    let output = Command::new("ffmpeg")
        .arg("-version")
        .output();
    
    match output {
        Ok(result) if result.status.success() => {
            // 获取ffmpeg的完整路径
            if cfg!(windows) {
                Command::new("where")
                    .arg("ffmpeg")
                    .output()
                    .ok()
                    .and_then(|o| {
                        String::from_utf8(o.stdout).ok()
                    })
                    .map(|s| s.trim().to_string())
            } else {
                Command::new("which")
                    .arg("ffmpeg")
                    .output()
                    .ok()
                    .and_then(|o| {
                        String::from_utf8(o.stdout).ok()
                    })
                    .map(|s| s.trim().to_string())
            }
        }
        _ => None,
    }
}

/// 获取下载的FFmpeg路径
pub fn get_downloaded_ffmpeg_path(app: &AppHandle) -> Option<PathBuf> {
    let app_data_dir = app.path().app_data_dir().ok()?;
    let ffmpeg_dir = app_data_dir.join("ffmpeg");
    
    if cfg!(windows) {
        let ffmpeg_exe = ffmpeg_dir.join("bin").join("ffmpeg.exe");
        if ffmpeg_exe.exists() {
            return Some(ffmpeg_exe);
        }
    } else if cfg!(target_os = "macos") {
        let ffmpeg_exe = ffmpeg_dir.join("ffmpeg");
        if ffmpeg_exe.exists() {
            return Some(ffmpeg_exe);
        }
    } else {
        // Linux
        let ffmpeg_exe = ffmpeg_dir.join("ffmpeg");
        if ffmpeg_exe.exists() {
            return Some(ffmpeg_exe);
        }
    }
    
    None
}

/// 获取FFmpeg路径（优先系统，其次下载的）
pub fn get_ffmpeg_path(app: &AppHandle) -> Option<String> {
    // 优先使用系统FFmpeg
    if let Some(path) = detect_system_ffmpeg() {
        return Some(path);
    }
    
    // 其次使用下载的FFmpeg
    if let Some(path) = get_downloaded_ffmpeg_path(app) {
        return path.to_str().map(|s| s.to_string());
    }
    
    None
}
