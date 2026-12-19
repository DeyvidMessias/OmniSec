/**
 * ChatInterface - Pure chat view (no header, no overlays).
 * Used as the "chat" tab inside the 3-zone shell.
 */

import React, { useRef, useEffect } from 'react';
import MessageBubble from './MessageBubble.jsx';
import { useI18n } from '../hooks/useI18n.js';
import '../styles/ChatInterface.css';

import {
  Shield,
  Undo2,
  RotateCw,
  Trash2,
  ArrowUp,
  Loader2,
  X,
} from 'lucide-react';

/**
 * Chat view (tab content for the 3-zone shell)
 */
export default function ChatInterface({
  messages,
  isLoading,
  error,
  send,
  clear,
  undo,
  regenerate,
}) {
  const { t } = useI18n();

  // useOpenRouter hooks are owned by App and passed as props.
  const [inputValue, setInputValue] = React.useState('');
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [inputValue]);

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

  return (
    <div className="chat-view">
      <div className="chat-messages" role="log" aria-live="polite">
        {messages.length === 0 ? (
          <div className="chat-empty">
            <Shield size={48} strokeWidth={1.2} className="chat-empty-icon" />
            <p>{t('welcomeTitle')}</p>
            <p className="chat-empty-hint">{t('welcomeHint')}</p>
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
        <div className="chat-error" role="alert">
          <span>{t('errorPrefix')}{error.message || error}</span>
          <button className="chat-error-close" onClick={() => {}}>
            <X size={14} strokeWidth={1.6} />
          </button>
        </div>
      )}

      <form className="chat-composer" onSubmit={handleSubmit}>
        <div className="chat-composer-inner">
          <textarea
            ref={textareaRef}
            className="chat-input"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isLoading ? t('inputProcessing') : t('inputPlaceholder')}
            disabled={isLoading}
            rows={1}
            aria-label={t('sendAriaLabel')}
          />

          <div className="chat-composer-actions">
            <button
              type="button"
              className="composer-btn"
              onClick={undo}
              disabled={messages.length === 0 || isLoading}
              title={t('undoTitle')}
            >
              <Undo2 size={14} strokeWidth={1.6} />
            </button>
            <button
              type="button"
              className="composer-btn"
              onClick={() => regenerate()}
              disabled={messages.length < 2 || isLoading}
              title={t('regenerateTitle')}
            >
              <RotateCw size={14} strokeWidth={1.6} />
            </button>
            <button
              type="button"
              className="composer-btn composer-btn-danger"
              onClick={clear}
              disabled={messages.length === 0 || isLoading}
              title={t('clearTitle')}
            >
              <Trash2 size={14} strokeWidth={1.6} />
            </button>
            <button
              type="submit"
              className="composer-send"
              disabled={!inputValue.trim() || isLoading}
              aria-label={t('sendAriaLabel')}
            >
              {isLoading ? (
                <Loader2 size={16} strokeWidth={1.6} className="spin" />
              ) : (
                <ArrowUp size={16} strokeWidth={1.6} />
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}