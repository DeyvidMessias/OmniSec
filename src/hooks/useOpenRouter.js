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
  loadModelCatalog,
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
  const [models, setModels] = useState([]);
  const [loadingModels, setLoadingModels] = useState(true);
  const [modelsError, setModelsError] = useState(null);
  const [selectedModel, setSelectedModel] = useState(DEFAULT_MODEL);
  const [context, setContext] = useState('');
  const [loadingContext, setLoadingContext] = useState(true);
  const [error, setError] = useState(null);

  // Carrega catálogo de modelos do backend
  const loadModels = useCallback(async (forceRefresh = false) => {
    try {
      setLoadingModels(true);
      setModelsError(null);
      const catalog = await loadModelCatalog(forceRefresh);
      setModels(catalog);

      // Se não há modelo selecionado ainda ou o atual não existe, escolhe primeiro gratuito
      if (catalog.length > 0) {
        const savedModel = loadSettings().default_model;
        const freeModels = catalog.filter(m => m.is_free);
        if (savedModel && catalog.some(m => m.id === savedModel)) {
          setSelectedModel(savedModel);
        } else if (freeModels.length > 0) {
          setSelectedModel(freeModels[0].id);
        } else {
          setSelectedModel(catalog[0].id);
        }
      }
    } catch (err) {
      setModelsError(err?.message || String(err));
    } finally {
      setLoadingModels(false);
    }
  }, []);

  // Carrega na montagem
  useEffect(() => {
    loadModels(false);
  }, [loadModels]);

  // Carrega modelo salvo nas configurações
  useEffect(() => {
    const settings = loadSettings();
    if (settings.default_model) {
      // Só aplica se o modelo existe no catálogo (ou catálogo ainda não carregou)
      if (models.length === 0 || models.some(m => m.id === settings.default_model)) {
        setSelectedModel(settings.default_model);
      }
    }
  }, [models]);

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
    if (models.length === 0 || models.some(m => m.id === modelId)) {
      setSelectedModel(modelId);
      const settings = loadSettings();
      saveSettings({ ...settings, default_model: modelId });
    }
  }, [models]);

  /**
   * Força refresh do catálogo
   */
  const refreshModels = useCallback(async () => {
    await loadModels(true);
  }, [loadModels]);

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
    loadingModels,
    modelsError,
    selectedModel,
    selectModel,
    context,
    loadingContext,
    error,
    refreshContext,
    refreshModels,
    isModelAvailable,
    getModelInfo,
    defaultModel: DEFAULT_MODEL,
    t,
    locale,
  };
}