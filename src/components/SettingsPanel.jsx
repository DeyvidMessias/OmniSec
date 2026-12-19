/**
 * SettingsPanel - Settings page for the 3-zone shell.
 * Renders inline (not a modal overlay).
 */

import React, { useState, useEffect } from 'react';
import '../styles/SettingsPanel.css';
import { loadSettings, saveSettings } from '../services/storage.js';
import { DEFAULT_MODEL } from '../services/openrouter.js';
import { useI18n } from '../hooks/useI18n.js';
import { Settings, Monitor, Sun, Moon, Type, Save, Globe, X } from 'lucide-react';

/**
 * @param {Object} props
 * @param {string} props.currentModel
 * @param {Function} props.onModelChange
 * @param {Array} [props.models]
 */
export default function SettingsPanel({ currentModel, onModelChange, models = [] }) {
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

  const themeIcons = { system: Monitor, light: Sun, dark: Moon };
  const ThemeIcon = themeIcons[settings.theme] || Monitor;

  return (
    <div className="settings-page">
      <div className="view-header">
        <Settings size={16} strokeWidth={1.6} />
        <h2>{t('settingsTitle')}</h2>
      </div>

      <div className="settings-body">
        {/* Model */}
        <section className="settings-section">
          <h3>{t('settingsModelSection')}</h3>
          <div className="setting-row">
            <select
              className="setting-select"
              value={localModel}
              onChange={(e) => handleModelChange(e.target.value)}
            >
              {models.map((model) => (
                <option key={model.id} value={model.id}>
                  {model.name} {model.id === DEFAULT_MODEL ? `(${t('settingsDefaultTag')})` : ''}
                </option>
              ))}
            </select>
          </div>
        </section>

        {/* Appearance */}
        <section className="settings-section">
          <h3><Monitor size={13} strokeWidth={1.6} /> {t('settingsAppearanceSection')}</h3>
          <div className="setting-row">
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
          </div>
          <div className="setting-row">
            <label className="setting-item">
              <Type size={14} strokeWidth={1.6} />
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
        </section>

        {/* Behavior */}
        <section className="settings-section">
          <h3><Save size={13} strokeWidth={1.6} /> {t('settingsBehaviorSection')}</h3>
          <div className="setting-row">
            <label className="setting-item checkbox">
              <input
                type="checkbox"
                checked={settings.autoSave}
                onChange={(e) => handleChange('autoSave', e.target.checked)}
              />
              <span>{t('settingsAutoSave')}</span>
            </label>
          </div>
        </section>

        {/* Language */}
        <section className="settings-section">
          <h3><Globe size={13} strokeWidth={1.6} /> {t('settingsLanguageSection')}</h3>
          <div className="setting-row">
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
        </section>
      </div>
    </div>
  );
}