// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod commands;
mod utils;

use commands::{config, download, ffmpeg};

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .invoke_handler(tauri::generate_handler![
            config::read_config,
            config::write_config,
            config::add_template,
            config::update_template,
            config::delete_template,
            config::reload_config,
            config::init_default_config_command,
            download::download_ffmpeg,
            download::check_ffmpeg,
            ffmpeg::execute_ffmpeg,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
