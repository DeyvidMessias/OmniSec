/**
 * ChatInterface - Componente principal da interface de chat
 */

import React, { useRef, useEffect, useState } from 'react';
import MessageBubble from './MessageBubble.jsx';
import ModelSelector from './ModelSelector.jsx';
import SettingsPanel from './SettingsPanel.jsx';
import PipelinePanel from './PipelinePanel.jsx';
import { useChat } from '../hooks/useChat.js';
import { useOpenRouter } from '../hooks/useOpenRouter.js';
import { useI18n } from '../hooks/useI18n.js';
import '../styles/ChatInterface.css';
import '../styles/PipelinePanel.css';

/**
 * Interface principal de chat
 */
export default function ChatInterface() {
  const { t } = useI18n();
  const {
    messages,
    isLoading,
    error,
    currentModel,
    setCurrentModel,
    send,
    clear,
    undo,
    regenerate,
  } = useChat();

  const { models, context, loadingContext, refreshContext, loadingModels, modelsError, refreshModels } = useOpenRouter();
  const [showSettings, setShowSettings] = useState(false);
  const [showContext, setShowContext] = useState(false);
  const [showPipeline, setShowPipeline] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [contextEditValue, setContextEditValue] = useState('');
  const [contextEditing, setContextEditing] = useState(false);
  const [contextSaveStatus, setContextSaveStatus] = useState(null);
  const [contextSaveError, setContextSaveError] = useState('');
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const contextTextareaRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [inputValue]);

  useEffect(() => {
    if (contextTextareaRef.current) {
      contextTextareaRef.current.style.height = 'auto';
      contextTextareaRef.current.style.height = `${Math.min(contextTextareaRef.current.scrollHeight, 300)}px`;
    }
  }, [contextEditValue]);

  useEffect(() => {
    if (!contextEditing) {
      setContextEditValue(context || '');
    }
  }, [context, contextEditing]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const content = inputValue.trim();
    setInputValue('');
    send(content);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleContextSave = async () => {
    setContextSaveStatus('saving');
    setContextSaveError('');
    try {
      const { saveContext } = await import('../services/tauri-api.js');
      await saveContext(contextEditValue);
      await refreshContext();
      setContextEditing(false);
      setContextSaveStatus('saved');
      setTimeout(() => setContextSaveStatus(null), 2000);
    } catch (err) {
      setContextSaveStatus('error');
      setContextSaveError(err?.message || String(err));
      console.error('Erro ao salvar contexto:', err);
    }
  };

  const handleContextCancel = () => {
    setContextEditValue(context || '');
    setContextEditing(false);
    setContextSaveStatus(null);
  };

  return (
    <div className="chat-interface">
      <header className="chat-header">
        <div className="header-left">
          <h1>{t('appTitle')}</h1>
          <ModelSelector
            models={models}
            selectedModel={currentModel}
            onSelect={setCurrentModel}
            onRefresh={refreshModels}
            loadingModels={loadingModels}
            disabled={isLoading}
          />
        </div>
        <div className="header-right">
          <button
            className="icon-btn"
            onClick={() => {
              setShowContext(!showContext);
              if (!showContext) {
                setContextEditing(false);
                setContextSaveStatus(null);
              }
            }}
            title={t('contextTooltip')}
            disabled={loadingContext}
          >
            📄
          </button>
          <button
            className="icon-btn"
            onClick={() => setShowPipeline(!showPipeline)}
            title={t('pipelineTooltip')}
          >
            🔀
          </button>
          <button
            className="icon-btn"
            onClick={() => setShowSettings(true)}
            title={t('settingsTooltip')}
          >
            ⚙️
          </button>
        </div>
      </header>

      {showContext && (
        <div className="context-panel">
          <div className="context-header">
            <span>{t('contextTitle')}</span>
            <button
              className="icon-btn"
              onClick={() => {
                setShowContext(false);
                setContextEditing(false);
                setContextSaveStatus(null);
              }}
            >
              ✕
            </button>
          </div>

          {!contextEditing ? (
            <div className="context-content">
              {loadingContext ? (
                <div className="loading">{t('contextLoading')}</div>
              ) : (
                <pre>{context || t('contextEmpty')}</pre>
              )}
            </div>
          ) : (
            <div className="context-editor">
              <textarea
                ref={contextTextareaRef}
                className="context-textarea"
                value={contextEditValue}
                onChange={(e) => setContextEditValue(e.target.value)}
                placeholder={t('contextEditPlaceholder')}
                disabled={contextSaveStatus === 'saving'}
              />
            </div>
          )}

          <div className="context-actions">
            {!contextEditing ? (
              <>
                <button className="refresh-btn" onClick={refreshContext} disabled={loadingContext}>
                  {loadingContext ? t('contextRefreshing') : t('contextRefresh')}
                </button>
                <button className="edit-btn" onClick={() => setContextEditing(true)}>
                  ✏️ {t('contextEdit')}
                </button>
              </>
            ) : (
              <>
                <button
                  className="save-btn"
                  onClick={handleContextSave}
                  disabled={contextSaveStatus === 'saving'}
                >
                  {contextSaveStatus === 'saving' ? t('contextSaving') : t('contextSave')}
                </button>
                <button
                  className="cancel-btn"
                  onClick={handleContextCancel}
                  disabled={contextSaveStatus === 'saving'}
                >
                  {t('contextCancel')}
                </button>
              </>
            )}
            {contextSaveStatus === 'saved' && (
              <span className="save-success">✓ {t('contextSaved')}</span>
            )}
            {contextSaveStatus === 'error' && (
              <span className="save-error">✗ {t('contextSaveError')}: {contextSaveError}</span>
            )}
          </div>
        </div>
      )}

      {showPipeline && (
        <PipelinePanel onClose={() => setShowPipeline(false)} t={t} contexto={context} models={models} onRefreshModels={refreshModels} />
      )}

      <div className="messages-area" role="log" aria-live="polite">
        {messages.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🛡️</div>
            <p>{t('welcomeTitle')}</p>
            <p className="empty-hint">{t('welcomeHint')}</p>
          </div>
        ) : (
          messages.map((msg, idx) => (
            <MessageBubble
              key={`${msg.timestamp}-${idx}`}
              message={msg}
              isStreaming={isLoading && idx === messages.length - 1 && msg.role === 'assistant'}
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {error && (
        <div className="error-toast" role="alert">
          <span>{t('errorPrefix')}{error.message || error}</span>
          <button onClick={() => {}}>✕</button>
        </div>
      )}

      <form className="input-area" onSubmit={handleSubmit}>
        <div className="input-wrapper">
          <textarea
            ref={textareaRef}
            className="message-input"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isLoading ? t('inputProcessing') : t('inputPlaceholder')}
            disabled={isLoading}
            rows={1}
            aria-label={t('sendAriaLabel')}
          />
        </div>
        <div className="input-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={undo}
            disabled={messages.length === 0 || isLoading}
            title={t('undoTitle')}
          >
            ↶
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => regenerate()}
            disabled={messages.length < 2 || isLoading}
            title={t('regenerateTitle')}
          >
            ↻
          </button>
          <button
            type="button"
            className="icon-btn danger"
            onClick={clear}
            disabled={messages.length === 0 || isLoading}
            title={t('clearTitle')}
          >
            🗑️
          </button>
          <button
            type="submit"
            className="send-btn"
            disabled={!inputValue.trim() || isLoading}
            aria-label={t('sendAriaLabel')}
          >
            {isLoading ? '⏳' : '➤'}
          </button>
        </div>
      </form>

      <SettingsPanel
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        currentModel={currentModel}
        onModelChange={setCurrentModel}
        models={models}
      />
    </div>
  );
}