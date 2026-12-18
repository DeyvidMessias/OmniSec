/**
 * OpenRouter Service - Camada de alto nível para integração com OpenRouter
 * 
 * Fornece abstrações sobre a API Tauri para:
 * - Gerenciamento de histórico de mensagens
 * - Streaming de respostas (simulado)
 * - Retry automático
 * - Formatação de mensagens
 */

import { 
  chatCompletion, 
  readContext,
  fetchOpenRouterModels 
} from './tauri-api.js';

/**
 * Modelo padrão (fallback caso catálogo falhe)
 */
export const DEFAULT_MODEL = 'nvidia/nemotron-3-ultra-550b-a55b:free';

/**
 * Busca catálogo de modelos do backend (com cache)
 * @param {boolean} [forceRefresh=false]
 * @returns {Promise<Array>}
 */
export async function loadModelCatalog(forceRefresh = false) {
  try {
    return await fetchOpenRouterModels(forceRefresh);
  } catch (error) {
    console.warn('[OpenRouter] Falha ao carregar catálogo:', error);
    return [];
  }
}

/**
 * Formata mensagens para o formato OpenRouter
 * @param {Array<{role: string, content: string}>} messages
 * @param {string} [systemPrompt] - Prompt de sistema opcional
 * @returns {Array<{role: string, content: string}>}
 */
export function formatMessages(messages, systemPrompt = null) {
  const formatted = [];
  
  if (systemPrompt) {
    formatted.push({ role: 'system', content: systemPrompt });
  }
  
  for (const msg of messages) {
    if (msg.role && msg.content) {
      formatted.push({ role: msg.role, content: msg.content });
    }
  }
  
  return formatted;
}

/**
 * Obtém o contexto do projeto (contexto.txt)
 * @returns {Promise<string>}
 */
export async function getProjectContext() {
  try {
    return await readContext();
  } catch (error) {
    console.warn('[OpenRouter] Não foi possível ler contexto.txt:', error);
    return '';
  }
}

/**
 * Envia mensagem para OpenRouter (não-streaming)
 * @param {Object} options
 * @param {Array<{role: string, content: string}>} options.messages - Histórico de mensagens
 * @param {string} [options.model] - Modelo a usar
 * @param {number} [options.temperature=0.7]
 * @param {number} [options.max_tokens=4096]
 * @param {string} [options.systemPrompt] - Prompt de sistema (inclui instrução de idioma + contexto)
 * @returns {Promise<{content: string, model: string, usage: Object|null}>}
 */
export async function sendMessage({ 
  messages, 
  model = DEFAULT_MODEL, 
  temperature = 0.7, 
  max_tokens = 4096,
  systemPrompt = null 
}) {
  const formattedMessages = formatMessages(messages, systemPrompt);
  
  return chatCompletion({
    messages: formattedMessages,
    model,
    temperature,
    max_tokens,
  });
}

/**
 * Envia mensagem com streaming
 * @param {Object} options
 * @param {Function} options.onChunk - Callback para cada chunk recebido
 * @param {Function} [options.onComplete] - Callback quando completa
 * @param {Function} [options.onError] - Callback em erro
 * @returns {Promise<void>}
 */
export async function sendMessageStream({ 
  messages, 
  model = DEFAULT_MODEL, 
  temperature = 0.7, 
  max_tokens = 4096,
  systemPrompt = null,
  onChunk,
  onComplete,
  onError 
}) {
  const formattedMessages = formatMessages(messages, systemPrompt);
  
  try {
    // Nota: implementação real de streaming requereria eventos Tauri
    // Por ora, usa o método não-streaming e simula chunks
    const result = await chatCompletion({
      messages: formattedMessages,
      model,
      temperature,
      max_tokens,
    });
    
    // Simula streaming palavra por palavra
    const words = result.content.split(' ');
    for (let i = 0; i < words.length; i++) {
      const chunk = words.slice(0, i + 1).join(' ') + (i < words.length - 1 ? ' ' : '');
      if (onChunk) onChunk(chunk);
      // Pequeno delay para simular streaming
      await new Promise(r => setTimeout(r, 30));
    }
    
    if (onComplete) onComplete(result);
    
  } catch (error) {
    if (onError) onError(error);
    throw error;
  }
}

/**
 * Valida se um modelo está disponível (busca na lista fornecida)
 * @param {string} modelId
 * @param {Array} [models] - Lista de modelos do catálogo (opcional, fallback true)
 * @returns {boolean}
 */
export function isModelAvailable(modelId, models = null) {
  if (!models) return true; // liberal se não tem lista
  return models.some(m => m.id === modelId);
}

/**
 * Obtém informações de um modelo (busca na lista fornecida)
 * @param {string} modelId
 * @param {Array} [models] - Lista de modelos do catálogo
 * @returns {Object|null}
 */
export function getModelInfo(modelId, models = null) {
  if (!models) return null;
  return models.find(m => m.id === modelId) || null;
}