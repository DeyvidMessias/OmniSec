/**
 * SettingsPanel - Painel de configurações do app
 */

import React, { useState, useEffect } from 'react';
import '../styles/SettingsPanel.css';
import { loadSettings, saveSettings } from '../services/storage.js';
import { DEFAULT_MODEL } from '../services/openrouter.js';
import { useI18n } from '../hooks/useI18n.js';

/**
 * @param {Object} props
 * @param {boolean} props.isOpen
 * @param {Function} props.onClose
 * @param {string} props.currentModel
 * @param {Function} props.onModelChange
 * @param {Array} [props.models] - Catálogo de modelos (opcional)
 */
export default function SettingsPanel({ isOpen, onClose, currentModel, onModelChange, models = [] }) {
  const { t, locale, setLocale, availableLocales } = useI18n();
  const [settings, setSettings] = useState({
    theme: 'system',
    autoSave: true,
    fontSize: 14,
  });
  const [localModel, setLocalModel] = useState(currentModel);

  useEffect(() => {
    const saved = loadSettings();
    setSettings(saved);
    setLocalModel(saved.default_model || currentModel);
  }, [currentModel]);

  const handleChange = (key, value) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    saveSettings(newSettings);
  };

  const handleModelChange = (modelId) => {
    setLocalModel(modelId);
    handleChange('default_model', modelId);
    if (onModelChange) onModelChange(modelId);
  };

  if (!isOpen) return null;

  return (
    <div className="settings-overlay" onClick={onClose}>
      <div className="settings-panel" onClick={(e) => e.stopPropagation()}>
        <div className="settings-header">
          <h2>{t('settingsTitle')}</h2>
          <button className="close-btn" onClick={onClose} aria-label="Fechar">✕</button>
        </div>
        
        <div className="settings-section">
          <h3>{t('settingsModelSection')}</h3>
          <select
            className="setting-select"
            value={localModel}
            onChange={(e) => handleModelChange(e.target.value)}
          >
            {models.map((model) => (
              <option key={model.id} value={model.id}>
                {model.name} {model.id === DEFAULT_MODEL && '(padrão)'}
              </option>
            ))}
          </select>
        </div>

        <div className="settings-section">
          <h3>{t('settingsAppearanceSection')}</h3>
          <label className="setting-item">
            <select
              value={settings.theme}
              onChange={(e) => handleChange('theme', e.target.value)}
            >
              <option value="system">{t('settingsThemeSystem')}</option>
              <option value="light">{t('settingsThemeLight')}</option>
              <option value="dark">{t('settingsThemeDark')}</option>
            </select>
            <span>{t('settingsThemeLabel')}</span>
          </label>
          
          <label className="setting-item">
            <input
              type="range"
              min="12"
              max="20"
              value={settings.fontSize}
              onChange={(e) => handleChange('fontSize', Number(e.target.value))}
            />
            <span>{t('settingsFontSize')}{settings.fontSize}px</span>
          </label>
        </div>

        <div className="settings-section">
          <h3>{t('settingsBehaviorSection')}</h3>
          <label className="setting-item checkbox">
            <input
              type="checkbox"
              checked={settings.autoSave}
              onChange={(e) => handleChange('autoSave', e.target.checked)}
            />
            <span>{t('settingsAutoSave')}</span>
          </label>
        </div>

        <div className="settings-section">
          <h3>{t('settingsLanguageSection')}</h3>
          <label className="setting-item">
            <select
              value={locale}
              onChange={(e) => setLocale(e.target.value)}
              className="setting-select"
            >
              {availableLocales.map((l) => (
                <option key={l.code} value={l.code}>{l.label}</option>
              ))}
            </select>
            <span>{t('settingsLanguageLabel')}</span>
          </label>
        </div>

        <div className="settings-actions">
          <button className="btn btn-secondary" onClick={onClose}>{t('settingsClose')}</button>
        </div>
      </div>
    </div>
  );
}