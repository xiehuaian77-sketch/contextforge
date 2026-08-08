import React from "react";
import { PAIN_POINT_ANALYSIS, PROJECT_METADATA } from "../data/openSourceBlueprintData";
import { Flame, ShieldAlert, Cpu, Sparkles, CheckCircle2, ArrowRight, DollarSign, Zap } from "lucide-react";

interface PainPointAnalysisProps {
  onGoToCompressor: () => void;
}

export const PainPointAnalysis: React.FC<PainPointAnalysisProps> = ({ onGoToCompressor }) => {
  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Top Banner Recommendation Hero */}
      <div className="relative overflow-hidden rounded-xl bg-[#0c0c0e] border border-white/10 p-6 md:p-8 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-4xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-white/5 border border-white/10 text-emerald-400 text-xs font-mono tracking-wide">
            <Flame className="w-4 h-4 text-emerald-400" />
            2026 GitHub High-Star Blueprint Focus
          </div>

          <h1 className="text-2xl sm:text-4xl font-light text-white tracking-tight leading-tight">
            全栈 AI Agent 上下文 AST 压缩器 & MCP 智能路由中间件
            <span className="block mt-1 font-mono text-lg sm:text-2xl text-emerald-400 font-semibold">
              ({PROJECT_METADATA.name} - Open Source Engine)
            </span>
          </h1>

          <p className="text-gray-400 text-sm sm:text-base leading-relaxed">
            随着 Cursor、Claude Code、Cline、Windsurf 及 Devin 等 AI 编程智能体的全面普及，开发者正面临前所未有的 <strong className="text-emerald-300">“Token 账单爆炸”</strong> 与 <strong className="text-emerald-300">“上下文幻觉噪音”</strong> 痛点。这是一个具备 <strong>高技术壁垒（TypeScript + @babel/parser AST 语义分析）</strong>、<strong>刚性使用场景</strong>、且能实现 <strong>“5 分钟内快速见效”</strong> 的极佳开源选题。
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={onGoToCompressor}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-sm shadow-lg shadow-emerald-500/20 transition-all active:scale-[0.98]"
            >
              <Zap className="w-4 h-4 fill-black" />
              进入 Live 压缩实验室体验
              <ArrowRight className="w-4 h-4" />
            </button>
            <div className="text-xs text-gray-400 flex items-center gap-2 px-3 py-2 rounded bg-white/5 border border-white/10 font-mono">
              <span>Tech Stack:</span>
              <span className="text-gray-200 font-medium">TypeScript · @babel/parser · MCP · Node</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2026 Developer Pain Points Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-emerald-400" />
          <h2 className="text-base font-semibold text-white tracking-tight uppercase tracking-wider text-xs">1. 2026 年开发者三大核心痛点分析</h2>
        </div>

        <div className="grid md:grid-cols-3 gap-4 grid-cols-1">
          {PAIN_POINT_ANALYSIS.problemStatements.map((item, idx) => (
            <div
              key={idx}
              className="p-5 rounded-lg bg-[#0c0c0e] border border-white/10 hover:border-emerald-500/40 transition-colors space-y-3 relative"
            >
              <div className="w-8 h-8 rounded bg-white/5 border border-white/10 flex items-center justify-center text-emerald-400 font-mono font-bold text-xs">
                0{idx + 1}
              </div>
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                {item.issue}
              </h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                {item.detail}
              </p>
              <div className="pt-2 border-t border-white/5 text-[11px] text-emerald-300 font-medium flex items-start gap-1">
                <span className="shrink-0 font-bold font-mono">Impact:</span>
                <span>{item.impact}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Why This Project Can Quickly Reach High Stars */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-emerald-400" />
          <h2 className="text-base font-semibold text-white uppercase tracking-wider text-xs">2. 为何该选题能在 GitHub 迅速砍获高 Star？</h2>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {PAIN_POINT_ANALYSIS.whyHighStars.map((factor, idx) => (
            <div
              key={idx}
              className="p-5 rounded-lg bg-[#0c0c0e] border border-white/10 hover:border-emerald-500/40 transition-colors flex items-start gap-3"
            >
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-emerald-300">{factor.factor}</h3>
                <p className="text-xs text-gray-400 leading-relaxed">{factor.reason}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Key Feature & Value Proposition Breakdown */}
      <div className="p-6 rounded-xl bg-[#0c0c0e] border border-white/10 space-y-4">
        <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
          <Cpu className="w-4 h-4 text-emerald-400" />
          3. 核心功能与商业/开源护城河
        </h2>

        <div className="grid sm:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-lg bg-white/5 border border-white/10 space-y-2">
            <div className="font-semibold text-white text-sm flex items-center gap-2">
              <Zap className="w-4 h-4 text-emerald-400" />
              AST 语法感知修剪
            </div>
            <p className="text-gray-400 leading-relaxed">
              区别于简单的文本截断，利用 @babel/parser 语法树保留所有 <code>interface</code>、<code>type</code> 和函数签名，将函数内部冗长实现自动坍缩，保证 LLM 准确理解全局 API 关系。
            </p>
          </div>

          <div className="p-4 rounded-lg bg-white/5 border border-white/10 space-y-2">
            <div className="font-semibold text-white text-sm flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-400" />
              即插即用 MCP 伺服中间件
            </div>
            <p className="text-gray-400 leading-relaxed">
              兼容 Anthropic MCP JSON-RPC 2.0 规范，以本地 stdio 或 HTTP 代理的形式一键接入 Cursor / Claude Desktop / Windsurf，免去改动既有代码。
            </p>
          </div>

          <div className="p-4 rounded-lg bg-white/5 border border-white/10 space-y-2">
            <div className="font-semibold text-white text-sm flex items-center gap-2">
              <Cpu className="w-4 h-4 text-emerald-400" />
              Node 原生极速解析
            </div>
            <p className="text-gray-400 leading-relaxed">
              核心引擎为 TypeScript 实现的轻量 AST 压缩器（基于 @babel/parser），无需额外运行时，毫秒级完成万行级代码上下文压缩。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
