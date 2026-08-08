import React, { useState, useEffect } from "react";
import { TabType, CustomApiConfig } from "./types";
import { Navbar } from "./components/Navbar";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { PainPointAnalysis } from "./components/PainPointAnalysis";
import { ContextCompressorPlayground } from "./components/ContextCompressorPlayground";
import { CodebaseExplorer } from "./components/CodebaseExplorer";
import { ReadmeStudio } from "./components/ReadmeStudio";
import { McpEmulator } from "./components/McpEmulator";
import { RoiCalculator } from "./components/RoiCalculator";
import { LaunchKitGenerator } from "./components/LaunchKitGenerator";
import { AstRulesStudio } from "./components/AstRulesStudio";
import { ApiSettingsModal } from "./components/ApiSettingsModal";
import { getStoredApiConfig } from "./utils/apiConfig";
import { PROJECT_METADATA } from "./data/openSourceBlueprintData";
import { Star, Terminal, Sparkles } from "lucide-react";

interface HealthInfo {
  geminiConfigured: boolean;
  aiMode: string;
  model: string;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('concept');
  const [customApiConfig, setCustomApiConfig] = useState<CustomApiConfig>(getStoredApiConfig());
  const [isApiModalOpen, setIsApiModalOpen] = useState<boolean>(false);
  const [health, setHealth] = useState<HealthInfo | null>(null);

  // 启动时向 /api/health 探测服务器真实 AI 状态（替代硬编码 hasApiKey=true）
  useEffect(() => {
    fetch("/api/health")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => setHealth(data))
      .catch(() => setHealth(null));
  }, []);

  // 前端配置了自定义 key → 视为可用；否则以服务器 health 探测结果为准
  const hasCustomKey = customApiConfig.apiKey.trim().length > 0 && customApiConfig.provider !== 'default';
  const hasApiKey = hasCustomKey || (health?.geminiConfigured ?? false);

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-gray-300 font-sans selection:bg-emerald-500 selection:text-black flex flex-col">
      {/* Top Fixed Header */}
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        hasApiKey={hasApiKey} 
        customApiConfig={customApiConfig}
        onOpenApiSettings={() => setIsApiModalOpen(true)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <ErrorBoundary>
          {activeTab === 'concept' && (
            <PainPointAnalysis onGoToCompressor={() => setActiveTab('compressor')} />
          )}

          {activeTab === 'compressor' && (
            <ContextCompressorPlayground />
          )}

          {activeTab === 'architecture' && (
            <CodebaseExplorer />
          )}

          {activeTab === 'readme' && (
            <ReadmeStudio />
          )}

          {activeTab === 'mcp' && (
            <McpEmulator />
          )}

          {activeTab === 'calculator' && (
            <RoiCalculator />
          )}

          {activeTab === 'generator' && (
            <LaunchKitGenerator />
          )}

          {activeTab === 'ast_rules' && (
            <AstRulesStudio />
          )}
        </ErrorBoundary>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#0c0c0e] py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-emerald-400" />
            <span className="font-semibold text-gray-200">{PROJECT_METADATA.name}</span>
            <span>— 2026 Open Source High-Star Project Blueprint & Architecture Workbench</span>
          </div>

          <div className="flex items-center gap-4 font-mono">
            <span className="flex items-center gap-1 text-gray-400">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              {health?.aiMode === "server-gemini"
                ? `Server AI · ${health.model}`
                : "Local AST Engine · @babel/parser"}
            </span>
            <span className="text-gray-700">|</span>
            <span className="flex items-center gap-1 text-emerald-400 font-medium">
              <Star className="w-3.5 h-3.5 fill-emerald-400" />
              Target Stars: {PROJECT_METADATA.targetStars}
            </span>
          </div>
        </div>
      </footer>

      {/* Custom API Configuration Modal */}
      <ApiSettingsModal
        isOpen={isApiModalOpen}
        onClose={() => setIsApiModalOpen(false)}
        onConfigSaved={(updatedConfig) => setCustomApiConfig(updatedConfig)}
      />
    </div>
  );
}
