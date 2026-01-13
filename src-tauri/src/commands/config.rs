use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;
use tauri::{AppHandle, Manager};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ParamConfig {
    #[serde(rename = "type")]
    pub param_type: String,
    pub label: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub default: Option<serde_json::Value>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub options: Option<Vec<String>>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub min: Option<f64>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub max: Option<f64>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CommandTemplate {
    pub id: String,
    pub name: String,
    pub category: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub description: Option<String>,
    pub command: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub params: Option<std::collections::HashMap<String, ParamConfig>>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub icon: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Config {
    pub version: String,
    pub templates: Vec<CommandTemplate>,
}

fn get_config_path(app: &AppHandle) -> Result<PathBuf, String> {
    let app_data_dir = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("Failed to get app data dir: {}", e))?;
    
    fs::create_dir_all(&app_data_dir)
        .map_err(|e| format!("Failed to create app data dir: {}", e))?;
    
    Ok(app_data_dir.join("commands.json"))
}

fn init_default_config(app: &AppHandle) -> Result<Config, String> {
    // 读取内置的默认配置文件
    let default_content = include_str!("../resources/default_commands.json");
    
    let config: Config = serde_json::from_str(default_content)
        .map_err(|e| format!("Failed to parse default config: {}", e))?;
    
    // 保存到用户数据目录
    let config_clone = config.clone();
    write_config(app.clone(), config_clone)?;
    
    Ok(config)
}

#[tauri::command]
pub fn read_config(app: AppHandle) -> Result<Config, String> {
    let config_path = get_config_path(&app)?;
    
    if !config_path.exists() {
        // 首次运行，初始化默认配置
        return init_default_config(&app);
    }
    
    let content = fs::read_to_string(&config_path)
        .map_err(|e| format!("Failed to read config file: {}", e))?;
    
    let config: Config = serde_json::from_str(&content)
        .map_err(|e| format!("Failed to parse config: {}", e))?;
    
    Ok(config)
}

#[tauri::command]
pub fn init_default_config_command(app: AppHandle) -> Result<Config, String> {
    init_default_config(&app)
}

#[tauri::command]
pub fn write_config(app: AppHandle, config: Config) -> Result<(), String> {
    let config_path = get_config_path(&app)?;
    
    let content = serde_json::to_string_pretty(&config)
        .map_err(|e| format!("Failed to serialize config: {}", e))?;
    
    fs::write(&config_path, content)
        .map_err(|e| format!("Failed to write config file: {}", e))?;
    
    Ok(())
}

#[tauri::command]
pub fn add_template(app: AppHandle, template: CommandTemplate) -> Result<Config, String> {
    let mut config = read_config(app.clone()).unwrap_or_else(|_| Config {
        version: "1.0".to_string(),
        templates: vec![],
    });
    
    // 检查ID是否已存在
    if config.templates.iter().any(|t| t.id == template.id) {
        return Err(format!("Template with id '{}' already exists", template.id));
    }
    
    config.templates.push(template);
    write_config(app, config.clone())?;
    
    Ok(config)
}

#[tauri::command]
pub fn update_template(
    app: AppHandle,
    template_id: String,
    template: CommandTemplate,
) -> Result<Config, String> {
    let mut config = read_config(app.clone())?;
    
    // 确保ID匹配
    if template_id != template.id {
        return Err("Template ID mismatch".to_string());
    }
    
    let index = config
        .templates
        .iter()
        .position(|t| t.id == template_id)
        .ok_or_else(|| format!("Template with id '{}' not found", template_id))?;
    
    config.templates[index] = template;
    write_config(app, config.clone())?;
    
    Ok(config)
}

#[tauri::command]
pub fn delete_template(app: AppHandle, template_id: String) -> Result<Config, String> {
    let mut config = read_config(app.clone())?;
    
    let index = config
        .templates
        .iter()
        .position(|t| t.id == template_id)
        .ok_or_else(|| format!("Template with id '{}' not found", template_id))?;
    
    config.templates.remove(index);
    write_config(app, config.clone())?;
    
    Ok(config)
}

#[tauri::command]
pub fn reload_config(app: AppHandle) -> Result<Config, String> {
    read_config(app)
}
