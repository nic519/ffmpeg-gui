use std::collections::HashMap;
use std::path::Path;

#[derive(Debug)]
pub struct FileInfo {
    pub path: String,
    pub dir: String,
    pub name: String,
    pub ext: String,
}

pub fn parse_file_path(file_path: &str) -> FileInfo {
    let path = Path::new(file_path);
    
    let dir = path
        .parent()
        .and_then(|p| p.to_str())
        .unwrap_or("")
        .to_string();
    
    let ext = path
        .extension()
        .and_then(|e| e.to_str())
        .unwrap_or("")
        .to_string();
    
    let name = path
        .file_stem()
        .and_then(|s| s.to_str())
        .unwrap_or("")
        .to_string();
    
    FileInfo {
        path: file_path.to_string(),
        dir,
        name,
        ext,
    }
}

/// 如果路径包含空格，则添加引号
fn quote_if_needed(path: &str) -> String {
    if path.contains(' ') && !(path.starts_with('"') && path.ends_with('"')) {
        format!("\"{}\"", path)
    } else {
        path.to_string()
    }
}

pub fn replace_placeholders(
    command: &str,
    file: Option<&str>,
    params: &HashMap<String, String>,
) -> String {
    let mut result = command.to_string();
    
    if let Some(file_path) = file {
        let file_info = parse_file_path(file_path);
        
        // 替换文件相关占位符，如果路径包含空格则自动加引号
        let quoted_file = quote_if_needed(file_path);
        let quoted_path = quote_if_needed(&file_info.path);
        let quoted_dir = quote_if_needed(&file_info.dir);
        
        result = result.replace("{file}", &quoted_file);
        result = result.replace("{file.path}", &quoted_path);
        result = result.replace("{file.name}", &file_info.name);
        result = result.replace("{file.ext}", &file_info.ext);
        result = result.replace("{file.dir}", &quoted_dir);
    }
    
    // 替换参数占位符
    for (key, value) in params {
        let placeholder = format!("{{param:{}}}", key);
        result = result.replace(&placeholder, value);
    }
    
    result
}

#[cfg(test)]
mod tests {
    use super::*;
    
    #[test]
    fn test_replace_placeholders() {
        let mut params = HashMap::new();
        params.insert("bitrate".to_string(), "320".to_string());
        
        let command = "ffmpeg -i {file} -b:a {param:bitrate}k {file.path}.mp3";
        let result = replace_placeholders(command, Some("/path/to/audio.wav"), &params);
        
        assert!(result.contains("/path/to/audio.wav"));
        assert!(result.contains("320"));
        assert!(result.contains("/path/to/audio.wav.mp3"));
    }
}
