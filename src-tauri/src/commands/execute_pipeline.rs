//! Execução do pipeline com suporte a retry e fluxo sequencial
//!
//! Recebe a definição do pipeline, input do usuário e contexto (se existir).
//! Executa os nós na ordem definida, respeitando max_retries e on_fail.
//! Usa request_openrouter() diretamente (não chat_composition que é um comando Tauri).

use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use tauri::command;

#[derive(Debug, Serialize)]
pub struct PipelineExecutionResult {
    pub status: String,   // "success" | "error"
    pub steps: Vec<StepResult>,
    pub conclusion: String, // "success" | "error"
}

#[derive(Debug, Serialize, Clone)]
pub struct StepResult {
    pub id: String,
    pub status: String, // "success" | "failed" | "stopped"
    pub output: Option<String>,
    pub error: Option<String>,
    pub model_used: Option<String>,
}

// ---------------------------------------------------------------------------
// Structs internas (desserialização do JSON do pipeline)
// ---------------------------------------------------------------------------

#[derive(Debug, Deserialize)]
struct PipelineDefinition {
    name: String,
    max_retries: u32,
    nodes: Vec<NodeDefinition>,
}

#[derive(Debug, Deserialize)]
struct NodeDefinition {
    id: String,
    role: String,
    model: String,
    prompt_template: String,
    next: Option<String>,
    on_fail: Option<String>,       // "adjust_prompt" | "retry" | "stop"
    max_retries: Option<u32>,      // override do pipeline default
}

// ---------------------------------------------------------------------------
// Comando Tauri principal
// ---------------------------------------------------------------------------

#[command]
pub async fn execute_pipeline(
    pipeline_json: String,
    user_input: String,
    contexto: Option<String>,
    state: tauri::State<'_, crate::commands::openrouter::ModelCatalogCache>,
) -> Result<PipelineExecutionResult, String> {
    // 1. Parse pipeline definition
    let pipeline: PipelineDefinition = serde_json::from_str(&pipeline_json)
        .map_err(|e| format!("Pipeline JSON inválido: {}", e))?;

    // 2. Contexto inicial: user_goal + variáveis do contexto.txt (key=value)
    let mut context: HashMap<String, String> = HashMap::new();
    context.insert("user_goal".to_string(), user_input);

    if let Some(ctx_content) = contexto {
        for line in ctx_content.lines() {
            let line = line.trim();
            if line.is_empty() {
                continue;
            }
            // Formato esperado: "chave=valor"
            if let Some(pos) = line.find('=') {
                let key = line[..pos].trim().to_string();
                let value = line[pos + 1..].trim().to_string();
                context.insert(key, value);
            }
        }
    }

    // 3. Cliente HTTP compartilhado
    let client = reqwest::Client::new();

    // 4. Executa nós em sequência
    let mut steps: Vec<StepResult> = Vec::new();

    for node in &pipeline.nodes {
        let step = run_node(&client, &pipeline, node, &mut context, &state).await?;
        let should_stop = step.status == "failed"
            && node.on_fail.as_deref() == Some("stop");
        steps.push(step);
        if should_stop {
            break;
        }
    }

    // 5. Conclusão
    let all_ok = steps.iter().all(|s| s.status == "success");
    let conclusion = if all_ok { "success" } else { "error" };

    Ok(PipelineExecutionResult {
        status: conclusion.to_string(),
        steps,
        conclusion: conclusion.to_string(),
    })
}

// ---------------------------------------------------------------------------
// Execução de um nó individual com lógica de retry
// ---------------------------------------------------------------------------

async fn run_node(
    client: &reqwest::Client,
    pipeline: &PipelineDefinition,
    node: &NodeDefinition,
    context: &mut HashMap<String, String>,
    catalog: &tauri::State<'_, crate::commands::openrouter::ModelCatalogCache>,
) -> Result<StepResult, String> {
    let max_retries = node.max_retries.unwrap_or(pipeline.max_retries) as usize;
    let on_fail = node.on_fail.as_deref().unwrap_or("stop");

    // Resolve modelo: "auto:free" → primeiro gratuito do catálogo
    let resolved_model = if node.model == "auto:free" {
        catalog.first_free_or_fallback()
    } else {
        node.model.clone()
    };

    let mut current_prompt = node.prompt_template.clone();

    for attempt in 0..=max_retries {
        // --- Resolve placeholders no prompt ---
        let prompt = resolve_placeholders(&current_prompt, context);

        // --- Monta body da requisição ---
        let body = serde_json::json!({
            "model": resolved_model,
            "messages": [{"role": "user", "content": prompt}],
            "stream": false,
            "temperature": 0.7,
            "max_tokens": 4096,
        });

        // --- Chama OpenRouter via request_openrouter (função auxiliar) ---
        match crate::commands::openrouter::request_openrouter(client, body).await {
            Ok(resp) => {
                // --- Parseia resposta ---
                let data: serde_json::Value = resp
                    .json()
                    .await
                    .map_err(|e| format!("Erro ao parsear resposta JSON: {}", e))?;

                let content = data
                    .pointer("/choices/0/message/content")
                    .and_then(|v| v.as_str())
                    .or_else(|| {
                        data.pointer("/choices/0/message/reasoning")
                            .and_then(|v| v.as_str())
                    })
                    .ok_or_else(|| {
                        format!(
                            "Resposta inválida da API para nó '{}': choices/message sem content",
                            node.id
                        )
                    })?
                    .to_string();

                // --- Atualiza contexto para o próximo nó ---
                context.insert(node.id.clone(), content.clone());

                return Ok(StepResult {
                    id: node.id.clone(),
                    status: "success".to_string(),
                    output: Some(content),
                    error: None,
                    model_used: Some(resolved_model.clone()),
                });
            }
            Err(err) => {
                // --- Falha na chamada ---
                if attempt >= max_retries {
                    // Esgotou tentativas
                    return Ok(StepResult {
                        id: node.id.clone(),
                        status: "failed".to_string(),
                        output: None,
                        error: Some(format!(
                            "Falha após {} tentativa(s): {}",
                            max_retries + 1,
                            err
                        )),
                        model_used: Some(resolved_model.clone()),
                    });
                }

                // --- Aplica estratégia on_fail ---
                match on_fail {
                    "stop" => {
                        return Ok(StepResult {
                            id: node.id.clone(),
                            status: "stopped".to_string(),
                            output: None,
                            error: Some(err),
                            model_used: Some(resolved_model.clone()),
                        });
                    }
                    "adjust_prompt" => {
                        current_prompt = format!(
                            "{} (tentativa {})",
                            current_prompt,
                            attempt + 2
                        );
                    }
                    "retry" => {
                        // mantém o mesmo prompt
                    }
                    _ => {}
                }

                // Backoff antes de retentar
                tokio::time::sleep(tokio::time::Duration::from_millis(
                    500 * (attempt as u64 + 1),
                ))
                .await;
            }
        }
    }

    // Safety: nunca deve chegar aqui
    Err(format!(
        "Erro interno: loop de retry encerrou sem resultado para nó '{}'",
        node.id
    ))
}

// ---------------------------------------------------------------------------
// Utilitário: substitui {{chave}} pelos valores do contexto
// ---------------------------------------------------------------------------

fn resolve_placeholders(template: &str, context: &HashMap<String, String>) -> String {
    let mut result = template.to_string();
    for (key, value) in context {
        let placeholder = format!("{{{{{}}}}}", key);
        result = result.replace(&placeholder, value);
    }
    result
}
