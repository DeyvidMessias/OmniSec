/**
 * ModelSelector - Compact model picker with free/paid toggle.
 *
 * When `compact` is true, it renders a smaller control suitable for the topbar.
 */

import React, { useState } from 'react';
import { useI18n } from '../hooks/useI18n.js';
import { RefreshCw, Loader2 } from 'lucide-react';
import '../styles/ModelSelector.css';

/**
 * @param {Object} props
 * @param {Array} props.models
 * @param {string} props.selectedModel
 * @param {Function} props.onSelect
 * @param {Function} props.onRefresh
 * @param {boolean} [props.loadingModels=false]
 * @param {boolean} [props.disabled]
 * @param {boolean} [props.compact=false]
 */
export default function ModelSelector({ models, selectedModel, onSelect, onRefresh, loadingModels = false, disabled = false, compact = false }) {
  const { t } = useI18n();
  const [showPaid, setShowPaid] = useState(false);

  const freeModels = models.filter(m => m.is_free);
  const paidModels = models.filter(m => !m.is_free);

  return (
    <div className={`model-selector${compact ? ' model-selector--compact' : ''}`}>
      <select
        className="model-select"
        value={selectedModel}
        onChange={(e) => !disabled && onSelect(e.target.value)}
        disabled={disabled || loadingModels}
        aria-label={t('modelSelectorAriaLabel')}
      >
        {loadingModels && (
          <option value="">{t('modelLoading')}</option>
        )}
        {!loadingModels && freeModels.length === 0 && paidModels.length === 0 && (
          <option value="">{t('modelLoadError')}</option>
        )}
        {freeModels.length > 0 && (
          <optgroup label={t('modelFreeGroup')}>
            {freeModels.map((model) => (
              <option key={model.id} value={model.id}>
                {model.name}
              </option>
            ))}
          </optgroup>
        )}
        {showPaid && paidModels.length > 0 && (
          <optgroup label={t('modelPaidGroup')}>
            {paidModels.map((model) => (
              <option key={model.id} value={model.id}>
                {model.name}
              </option>
            ))}
          </optgroup>
        )}
      </select>
      {!compact && paidModels.length > 0 && (
        <label className="model-show-paid-label" title={t('modelShowPaid')}>
          <input
            type="checkbox"
            checked={showPaid}
            onChange={(e) => setShowPaid(e.target.checked)}
            disabled={disabled}
          />
          <span>{t('modelShowPaid')}</span>
        </label>
      )}
      <button
        type="button"
        className="model-refresh-btn"
        onClick={onRefresh}
        disabled={disabled || loadingModels}
        title={t('modelRefreshTooltip')}
        aria-label={t('modelRefreshBtn')}
      >
        {loadingModels ? (
          <Loader2 size={14} strokeWidth={1.6} className="spin" />
        ) : (
          <RefreshCw size={14} strokeWidth={1.6} />
        )}
      </button>
    </div>
  );
}