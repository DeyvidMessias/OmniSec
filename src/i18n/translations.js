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
    
    // Error Toast
    errorPrefix: 'Erro: ',
    errorTauriUnavailable: 'Tauri não disponível. Execute via "npm run tauri dev".',
    
    // Model Selector
    modelSelectorAriaLabel: 'Selecionar modelo',
    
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
    
    // Error Toast
    errorPrefix: 'Error: ',
    errorTauriUnavailable: 'Tauri not available. Run via "npm run tauri dev".',
    
    // Model Selector
    modelSelectorAriaLabel: 'Select model',
    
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