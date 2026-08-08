import React, { useState } from "react";
import { PROJECT_METADATA } from "../data/openSourceBlueprintData";
import { getStoredApiConfig } from "../utils/apiConfig";
import { FileText, Sparkles, Copy, Check, Eye, Edit3, Star, RefreshCw, Terminal, Layers } from "lucide-react";

export const ReadmeStudio: React.FC = () => {
  const [projectName, setProjectName] = useState<string>(PROJECT_METADATA.name);
  const [tagline, setTagline] = useState<string>(PROJECT_METADATA.tagline);
  const [targetStars, setTargetStars] = useState<number>(10000);
  const [featureFocus, setFeatureFocus] = useState<string>(
    "70% Token 瘦身, @babel/parser AST 精确修剪, 零配置 MCP Server 接入, 极速 TypeScript 引擎, Cursor & Claude Desktop 原生适配"
  );
  const [viewMode, setViewMode] = useState<'preview' | 'raw'>('preview');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [language, setLanguage] = useState<'en' | 'zh'>('zh');

  const defaultMarkdown = `# ${projectName}
> **${tagline}**

[![GitHub Stars](https://img.shields.io/badge/GitHub%20Stars-${targetStars}%2B-gold?style=for-the-badge&logo=github)](https://github.com)
[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg?style=for-the-badge)](LICENSE)
[![Build Status](https://img.shields.io/badge/Build-Passing-emerald.svg?style=for-the-badge)](https://github.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8%2B-blue.svg?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![MCP Compliant](https://img.shields.io/badge/MCP-Protocol%20v1.0-purple.svg?style=for-the-badge)](https://modelcontextprotocol.io)

---

## 💡 Why ${projectName}?

In 2026, developers heavily rely on AI Coding Agents (**Cursor, Claude Code, Cline, Windsurf**). However, sending full repository contexts results in **huge token bills ($500+/mo)** and **context drift**.

\`${projectName}\` acts as an **AST-aware intelligent firewall** that prunes implementation noise while retaining 100% precise interface/type contracts.

---

## ⚡ Quickstart

### Option 1: Zero-Config MCP Server (Cursor & Claude Desktop)
Add to your \`claude_desktop_config.json\` or Cursor MCP settings:

\`\`\`json
{
  "mcpServers": {
    "contextforge": {
      "command": "npx",
      "args": ["-y", "contextforge-mcp@latest"]
    }
  }
}
\`\`\`

### Option 2: CLI Usage
\`\`\`bash
# Compress a single file or directory context
npx contextforge compress ./src --reduction 65
\`\`\`

---

## 📊 Benchmarks

| Project / Tool | Token Reduction | Latency (TTFT) | Monthly Cost (100k Queries) |
| :--- | :--- | :--- | :--- |
| **Raw Uncompressed Context** | 0% | 8.2s | $1,250 |
| Standard Vector Chunking | 35% | 5.1s | $812 |
| **⚡ ${projectName} (AST Pruning)** | **68.4%** | **2.1s** | **$395 (Saved $855/mo)** |

---

## 🛠️ Architecture Overview

\`\`\`ascii
+-----------------------+     +-------------------------------+     +--------------------+
|  Cursor / Claude Code | --> |  ContextForge MCP Server (TS) | --> | @babel/parser   |
|  AI Agent Prompt      |     |  JSON-RPC 2.0 Router          |     | AST Compressor     |
+-----------------------+     +-------------------------------+     +--------------------+
                                                                             |
                                                                             v
                                                                    High-Density Prompt
\`\`\`

---

## 📄 License
Licensed under Apache 2.0. Built with ❤️ for the 2026 AI developer community.`;

  const [readmeContent, setReadmeContent] = useState<string>(defaultMarkdown);

  const handleGenerate = async () => {
    setIsLoading(true);
    try {
      const resp = await fetch("/api/generate-readme", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectName,
          tagline,
          targetStars,
          featureFocus,
          language,
          customApiConfig: getStoredApiConfig(),
        }),
      });

      const data = await resp.json();
      if (data.readme) {
        setReadmeContent(data.readme);
      }
    } catch (err) {
      console.error("Failed to generate README:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(readmeContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header Info */}
      <div className="p-5 rounded-xl bg-[#0c0c0e] border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base font-semibold text-white tracking-tight">GitHub High-Star README Studio & Generator</h2>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            GitHub 爆款开源项目的 README 需具备：清晰的痛点文案、矢量 Badge 勋章、直观的基准测试 (Benchmark) 对比表格与 Quickstart 零配置命令。
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode('preview')}
            className={`px-3 py-1.5 rounded text-xs font-mono font-semibold flex items-center gap-1.5 transition-all ${
              viewMode === 'preview' ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30' : 'bg-white/5 text-gray-400 border border-white/10 hover:text-gray-200'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Preview Render
          </button>

          <button
            onClick={() => setViewMode('raw')}
            className={`px-3 py-1.5 rounded text-xs font-mono font-semibold flex items-center gap-1.5 transition-all ${
              viewMode === 'raw' ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30' : 'bg-white/5 text-gray-400 border border-white/10 hover:text-gray-200'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            Markdown Source
          </button>
        </div>
      </div>

      {/* Editor & Parameters Panel */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left Inputs */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-xl bg-[#0c0c0e] border border-white/10 space-y-3 text-xs">
            <span className="font-semibold text-gray-200 block border-b border-white/5 pb-2">
              Project Pitch Configuration
            </span>

            <div className="space-y-1">
              <label className="text-gray-400 font-medium">Project Name:</label>
              <input
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                className="w-full p-2 bg-[#050506] text-gray-200 rounded border border-white/10 font-mono text-xs focus:outline-none focus:border-emerald-500/50"
              />
            </div>

            <div className="space-y-1">
              <label className="text-gray-400 font-medium">Tagline / Slogan:</label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="w-full p-2 bg-[#050506] text-gray-200 rounded border border-white/10 text-xs focus:outline-none focus:border-emerald-500/50"
              />
            </div>

            <div className="space-y-1">
              <label className="text-gray-400 font-medium">Target Star Goal Badge:</label>
              <input
                type="number"
                value={targetStars}
                onChange={(e) => setTargetStars(Number(e.target.value))}
                className="w-full p-2 bg-[#050506] text-gray-200 rounded border border-white/10 text-xs focus:outline-none focus:border-emerald-500/50 font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-gray-400 font-medium">Key Highlights:</label>
              <textarea
                value={featureFocus}
                onChange={(e) => setFeatureFocus(e.target.value)}
                rows={3}
                className="w-full p-2 bg-[#050506] text-gray-200 rounded border border-white/10 text-xs focus:outline-none focus:border-emerald-500/50"
              />
            </div>

            {/* 语言切换 */}
            <div className="flex items-center gap-2 pt-1">
              <span className="text-gray-400 font-medium">输出语言:</span>
              <div className="flex rounded overflow-hidden border border-white/10">
                <button
                  onClick={() => setLanguage('zh')}
                  className={`px-3 py-1 text-xs font-mono transition-colors ${
                    language === 'zh' ? 'bg-emerald-500 text-black font-semibold' : 'bg-white/5 text-gray-400 hover:text-gray-200'
                  }`}
                >
                  中文
                </button>
                <button
                  onClick={() => setLanguage('en')}
                  className={`px-3 py-1 text-xs font-mono transition-colors ${
                    language === 'en' ? 'bg-emerald-500 text-black font-semibold' : 'bg-white/5 text-gray-400 hover:text-gray-200'
                  }`}
                >
                  English
                </button>
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={isLoading}
              className="w-full py-2.5 px-3 rounded bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/20 transition-all disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Gemini Re-synthesizing README...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 fill-black" />
                  <span>Synthesize README via Gemini</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Output */}
        <div className="lg:col-span-8 space-y-3">
          <div className="p-4 rounded-xl bg-[#0c0c0e] border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-200">
                {viewMode === 'preview' ? "README.md Rendered Preview" : "README.md Raw Markdown"}
              </span>

              <button
                onClick={handleCopy}
                className="px-3 py-1 rounded bg-white/5 hover:bg-white/10 text-xs font-mono text-gray-300 flex items-center gap-1.5 transition-colors border border-white/10"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied Markdown" : "Copy Source"}</span>
              </button>
            </div>

            {viewMode === 'raw' ? (
              <textarea
                value={readmeContent}
                onChange={(e) => setReadmeContent(e.target.value)}
                rows={22}
                className="w-full p-4 font-mono text-xs bg-[#050506] text-gray-200 rounded border border-white/10 focus:outline-none focus:border-emerald-500/50 leading-relaxed"
              />
            ) : (
              <div className="p-6 bg-[#050506] rounded border border-white/10 max-h-[580px] overflow-y-auto space-y-4 text-gray-300 text-xs leading-relaxed font-sans">
                {/* Visual Header Render */}
                <div className="space-y-3 border-b border-white/10 pb-4">
                  <h1 className="text-2xl font-light text-white">{projectName}</h1>
                  <p className="text-gray-400 text-sm italic font-medium">"{tagline}"</p>
                  
                  {/* Badges row */}
                  <div className="flex flex-wrap gap-2 pt-1 font-mono">
                    <span className="px-2.5 py-1 rounded bg-white/5 text-emerald-400 border border-white/10 text-[11px] font-semibold flex items-center gap-1">
                      <Star className="w-3 h-3 fill-emerald-400" /> Stars: {targetStars}+
                    </span>
                    <span className="px-2.5 py-1 rounded bg-white/5 text-gray-300 border border-white/10 text-[11px] font-semibold">
                      License: Apache 2.0
                    </span>
                    <span className="px-2.5 py-1 rounded bg-white/5 text-emerald-400 border border-white/10 text-[11px] font-semibold">
                      Build: Passing
                    </span>
                    <span className="px-2.5 py-1 rounded bg-white/5 text-emerald-300 border border-white/10 text-[11px] font-semibold">
                      MCP Compliant v1.0
                    </span>
                  </div>
                </div>

                {/* Body Render */}
                <div className="space-y-3">
                  <h2 className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-widest">⚡ Quickstart</h2>
                  <div className="p-3 bg-[#0c0c0e] rounded font-mono text-[11px] text-emerald-300 border border-white/10">
                    <p className="text-gray-500">// 零配置直接在 Cursor 或 Claude Desktop 中运行 MCP</p>
                    <p>npx -y contextforge-mcp@latest</p>
                  </div>

                  <h2 className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-widest pt-2">📊 Benchmark</h2>
                  <div className="overflow-x-auto border border-white/10 rounded">
                    <table className="w-full text-left text-[11px]">
                      <thead className="bg-[#0c0c0e] text-gray-300 border-b border-white/10 font-mono">
                        <tr>
                          <th className="p-2">Solution</th>
                          <th className="p-2">Token Savings</th>
                          <th className="p-2">Latency</th>
                          <th className="p-2">Est. Monthly Cost</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5 font-mono">
                        <tr>
                          <td className="p-2 text-gray-400">Raw Context</td>
                          <td className="p-2 text-rose-400">0%</td>
                          <td className="p-2">8.2s</td>
                          <td className="p-2 text-rose-400">$1,250</td>
                        </tr>
                        <tr className="bg-emerald-500/10 font-semibold text-emerald-300">
                          <td className="p-2 text-emerald-300">⚡ {projectName} (AST)</td>
                          <td className="p-2">68.4%</td>
                          <td className="p-2">2.1s</td>
                          <td className="p-2 text-emerald-400">$395 (Saved $855/mo)</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
