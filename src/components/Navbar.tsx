import React, { useState } from "react";
import { TabType, CustomApiConfig } from "../types";
import { PROJECT_METADATA } from "../data/openSourceBlueprintData";
import { PROVIDER_PRESETS } from "../utils/apiConfig";
import { 
  Sparkles, 
  Flame, 
  FolderTree, 
  FileText, 
  Cpu, 
  Star, 
  Terminal,
  Zap,
  Calculator,
  Share2,
  Settings2,
  Settings,
  Key,
  Download,
  Loader2
} from "lucide-react";

interface NavbarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  hasApiKey: boolean;
  customApiConfig: CustomApiConfig;
  onOpenApiSettings: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ 
  activeTab, 
  setActiveTab, 
  hasApiKey,
  customApiConfig,
  onOpenApiSettings
}) => {
  const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: 'concept', label: '2026 痛点分析与选题', icon: <Flame className="w-4 h-4 text-amber-400" /> },
    { id: 'compressor', label: '上下文压缩 Live 实验室', icon: <Zap className="w-4 h-4 text-emerald-400" /> },
    { id: 'architecture', label: '项目架构与源码 (TS)', icon: <FolderTree className="w-4 h-4 text-cyan-400" /> },
    { id: 'readme', label: '高 Star README 模板', icon: <FileText className="w-4 h-4 text-purple-400" /> },
    { id: 'mcp', label: 'MCP 协议 Tool 仿真', icon: <Cpu className="w-4 h-4 text-blue-400" /> },
    { id: 'calculator', label: 'Token ROI 算力计算器', icon: <Calculator className="w-4 h-4 text-emerald-400" /> },
    { id: 'generator', label: 'Show HN & 宣发文案套件', icon: <Share2 className="w-4 h-4 text-emerald-400" /> },
    { id: 'ast_rules', label: '多语言 AST 节点规则', icon: <Settings2 className="w-4 h-4 text-emerald-400" /> },
  ];

  const hasCustomKey = customApiConfig.apiKey.trim().length > 0 && customApiConfig.provider !== 'default';
  const providerPreset = PROVIDER_PRESETS[customApiConfig.provider];
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownloadZip = async () => {
    try {
      setIsDownloading(true);
      const res = await fetch("/api/download-zip");
      if (!res.ok) {
        throw new Error(`Download failed with status ${res.status}`);
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "contextforge-full-source.zip";
      document.body.appendChild(link);
      link.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(link);
    } catch (err) {
      console.error("Download failed:", err);
      alert("下载项目压缩包失败，请刷新页面后重试");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-[#0f0f12]/95 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Header Bar */}
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-emerald-500 flex items-center justify-center font-bold text-black shadow-md shadow-emerald-500/20">
              <Terminal className="w-5 h-5 text-black" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-lg tracking-tight text-white">
                  {PROJECT_METADATA.name}
                </span>
                <span className="px-2 py-0.5 text-[11px] font-mono rounded bg-white/5 text-emerald-400 border border-white/10">
                  v2026.04-blueprint
                </span>
              </div>
              <p className="text-xs text-gray-400 hidden sm:block">
                {PROJECT_METADATA.tagline}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Star Goal Badge */}
            <div className="hidden lg:flex items-center gap-1.5 px-3 py-1 rounded bg-white/5 border border-white/10 text-gray-300 text-xs font-mono">
              <Star className="w-3.5 h-3.5 fill-emerald-400 text-emerald-400" />
              <span>Stars Goal: <strong className="text-emerald-400 font-mono">{PROJECT_METADATA.targetStars}</strong></span>
            </div>

            {/* Download ZIP Button */}
            <button
              onClick={handleDownloadZip}
              disabled={isDownloading}
              title="下载完整项目源码 Zip 包"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono bg-emerald-500/10 hover:bg-emerald-500/20 active:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 hover:border-emerald-500/50 transition-all duration-150 shadow-sm disabled:opacity-60 cursor-pointer"
            >
              {isDownloading ? (
                <Loader2 className="w-3.5 h-3.5 text-emerald-400 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5 text-emerald-400" />
              )}
              <span className="hidden sm:inline">{isDownloading ? "打包中..." : "下载 ZIP 源码"}</span>
            </button>

            {/* Custom API Settings Button */}
            <button
              onClick={onOpenApiSettings}
              className={`flex items-center gap-2 px-3 py-1.5 rounded text-xs font-mono border transition-all duration-150 ${
                hasCustomKey
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/25 shadow-sm shadow-emerald-500/10'
                  : 'bg-white/5 text-gray-300 border-white/15 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Key className="w-3.5 h-3.5 text-emerald-400" />
              <span>
                {hasCustomKey 
                  ? `API: ${providerPreset?.badge || customApiConfig.modelName}`
                  : "自定义 API 设置"}
              </span>
              <Settings className="w-3.5 h-3.5 text-gray-400 ml-0.5" />
            </button>

            {/* Default AI Status */}
            {!hasCustomKey && (
              <div className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono border ${
                hasApiKey 
                  ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30' 
                  : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
              }`}>
                <Sparkles className="w-3.5 h-3.5" />
                <span>{hasApiKey ? "Server Gemini 3.6" : "Local Fallback"}</span>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex overflow-x-auto no-scrollbar gap-1 py-2 border-t border-white/5">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded text-xs font-medium whitespace-nowrap transition-all duration-150 ${
                  isActive
                    ? 'bg-white/10 text-white border border-white/15 shadow-sm font-semibold'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
