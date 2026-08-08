import React, { useState } from "react";
import { DollarSign, TrendingDown, Users, Calculator, Sparkles, Layers, Download, Check, ShieldCheck } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, BarChart, Bar, Cell } from "recharts";

interface ModelPricing {
  id: string;
  name: string;
  inputCostPerM: number; // $ per million tokens
  outputCostPerM: number;
  badge: string;
}

const LLM_MODELS: ModelPricing[] = [
  { id: 'claude-45-sonnet', name: 'Claude 4.5 Sonnet', inputCostPerM: 3.00, outputCostPerM: 15.00, badge: 'Coding 首选' },
  { id: 'gpt-5', name: 'GPT-5', inputCostPerM: 1.25, outputCostPerM: 10.00, badge: 'OpenAI 旗舰' },
  { id: 'gemini-3-pro', name: 'Gemini 3 Pro', inputCostPerM: 1.25, outputCostPerM: 10.00, badge: '超长上下文' },
  { id: 'deepseek-v3', name: 'DeepSeek V3.2', inputCostPerM: 0.28, outputCostPerM: 0.42, badge: '极致性价比' },
  { id: 'qwen-max', name: 'Qwen3-Max', inputCostPerM: 0.80, outputCostPerM: 3.20, badge: '阿里通义' },
  { id: 'glm-4plus', name: '智谱 GLM-4-Plus', inputCostPerM: 0.50, outputCostPerM: 2.00, badge: '国产兼容' },
];

// 价格说明：单价为 2026 年公开参考价（$ / 百万 tokens），实际以官方计费为准

export const RoiCalculator: React.FC = () => {
  const [selectedModelId, setSelectedModelId] = useState<string>('claude-45-sonnet');
  const [teamSize, setTeamSize] = useState<number>(10);
  const [dailyQueriesPerDev, setDailyQueriesPerDev] = useState<number>(80);
  const [avgTokensPerQuery, setAvgTokensPerQuery] = useState<number>(45000); // 45k tokens average context
  const [compressionRatio, setCompressionRatio] = useState<number>(65); // 65% AST compression
  const [copiedReport, setCopiedReport] = useState<boolean>(false);

  const currentModel = LLM_MODELS.find(m => m.id === selectedModelId) || LLM_MODELS[0];

  // Calculations
  const totalDailyQueries = teamSize * dailyQueriesPerDev;
  const rawDailyTokens = totalDailyQueries * avgTokensPerQuery;
  const savedDailyTokens = rawDailyTokens * (compressionRatio / 100);
  const compressedDailyTokens = rawDailyTokens - savedDailyTokens;

  // Monthly (22 working days)
  const monthlyWorkDays = 22;
  const rawMonthlyTokensM = (rawDailyTokens * monthlyWorkDays) / 1000000;
  const savedMonthlyTokensM = (savedDailyTokens * monthlyWorkDays) / 1000000;

  // Monthly Cost Calculations
  const monthlyCostRaw = rawMonthlyTokensM * currentModel.inputCostPerM;
  const monthlyCostCompressed = (rawMonthlyTokensM - savedMonthlyTokensM) * currentModel.inputCostPerM;
  const monthlyCostSaved = monthlyCostRaw - monthlyCostCompressed;
  const yearlyCostSaved = monthlyCostSaved * 12;

  // Latency TTFT Savings (approx 0.04s saved per 1,000 tokens compressed)
  const dailyTimeSavedHours = (savedDailyTokens / 1000) * 0.035 / 3600;

  // 12-Month Projection Data
  const projectionData = Array.from({ length: 12 }, (_, i) => {
    const month = i + 1;
    return {
      month: `M${month}`,
      rawCost: Math.round(monthlyCostRaw * month),
      optimizedCost: Math.round(monthlyCostCompressed * month),
      savings: Math.round(monthlyCostSaved * month)
    };
  });

  const modelComparisonData = LLM_MODELS.map(m => {
    const rawM = rawMonthlyTokensM * m.inputCostPerM;
    const optM = (rawMonthlyTokensM - savedMonthlyTokensM) * m.inputCostPerM;
    return {
      name: m.name,
      savedMonthly: Math.round(rawM - optM),
      rawMonthly: Math.round(rawM)
    };
  });

  const handleCopySummary = () => {
    const reportText = `=== ContextForge AST Compression ROI Executive Report ===
Model: ${currentModel.name}
Team Size: ${teamSize} Developers
Daily Queries / Dev: ${dailyQueriesPerDev}
Average Context Size: ${(avgTokensPerQuery / 1000).toFixed(0)}k Tokens
AST Compression Ratio: ${compressionRatio}%

--- Financial Impact ---
Raw Monthly LLM Bill: $${monthlyCostRaw.toLocaleString('en-US', { maximumFractionDigits: 0 })}
Optimized Monthly Bill: $${monthlyCostCompressed.toLocaleString('en-US', { maximumFractionDigits: 0 })}
Monthly Dollar Savings: $${monthlyCostSaved.toLocaleString('en-US', { maximumFractionDigits: 0 })}/mo
Annual Savings (12 Months): $${yearlyCostSaved.toLocaleString('en-US', { maximumFractionDigits: 0 })}/year
Monthly Tokens Saved: ${(savedMonthlyTokensM).toFixed(1)}M Tokens
Est. Dev Hours Saved / Mo: ${(dailyTimeSavedHours * monthlyWorkDays).toFixed(1)} Hours
`;
    navigator.clipboard.writeText(reportText);
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 2000);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Overview Banner */}
      <div className="p-5 rounded-xl bg-[#0c0c0e] border border-white/10 space-y-2">
        <div className="flex items-center gap-2">
          <Calculator className="w-5 h-5 text-emerald-400" />
          <h2 className="text-base font-semibold text-white tracking-tight">Token Cost & ROI Savings Calculator</h2>
        </div>
        <p className="text-xs text-gray-400 leading-relaxed">
          计算采用 ContextForge AST 上下文压缩后，为团队带来的真实 <strong>LLM API 账单降低、推理延迟加速与年化 ROI 回报</strong>。
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left Inputs Panel */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-xl bg-[#0c0c0e] border border-white/10 space-y-4 text-xs">
            <span className="font-semibold text-white block border-b border-white/5 pb-2 uppercase tracking-widest text-[11px] font-mono">
              1. Team & LLM Parameters
            </span>

            {/* Model Selector */}
            <div className="space-y-1.5">
              <label className="text-gray-300 font-medium">Select LLM Model & Pricing:</label>
              <div className="grid grid-cols-1 gap-2">
                {LLM_MODELS.map((model) => (
                  <button
                    key={model.id}
                    onClick={() => setSelectedModelId(model.id)}
                    className={`p-2.5 rounded border text-left flex items-center justify-between transition-all ${
                      selectedModelId === model.id
                        ? 'bg-white/10 border-emerald-500/50 text-white font-semibold'
                        : 'bg-[#050506] border-white/10 text-gray-400 hover:text-gray-200'
                    }`}
                  >
                    <div>
                      <div className="font-mono font-medium text-xs text-white">{model.name}</div>
                      <div className="text-[10px] text-gray-500">${model.inputCostPerM.toFixed(2)} / M Input Tokens</div>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-emerald-400 border border-white/10 font-mono">
                      {model.badge}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Sliders */}
            <div className="space-y-4 pt-2 border-t border-white/5">
              {/* Team Size Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between font-mono text-xs">
                  <span className="text-gray-300 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-emerald-400" /> Team Size (Engineers):
                  </span>
                  <span className="text-emerald-400 font-bold">{teamSize} Devs</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={200}
                  value={teamSize}
                  onChange={(e) => setTeamSize(Number(e.target.value))}
                  className="w-full accent-emerald-400 cursor-pointer"
                />
              </div>

              {/* Daily Queries Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between font-mono text-xs">
                  <span className="text-gray-300">Daily Agent Prompts / Dev:</span>
                  <span className="text-emerald-400 font-bold">{dailyQueriesPerDev} Requests</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={300}
                  step={10}
                  value={dailyQueriesPerDev}
                  onChange={(e) => setDailyQueriesPerDev(Number(e.target.value))}
                  className="w-full accent-emerald-400 cursor-pointer"
                />
              </div>

              {/* Average Tokens Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between font-mono text-xs">
                  <span className="text-gray-300">Avg Raw Context Size:</span>
                  <span className="text-emerald-400 font-bold">{(avgTokensPerQuery / 1000).toFixed(0)}k Tokens</span>
                </div>
                <input
                  type="range"
                  min={10000}
                  max={150000}
                  step={5000}
                  value={avgTokensPerQuery}
                  onChange={(e) => setAvgTokensPerQuery(Number(e.target.value))}
                  className="w-full accent-emerald-400 cursor-pointer"
                />
              </div>

              {/* Compression Depth Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between font-mono text-xs">
                  <span className="text-gray-300 flex items-center gap-1">
                    <TrendingDown className="w-3.5 h-3.5 text-emerald-400" /> AST Compression Ratio:
                  </span>
                  <span className="text-emerald-400 font-bold">{compressionRatio}% Pruned</span>
                </div>
                <input
                  type="range"
                  min={30}
                  max={85}
                  step={5}
                  value={compressionRatio}
                  onChange={(e) => setCompressionRatio(Number(e.target.value))}
                  className="w-full accent-emerald-400 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-gray-500 font-mono pt-1">
                  <span>Standard AST (50%)</span>
                  <span>Deep AST (65%)</span>
                  <span>Signature Only (85%)</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Output & Charts Panel */}
        <div className="lg:col-span-7 space-y-4">
          {/* Key Metrics Header Grid */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-4 rounded-xl bg-[#0c0c0e] border border-white/10 space-y-1">
              <span className="text-[11px] font-mono text-gray-400 flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5 text-emerald-400" /> Monthly Savings
              </span>
              <p className="text-2xl font-bold font-mono text-emerald-400">
                ${Math.round(monthlyCostSaved).toLocaleString()}
              </p>
              <span className="text-[10px] text-gray-500 font-mono">
                Was ${Math.round(monthlyCostRaw).toLocaleString()}/mo
              </span>
            </div>

            <div className="p-4 rounded-xl bg-[#0c0c0e] border border-white/10 space-y-1">
              <span className="text-[11px] font-mono text-gray-400 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" /> Annual ROI
              </span>
              <p className="text-2xl font-bold font-mono text-emerald-400">
                ${Math.round(yearlyCostSaved).toLocaleString()}
              </p>
              <span className="text-[10px] text-gray-500 font-mono">
                12-Month Projection
              </span>
            </div>

            <div className="p-4 rounded-xl bg-[#0c0c0e] border border-white/10 space-y-1">
              <span className="text-[11px] font-mono text-gray-400 flex items-center gap-1">
                <Layers className="w-3.5 h-3.5 text-emerald-400" /> Monthly Token Reduction
              </span>
              <p className="text-2xl font-bold font-mono text-emerald-400">
                {savedMonthlyTokensM.toFixed(1)}M
              </p>
              <span className="text-[10px] text-gray-500 font-mono">
                Tokens Pruned / Month
              </span>
            </div>
          </div>

          {/* Cumulative Savings Chart */}
          <div className="p-4 rounded-xl bg-[#0c0c0e] border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-semibold text-gray-200">
                Cumulative Cost Savings over 12 Months ($ USD)
              </span>
              <button
                onClick={handleCopySummary}
                className="px-3 py-1 rounded bg-white/5 hover:bg-white/10 text-xs font-mono text-gray-300 flex items-center gap-1.5 border border-white/10 transition-colors"
              >
                {copiedReport ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Download className="w-3.5 h-3.5" />}
                <span>{copiedReport ? "Report Copied!" : "Export Executive Summary"}</span>
              </button>
            </div>

            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={projectionData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="roiGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" stroke="#52525b" fontSize={11} />
                  <YAxis stroke="#52525b" fontSize={11} />
                  <Tooltip contentStyle={{ backgroundColor: '#0c0c0e', borderColor: '#27272a', borderRadius: '4px', fontSize: '12px', color: '#e4e4e7' }} />
                  <Area type="monotone" dataKey="savings" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#roiGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Model Comparison Breakdown */}
          <div className="p-4 rounded-xl bg-[#0c0c0e] border border-white/10 space-y-3">
            <span className="text-xs font-mono text-gray-400 block">
              Estimated Monthly Savings Across Top LLMs:
            </span>
            <div className="h-36 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={modelComparisonData} layout="vertical" margin={{ left: 10, right: 20, top: 0, bottom: 0 }}>
                  <XAxis type="number" stroke="#52525b" fontSize={10} />
                  <YAxis type="category" dataKey="name" stroke="#a1a1aa" fontSize={11} width={130} />
                  <Tooltip contentStyle={{ backgroundColor: '#0c0c0e', borderColor: '#27272a', borderRadius: '4px', fontSize: '12px', color: '#e4e4e7' }} />
                  <Bar dataKey="savedMonthly" radius={[0, 4, 4, 0]} fill="#10b981">
                    {modelComparisonData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? '#10b981' : '#22c55e'} />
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
