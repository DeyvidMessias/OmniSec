/**
 * Topbar - Active-view breadcrumb + compact ModelSelector
 */

import React from 'react';
import { useI18n } from '../../hooks/useI18n.js';
import { NAV_ITEMS } from '../../config/navigation.js';
import ModelSelector from '../ModelSelector.jsx';

export default function Topbar({
  activeView,
  models,
  selectedModel,
  onModelSelect,
  onRefreshModels,
  loadingModels,
}) {
  const { t } = useI18n();
  const currentItem = NAV_ITEMS.find((i) => i.id === activeView);

  return (
    <header className="topbar">
      <div className="topbar-left">
        <span className="topbar-breadcrumb">
          <span className="topbar-breadcrumb-base">OmniSec</span>
          {currentItem && (
            <>
              <span className="topbar-breadcrumb-sep">/</span>
              <span className="topbar-breadcrumb-current">
                {t(currentItem.labelKey)}
              </span>
            </>
          )}
        </span>
      </div>

      <div className="topbar-right">
        <ModelSelector
          models={models}
          selectedModel={selectedModel}
          onSelect={onModelSelect}
          onRefresh={onRefreshModels}
          loadingModels={loadingModels}
          compact
        />
      </div>
    </header>
  );
}