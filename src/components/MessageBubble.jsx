/**
 * MessageBubble - Componente para exibir uma mensagem do chat
 * 
 * Suporta mensagens de usuário e assistant com formatação básica.
 */

import React from 'react';
import { useI18n } from '../hooks/useI18n.js';
import '../styles/MessageBubble.css';

/**
 * @param {Object} props
 * @param {Object} props.message - { role: 'user'|'assistant', content: string, timestamp: number }
 * @param {boolean} [props.isStreaming] - Se está recebendo streaming
 */
export default function MessageBubble({ message, isStreaming = false }) {
  const { t } = useI18n();
  const { role, content, timestamp } = message;
  const isUser = role === 'user';
  
  const formatTime = (ts) => {
    const date = new Date(ts);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className={`message-bubble ${isUser ? 'user' : 'assistant'} ${isStreaming ? 'streaming' : ''}`}>
      <div className="message-header">
        <span className="message-role">{isUser ? t('roleUser') : t('roleAssistant')}</span>
        <span className="message-time">{formatTime(timestamp)}</span>
      </div>
      <div className="message-content">
        {content.split('\n').map((line, i) => (
          <React.Fragment key={i}>
            {line}
            {i < content.split('\n').length - 1 && <br />}
          </React.Fragment>
        ))}
        {isStreaming && <span className="cursor">▌</span>}
      </div>
    </div>
  );
}