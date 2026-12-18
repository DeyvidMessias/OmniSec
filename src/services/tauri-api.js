/**
 * Tauri API Service - Wrapper tipado para comandos invoke()
 * 
 * Centraliza todas as chamadas ao backend Rust, fornecendo:
 * - Tipagem JSDoc para IDE support
 * - Tratamento de erros consistente
 * - Logs de debug em desenvolvimento
 */

import { invoke, isTauri as tauriIsTauri } from '@tauri-apps/api/core';

/**
 * Verifica se está rodando no Tauri (vs navegador)
 * Usa a API oficial do Tauri v2
 * @returns {boolean}
 */
export function isTauri() {
  return tauriIsTauri();
}

/**
 * Wrapper seguro para invoke com tratamento de erro
 * @template T
 * @param {string} command - Nome do comando Tauri
 * @param {Object} [args={}] - Argumentos do comando
 * @returns {Promise<T>}
 */
async function safeInvoke(command, args = {}) {
  if (!isTauri()) {
    throw new Error(`Tauri não disponível. Comando "${command}" não pode ser executado.`);
  }
  
  try {
    const result = await invoke(command, args);
    return result;
  } catch (error) {
    console.error(`[Tauri API] Erro em ${command}:`, error);
    throw error;
  }
}

// ===== COMANDOS DE EXEMPLO =====

/**
 * Saudação de exemplo
 * @param {string} name
 * @returns {Promise<string>}
 */
export async function greet(name) {
  return safeInvoke('greet', { name });
}

// ===== OPENROUTER API =====

/**
 * Chat completion não-streaming
 * @param {Object} params
 * @param {Array<{role: string, content: string}>} params.messages
 * @param {string} [params.model]
 * @param {number} [params.temperature]
 * @param {number} [params.max_tokens]
 * @returns {Promise<{content: string, model: string, usage: Object|null}>}
 */
export async function chatCompletion({ messages, model, temperature, max_tokens }) {
  return safeInvoke('chat_completion', { 
    request: {
      messages, 
      model, 
      temperature, 
      max_tokens 
    }
  });
}

/**
 * Busca catálogo de modelos OpenRouter (com cache no backend)
 * @param {boolean} [forceRefresh=false] - Se true, ignora cache
 * @returns {Promise<Array<{id: string, name: string, context_length: number|null, is_free: boolean, prompt_price: string|null, completion_price: string|null}>>}
 */
export async function fetchOpenRouterModels(forceRefresh = false) {
  return safeInvoke('fetch_openrouter_models', { forceRefresh });
}

// ===== OPERAÇÕES DE ARQUIVO =====

/**
 * Lê o arquivo contexto.txt da raiz do projeto
 * @returns {Promise<string>}
 */
export async function readContext() {
  return safeInvoke('read_context');
}

/**
 * Salva o arquivo contexto.txt da raiz do projeto
 * @param {string} content - Conteúdo a ser salvo
 * @returns {Promise<void>}
 */
export async function saveContext(content) {
  return safeInvoke('save_context', { content });
}

/**
 * Lê arquivo de forma segura (dentro do diretório permitido)
 * @param {string} relativePath - Caminho relativo à raiz do projeto
 * @returns {Promise<string>}
 */
export async function readFileSafe(relativePath) {
  return safeInvoke('read_file_safe', { relative_path: relativePath });
}

/**
 * Valida se um caminho está dentro do diretório permitido
 * @param {string} path
 * @returns {Promise<string>} - Caminho validado/resolvido
 */
export async function validatePath(path) {
  return safeInvoke('validate_path', { path });
}

/**
 * Lista arquivos em um diretório
 * @param {string} relativePath
 * @returns {Promise<string[]>}
 */
export async function listDirectory(relativePath) {
  return safeInvoke('list_directory', { relative_path: relativePath });
}

// ===== PERSISTÊNCIA JSON =====

/**
 * Salva dados como JSON
 * @param {string} filename - Nome do arquivo (ex: "config.json")
 * @param {*} data - Dados serializáveis
 * @returns {Promise<string>} - Caminho completo do arquivo salvo
 */
export async function saveJson(filename, data) {
  return safeInvoke('save_json', { filename, data });
}

/**
 * Carrega dados de um arquivo JSON
 * @param {string} filename
 * @returns {Promise<*>}
 */
export async function loadJson(filename) {
  return safeInvoke('load_json', { filename });
}

/**
 * Remove arquivo JSON
 * @param {string} filename
 * @returns {Promise<boolean>} - true se deletado, false se não existia
 */
export async function deleteJson(filename) {
  return safeInvoke('delete_json', { filename });
}

/**
 * Lista todos os arquivos JSON no diretório de dados
 * @returns {Promise<string[]>}
 */
export async function listJsonFiles() {
  return safeInvoke('list_json_files');
}

// ===== CONFIGURAÇÃO DO APP =====

/**
 * Salva configuração tipada do app
 * @param {Object} config
 * @param {string} config.theme
 * @param {string} config.default_model
 * @param {boolean} config.auto_save
 * @param {Object|null} config.window_bounds
 * @returns {Promise<string>}
 */
export async function saveConfig(config) {
  // Filtra apenas campos conhecidos pelo backend AppConfig
  const backendConfig = {
    theme: config.theme,
    default_model: config.default_model ?? config.defaultModel,
    auto_save: config.auto_save ?? config.autoSave,
    window_bounds: config.window_bounds,
  };
  return safeInvoke('save_config', { config: backendConfig });
}

/**
 * Carrega configuração tipada do app
 * @returns {Promise<Object>}
 */
export async function loadConfig() {
  return safeInvoke('load_config');
}

// ===== CACHE COM TTL =====

/**
 * Salva entrada no cache com TTL
 * @param {string} key
 * @param {*} data
 * @param {number} ttlSeconds - Tempo de vida em segundos
 * @returns {Promise<string>}
 */
export async function saveCache(key, data, ttlSeconds) {
  return safeInvoke('save_cache', { key, data, ttl_seconds: ttlSeconds });
}

/**
 * Carrega entrada do cache (null se expirado ou não existe)
 * @param {string} key
 * @returns {Promise<*|null>}
 */
export async function loadCache(key) {
  return safeInvoke('load_cache', { key });
}