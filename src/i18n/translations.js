/**
 * i18n Translations - Sistema de internacionalização leve
 * 
 * Suporta PT-BR e EN-US. Adicione novas chaves aqui e use o hook useI18n.
 */

export const LOCALES = {
  PT_BR: 'pt-BR',
  EN_US: 'en-US',
};

export const DEFAULT_LOCALE = LOCALES.PT_BR;

export const translations = {
  [LOCALES.PT_BR]: {
    // Header
    appTitle: 'OmniSec',
    contextTooltip: 'Contexto do projeto',
    settingsTooltip: 'Configurações',

    // Navigation
    navSectionCore: 'Principal',
    navSectionWorkspace: 'Espaço',
    navChat: 'Chat',
    navPipeline: 'Pipeline',
    navPipelineChat: 'Chat do Pipeline',
    navContext: 'Contexto Fixo',
    navModels: 'Modelos',
    navSettings: 'Configurações',

    // Models View
    modelsViewTitle: 'Modelos',
    
    // Context Panel
    contextTitle: 'Contexto do Projeto (contexto.txt)',
    contextLoading: 'Carregando...',
    contextEmpty: 'Arquivo contexto.txt não encontrado ou vazio',
    contextRefresh: 'Atualizar',
    contextRefreshing: 'Atualizando...',
    contextSave: 'Salvar',
    contextSaving: 'Salvando...',
    contextSaved: 'Salvo com sucesso!',
    contextSaveError: 'Erro ao salvar: ',
    contextEditPlaceholder: 'Edite o contexto do projeto aqui...',
    contextEdit: 'Editar',
    contextCancel: 'Cancelar',
    
    // Settings Panel
    settingsTitle: 'Configurações',
    settingsClose: 'Fechar',
    settingsDefaultTag: 'padrão',
    settingsModelSection: 'Modelo Padrão',
    settingsAppearanceSection: 'Aparência',
    settingsBehaviorSection: 'Comportamento',
    settingsLanguageSection: 'Idioma',
    settingsThemeLabel: 'Tema',
    settingsThemeSystem: 'Sistema',
    settingsThemeLight: 'Claro',
    settingsThemeDark: 'Escuro',
    settingsFontSize: 'Tamanho da fonte: ',
    settingsAutoSave: 'Salvar histórico automaticamente',
    settingsLanguageLabel: 'Idioma da interface e respostas',
    settingsLanguagePtBR: 'Português (BR)',
    settingsLanguageEnUS: 'English (US)',
    
    // Chat Interface
    welcomeTitle: 'Bem-vindo ao OmniSec',
    welcomeHint: 'Digite uma mensagem para começar',
    inputPlaceholder: 'Digite sua mensagem... (Shift+Enter para nova linha)',
    inputProcessing: 'Processando...',
    sendAriaLabel: 'Enviar',
    undoTitle: 'Desfazer',
    regenerateTitle: 'Regenerar',
    clearTitle: 'Limpar chat',

    // Pipeline Panel
    pipelineTooltip: 'Pipeline de agentes',
    pipelineTitle: 'Pipeline de Agentes',
    pipelineClose: 'Fechar',
    pipelineGuideTitle: 'Como funciona',
    pipelineRoleOrchestratorTitle: 'Orquestrador',
    pipelineRoleWorkerTitle: 'Executor',
    pipelineRoleVerifierTitle: 'Verificador',
    pipelineGuideOrchestrator: 'Divide o objetivo do usuário em um prompt claro e objetivo para o executor.',
    pipelineGuideWorker: 'Executa a tarefa com precisão a partir do prompt recebido.',
    pipelineGuideVerifier: 'Confere o resultado com o objetivo original e aprova ou solicita nova tentativa.',
    pipelineGuideRetryNote: 'Se a verificação falhar, o prompt é ajustado e o fluxo é repetido até o limite de tentativas (max_retries).',
    pipelinePresetsLabel: 'Presets',
    pipelinePreset1: 'Orquestrador → Executor → Verificador',
    pipelinePreset1Tooltip: 'Fluxo completo com três etapas e verificação final',
    pipelinePreset2: 'Rascunho → Revisão',
    pipelinePreset2Tooltip: 'Gera um rascunho e o revisa em seguida',
    pipelinePreset3: 'Modelo gratuito único',
    pipelinePreset3Tooltip: 'Uma única etapa usando um modelo gratuito',
    pipelineEditorLabel: 'Definição do pipeline (JSON)',
    pipelineEditorPlaceholder: 'Cole ou edite a definição JSON do pipeline aqui...',
    pipelineValidateBtn: 'Validar',
    pipelineValidationSuccess: 'Pipeline válido!',
    pipelineValidationInvalidRoot: 'O JSON raiz deve ser um objeto',
    pipelineValidationMissingName: 'Campo "name" ausente ou inválido',
    pipelineValidationInvalidMaxRetries: 'Campo "max_retries" deve ser um número maior ou igual a 0',
    pipelineValidationMissingNodes: 'Campo "nodes" deve ser uma lista com ao menos um nó',
    pipelineValidationNodeInvalid: 'Nó inválido',
    pipelineValidationNodeMissingId: 'Nó sem "id" válido',
    pipelineValidationNodeInvalidRole: 'Nó com "role" inválido (use orchestrator, worker ou verifier)',
    pipelineValidationNodeMissingModel: 'Nó sem "model" válido',
    pipelineValidationNodeMissingPrompt: 'Nó sem "prompt_template" válido',
    pipelineValidationNodeInvalidOnFail: 'Nó com "on_fail" inválido (use adjust_prompt, retry ou stop)',
    pipelineUserGoal: 'Objetivo do usuário',
    pipelineUserGoalPlaceholder: 'Digite o objetivo para o pipeline...',
    pipelineExecuteBtn: 'Executar Pipeline',
    pipelineExecuting: 'Executando...',
    pipelineStepStatus: 'Status',
    pipelineStepOutput: 'Saída',
    pipelineConclusion: 'Conclusão',
    pipelineConclusionSuccess: 'Pipeline concluído com sucesso',
    pipelineConclusionError: 'Pipeline concluído com erros',
    pipelineResultLabel: 'Resultados',
    pipelineModelQuickSelect: 'Modelo por nó',
    pipelineModelAutoFree: 'Auto (gratuito)',
    pipelineModelUsed: 'Modelo usado',
    pipelineNode: 'Nó',
    
// Pipeline Chat View
    pipelineChatEmpty: 'Nenhuma execução de pipeline ainda',
    pipelineChatHint: 'Execute um pipeline na aba "Pipeline" para ver os resultados aqui',
    pipelineChatClear: 'Limpar histórico',
    pipelineChatUserGoal: 'Objetivo',
    pipelineChatStepStatus: 'Status',
    pipelineChatModelUsed: 'Modelo',
    // Error Toast
    errorPrefix: 'Erro: ',
    errorTauriUnavailable: 'Tauri não disponível. Execute via "npm run tauri dev".',
    
    // Model Selector
    modelSelectorAriaLabel: 'Selecionar modelo',
    modelRefreshBtn: 'Atualizar catálogo',
    modelRefreshTooltip: 'Forçar atualização do catálogo de modelos',
    modelShowPaid: 'Mostrar pagos',
    modelFreeGroup: 'Gratuitos',
    modelPaidGroup: 'Pagos',
    modelLoading: 'Carregando modelos...',
    modelLoadError: 'Nenhum modelo disponível',
    
    // Message Bubble
    roleUser: 'Você',
    roleAssistant: 'OmniSec',
    
    // System Prompt Instructions
    systemPromptPtBR: 'Always respond in Brazilian Portuguese (PT-BR).',
    systemPromptEnUS: 'Always respond in English (EN-US).',
  },
  
  [LOCALES.EN_US]: {
    // Header
    appTitle: 'OmniSec',
    contextTooltip: 'Project context',
    settingsTooltip: 'Settings',

    // Navigation
    navSectionCore: 'Core',
    navSectionWorkspace: 'Workspace',
    navChat: 'Chat',
    navPipeline: 'Pipeline',
    navPipelineChat: 'Pipeline Chat',
    navContext: 'Fixed Context',
    navModels: 'Models',
    navSettings: 'Settings',

    // Models View
    modelsViewTitle: 'Models',

    // Context Panel
    contextTitle: 'Project Context (contexto.txt)',
    contextLoading: 'Loading...',
    contextEmpty: 'contexto.txt file not found or empty',
    contextRefresh: 'Refresh',
    contextRefreshing: 'Refreshing...',
    contextSave: 'Save',
    contextSaving: 'Saving...',
    contextSaved: 'Saved successfully!',
    contextSaveError: 'Save error: ',
    contextEditPlaceholder: 'Edit project context here...',
    contextEdit: 'Edit',
    contextCancel: 'Cancel',
    
    // Settings Panel
    settingsTitle: 'Settings',
    settingsClose: 'Close',
    settingsDefaultTag: 'default',
    settingsModelSection: 'Default Model',
    settingsAppearanceSection: 'Appearance',
    settingsBehaviorSection: 'Behavior',
    settingsLanguageSection: 'Language',
    settingsThemeLabel: 'Theme',
    settingsThemeSystem: 'System',
    settingsThemeLight: 'Light',
    settingsThemeDark: 'Dark',
    settingsFontSize: 'Font size: ',
    settingsAutoSave: 'Auto-save chat history',
    settingsLanguageLabel: 'Interface and response language',
    settingsLanguagePtBR: 'Português (BR)',
    settingsLanguageEnUS: 'English (US)',
    
    // Chat Interface
    welcomeTitle: 'Welcome to OmniSec',
    welcomeHint: 'Type a message to start',
    inputPlaceholder: 'Type your message... (Shift+Enter for new line)',
    inputProcessing: 'Processing...',
    sendAriaLabel: 'Send',
    undoTitle: 'Undo',
    regenerateTitle: 'Regenerate',
    clearTitle: 'Clear chat',

    // Pipeline Panel
    pipelineTooltip: 'Agent pipeline',
    pipelineTitle: 'Agent Pipeline',
    pipelineClose: 'Close',
    pipelineGuideTitle: 'How it works',
    pipelineRoleOrchestratorTitle: 'Orchestrator',
    pipelineRoleWorkerTitle: 'Worker',
    pipelineRoleVerifierTitle: 'Verifier',
    pipelineGuideOrchestrator: 'Breaks the user goal down into a clear, concise prompt for the worker.',
    pipelineGuideWorker: 'Executes the task accurately from the received prompt.',
    pipelineGuideVerifier: 'Checks the result against the original goal and approves or requests a retry.',
    pipelineGuideRetryNote: 'If verification fails, the prompt is adjusted and the flow is repeated up to the retry limit (max_retries).',
    pipelinePresetsLabel: 'Presets',
    pipelinePreset1: 'Orchestrator → Worker → Verifier',
    pipelinePreset1Tooltip: 'Full three-step flow with final verification',
    pipelinePreset2: 'Draft → Review',
    pipelinePreset2Tooltip: 'Generates a draft and then reviews it',
    pipelinePreset3: 'Single free model',
    pipelinePreset3Tooltip: 'A single step using a free model',
    pipelineEditorLabel: 'Pipeline definition (JSON)',
    pipelineEditorPlaceholder: 'Paste or edit the pipeline JSON definition here...',
    pipelineValidateBtn: 'Validate',
    pipelineValidationSuccess: 'Valid pipeline!',
    pipelineValidationInvalidRoot: 'The root JSON must be an object',
    pipelineValidationMissingName: 'Missing or invalid "name" field',
    pipelineValidationInvalidMaxRetries: '"max_retries" must be a number greater than or equal to 0',
    pipelineValidationMissingNodes: '"nodes" must be a list with at least one node',
    pipelineValidationNodeInvalid: 'Invalid node',
    pipelineValidationNodeMissingId: 'Node without a valid "id"',
    pipelineValidationNodeInvalidRole: 'Node with invalid "role" (use orchestrator, worker or verifier)',
    pipelineValidationNodeMissingModel: 'Node without a valid "model"',
    pipelineValidationNodeMissingPrompt: 'Node without a valid "prompt_template"',
    pipelineValidationNodeInvalidOnFail: 'Node with invalid "on_fail" (use adjust_prompt, retry or stop)',
    pipelineUserGoal: 'User goal',
    pipelineUserGoalPlaceholder: 'Enter the goal for the pipeline...',
    pipelineExecuteBtn: 'Execute Pipeline',
    pipelineExecuting: 'Executing...',
    pipelineStepStatus: 'Status',
    pipelineStepOutput: 'Output',
    pipelineConclusion: 'Conclusion',
    pipelineConclusionSuccess: 'Pipeline completed successfully',
    pipelineConclusionError: 'Pipeline completed with errors',
    pipelineResultLabel: 'Results',
    pipelineModelQuickSelect: 'Model per node',
    pipelineModelAutoFree: 'Auto (free)',
    pipelineModelUsed: 'Model used',
    pipelineNode: 'Node',
    
// Pipeline Chat View
    pipelineChatEmpty: 'No pipeline runs yet',
    pipelineChatHint: 'Run a pipeline in the "Pipeline" tab to see results here',
    pipelineChatClear: 'Clear history',
    pipelineChatUserGoal: 'Goal',
    pipelineChatStepStatus: 'Status',
    pipelineChatModelUsed: 'Model',
    // Error Toast
    errorPrefix: 'Error: ',
    errorTauriUnavailable: 'Tauri not available. Run via "npm run tauri dev".',
    
    // Model Selector
    modelSelectorAriaLabel: 'Select model',
    modelRefreshBtn: 'Refresh catalog',
    modelRefreshTooltip: 'Force refresh model catalog',
    modelShowPaid: 'Show paid',
    modelFreeGroup: 'Free',
    modelPaidGroup: 'Paid',
    modelLoading: 'Loading models...',
    modelLoadError: 'No models available',
    
    // Message Bubble
    roleUser: 'You',
    roleAssistant: 'OmniSec',
    
    // System Prompt Instructions
    systemPromptPtBR: 'Always respond in Brazilian Portuguese (PT-BR).',
    systemPromptEnUS: 'Always respond in English (EN-US).',
  },
};

/**
 * Obtém tradução para uma chave
 * @param {string} key - Chave de tradução
 * @param {string} locale - Locale atual
 * @returns {string}
 */
export function t(key, locale = DEFAULT_LOCALE) {
  const dict = translations[locale] || translations[DEFAULT_LOCALE];
  return dict[key] || key;
}

/**
 * Obtém o prompt de sistema para o idioma atual
 * @param {string} locale - Locale atual
 * @returns {string}
 */
export function getSystemPromptForLocale(locale) {
  if (locale === LOCALES.EN_US) {
    return translations[LOCALES.EN_US].systemPromptEnUS;
  }
  return translations[LOCALES.PT_BR].systemPromptPtBR;
}