/**
 * PipelinePanel - Pipeline editor, presets, validation and execution.
 * Renders as a full-page view inside the 3-zone shell.
 */

import { useCallback, useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { useI18n } from '../hooks/useI18n.js';
import '../styles/PipelinePanel.css';
import {
  Workflow,
  X,
  Target,
  Cog,
  CircleCheck,
  Check,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';

const PIPELINE_PRESETS = {
  orchestratorWorkerVerifier: {
    name: 'Orchestrator → Worker → Verifier',
    max_retries: 1,
    nodes: [
      {
        id: 'orchestrator',
        role: 'orchestrator',
        model: 'auto:free',
        prompt_template:
          'Break down the user goal into a clear, concise prompt for the worker. Goal: {{user_goal}}',
        next: 'worker',
      },
      {
        id: 'worker',
        role: 'worker',
        model: 'auto:free',
        prompt_template: 'Execute the following task accurately: {{orchestrator_output}}',
        next: 'verifier',
      },
      {
        id: 'verifier',
        role: 'verifier',
        model: 'auto:free',
        prompt_template:
          'Verify the worker output against the original goal. If issues exist, adjust the prompt and request a retry; otherwise approve. Goal: {{user_goal}} | Output: {{worker_output}}',
        on_pass: 'end',
        on_fail: 'adjust_prompt',
        max_retries: 1,
      },
    ],
  },
  draftReview: {
    name: 'Draft → Review',
    max_retries: 1,
    nodes: [
      {
        id: 'drafter',
        role: 'worker',
        model: 'auto:free',
        prompt_template: 'Write a clear draft response for: {{user_goal}}',
        next: 'reviewer',
      },
      {
        id: 'reviewer',
        role: 'verifier',
        model: 'auto:free',
        prompt_template:
          'Review the draft for accuracy, clarity, and completeness. Draft: {{drafter_output}}',
        on_pass: 'end',
        on_fail: 'adjust_prompt',
        max_retries: 1,
      },
    ],
  },
  singleFreeModel: {
    name: 'Single Free Model',
    max_retries: 0,
    nodes: [
      {
        id: 'single',
        role: 'worker',
        model: 'auto:free',
        prompt_template: '{{user_goal}}',
        next: 'end',
      },
    ],
  },
};

const VALID_ROLES = ['orchestrator', 'worker', 'verifier'];
const VALID_ON_FAIL = ['adjust_prompt', 'retry', 'stop'];

export default function PipelinePanel({ isOpen = true, onClose, t: _t, contexto = null, models = [], onRefreshModels = null, onPipelineComplete }) {
  const { t } = useI18n();
  const [pipelineJson, setPipelineJson] = useState(() =>
    JSON.stringify(PIPELINE_PRESETS.orchestratorWorkerVerifier, null, 2)
  );
  const [validationStatus, setValidationStatus] = useState(null); // 'valid' | 'error' | null
  const [validationMessage, setValidationMessage] = useState('');
  const [userGoal, setUserGoal] = useState('');
  const [executing, setExecuting] = useState(false);
  const [executionResult, setExecutionResult] = useState(null); // PipelineExecutionResult | null
  const [executionError, setExecutionError] = useState(null);
  const [currentStep, setCurrentStep] = useState(0); // 0=pending, 1=orchestrator, 2=worker, 3=verifier

  const handlePresetLoad = useCallback((presetKey) => {
    const preset = PIPELINE_PRESETS[presetKey];
    if (!preset) return;
    setPipelineJson(JSON.stringify(preset, null, 2));
    setValidationStatus(null);
    setValidationMessage('');
  }, []);

  const handleJsonChange = useCallback((e) => {
    setPipelineJson(e.target.value);
    setValidationStatus(null);
    setValidationMessage('');
  }, []);

  const handleValidate = useCallback(() => {
    try {
      const parsed = JSON.parse(pipelineJson);

      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error(t('pipelineValidationInvalidRoot'));
      }
      if (!parsed.name || typeof parsed.name !== 'string') {
        throw new Error(t('pipelineValidationMissingName'));
      }
      if (typeof parsed.max_retries !== 'number' || parsed.max_retries < 0) {
        throw new Error(t('pipelineValidationInvalidMaxRetries'));
      }
      if (!Array.isArray(parsed.nodes) || parsed.nodes.length === 0) {
        throw new Error(t('pipelineValidationMissingNodes'));
      }

      parsed.nodes.forEach((node, index) => {
        const position = index + 1;
        if (!node || typeof node !== 'object') {
          throw new Error(`${t('pipelineValidationNodeInvalid')} (#${position})`);
        }
        if (!node.id || typeof node.id !== 'string') {
          throw new Error(`${t('pipelineValidationNodeMissingId')} (#${position})`);
        }
        if (!node.role || !VALID_ROLES.includes(node.role)) {
          throw new Error(`${t('pipelineValidationNodeInvalidRole')} (#${position})`);
        }
        if (!node.model || typeof node.model !== 'string') {
          throw new Error(`${t('pipelineValidationNodeMissingModel')} (#${position})`);
        }
        if (!node.prompt_template || typeof node.prompt_template !== 'string') {
          throw new Error(`${t('pipelineValidationNodeMissingPrompt')} (#${position})`);
        }
        if (node.on_fail && !VALID_ON_FAIL.includes(node.on_fail)) {
          throw new Error(`${t('pipelineValidationNodeInvalidOnFail')} (#${position})`);
        }
      });

      setValidationStatus('valid');
      setValidationMessage(t('pipelineValidationSuccess'));
    } catch (err) {
      setValidationStatus('error');
      setValidationMessage(err?.message || String(err));
    }
  }, [pipelineJson, t]);

  const handleExecute = useCallback(async () => {
    if (!userGoal.trim()) return;
    setExecuting(true);
    setExecutionResult(null);
    setExecutionError(null);

    try {
      const result = await invoke('execute_pipeline', {
        pipelineJson,
        userInput: userGoal.trim(),
        contexto: contexto,
      });
      setExecutionResult(result);
      onPipelineComplete?.(userGoal.trim(), result);
    } catch (err) {
      setExecutionError(err?.message || String(err));
    } finally {
      setExecuting(false);
    }
  }, [pipelineJson, userGoal, contexto]);

  if (!isOpen) return null;

  return (
    <div className="pipeline-panel">
      <div className="view-header">
        <Workflow size={16} strokeWidth={1.6} />
        <h2>{t('pipelineTitle')}</h2>
      </div>

      <section className="pipeline-guide">
        <h4>{t('pipelineGuideTitle')}</h4>
        <div className="pipeline-roles">
          <div className="pipeline-role">
            <strong><Target size={14} strokeWidth={1.6} /> {t('pipelineRoleOrchestratorTitle')}</strong>
            <p>{t('pipelineGuideOrchestrator')}</p>
          </div>
          <div className="pipeline-role">
            <strong><Cog size={14} strokeWidth={1.6} /> {t('pipelineRoleWorkerTitle')}</strong>
            <p>{t('pipelineGuideWorker')}</p>
          </div>
          <div className="pipeline-role">
            <strong><CircleCheck size={14} strokeWidth={1.6} /> {t('pipelineRoleVerifierTitle')}</strong>
            <p>{t('pipelineGuideVerifier')}</p>
          </div>
        </div>
        <p className="pipeline-retry-note">{t('pipelineGuideRetryNote')}</p>
      </section>

      <section className="pipeline-stepper">
        <div className={`stepper-step${currentStep >= 1 ? ' active' : ''}${currentStep > 1 ? ' done' : ''}`}>
          <span className="stepper-circle">1</span>
          <span className="stepper-label">{t('pipelineRoleOrchestratorTitle')}</span>
        </div>
        <div className={`stepper-connector${currentStep > 1 ? ' done' : ''}`} />
        <div className={`stepper-step${currentStep >= 2 ? ' active' : ''}${currentStep > 2 ? ' done' : ''}`}>
          <span className="stepper-circle">2</span>
          <span className="stepper-label">{t('pipelineRoleWorkerTitle')}</span>
        </div>
        <div className={`stepper-connector${currentStep > 2 ? ' done' : ''}`} />
        <div className={`stepper-step${currentStep >= 3 ? ' active' : ''}${currentStep > 3 ? ' done' : ''}`}>
          <span className="stepper-circle">3</span>
          <span className="stepper-label">{t('pipelineRoleVerifierTitle')}</span>
        </div>
      </section>

      <section className="pipeline-presets">
        <label>{t('pipelinePresetsLabel')}</label>
        <div className="pipeline-preset-buttons">
          <button
            type="button"
            className="preset-btn"
            onClick={() => handlePresetLoad('orchestratorWorkerVerifier')}
            title={t('pipelinePreset1Tooltip')}
          >
            {t('pipelinePreset1')}
          </button>
          <button
            type="button"
            className="preset-btn"
            onClick={() => handlePresetLoad('draftReview')}
            title={t('pipelinePreset2Tooltip')}
          >
            {t('pipelinePreset2')}
          </button>
          <button
            type="button"
            className="preset-btn"
            onClick={() => handlePresetLoad('singleFreeModel')}
            title={t('pipelinePreset3Tooltip')}
          >
            {t('pipelinePreset3')}
          </button>
        </div>
      </section>

      {models.length > 0 && (
        <section className="pipeline-model-selects">
          <label>{t('pipelineModelQuickSelect')}</label>
          {(() => {
            try {
              const parsed = JSON.parse(pipelineJson);
              if (!parsed.nodes) return null;
              const freeModels = models.filter(m => m.is_free);
              return parsed.nodes.map((node, idx) => (
                <div key={node.id || idx} className="pipeline-node-model-select">
                  <span className="pipeline-node-label">{node.id || `${t('pipelineNode')} ${idx + 1}`}</span>
                  <select
                    value={node.model || 'auto:free'}
                    onChange={(e) => {
                      const newVal = e.target.value;
                      try {
                        const p = JSON.parse(pipelineJson);
                        if (p.nodes[idx]) {
                          p.nodes[idx].model = newVal;
                          setPipelineJson(JSON.stringify(p, null, 2));
                        }
                      } catch (_) {}
                    }}
                    disabled={executing}
                  >
                    <option value="auto:free">{t('pipelineModelAutoFree')}</option>
                    {freeModels.map(m => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>
                </div>
              ));
            } catch (_) {
              return null;
            }
          })()}
          {onRefreshModels && (
            <button type="button" className="model-refresh-btn-small" onClick={onRefreshModels} title={t('modelRefreshTooltip')}>
              <RefreshCw size={14} strokeWidth={1.6} />
            </button>
          )}
        </section>
      )}

      <section className="pipeline-editor">
        <label htmlFor="pipeline-json-textarea">{t('pipelineEditorLabel')}</label>
        <textarea
          id="pipeline-json-textarea"
          className="pipeline-textarea"
          value={pipelineJson}
          onChange={handleJsonChange}
          placeholder={t('pipelineEditorPlaceholder')}
          spellCheck={false}
        />
      </section>

      <div className="pipeline-actions">
        <button
          type="button"
          className="validate-btn"
          onClick={handleValidate}
          disabled={!pipelineJson.trim()}
        >
          {t('pipelineValidateBtn')}
        </button>

        {validationStatus === 'valid' && (
          <span className="pipeline-valid-badge"><Check size={14} strokeWidth={1.6} /> {validationMessage}</span>
        )}
        {validationStatus === 'error' && (
          <span className="pipeline-error-badge"><AlertCircle size={14} strokeWidth={1.6} /> {validationMessage}</span>
        )}
      </div>

      <section className="pipeline-execution">
        <label htmlFor="pipeline-user-goal">{t('pipelineUserGoal')}</label>
        <input
          id="pipeline-user-goal"
          type="text"
          className="pipeline-goal-input"
          value={userGoal}
          onChange={(e) => setUserGoal(e.target.value)}
          placeholder={t('pipelineUserGoalPlaceholder')}
          disabled={executing}
        />
        <button
          type="button"
          className="execute-btn"
          onClick={handleExecute}
          disabled={executing || !userGoal.trim()}
        >
          {executing ? t('pipelineExecuting') : t('pipelineExecuteBtn')}
        </button>
      </section>

      {executionResult && executionResult.steps.length > 0 && (
        <section className="pipeline-results">
          <h4>{t('pipelineResultLabel')}</h4>
          {executionResult.steps.map((step) => (
            <div key={step.id} className={`pipeline-step pipeline-step--${step.status}`}>
              <div className="pipeline-step-header">
                <strong>{step.id}</strong>
                <span className="pipeline-step-status">
                  {t('pipelineStepStatus')}: {step.status}
                </span>
              </div>
              {step.model_used && (
                <div className="pipeline-step-model">
                  {t('pipelineModelUsed')}: <code>{step.model_used}</code>
                </div>
              )}
              {step.output && <pre className="pipeline-step-output">{step.output}</pre>}
              {step.error && <pre className="pipeline-step-error">{step.error}</pre>}
            </div>
          ))}
          <div className={`pipeline-conclusion pipeline-conclusion--${executionResult.conclusion}`}>
            {t('pipelineConclusion')}: {executionResult.conclusion === 'success'
              ? t('pipelineConclusionSuccess')
              : t('pipelineConclusionError')}
          </div>
        </section>
      )}

      {executionError && (
        <div className="pipeline-execution-error">
          <AlertCircle size={14} strokeWidth={1.6} /> {t('errorPrefix')}{executionError}
        </div>
      )}
    </div>
  );
}