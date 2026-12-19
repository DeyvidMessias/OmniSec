/**
 * ContextView - View/edit the fixed context file.
 * Extracted from ChatInterface into a standalone view.
 */

import React, { useState, useEffect, useRef } from 'react';
import { useI18n } from '../hooks/useI18n.js';
import { FileText, Edit3, Save, X, RefreshCw, CheckCircle, AlertCircle } from 'lucide-react';

export default function ContextView({ context, loadingContext, refreshContext }) {
  const { t } = useI18n();
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState('');
  const [saveStatus, setSaveStatus] = useState(null); // null | 'saving' | 'saved' | 'error'
  const [saveError, setSaveError] = useState('');
  const textareaRef = useRef(null);

  useEffect(() => {
    if (!editing) setEditValue(context || '');
  }, [context, editing]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 300)}px`;
    }
  }, [editValue]);

  const handleSave = async () => {
    setSaveStatus('saving');
    setSaveError('');
    try {
      const { saveContext } = await import('../services/tauri-api.js');
      await saveContext(editValue);
      await refreshContext();
      setEditing(false);
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus(null), 2000);
    } catch (err) {
      setSaveStatus('error');
      setSaveError(err?.message || String(err));
    }
  };

  const handleCancel = () => {
    setEditValue(context || '');
    setEditing(false);
    setSaveStatus(null);
  };

  return (
    <div className="context-view">
      <div className="view-header">
        <FileText size={16} strokeWidth={1.6} />
        <h2>{t('contextTitle')}</h2>
      </div>

      <div className="context-body">
        {!editing ? (
          <div className="context-display">
            {loadingContext ? (
              <div className="context-loading">{t('contextLoading')}</div>
            ) : (
              <pre>{context || t('contextEmpty')}</pre>
            )}
          </div>
        ) : (
          <div className="context-editor">
            <textarea
              ref={textareaRef}
              className="context-textarea"
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              placeholder={t('contextEditPlaceholder')}
              disabled={saveStatus === 'saving'}
            />
          </div>
        )}

        <div className="context-actions">
          {!editing ? (
            <>
              <button className="btn btn-secondary" onClick={refreshContext} disabled={loadingContext}>
                <RefreshCw size={14} strokeWidth={1.6} className={loadingContext ? 'spin' : ''} />
                {loadingContext ? t('contextRefreshing') : t('contextRefresh')}
              </button>
              <button className="btn btn-primary" onClick={() => setEditing(true)}>
                <Edit3 size={14} strokeWidth={1.6} />
                {t('contextEdit')}
              </button>
            </>
          ) : (
            <>
              <button className="btn btn-primary" onClick={handleSave} disabled={saveStatus === 'saving'}>
                <Save size={14} strokeWidth={1.6} />
                {saveStatus === 'saving' ? t('contextSaving') : t('contextSave')}
              </button>
              <button className="btn btn-secondary" onClick={handleCancel} disabled={saveStatus === 'saving'}>
                <X size={14} strokeWidth={1.6} />
                {t('contextCancel')}
              </button>
            </>
          )}
          {saveStatus === 'saved' && (
            <span className="context-status success">
              <CheckCircle size={14} strokeWidth={1.6} /> {t('contextSaved')}
            </span>
          )}
          {saveStatus === 'error' && (
            <span className="context-status error">
              <AlertCircle size={14} strokeWidth={1.6} /> {t('contextSaveError')}: {saveError}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}