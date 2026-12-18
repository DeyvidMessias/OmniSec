//! Comando de exemplo: saudação simples
//! Mantido para compatibilidade e demonstração

use tauri::command;

/// Retorna uma saudação personalizada
#[command]
pub fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}