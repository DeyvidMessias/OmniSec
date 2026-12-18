//! Persistência JSON para configurações, cache e dados do usuário
//! 
//! Armazena dados em diretório de dados da aplicação (AppData/LocalData)
//! com serialização JSON tipada.

use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;
use tauri::command;

/// Obtém o diretório de dados da aplicação
fn get_app_data_dir() -> Result<PathBuf, String> {
    // Tauri v2: usar tauri::api::path::app_data_dir()
    // Por compatibilidade, fallback para diretório local
    let base = dirs::data_local_dir()
        .ok_or("Não foi possível determinar diretório de dados local")?;
    
    let app_dir = base.join("OmniSec");
    
    if !app_dir.exists() {
        fs::create_dir_all(&app_dir)
            .map_err(|e| format!("Erro ao criar diretório de dados: {}", e))?;
    }
    
    Ok(app_dir)
}

/// Constrói caminho completo para um arquivo JSON
fn json_path(filename: &str) -> Result<PathBuf, String> {
    let dir = get_app_data_dir()?;
    let safe_name = filename.replace("..", "").replace('/', "").replace('\\', "");
    if !safe_name.ends_with(".json") {
        return Err("Nome de arquivo deve terminar com .json".to_string());
    }
    Ok(dir.join(safe_name))
}

/// Salva qualquer estrutura serializável como JSON
#[command]
pub fn save_json(filename: String, data: serde_json::Value) -> Result<String, String> {
    let path = json_path(&filename)?;
    let json = serde_json::to_string_pretty(&data)
        .map_err(|e| format!("Erro ao serializar JSON: {}", e))?;
    
    fs::write(&path, json)
        .map_err(|e| format!("Erro ao escrever arquivo: {}", e))?;
    
    Ok(path.to_string_lossy().to_string())
}

/// Carrega JSON e deserializa para Value genérico
#[command]
pub fn load_json(filename: String) -> Result<serde_json::Value, String> {
    let path = json_path(&filename)?;
    
    if !path.exists() {
        return Err("Arquivo não encontrado".to_string());
    }
    
    let content = fs::read_to_string(&path)
        .map_err(|e| format!("Erro ao ler arquivo: {}", e))?;
    
    serde_json::from_str(&content)
        .map_err(|e| format!("Erro ao parsear JSON: {}", e))
}

/// Remove um arquivo JSON
#[command]
pub fn delete_json(filename: String) -> Result<bool, String> {
    let path = json_path(&filename)?;
    
    if path.exists() {
        fs::remove_file(&path)
            .map_err(|e| format!("Erro ao deletar arquivo: {}", e))?;
        Ok(true)
    } else {
        Ok(false)
    }
}

/// Lista todos os arquivos JSON no diretório de dados
#[command]
pub fn list_json_files() -> Result<Vec<String>, String> {
    let dir = get_app_data_dir()?;
    
    let entries = fs::read_dir(&dir)
        .map_err(|e| format!("Erro ao listar diretório: {}", e))?;
    
    let mut files = Vec::new();
    for entry in entries {
        let entry = entry.map_err(|e| format!("Erro ao ler entrada: {}", e))?;
        let path = entry.path();
        if path.extension().and_then(|s| s.to_str()) == Some("json") {
            if let Some(name) = path.file_name().and_then(|n| n.to_str()) {
                files.push(name.to_string());
            }
        }
    }
    
    files.sort();
    Ok(files)
}

/// Estrutura de configuração do app (exemplo tipado)
#[derive(Debug, Serialize, Deserialize, Default)]
pub struct AppConfig {
    pub theme: String,
    pub default_model: String,
    pub auto_save: bool,
    pub window_bounds: Option<WindowBounds>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct WindowBounds {
    pub x: f64,
    pub y: f64,
    pub width: f64,
    pub height: f64,
}

/// Salva configuração tipada do app
#[command]
pub fn save_config(config: AppConfig) -> Result<String, String> {
    let value = serde_json::to_value(config)
        .map_err(|e| format!("Erro ao serializar config: {}", e))?;
    save_json("config.json".to_string(), value)
}

/// Carrega configuração tipada do app
#[command]
pub fn load_config() -> Result<AppConfig, String> {
    let value = load_json("config.json".to_string())?;
    serde_json::from_value(value)
        .map_err(|e| format!("Erro ao desserializar config: {}", e))
}

/// Cache entry com TTL (time-to-live) - usa Value para flexibilidade
#[derive(Debug, Serialize, Deserialize)]
pub struct CacheEntry {
    pub data: serde_json::Value,
    pub timestamp: u64,
    pub ttl_seconds: u64,
}

impl CacheEntry {
    pub fn new(data: serde_json::Value, ttl_seconds: u64) -> Self {
        Self {
            data,
            timestamp: std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap()
                .as_secs(),
            ttl_seconds,
        }
    }
    
    pub fn is_expired(&self) -> bool {
        let now = std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .unwrap()
            .as_secs();
        now - self.timestamp > self.ttl_seconds
    }
}

/// Salva entrada no cache com TTL
#[command]
pub fn save_cache(key: String, data: serde_json::Value, ttl_seconds: u64) -> Result<String, String> {
    let entry = CacheEntry::new(data, ttl_seconds);
    let value = serde_json::to_value(entry)
        .map_err(|e| format!("Erro ao serializar cache: {}", e))?;
    save_json(format!("cache_{}.json", key), value)
}

/// Carrega entrada do cache (retorna null se expirado ou não existe)
#[command]
pub fn load_cache(key: String) -> Result<Option<serde_json::Value>, String> {
    let filename = format!("cache_{}.json", key);
    let path = json_path(&filename)?;
    
    if !path.exists() {
        return Ok(None);
    }
    
    let value = load_json(filename)?;
    
    // Verifica expiração
    let entry: CacheEntry = serde_json::from_value(value)
        .map_err(|e| format!("Erro ao desserializar cache: {}", e))?;
    
    if entry.is_expired() {
        let _ = delete_json(format!("cache_{}.json", key));
        return Ok(None);
    }
    
    Ok(Some(entry.data))
}