/**
 * App - 3-Zone Layout Shell (Linear-inspired)
 *
 * Top-level shell that owns the active view state and the data
 * hooks so the model selector in the topbar stays in sync.
 */

import React, { useState } from 'react';
import { useChat } from './hooks/useChat.js';
import { useOpenRouter } from './hooks/useOpenRouter.js';

import Sidebar from './components/layout/Sidebar.jsx';
import Topbar from './components/layout/Topbar.jsx';
import ChatInterface from './components/ChatInterface.jsx';
import PipelinePanel from './components/PipelinePanel.jsx';
import PipelineChatView from './components/PipelineChatView.jsx';
import ContextView from './components/ContextView.jsx';
import ModelsView from './components/ModelsView.jsx';
import SettingsPanel from './components/SettingsPanel.jsx';

import './styles/tokens.css';
import './styles/Layout.css';

/* Map each view id to its component. Contributors add new entries here. */
const VIEWS = {
  chat:     ChatInterface,
  pipeline: PipelinePanel,
  'pipeline-chat': PipelineChatView,
  context:  ContextView,
  models:   ModelsView,
  settings: SettingsPanel,
};

function App() {
  const [activeView, setActiveView] = useState('chat');
  const [pipelineRuns, setPipelineRuns] = useState([]);

  const handlePipelineComplete = (goal, result) => {
    const run = {
      goal,
      concludedAt: Date.now(),
      steps: result.steps || [],
      conclusion: result.conclusion || 'error',
    };
    setPipelineRuns((prev) => [run, ...prev]);
    setActiveView('pipeline-chat');
  };

  const handleClearPipelineHistory = () => {
    setPipelineRuns([]);
  };

  /* Hooks live at the top so every view can share the same state */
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

  const {
    models,
    context,
    loadingContext,
    refreshContext,
    loadingModels,
    modelsError,
    refreshModels,
  } = useOpenRouter();

  const ActiveComponent = VIEWS[activeView] || VIEWS.chat;

  const commonProps = {
    messages,
    isLoading,
    error,
    currentModel,
    setCurrentModel,
    send,
    clear,
    undo,
    regenerate,
    models,
    context,
    loadingContext,
    refreshContext,
    loadingModels,
    modelsError,
    refreshModels,
    onModelSelect: setCurrentModel,
    selectedModel: currentModel,
    onRefreshModels: refreshModels,
    /* Pipeline chat */
    pipelineRuns,
    onPipelineComplete: handlePipelineComplete,
    onClearPipelineHistory: handleClearPipelineHistory,
  };

  return (
    <div className="app-shell">
      <Sidebar activeView={activeView} onNavigate={setActiveView} />

      <Topbar
        activeView={activeView}
        models={models}
        selectedModel={currentModel}
        onModelSelect={setCurrentModel}
        onRefreshModels={refreshModels}
        loadingModels={loadingModels}
      />

      <main className="main-view">
        <ActiveComponent {...commonProps} />
      </main>
    </div>
  );
}

export default App;
