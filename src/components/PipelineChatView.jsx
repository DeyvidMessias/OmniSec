/**
 * PipelineChatView - Displays pipeline execution results as a dedicated chat log.
 *
 * Each run shows the user's goal as a muted card followed by the
 * step-by-step output from orchestrator, worker, and verifier nodes.
 */

import React from 'react';
import { useI18n } from '../hooks/useI18n.js';
import {
  MessagesSquare,
  Trash2,
  Target,
  Cog,
  CircleCheck,
  User,
} from 'lucide-react';

/**
 * @param {Object} props
 * @param {Array} props.pipelineRuns - Array of run objects:
 *   { goal: string, concludedAt: number, steps: Array<{ id, role, model_used, output, status }>, conclusion: string }
 * @param {Function} props.onClearPipelineHistory - Callback to clear all runs
 */
export default function PipelineChatView({ pipelineRuns = [], onClearPipelineHistory }) {
  const { t } = useI18n();

  const roleIcon = (role) => {
    switch (role) {
      case 'orchestrator': return <Target size={14} strokeWidth={1.6} />;
      case 'worker':       return <Cog size={14} strokeWidth={1.6} />;
      case 'verifier':     return <CircleCheck size={14} strokeWidth={1.6} />;
      default:             return null;
    }
  };

  return (
    <div className="pipeline-chat-view">
      {/* Header */}
      <div className="view-header">
        <MessagesSquare size={16} strokeWidth={1.6} />
        <h2>{t('navPipelineChat')}</h2>
        {pipelineRuns.length > 0 && (
          <button
            className="btn btn-icon pipeline-chat-clear"
            onClick={onClearPipelineHistory}
            title={t('pipelineChatClear')}
          >
            <Trash2 size={14} strokeWidth={1.6} />
          </button>
        )}
      </div>

      {/* Runs */}
      <div className="pipeline-chat-runs">
        {pipelineRuns.length === 0 ? (
          <div className="pipeline-chat-empty">
            <MessagesSquare size={40} strokeWidth={1.2} className="pipeline-chat-empty-icon" />
            <p>{t('pipelineChatEmpty')}</p>
            <p className="pipeline-chat-hint">{t('pipelineChatHint')}</p>
          </div>
        ) : (
          pipelineRuns.map((run, runIdx) => (
            <div key={run.concludedAt || runIdx} className="pipeline-chat-run">
              {/* User goal card */}
              <div className="pipeline-chat-message user">
                <div className="pipeline-chat-msg-header">
                  <User size={12} strokeWidth={1.6} />
                  <span>{t('pipelineChatUserGoal')}</span>
                </div>
                <div className="pipeline-chat-msg-body">{run.goal}</div>
              </div>

              {/* Step cards */}
              {run.steps.map((step, stepIdx) => {
                const statusClass = step.status === 'success'
                  ? 'success'
                  : step.status === 'failed'
                    ? 'failed'
                    : 'stopped';

                return (
                  <div
                    key={`${step.id}-${stepIdx}`}
                    className={`pipeline-chat-message step step--${statusClass}`}
                  >
                    <div className="pipeline-chat-msg-header">
                      {roleIcon(step.role)}
                      <span className="pipeline-chat-step-role">
                        {step.id || step.role}
                      </span>
                      <span className={`pipeline-chat-step-badge badge--${statusClass}`}>
                        {step.status}
                      </span>
                    </div>

                    {step.model_used && (
                      <div className="pipeline-chat-step-meta">
                        {t('pipelineChatModelUsed')}: <code>{step.model_used}</code>
                      </div>
                    )}

                    {step.output && (
                      <pre className="pipeline-chat-step-output">{step.output}</pre>
                    )}

                    {step.error && (
                      <div className="pipeline-chat-step-error">{step.error}</div>
                    )}
                  </div>
                );
              })}

              {/* Conclusion line */}
              <div className={`pipeline-chat-conclusion conclusion--${run.conclusion === 'success' ? 'success' : 'error'}`}>
                {run.conclusion === 'success' ? t('pipelineConclusionSuccess') : t('pipelineConclusionError')}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}