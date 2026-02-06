import { useEffect, useState } from "react";
import WelcomeScreen from "./components/WelcomeScreen";
import ProjectView from "./components/ProjectView";
import ProjectHistory from "./components/ProjectHistory";
import QuestionnaireModal from "./components/QuestionnaireModal";
import BrandKitSelector from "./components/BrandKitSelector";
import SettingsModal from "./components/SettingsModal";
import Sidebar from "./components/layout/Sidebar";
import { useChatStore } from "./stores/chatStore";

function App() {
  const {
    currentView,
    projectName,
    setConnected,
    setAvailableModels,
    resetChat,
    isGenerating,
    stopGeneration
  } = useChatStore();

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Check Ollama connection on mount
  useEffect(() => {
    const checkConnection = async () => {
      try {
        const response = await fetch("http://localhost:11434/api/tags");
        if (response.ok) {
          const data = await response.json();
          setConnected(true);
          if (data.models) {
            setAvailableModels(data.models.map((m: { name: string }) => m.name));
          }
        }
      } catch {
        setConnected(false);
      }
    };

    checkConnection();
    const interval = setInterval(checkConnection, 30000);
    return () => clearInterval(interval);
  }, [setConnected, setAvailableModels]);

  // Pause logic: Stop generation when switching views
  useEffect(() => {
    if (isGenerating && currentView !== "active_project") {
      stopGeneration();
      alert("Generation paused. You can continue when you return to the project.");
    }
  }, [currentView, isGenerating, stopGeneration]);

  const isTauri = typeof window !== "undefined" && (window as any).__TAURI_INTERNALS__;

  return (
    <div className="h-screen w-screen overflow-hidden bg-[#0f0f0f] relative flex">
      <Sidebar />

      <main className="flex-1 relative overflow-hidden">
        {!isTauri && (
          <div className="absolute top-0 left-0 right-0 bg-blue-600/90 backdrop-blur-md text-white px-4 py-1.5 text-center text-[10px] font-bold z-[100] flex items-center justify-center gap-2 shadow-lg">
            <span>🌐</span>
            Web Mode Active. Projects are stored in memory and previews are compiled locally.
          </div>
        )}

        {currentView === "welcome" && (
          <WelcomeScreen onOpenSettings={() => setIsSettingsOpen(true)} />
        )}

        {currentView === "project_history" && (
          <ProjectHistory />
        )}

        {currentView === "active_project" && (
          <ProjectView
            projectName={projectName}
            onBack={resetChat}
            onOpenSettings={() => setIsSettingsOpen(true)}
          />
        )}
      </main>

      {/* AI-Generated Questionnaire Modal */}
      <QuestionnaireModal />

      {/* Brand Kit Selection Modal */}
      <BrandKitSelector />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
}

export default App;
