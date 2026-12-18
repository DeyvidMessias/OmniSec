//! Teste de integração com OpenRouter API
//! 
//! Execute com: cargo run --example test_openrouter

use dotenvy::dotenv;
use reqwest::Client;
use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::env;

const OPENROUTER_API_URL: &str = "https://openrouter.ai/api/v1/chat/completions";
const DEFAULT_MODEL: &str = "nvidia/nemotron-3-ultra-550b-a55b:free";
const APP_REFERER: &str = "https://omnisec-project";
const APP_TITLE: &str = "OmniSec";

#[derive(Debug, Deserialize, Serialize)]
struct Message {
    role: String,
    content: String,
}

#[derive(Debug, Serialize)]
struct ChatRequest {
    messages: Vec<Message>,
    model: String,
    temperature: f32,
    max_tokens: u32,
    stream: bool,
}

fn get_api_key() -> Result<String, String> {
    env::var("OPENROUTER_API_KEY")
        .map_err(|_| "OPENROUTER_API_KEY não configurada".to_string())
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    // Carrega .env
    dotenv().ok();
    
    let api_key = get_api_key()?;
    println!("✓ API Key carregada (tamanho: {} chars)", api_key.len());
    
    let client = Client::new();
    
    let request = ChatRequest {
        messages: vec![
            Message {
                role: "user".to_string(),
                content: "responda apenas ok".to_string(),
            }
        ],
        model: DEFAULT_MODEL.to_string(),
        temperature: 0.7,
        max_tokens: 10,
        stream: false,
    };
    
    println!("→ Enviando requisição para OpenRouter...");
    
    let response = client
        .post(OPENROUTER_API_URL)
        .header("Authorization", format!("Bearer {}", api_key))
        .header("HTTP-Referer", APP_REFERER)
        .header("X-Title", APP_TITLE)
        .header("Content-Type", "application/json")
        .json(&request)
        .send()
        .await?;
    
    let status = response.status();
    println!("← Status HTTP: {}", status);
    
    // Primeiro pega o texto bruto para debug
    let text = response.text().await?;
    println!("← Resposta bruta: {}", text);
    
    if !status.is_success() {
        eprintln!("✗ Erro: HTTP {} - {}", status, text);
        return Err("Falha na requisição".into());
    }
    
    // Parse manual para ver o que vem
    let data: Value = serde_json::from_str(&text)?;
    
    // Extrai conteúdo - pode estar em content OU reasoning (modelos de raciocínio)
    let content = if let Some(choices) = data.get("choices").and_then(|c| c.as_array()) {
        if let Some(choice) = choices.first() {
            if let Some(message) = choice.get("message") {
                // Tenta content primeiro, depois reasoning
                message.get("content")
                    .and_then(|c| c.as_str())
                    .or_else(|| message.get("reasoning").and_then(|r| r.as_str()))
                    .map(|s| s.to_string())
            } else {
                None
            }
        } else {
            None
        }
    } else {
        None
    };
    
    match content {
        Some(c) if !c.trim().is_empty() => {
            println!("✓ Resposta recebida: '{}'", c.trim());
            
            if c.to_lowercase().contains("ok") {
                println!("✓ Teste passou: resposta contém 'ok'");
            } else {
                println!("⚠ Resposta não contém 'ok' exato, mas comunicação funcionou");
            }
        }
        _ => {
            eprintln!("✗ Erro: conteúdo vazio ou nulo na resposta");
            return Err("Resposta inválida".into());
        }
    }
    
    if let Some(usage) = data.get("usage") {
        println!("  Tokens: prompt={}, completion={}, total={}", 
            usage.get("prompt_tokens").and_then(|v| v.as_u64()).unwrap_or(0),
            usage.get("completion_tokens").and_then(|v| v.as_u64()).unwrap_or(0),
            usage.get("total_tokens").and_then(|v| v.as_u64()).unwrap_or(0));
    }
    
    Ok(())
}