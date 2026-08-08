import React, { useState, useEffect } from "react";
import { 
  X, 
  Settings, 
  Key, 
  Globe, 
  Cpu, 
  Check, 
  RefreshCw, 
  Eye, 
  EyeOff, 
  Sparkles, 
  AlertCircle, 
  CheckCircle2, 
  ExternalLink,
  ShieldCheck,
  RotateCcw
} from "lucide-react";
import { CustomApiConfig, ApiProviderType } from "../types";
import { PROVIDER_PRESETS, getStoredApiConfig, saveStoredApiConfig } from "../utils/apiConfig";

interface ApiSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfigSaved: (config: CustomApiConfig) => void;
}

export const ApiSettingsModal: React.FC<ApiSettingsModalProps> = ({
  isOpen,
  onClose,
  onConfigSaved
}) => {
  const [config, setConfig] = useState<CustomApiConfig>(getStoredApiConfig());
  const [showKey, setShowKey] = useState<boolean>(false);
  const [testing, setTesting] = useState<boolean>(false);
  const [testResult, setTestResult] = useState<{
    success: boolean;
    latencyMs?: number;
    modelUsed?: string;
    message?: string;
    error?: string;
  } | null>(null);
  const [savedBadge, setSavedBadge] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      setConfig(getStoredApiConfig());
      setTestResult(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleProviderChange = (provider: ApiProviderType) => {
    const preset = PROVIDER_PRESETS[provider];
    setConfig(prev => ({
      ...prev,
      provider,
      baseUrl: preset ? preset.baseUrl : prev.baseUrl,
      modelName: preset ? preset.defaultModel : prev.modelName
    }));
    setTestResult(null);
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);

    try {
      const resp = await fetch("/api/test-custom-api", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customApiConfig: config })
      });

      const data = await resp.json();
      if (resp.ok && data.success) {
        setTestResult({
          success: true,
          latencyMs: data.latencyMs,
          modelUsed: data.modelUsed,
          message: data.message || "API 连接成功，上下文分析引擎响应正常！"
        });
      } else {
        setTestResult({
          success: false,
          error: data.error || data.message || "测试连接失败，请检查 Key 或 Base URL 是否正确"
        });
      }
    } catch (err: any) {
      setTestResult({
        success: false,
        error: err.message || "网络请求失败，请检查 Base URL 是否可访问"
      });
    } finally {
      setTesting(false);
    }
  };

  const handleSave = () => {
    saveStoredApiConfig(config);
    onConfigSaved(config);
    setSavedBadge(true);
    setTimeout(() => {
      setSavedBadge(false);
      onClose();
    }, 800);
  };

  const handleReset = () => {
    const defaultConfig: CustomApiConfig = {
      provider: 'default',
      apiKey: '',
      baseUrl: '',
      modelName: 'gemini-3.6-flash'
    };
    setConfig(defaultConfig);
    saveStoredApiConfig(defaultConfig);
    onConfigSaved(defaultConfig);
    setTestResult(null);
  };

  const currentPreset = PROVIDER_PRESETS[config.provider];

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn cursor-pointer"
      onClick={onClose}
    >
      <div 
        className="w-full max-w-xl bg-[#0c0c0e] border border-white/15 rounded-xl shadow-2xl overflow-hidden space-y-0 cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-white/10 flex items-center justify-between bg-[#0f0f12]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
                自定义 AI 大模型 API 设置
              </h3>
              <p className="text-[11px] text-gray-400">
                配置您自己的大模型 API Key，所有密钥仅存储在浏览器本地 localStorage
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Form */}
        <div className="p-6 space-y-4 text-xs">
          {/* Provider Selection */}
          <div className="space-y-1.5">
            <label className="text-gray-300 font-medium flex items-center justify-between">
              <span>选择大模型服务商 / 厂商预设:</span>
              {currentPreset?.docUrl && (
                <a 
                  href={currentPreset.docUrl} 
                  target="_blank" 
                  rel="noreferrer"
                  className="text-[11px] text-emerald-400 hover:underline flex items-center gap-1"
                >
                  <span>获取 Key 官方文档</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </label>

            <select
              value={config.provider}
              onChange={(e) => handleProviderChange(e.target.value as ApiProviderType)}
              className="w-full p-2.5 bg-[#050506] text-white rounded border border-white/10 font-mono text-xs focus:outline-none focus:border-emerald-500/50 cursor-pointer"
            >
              {Object.entries(PROVIDER_PRESETS).map(([key, preset]) => (
                <option key={key} value={key}>
                  {preset.name} [{preset.badge}]
                </option>
              ))}
            </select>
          </div>

          {/* API Key */}
          {config.provider !== 'default' && (
            <div className="space-y-1.5">
              <label className="text-gray-300 font-medium flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-emerald-400" />
                <span>API Key:</span>
              </label>
              <div className="relative">
                <input
                  type={showKey ? "text" : "password"}
                  value={config.apiKey}
                  onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
                  placeholder={config.provider === 'zhipu' ? "例如: 789abcd......." : "例如: sk-..."}
                  className="w-full p-2.5 pr-10 bg-[#050506] text-white rounded border border-white/10 font-mono text-xs focus:outline-none focus:border-emerald-500/50"
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-2.5 top-2.5 text-gray-400 hover:text-white"
                >
                  {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          {/* Custom Base URL & Model Name Grid */}
          {config.provider !== 'default' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Base URL */}
              <div className="space-y-1.5">
                <label className="text-gray-300 font-medium flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Base URL (OpenAI 兼容):</span>
                </label>
                <input
                  type="text"
                  value={config.baseUrl}
                  onChange={(e) => setConfig({ ...config, baseUrl: e.target.value })}
                  placeholder="https://open.bigmodel.cn/api/paas/v4"
                  className="w-full p-2.5 bg-[#050506] text-white rounded border border-white/10 font-mono text-[11px] focus:outline-none focus:border-emerald-500/50"
                />
              </div>

              {/* Model Name */}
              <div className="space-y-1.5">
                <label className="text-gray-300 font-medium flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Model 名称:</span>
                </label>
                <input
                  type="text"
                  value={config.modelName}
                  onChange={(e) => setConfig({ ...config, modelName: e.target.value })}
                  placeholder="glm-4-flash / deepseek-chat"
                  className="w-full p-2.5 bg-[#050506] text-white rounded border border-white/10 font-mono text-[11px] focus:outline-none focus:border-emerald-500/50"
                />
              </div>
            </div>
          )}

          {/* Privacy Note */}
          <div className="p-3 rounded bg-white/5 border border-white/10 flex items-start gap-2 text-[11px] text-gray-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>安全隐私保障:</strong> API Key 直接通过加密的 Server Proxies 转发至大模型服务端，不会被持久化于任何公共数据库中。
            </p>
          </div>

          {/* Test Status Alert */}
          {testResult && (
            <div className={`p-3 rounded border text-xs flex items-start gap-2 animate-fadeIn ${
              testResult.success
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
            }`}>
              {testResult.success ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1">
                <div className="font-semibold">
                  {testResult.success ? "API 连接正常，响应成功！" : "API 连接错误"}
                </div>
                <div className="text-[11px] font-mono opacity-90">
                  {testResult.success ? (
                    <>模型: {testResult.modelUsed} · 延迟: {testResult.latencyMs}ms</>
                  ) : (
                    testResult.error
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Buttons */}
        <div className="p-4 border-t border-white/10 bg-[#0f0f12] flex items-center justify-between">
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-1.5 rounded text-xs font-mono text-gray-400 hover:text-white flex items-center gap-1.5 hover:bg-white/5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>重置为默认</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleTestConnection}
              disabled={testing}
              className="px-3.5 py-1.5 rounded bg-white/10 hover:bg-white/15 text-white font-mono text-xs flex items-center gap-1.5 transition-colors border border-white/10 disabled:opacity-50"
            >
              {testing ? <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-400" /> : <Sparkles className="w-3.5 h-3.5 text-emerald-400" />}
              <span>{testing ? "测试中..." : "测试 API 连接"}</span>
            </button>

            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-1.5 rounded bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-xs flex items-center gap-1.5 shadow-md transition-all active:scale-95"
            >
              {savedBadge ? <Check className="w-3.5 h-3.5" /> : <Check className="w-3.5 h-3.5" />}
              <span>{savedBadge ? "已保存!" : "保存并应用"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
