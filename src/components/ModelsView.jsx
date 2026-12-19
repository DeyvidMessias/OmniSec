/**
 * ModelsView - Read-only list of available free and paid models.
 */

import React from 'react';
import { useI18n } from '../hooks/useI18n.js';
import { Boxes, RefreshCw, WifiOff, Cpu } from 'lucide-react';

export default function ModelsView({ models, loadingModels, onRefresh, modelsError }) {
  const { t } = useI18n();

  const freeModels = models.filter((m) => m.is_free);
  const paidModels = models.filter((m) => !m.is_free);

  return (
    <div className="models-view">
      <div className="view-header">
        <Boxes size={16} strokeWidth={1.6} />
        <h2>{t('navModels')}</h2>
        <button
          className="btn btn-icon"
          onClick={onRefresh}
          disabled={loadingModels}
          title={t('modelRefreshTooltip')}
        >
          <RefreshCw size={14} strokeWidth={1.6} className={loadingModels ? 'spin' : ''} />
        </button>
      </div>

      {modelsError && (
        <div className="models-error">
          <WifiOff size={14} strokeWidth={1.6} />
          <span>{t('errorPrefix')}{modelsError?.message || modelsError}</span>
        </div>
      )}

      <div className="models-lists">
        {/* Free models */}
        <section className="models-group">
          <div className="models-group-header">
            <Cpu size={14} strokeWidth={1.6} />
            <h3>{t('modelFreeGroup')}</h3>
            <span className="models-count">{freeModels.length}</span>
          </div>
          {freeModels.length === 0 ? (
            <p className="models-empty">{loadingModels ? t('modelLoading') : t('modelLoadError')}</p>
          ) : (
            <ul className="models-list">
              {freeModels.map((m) => (
                <li key={m.id} className="models-list-item">
                  <span className="models-item-name">{m.name}</span>
                  <code className="models-item-id">{m.id}</code>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Paid models */}
        <section className="models-group">
          <div className="models-group-header">
            <Cpu size={14} strokeWidth={1.6} />
            <h3>{t('modelPaidGroup')}</h3>
            <span className="models-count">{paidModels.length}</span>
          </div>
          {paidModels.length === 0 ? (
            <p className="models-empty">{t('modelLoadError')}</p>
          ) : (
            <ul className="models-list">
              {paidModels.map((m) => (
                <li key={m.id} className="models-list-item">
                  <span className="models-item-name">{m.name}</span>
                  <code className="models-item-id">{m.id}</code>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}