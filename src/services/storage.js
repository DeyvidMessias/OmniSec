/**
 * Storage Service - Abstração para localStorage/IndexedDB
 * 
 * Fornece API unificada para persistência no frontend
 * com fallback automático e serialização JSON.
 */

const STORAGE_PREFIX = 'omnisec_';

/**
 * Verifica se localStorage está disponível
 * @returns {boolean}
 */
function isLocalStorageAvailable() {
  try {
    const test = '__storage_test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Gera chave com prefixo
 * @param {string} key
 * @returns {string}
 */
function prefixedKey(key) {
  return `${STORAGE_PREFIX}${key}`;
}

/**
 * Salva valor no localStorage
 * @param {string} key
 * @param {*} value
 * @returns {boolean} - Sucesso
 */
export function setItem(key, value) {
  if (!isLocalStorageAvailable()) return false;
  
  try {
    const serialized = JSON.stringify(value);
    localStorage.setItem(prefixedKey(key), serialized);
    return true;
  } catch (error) {
    console.error('[Storage] Erro ao salvar:', error);
    return false;
  }
}

/**
 * Carrega valor do localStorage
 * @param {string} key
 * @param {*} defaultValue - Valor padrão se não existir
 * @returns {*}
 */
export function getItem(key, defaultValue = null) {
  if (!isLocalStorageAvailable()) return defaultValue;
  
  try {
    const serialized = localStorage.getItem(prefixedKey(key));
    if (serialized === null) return defaultValue;
    return JSON.parse(serialized);
  } catch (error) {
    console.error('[Storage] Erro ao carregar:', error);
    return defaultValue;
  }
}

/**
 * Remove item do localStorage
 * @param {string} key
 * @returns {boolean}
 */
export function removeItem(key) {
  if (!isLocalStorageAvailable()) return false;
  
  try {
    localStorage.removeItem(prefixedKey(key));
    return true;
  } catch (error) {
    console.error('[Storage] Erro ao remover:', error);
    return false;
  }
}

/**
 * Limpa todos os itens do prefixo omnisec
 * @returns {boolean}
 */
export function clearAll() {
  if (!isLocalStorageAvailable()) return false;
  
  try {
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(STORAGE_PREFIX)) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach(key => localStorage.removeItem(key));
    return true;
  } catch (error) {
    console.error('[Storage] Erro ao limpar:', error);
    return false;
  }
}

/**
 * Lista todas as chaves do prefixo omnisec
 * @returns {string[]}
 */
export function listKeys() {
  if (!isLocalStorageAvailable()) return [];
  
  const keys = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(STORAGE_PREFIX)) {
      keys.push(key.slice(STORAGE_PREFIX.length));
    }
  }
  return keys;
}

// ===== HELPERS ESPECÍFICOS DO APP =====

/**
 * Salva histórico de chat
 * @param {Array} messages
 * @returns {boolean}
 */
export function saveChatHistory(messages) {
  return setItem('chat_history', messages);
}

/**
 * Carrega histórico de chat
 * @returns {Array}
 */
export function loadChatHistory() {
  return getItem('chat_history', []);
}

/**
 * Salva configurações do usuário
 * @param {Object} settings
 * @returns {boolean}
 */
export function saveSettings(settings) {
  return setItem('settings', settings);
}

/**
 * Carrega configurações do usuário
 * @returns {Object}
 * 
 * Nota: Campos usam snake_case para compatibilidade com backend Rust (AppConfig)
 */
export function loadSettings() {
  return getItem('settings', {
    theme: 'system',
    default_model: 'nvidia/nemotron-3-ultra-550b-a55b:free',
    auto_save: true,
    window_bounds: null,
  });
}

/**
 * Salva posição/janela
 * @param {Object} bounds
 * @returns {boolean}
 */
export function saveWindowBounds(bounds) {
  return setItem('window_bounds', bounds);
}

/**
 * Carrega posição/janela
 * @returns {Object|null}
 */
export function loadWindowBounds() {
  return getItem('window_bounds', null);
}