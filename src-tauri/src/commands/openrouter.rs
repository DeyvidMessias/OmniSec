//! Integração com OpenRouter API
//! 
//! Mantém a API key segura no backend (nunca exposta ao frontend).
//! Suporta chat completion, streaming e retry logic.

use serde::{Deserialize, Serialize};
use std::env;
use tauri::command;

const OPENROUTER_API_URL: &str = "https://openrouter.ai/api/v1/chat/completions";
const DEFAULT_MODEL: &str = "nvidia/nemotron-3-ultra-550b-a55b:free";
const APP_REFERER: &str = "https://omnisec-project";
const APP_TITLE: &str = "OmniSec";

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