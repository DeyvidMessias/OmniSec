/**
 * useOpenRouter - Hook para gerenciamento de modelos e configurações OpenRouter
 * 
 * Fornece:
 * - Lista de modelos disponíveis
 * - Seleção de modelo
 * - Contexto do projeto
 */

import { useState, useCallback, useEffect } from 'react';
import { 
  AVAILABLE_MODELS, 
  DEFAULT_MODEL, 
  getProjectContext, 
  isModelAvailable,
  getModelInfo 
} from '../services/openrouter.js';
import { loadSettings, saveSettings } from '../services/storage.js';
import { isTauri } from '../services/tauri-api.js';
import { useI18n } from './useI18n.js';

/**
 * Hook para configurações OpenRouter
 * @returns {Object} API de modelos e contexto
 */
export function useOpenRouter() {
  const { t, locale } = useI18n();
  const [models, setModels] = useState(AVAILABLE_MODELS);
  const [selectedModel, setSelectedModel] = useState(DEFAULT_MODEL);
  const [context, setContext] = useState('');
  const [loadingContext, setLoadingContext] = useState(true);
  const [error, setError] = useState(null);

  // Carrega modelo salvo nas configurações
  useEffect(() => {
    const settings = loadSettings();
    if (settings.default_model && isModelAvailable(settings.default_model)) {
      setSelectedModel(settings.default_model);
    }
  }, []);

  // Carrega contexto do projeto
  useEffect(() => {
    const loadContext = async () => {
      try {
        if (!isTauri()) {
          setContext('[Contexto indisponível fora do Tauri]');
          setLoadingContext(false);
          return;
        }
        
        setLoadingContext(true);
        const projectContext = await getProjectContext();
        setContext(projectContext);
      } catch (err) {
        setError(err);
        setContext('');
      } finally {
        setLoadingContext(false);
      }
    };
    loadContext();
  }, []);

  /**
   * Define modelo selecionado e salva nas configurações
   */
  const selectModel = useCallback((modelId) => {
    if (isModelAvailable(modelId)) {
      setSelectedModel(modelId);
      const settings = loadSettings();
      saveSettings({ ...settings, default_model: modelId });
    }
  }, []);

  /**
   * Recarrega contexto do projeto
   */
  const refreshContext = useCallback(async () => {
    try {
      if (!isTauri()) {
        setContext('[Contexto indisponível fora do Tauri]');
        setLoadingContext(false);
        return;
      }
      
      setLoadingContext(true);
      const projectContext = await getProjectContext();
      setContext(projectContext);
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoadingContext(false);
    }
  }, []);

  return {
    models,
    selectedModel,
    selectModel,
    context,
    loadingContext,
    error,
    refreshContext,
    isModelAvailable,
    getModelInfo,
    defaultModel: DEFAULT_MODEL,
    t,
    locale,
  };
}