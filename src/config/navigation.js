/**
 * Declarative navigation configuration for OmniSec.
 *
 * To add a new tab (e.g. "Logs"):
 *   1. Add an entry to NAV_ITEMS:   { id: 'logs', labelKey: 'navLogs', icon: 'FileText', section: 'workspace' }
 *   2. Create the component at     src/components/LogsView.jsx
 *   3. Import it in src/App.jsx    import LogsView from './components/LogsView.jsx';
 *   4. Add it to the VIEWS map    logs: LogsView,
 *   5. Add the i18n key in         src/i18n/translations.js
 */

export const NAV_SECTIONS = [
  { id: 'core', labelKey: 'navSectionCore' },
  { id: 'workspace', labelKey: 'navSectionWorkspace' },
];

export const NAV_ITEMS = [
  // ---- Core ----
  { id: 'chat', labelKey: 'navChat', icon: 'MessageSquare', section: 'core' },
  { id: 'pipeline', labelKey: 'navPipeline', icon: 'Workflow', section: 'core' },
  { id: 'pipeline-chat', labelKey: 'navPipelineChat', icon: 'MessagesSquare', section: 'core' },
  { id: 'context', labelKey: 'navContext', icon: 'FileText', section: 'core' },
  // ---- Workspace ----
  { id: 'models', labelKey: 'navModels', icon: 'Boxes', section: 'workspace' },
  { id: 'settings', labelKey: 'navSettings', icon: 'Settings', section: 'workspace' },
];