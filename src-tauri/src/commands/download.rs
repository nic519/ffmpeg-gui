use std::fs;
use std::io::Write;
use std::path::PathBuf;
use tauri::{AppHandle, Manager};

use crate::utils::ffmpeg_path;

/// 获取FFmpeg下载URL（根据平台）
fn get_ffmpeg_download_url() -> Result<String, String> {
    let base_url = "https://github.com/BtbN/FFmpeg-Builds/releases/download/latest";
    
    if cfg!(windows) {
        if cfg!(target_arch = "x86_64") {
            Ok(format!("{}/ffmpeg-master-latest-win64-gpl.zip", base_url))
        } else {
            Err("Unsupported Windows architecture".to_string())
        }
    } else if cfg!(target_os = "macos") {
        if cfg!(target_arch = "x86_64") {
            Ok(format!("{}/ffmpeg-master-latest-macos64-gpl.zip", base_url))
        } else if cfg!(target_arch = "aarch64") {
            Ok(format!("{}/ffmpeg-master-latest-macosarm64-gpl.zip", base_url))
        } else {
            Err("Unsupported macOS architecture".to_string())
        }
    } else if cfg!(target_os = "linux") {
        if cfg!(target_arch = "x86_64") {
            Ok(format!("{}/ffmpeg-master-latest-linux64-gpl.tar.xz", base_url))
        } else {
            Err("Unsupported Linux architecture".to_string())
        }
    } else {
        Err("Unsupported platform".to_string())
    }
}

/// 下载FFmpeg
#[tauri::command]
pub async fn download_ffmpeg(app: AppHandle) -> Result<String, String> {
    // 检查是否已下载
    if let Some(path) = ffmpeg_path::get_downloaded_ffmpeg_path(&app) {
        return Ok(format!("FFmpeg already downloaded at: {}", path.display()));
    }
    
    let url = get_ffmpeg_download_url()?;
    let app_data_dir = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("Failed to get app data dir: {}", e))?;
    
    let ffmpeg_dir = app_data_dir.join("ffmpeg");
    fs::create_dir_all(&ffmpeg_dir)
        .map_err(|e| format!("Failed to create ffmpeg dir: {}", e))?;
    
    // 下载文件
    let response = reqwest::get(&url)
        .await
        .map_err(|e| format!("Failed to download FFmpeg: {}", e))?;
    
    let zip_path = ffmpeg_dir.join("ffmpeg.zip");
    let mut file = fs::File::create(&zip_path)
        .map_err(|e| format!("Failed to create zip file: {}", e))?;
    
    let bytes = response
        .bytes()
        .await
        .map_err(|e| format!("Failed to read response: {}", e))?;
    
    file.write_all(&bytes)
        .map_err(|e| format!("Failed to write zip file: {}", e))?;
    
    // 解压（这里简化处理，实际需要根据平台处理不同的压缩格式）
    // Windows使用zip，Linux使用tar.xz
    if cfg!(windows) {
        extract_zip(&zip_path, &ffmpeg_dir)?;
    } else {
        // macOS和Linux需要处理tar.xz，这里简化
        return Err("Extraction for this platform not yet implemented".to_string());
    }
    
    // 清理zip文件
    fs::remove_file(&zip_path)
        .map_err(|e| format!("Failed to remove zip file: {}", e))?;
    
    Ok("FFmpeg downloaded successfully".to_string())
}

fn extract_zip(zip_path: &PathBuf, dest_dir: &PathBuf) -> Result<(), String> {
    use std::fs::File;
    
    let file = File::open(zip_path)
        .map_err(|e| format!("Failed to open zip file: {}", e))?;
    
    let mut archive = zip::ZipArchive::new(file)
        .map_err(|e| format!("Failed to read zip archive: {}", e))?;
    
    for i in 0..archive.len() {
        let mut file = archive.by_index(i)
            .map_err(|e| format!("Failed to read file from zip: {}", e))?;
        
        let outpath = dest_dir.join(file.name());
        
        if file.name().ends_with('/') {
            fs::create_dir_all(&outpath)
                .map_err(|e| format!("Failed to create directory: {}", e))?;
        } else {
            if let Some(p) = outpath.parent() {
                fs::create_dir_all(p)
                    .map_err(|e| format!("Failed to create parent directory: {}", e))?;
            }
            
            let mut outfile = File::create(&outpath)
                .map_err(|e| format!("Failed to create file: {}", e))?;
            
            std::io::copy(&mut file, &mut outfile)
                .map_err(|e| format!("Failed to extract file: {}", e))?;
        }
    }
    
    Ok(())
}

#[tauri::command]
pub fn check_ffmpeg(app: AppHandle) -> Result<Option<String>, String> {
    Ok(ffmpeg_path::get_ffmpeg_path(&app))
}
