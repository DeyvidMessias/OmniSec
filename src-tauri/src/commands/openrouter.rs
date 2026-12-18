//! Integração com OpenRouter API
//! 
//! Mantém a API key segura no backend (nunca exposta ao frontend).
//! Suporta chat completion, streaming, retry logic e catálogo de modelos.

use serde::{Deserialize, Serialize};
use std::env;
use std::sync::{Arc, Mutex};
use std::time::Instant;
use tauri::command;

const OPENROUTER_API_URL: &str = "https://openrouter.ai/api/v1/chat/completions";
const OPENROUTER_MODELS_URL: &str = "https://openrouter.ai/api/v1/models";
const DEFAULT_MODEL: &str = "nvidia/nemotron-3-ultra-550b-a55b:free";
const APP_REFERER: &str = "https://omnisec-project";
const APP_TITLE: &str = "OmniSec";
const CACHE_TTL_SECS: u64 = 21_600; // 6 horas

#[derive(Debug, Deserialize, Serialize)]
pub struct Message {
    pub role: String,
    pub content: String,
}

#[derive(Debug, Deserialize, Serialize)]
pub struct ChatRequest {
    pub messages: Vec<Message>,
    #[serde(default = "default_model")]
    pub model: String,
    #[serde(default)]
    pub stream: bool,
    #[serde(default)]
    pub temperature: Option<f32>,
    #[serde(default)]
    pub max_tokens: Option<u32>,
}

fn default_model() -> String {
    DEFAULT_MODEL.to_string()
}

#[derive(Debug, Serialize)]
pub struct ChatResponse {
    pub content: String,
    pub model: String,
    pub usage: Option<Usage>,
}

#[derive(Debug, Serialize)]
pub struct Usage {
    pub prompt_tokens: u32,
    pub completion_tokens: u32,
    pub total_tokens: u32,
}

/// Obtém a API key do ambiente (somente backend)
fn get_api_key() -> Result<String, String> {
    env::var("OPENROUTER_API_KEY")
        .map_err(|_| "OPENROUTER_API_KEY não configurada no ambiente do servidor".to_string())
}

/// Faz a requisição HTTP para OpenRouter com retry básico
pub async fn request_openrouter(
    client: &reqwest::Client,
    request_body: serde_json::Value,
) -> Result<reqwest::Response, String> {
    let api_key = get_api_key()?;
    
    let mut last_error = String::new();
    for attempt in 1..=3 {
        let response = client
            .post(OPENROUTER_API_URL)
            .header("Authorization", format!("Bearer {}", api_key))
            .header("HTTP-Referer", APP_REFERER)
            .header("X-Title", APP_TITLE)
            .header("Content-Type", "application/json")
            .json(&request_body)
            .send()
            .await;

        match response {
            Ok(resp) if resp.status().is_success() => return Ok(resp),
            Ok(resp) => {
                let status = resp.status();
                let error_text = resp.text().await.unwrap_or_default();
                last_error = format!("HTTP {}: {}", status, error_text);
                
                if status.is_client_error() {
                    break;
                }
            }
            Err(e) => {
                last_error = format!("Erro de rede: {}", e);
            }
        }
        
        if attempt < 3 {
            tokio::time::sleep(tokio::time::Duration::from_millis(500 * attempt as u64)).await;
        }
    }
    
    Err(format!("Falha após 3 tentativas: {}", last_error))
}

/// Chat completion não-streaming
#[command]
pub async fn chat_completion(request: ChatRequest) -> Result<ChatResponse, String> {
    let client = reqwest::Client::new();
    
    let request_body = serde_json::json!({
        "model": request.model,
        "messages": request.messages,
        "temperature": request.temperature.unwrap_or(0.7),
        "max_tokens": request.max_tokens.unwrap_or(4096),
        "stream": false,
    });

    let response = request_openrouter(&client, request_body).await?;
    let data: serde_json::Value = response.json().await
        .map_err(|e| format!("Erro ao parsear resposta: {}", e))?;

    let choice = data.get("choices")
        .and_then(|c| c.get(0))
        .and_then(|c| c.get("message"))
        .ok_or("Resposta inválida da API: choices vazio")?;

    // Extrai conteúdo - modelos de raciocínio podem ter content=null e resposta em reasoning
    let content = choice.get("content")
        .and_then(|c| c.as_str())
        .or_else(|| choice.get("reasoning").and_then(|r| r.as_str()))
        .ok_or("Resposta inválida: content e reasoning ausentes")?
        .to_string();

    let model = data.get("model")
        .and_then(|m| m.as_str())
        .unwrap_or(&request.model)
        .to_string();

    let usage = data.get("usage").and_then(|u| {
        Some(Usage {
            prompt_tokens: u.get("prompt_tokens")?.as_u64()? as u32,
            completion_tokens: u.get("completion_tokens")?.as_u64()? as u32,
            total_tokens: u.get("total_tokens")?.as_u64()? as u32,
        })
    });

    Ok(ChatResponse { content, model, usage })
}

// ════════════════════════════════════════════════════════════════════
// Catálogo de Modelos (fetch + cache)
// ════════════════════════════════════════════════════════════════════

/// Entry enxuta do catálogo retornada ao frontend
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ModelCatalogEntry {
    pub id: String,
    pub name: String,
    pub context_length: Option<u64>,
    pub is_free: bool,
    pub prompt_price: Option<String>,
    pub completion_price: Option<String>,
}

/// Estado compartilhado do catálogo (cache em memória)
pub struct ModelCatalogCache(pub Arc<Mutex<Option<(Vec<ModelCatalogEntry>, Instant)>>>);

impl Default for ModelCatalogCache {
    fn default() -> Self {
        Self(Arc::new(Mutex::new(None)))
    }
}

impl ModelCatalogCache {
    /// Retorna cópia do cache se ainda válido
    pub fn get_valid(&self) -> Option<Vec<ModelCatalogEntry>> {
        let guard = self.0.lock().ok()?;
        if let Some((entries, cached_at)) = guard.as_ref() {
            if cached_at.elapsed().as_secs() < CACHE_TTL_SECS {
                return Some(entries.clone());
            }
        }
        None
    }

    /// Armazena no cache
    pub fn set(&self, entries: Vec<ModelCatalogEntry>) {
        if let Ok(mut guard) = self.0.lock() {
            *guard = Some((entries, Instant::now()));
        }
    }

    /// Retorna o primeiro modelo gratuito do cache, ou fallback
    pub fn first_free_or_fallback(&self) -> String {
        if let Some(entries) = self.get_valid() {
            if let Some(free) = entries.iter().find(|e| e.is_free) {
                return free.id.clone();
            }
        }
        DEFAULT_MODEL.to_string()
    }
}

/// Classifica se um modelo é gratuito
fn classify_is_free(id: &str, pricing: &serde_json::Value) -> bool {
    // Regra 1: ID termina com :free
    if id.ends_with(":free") {
        return true;
    }
    // Regra 2: pricing.prompt == "0" e pricing.completion == "0"
    if let Some(prompt) = pricing.get("prompt").and_then(|v| v.as_str()) {
        if let Some(completion) = pricing.get("completion").and_then(|v| v.as_str()) {
            if prompt == "0" && completion == "0" {
                return true;
            }
        }
    }
    false
}

/// Busca catálogo de modelos da OpenRouter
#[command]
pub async fn fetch_openrouter_models(
    force_refresh: bool,
    state: tauri::State<'_, ModelCatalogCache>,
) -> Result<Vec<ModelCatalogEntry>, String> {
    // 1. Tenta cache em memória (se não forçar refresh)
    if !force_refresh {
        if let Some(cached) = state.get_valid() {
            return Ok(cached);
        }
    }

    // 2. Tenta cache em arquivo (se não forçar refresh)
    if !force_refresh {
        if let Some(entries) = load_expired_cache() {
            state.set(entries.clone());
            return Ok(entries);
        }
    }

    // 3. Faz requisição HTTP
    let api_key = match get_api_key() {
        Ok(k) => k,
        Err(_) => {
            // Sem API key, tenta fallback para cache expirado
            if let Some(entries) = load_expired_cache() {
                state.set(entries.clone());
                return Ok(entries);
            }
            return Err("OPENROUTER_API_KEY não configurada".to_string());
        }
    };

    let client = reqwest::Client::new();
    let response = client
        .get(OPENROUTER_MODELS_URL)
        .header("Authorization", format!("Bearer {}", api_key))
        .header("HTTP-Referer", APP_REFERER)
        .header("X-Title", APP_TITLE)
        .send()
        .await
        .map_err(|e| {
            // Fallback: tenta cache expirado
            if let Some(entries) = load_expired_cache() {
                state.set(entries.clone());
                return format!("Usando cache offline: {}", e);
            }
            format!("Erro de rede ao buscar modelos: {}", e)
        })?;

    if !response.status().is_success() {
        let status = response.status();
        // Fallback: tenta cache expirado
        if let Some(entries) = load_expired_cache() {
            state.set(entries.clone());
            return Ok(entries);
        }
        return Err(format!("HTTP {} ao buscar modelos", status));
    }

    let data: serde_json::Value = response
        .json()
        .await
        .map_err(|e| format!("Erro ao parsear modelos: {}", e))?;

    let models_array = data
        .get("data")
        .and_then(|d| d.as_array())
        .ok_or("Resposta inválida: campo 'data' ausente")?;

    let mut catalog: Vec<ModelCatalogEntry> = Vec::with_capacity(models_array.len());

    for item in models_array {
        let id = item
            .get("id")
            .and_then(|v| v.as_str())
            .unwrap_or("")
            .to_string();
        let name = item
            .get("name")
            .and_then(|v| v.as_str())
            .unwrap_or(&id)
            .to_string();
        let context_length = item.get("context_length").and_then(|v| v.as_u64());
        let pricing = item.get("pricing").cloned().unwrap_or(serde_json::json!({}));
        let is_free = classify_is_free(&id, &pricing);

        let prompt_price = pricing
            .get("prompt")
            .and_then(|v| v.as_str())
            .map(|s| s.to_string());
        let completion_price = pricing
            .get("completion")
            .and_then(|v| v.as_str())
            .map(|s| s.to_string());

        catalog.push(ModelCatalogEntry {
            id,
            name,
            context_length,
            is_free,
            prompt_price,
            completion_price,
        });
    }

    // Ordena: gratuitos primeiro, depois por nome
    catalog.sort_by(|a, b| {
        b.is_free
            .cmp(&a.is_free)
            .then_with(|| a.name.cmp(&b.name))
    });

    // Salva cache
    state.set(catalog.clone());
    save_cache_to_file(&catalog);

    Ok(catalog)
}

/// Tenta carregar cache expirado do arquivo como fallback
fn load_expired_cache() -> Option<Vec<ModelCatalogEntry>> {
    let path = get_cache_file_path().ok()?;
    if !path.exists() {
        return None;
    }
    let content = std::fs::read_to_string(path).ok()?;
    serde_json::from_str::<Vec<ModelCatalogEntry>>(&content).ok()
}

/// Salva catálogo em arquivo (sem TTL — usado como fallback offline)
fn save_cache_to_file(entries: &[ModelCatalogEntry]) {
    if let Ok(path) = get_cache_file_path() {
        if let Ok(json) = serde_json::to_string_pretty(entries) {
            let _ = std::fs::write(path, json);
        }
    }
}

/// Caminho do arquivo de cache de modelos
fn get_cache_file_path() -> Result<std::path::PathBuf, String> {
    let base = dirs::data_local_dir()
        .ok_or("Não foi possível determinar diretório de dados local")?;
    let app_dir = base.join("OmniSec");
    if !app_dir.exists() {
        let _ = std::fs::create_dir_all(&app_dir);
    }
    Ok(app_dir.join("openrouter_models_cache.json"))
}