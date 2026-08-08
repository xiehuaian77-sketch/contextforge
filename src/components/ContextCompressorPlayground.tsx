import React, { useState } from "react";
import { PRESET_CODE_SNIPPETS } from "../data/openSourceBlueprintData";
import { CompressionResult } from "../types";
import { getStoredApiConfig } from "../utils/apiConfig";
import { 
  Zap, 
  Sparkles, 
  CheckCircle, 
  Copy, 
  RefreshCw, 
  Layers, 
  TrendingDown, 
  DollarSign, 
  Code, 
  Sliders,
  Check
} from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from "recharts";

export const ContextCompressorPlayground: React.FC = () => {
  const [selectedPresetIndex, setSelectedPresetIndex] = useState<number>(0);
  const [inputCode, setInputCode] = useState<string>(PRESET_CODE_SNIPPETS[0].code);
  const [targetReduction, setTargetReduction] = useState<number>(65);
  const [language, setLanguage] = useState<string>("typescript");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [result, setResult] = useState<CompressionResult | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSelectPreset = (index: number) => {
    setSelectedPresetIndex(index);
    setInputCode(PRESET_CODE_SNIPPETS[index].code);
    setLanguage(PRESET_CODE_SNIPPETS[index].language);
    setResult(null);
  };

  const handleRunCompression = async () => {
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const resp = await fetch("/api/compress-context", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: inputCode,
          targetTokenReduction: targetReduction,
          language: language,
          customApiConfig: getStoredApiConfig(),
        }),
      });

      if (!resp.ok) {
        throw new Error(`Server returned HTTP ${resp.status}`);
      }

      const data: CompressionResult = await resp.json();
      setResult(data);
    } catch (err: any) {
      console.error("Compression failed:", err);
      setErrorMsg(err.message || "Failed to compress code. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    if (result?.compressedContent) {
      navigator.clipboard.writeText(result.compressedContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Calculations for savings
  const origTokens = result ? result.originalTokens : Math.round(inputCode.length / 3.8);
  const compTokens = result ? result.compressedTokens : Math.round((inputCode.length * (100 - targetReduction)) / 380);
  const savedTokens = Math.max(0, origTokens - compTokens);
  const percentSaved = result ? result.reductionPercent : targetReduction;

  // Cost estimates ($1.25 per 1M tokens)
  const costPer100kRequestsBefore = ((origTokens * 100000) / 1000000) * 1.25;
  const costPer100kRequestsAfter = ((compTokens * 100000) / 1000000) * 1.25;
  const dollarsSaved = costPer100kRequestsBefore - costPer100kRequestsAfter;

  const chartData = [
    { name: "原始上下文 (Raw)", tokens: origTokens, fill: "#f43f5e" },
    { name: "ContextForge 压缩后", tokens: compTokens, fill: "#10b981" },
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-xl bg-[#0c0c0e] border border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base font-semibold text-white tracking-tight">Interactive AST Context Compression Workbench</h2>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            体验 ContextForge 如何利用 @babel/parser 语法树解析与 AI 规则引擎剔除实现细节，保留 100% 精确的类型与方法签名。
          </p>
        </div>

        {/* Preset Selector */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          <span className="text-xs font-mono text-gray-400 whitespace-nowrap">Presets:</span>
          {PRESET_CODE_SNIPPETS.map((preset, idx) => (
            <button
              key={idx}
              onClick={() => handleSelectPreset(idx)}
              className={`px-3 py-1.5 rounded text-xs font-mono whitespace-nowrap transition-all ${
                selectedPresetIndex === idx
                  ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 font-semibold'
                  : 'bg-white/5 text-gray-400 border border-white/10 hover:text-gray-200'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Left Controls & Input / Right Output & Charts */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left Column: Input Code & Sliders */}
        <div className="lg:col-span-6 space-y-4">
          <div className="p-4 rounded-xl bg-[#0c0c0e] border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-gray-200 flex items-center gap-1.5">
                <Code className="w-4 h-4 text-emerald-400" />
                Input Raw Context / Codebase File:
              </label>
              <span className="text-[11px] text-gray-400 font-mono">
                {inputCode.split('\n').length} lines · ~{Math.round(inputCode.length / 3.8)} Tokens
              </span>
            </div>

            <textarea
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value)}
              rows={14}
              className="w-full p-3 font-mono text-xs bg-[#050506] text-gray-300 rounded border border-white/10 focus:outline-none focus:border-emerald-500/50 resize-y leading-relaxed"
              placeholder="在此粘贴包含大量冗余实现的 TS/JS/Python 代码或 Markdown 文档..."
            />

            {/* Slider Controls */}
            <div className="pt-2 border-t border-white/5 space-y-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-medium text-gray-300 flex items-center gap-1">
                  <Sliders className="w-3.5 h-3.5 text-emerald-400" />
                  Target Reduction Ratio:
                </span>
                <span className="font-bold text-emerald-400">{targetReduction}% Reduction</span>
              </div>
              <input
                type="range"
                min="30"
                max="85"
                step="5"
                value={targetReduction}
                onChange={(e) => setTargetReduction(Number(e.target.value))}
                className="w-full accent-emerald-400 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-gray-500 font-mono">
                <span>Light (30%)</span>
                <span>AST Standard (60%)</span>
                <span>Signature Only (85%)</span>
              </div>
            </div>

            {/* Run Button */}
            <button
              onClick={handleRunCompression}
              disabled={isLoading}
              className="w-full py-2.5 px-4 rounded bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-xs flex items-center justify-center gap-2 shadow-md shadow-emerald-500/20 transition-all active:scale-[0.99] disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>AST & AI 语义压缩处理中...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 fill-black" />
                  <span>Execute AST Context Compression</span>
                </>
              )}
            </button>

            {errorMsg && (
              <div className="p-3 rounded bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-mono">
                {errorMsg}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Compression Output & Analytics */}
        <div className="lg:col-span-6 space-y-4">
          {/* Key Metrics Stats Row */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl bg-[#0c0c0e] border border-white/10 space-y-1">
              <span className="text-[11px] font-medium text-gray-400 flex items-center gap-1">
                <TrendingDown className="w-3.5 h-3.5 text-emerald-400" />
                Token Saved
              </span>
              <p className="text-xl font-bold font-mono text-emerald-400">
                -{percentSaved}%
              </p>
              <span className="text-[10px] text-gray-500 font-mono">
                Saved {savedTokens} Tokens
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-[#0c0c0e] border border-white/10 space-y-1">
              <span className="text-[11px] font-medium text-gray-400 flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                Est. Cost Reduction
              </span>
              <p className="text-xl font-bold font-mono text-emerald-400">
                ${dollarsSaved.toFixed(2)}
              </p>
              <span className="text-[10px] text-gray-500 font-mono">
                / 100k Agent Runs
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-[#0c0c0e] border border-white/10 space-y-1">
              <span className="text-[11px] font-medium text-gray-400 flex items-center gap-1">
                <Layers className="w-3.5 h-3.5 text-emerald-400" />
                TTFT Speedup
              </span>
              <p className="text-xl font-bold font-mono text-emerald-400">
                ~{(percentSaved * 0.45).toFixed(1)}s
              </p>
              <span className="text-[10px] text-gray-500 font-mono">
                Reduced Latency
              </span>
            </div>
          </div>

          {/* Compressed Output Code Box */}
          <div className="p-4 rounded-xl bg-[#0c0c0e] border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-semibold text-white">AST Compressed High-Density Context:</span>
              </div>
              <button
                onClick={handleCopy}
                disabled={!result && !inputCode}
                className="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-xs font-mono text-gray-300 flex items-center gap-1 transition-colors border border-white/10"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
            </div>

            <pre className="p-3 font-mono text-xs bg-[#050506] text-emerald-300 rounded border border-white/10 max-h-72 overflow-y-auto leading-relaxed whitespace-pre-wrap">
              {result ? result.compressedContent : `// 运行上方算法或选择预设体验 AST 瘦身效果\n// 点击 "Execute AST Context Compression"`}
            </pre>

            {/* Extracted AST Signatures Badge List */}
            {result && result.keySignatures && result.keySignatures.length > 0 && (
              <div className="pt-2 border-t border-white/5 space-y-2">
                <span className="text-[11px] font-mono text-gray-400">Preserved Signatures ({result.keySignatures.length}):</span>
                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                  {result.keySignatures.map((sig, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-emerald-300 font-mono text-[10px]">
                      {sig}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Recharts Visual Comparison */}
          <div className="p-4 rounded-xl bg-[#0c0c0e] border border-white/10 space-y-2">
            <span className="text-xs font-mono text-gray-400">Context Volume Comparison (Tokens)</span>
            <div className="h-32 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ left: 10, right: 20, top: 10, bottom: 5 }}>
                  <XAxis type="number" stroke="#52525b" fontSize={10} />
                  <YAxis type="category" dataKey="name" stroke="#a1a1aa" fontSize={11} width={130} />
                  <Tooltip contentStyle={{ backgroundColor: '#0c0c0e', borderColor: '#27272a', borderRadius: '4px', fontSize: '12px', color: '#e4e4e7' }} />
                  <Bar dataKey="tokens" radius={[0, 4, 4, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
