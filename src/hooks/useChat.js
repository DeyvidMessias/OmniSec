/**
 * useChat - Hook para gerenciamento de chat com OpenRouter
 * 
 * Encapsula lógica de:
 * - Histórico de mensagens
 * - Envio/recebimento
 * - Streaming
 * - Persistência local
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import { sendMessage, sendMessageStream, getProjectContext, DEFAULT_MODEL } from '../services/openrouter.js';
import { saveChatHistory, loadChatHistory, saveSettings, loadSettings } from '../services/storage.js';
import { isTauri } from '../services/tauri-api.js';
import { useI18n } from './useI18n.js';

/**
 * Hook principal de chat
 * @param {Object} options
 * @param {string} [options.model] - Modelo padrão
 * @param {boolean} [options.autoSave=true] - Salvar histórico automaticamente
 * @returns {Object} API do chat
 */
export function useChat({ model = DEFAULT_MODEL, autoSave = true } = {}) {
  const { getSystemPrompt } = useI18n();
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentModel, setCurrentModel] = useState(model);
  const abortControllerRef = useRef(null);

  // Carrega histórico ao montar
  useEffect(() => {
    if (autoSave) {
      const history = loadChatHistory();
      if (history.length > 0) {
        setMessages(history);
      }
    }
  }, [autoSave]);

  // Salva histórico quando muda
  useEffect(() => {
    if (autoSave && messages.length > 0) {
      saveChatHistory(messages);
    }
  }, [messages, autoSave]);

  /**
   * Adiciona mensagem ao histórico
   */
  const addMessage = useCallback((message) => {
    setMessages(prev => [...prev, message]);
  }, []);

  /**
   * Envia mensagem para o modelo
   */
  const send = useCallback(async (content, options = {}) => {
    if (isLoading) return;
    
    // Guard: fora do Tauri
    if (!isTauri()) {
      const err = new Error('Tauri não disponível. Execute via "npm run tauri dev".');
      setError(err);
      if (options.onError) options.onError(err);
      return;
    }

    const userMessage = { role: 'user', content, timestamp: Date.now() };
    addMessage(userMessage);
    setIsLoading(true);
    setError(null);

    try {
      const { onChunk, onComplete, ...restOptions } = options;
      
      // Prepara mensagens para API (sem timestamps)
      const apiMessages = messages
        .concat(userMessage)
        .map(({ role, content }) => ({ role, content }));

      // Constrói system prompt: instrução de idioma + contexto do projeto
      const languageInstruction = getSystemPrompt();
      const projectContext = await getProjectContext();
      const systemPromptParts = [languageInstruction];
      if (projectContext) {
        systemPromptParts.push(`Project context:\n${projectContext}`);
      }
      const systemPrompt = systemPromptParts.join('\n\n');

      if (onChunk) {
        // Streaming
        await sendMessageStream({
          messages: apiMessages,
          model: currentModel,
          systemPrompt,
          ...restOptions,
          onChunk: (chunk) => {
            // Atualiza última mensagem (assistant) com chunk
            setMessages(prev => {
              const last = prev[prev.length - 1];
              if (last && last.role === 'assistant') {
                return [...prev.slice(0, -1), { ...last, content: chunk }];
              }
              return [...prev, { role: 'assistant', content: chunk, timestamp: Date.now() }];
            });
            onChunk(chunk);
          },
          onComplete: (result) => {
            // Substitui última mensagem pela completa
            setMessages(prev => [
              ...prev.slice(0, -1),
              { role: 'assistant', content: result.content, timestamp: Date.now() }
            ]);
            if (onComplete) onComplete(result);
          },
          onError: (err) => {
            setError(err);
            if (options.onError) options.onError(err);
          },
        });
      } else {
        // Não-streaming
        const result = await sendMessage({
          messages: apiMessages,
          model: currentModel,
          systemPrompt,
          ...restOptions,
        });
        
        const assistantMessage = { 
          role: 'assistant', 
          content: result.content, 
          timestamp: Date.now() 
        };
        addMessage(assistantMessage);
        
        if (onComplete) onComplete(result);
      }
    } catch (err) {
      setError(err);
      // Remove mensagem do usuário se falhou
      setMessages(prev => prev.slice(0, -1));
      if (options.onError) options.onError(err);
    } finally {
      setIsLoading(false);
    }
  }, [messages, currentModel, addMessage, isLoading, getSystemPrompt]);

  /**
   * Limpa histórico
   */
  const clear = useCallback(() => {
    setMessages([]);
    if (autoSave) {
      saveChatHistory([]);
    }
  }, [autoSave]);

  /**
   * Remove última mensagem
   */
  const undo = useCallback(() => {
    setMessages(prev => prev.slice(0, -1));
  }, []);

  /**
   * Regenera última resposta
   */
  const regenerate = useCallback(async (options = {}) => {
    if (messages.length < 2) return;
    
    // Remove última resposta do assistant
    const lastUserMsg = messages[messages.length - 2];
    if (lastUserMsg.role !== 'user') return;
    
    setMessages(prev => prev.slice(0, -1));
    await send(lastUserMsg.content, options);
  }, [messages, send]);

  return {
    messages,
    isLoading,
    error,
    currentModel,
    setCurrentModel,
    send,
    clear,
    undo,
    regenerate,
    addMessage,
  };
}