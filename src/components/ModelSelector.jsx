/**
 * ModelSelector - Seletor de modelo OpenRouter
 */

import React from 'react';
import { useI18n } from '../hooks/useI18n.js';
import '../styles/ModelSelector.css';

/**
 * @param {Object} props
 * @param {Array} props.models - Lista de modelos { id, name }
 * @param {string} props.selectedModel - ID do modelo selecionado
 * @param {Function} props.onSelect - Callback(modelId)
 * @param {boolean} [props.disabled]
 */
export default function ModelSelector({ models, selectedModel, onSelect, disabled = false }) {
  const { t } = useI18n();
  return (
    <div className="model-selector">
      <select
        className="model-select"
        value={selectedModel}
        onChange={(e) => !disabled && onSelect(e.target.value)}
        disabled={disabled}
        aria-label={t('modelSelectorAriaLabel')}
      >
        {models.map((model) => (
          <option key={model.id} value={model.id}>
            {model.name}
          </option>
        ))}
      </select>
    </div>
  );
}