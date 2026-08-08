import React, { useState } from "react";
import { Share2, Terminal, Copy, Check, Sparkles, Send, FileCode2, Cpu, Globe, ArrowRight } from "lucide-react";
import { PROJECT_METADATA } from "../data/openSourceBlueprintData";
import { getStoredApiConfig } from "../utils/apiConfig";

type PlatformType = 'hn' | 'twitter' | 'ph' | 'reddit' | 'mcp_json';

export const LaunchKitGenerator: React.FC = () => {
  const [activePlatform, setActivePlatform] = useState<PlatformType>('hn');
  const [copied, setCopied] = useState<boolean>(false);
  const [customKeyword, setCustomKeyword] = useState<string>("AST context compression, Cursor MCP plugin, token savings");
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [language, setLanguage] = useState<'en' | 'zh'>('zh');

  // Contents
  const [hnContent, setHnContent] = useState<string>(
`Show HN: ContextForge – I slashed my Claude Code API bill by 70% with 10ms AST context pruning

Hey HN! I'm building ContextForge (https://github.com/hyperion-org/contextforge), an open-source AST context compressor and MCP middleware written in TypeScript.

## The Problem
When using AI coding assistants like Cursor, Claude Code, and Windsurf, sending full files (with redundant function bodies and helper logic) quickly burns through context windows and generates $1,000+ monthly API bills.

## How ContextForge Solves It
1. Uses @babel/parser AST parsing to extract types, exported interfaces, and method signatures.
2. Collapses internal implementation blocks into concise structural representations.
3. Exposes an MCP (Model Context Protocol) stdio proxy so Cursor & Claude Desktop work automatically out of the box.

## Benchmarks
- 10,000 LOC TypeScript file pruned from 45,000 tokens -> 12,200 tokens (72.8% reduction)
- @babel/parser AST execution time: ~4ms
- Tested across TypeScript, JavaScript, Python, Go, and C++

Try it instantly via CLI:
$ npx -y contextforge-mcp@latest

Would love your feedback on our AST pruning strategies and MCP server integration!`
  );

  const [twitterThread, setTwitterThread] = useState<string[]>(arrayTwitterThread());

  function arrayTwitterThread(): string[] {
    return [
      `1/7 🚀 I was spending $1,200/month on Claude 3.7 Sonnet for coding.

Last week, I built ContextForge: an open-source TypeScript AST context compressor that dropped my LLM API bill by 70% without sacrificing code intelligence.

Here is how it works 👇`,

      `2/7 🛑 The Problem with Raw Context:
When you feed full code files to LLM agents, 80% of the tokens are spent on internal function implementations, local variables, and verbose boilerplate.

The LLM doesn't need to see the body of every helper function to generate correct code!`,

      `3/7 ⚡ The Solution: @babel/parser AST Pruning
ContextForge parses your code into an Abstract Syntax Tree in ~4ms (written in TypeScript).

It strips implementation bodies while retaining 100% of interfaces, type signatures, exported functions, and doc annotations.`,

      `4/7 🔌 Native MCP (Model Context Protocol) Support
It hooks directly into Cursor, Windsurf, and Claude Desktop via stdio JSON-RPC.

No code modifications needed! Just add contextforge to your mcp.json config and your AI agent automatically consumes AST-pruned context.`,

      `5/7 📊 Benchmarks across 10,000 LOC:
• Raw Code: 48,000 Tokens (~$0.14 per prompt)
• Pruned Code: 13,500 Tokens (~$0.04 per prompt)
• Latency: TTFT sped up by 3.8 seconds

Total annual savings for a 10-person dev team: ~$24,000/year 💰`,

      `6/7 📦 Try it out (100% Open Source under Apache 2.0):
GitHub: https://github.com/hyperion-org/contextforge
CLI: npx -y contextforge-mcp@latest

Star the repo if you want to support open-source AI agent tooling! ⭐`,

      `7/7 💬 What languages do you want AST support for next? Currently supporting TS/JS, Python, Go, and C++. Drop a comment below!`
    ];
  }

  const [phPitch, setPhPitch] = useState<string>(
`Product Name: ContextForge
Tagline: Slashes AI Agent API Bills by 70% with 10ms AST Context Compression
Description: ContextForge is a local-first AST context compressor and MCP server for Cursor, Windsurf, and Claude Desktop. It uses @babel/parser AST syntax trees to collapse redundant function implementations while preserving 100% of method signatures and interfaces, cutting LLM token usage and latency dramatically.`
  );

  const [redditPost, setRedditPost] = useState<string>(
`Title: I built an open-source TypeScript tool to compress LLM code context by 70% (r/LocalLLM)

Hey everyone,

Like many of you, I've been using Claude 3.7 Sonnet and DeepSeek R1 for daily development. But feeding 50k+ token codebases into AI agents gets expensive and slow.

I created ContextForge: a CLI & MCP server built in TypeScript using @babel/parser. Instead of naive line truncation, it parses syntax trees to extract exact types, interface signatures, and exported declarations.

Key Features:
- Written in TypeScript for fast @babel/parser parsing speed
- Native Anthropic MCP JSON-RPC protocol support
- Built-in token & cost savings estimator

Check out the GitHub repo: https://github.com/hyperion-org/contextforge
Feedback & PRs are super welcome!`
  );

  const [mcpConfigJson, setMcpConfigJson] = useState<string>(
JSON.stringify({
  "mcpServers": {
    "contextforge-ast": {
      "command": "npx",
      "args": [
        "-y",
        "contextforge-mcp@latest"
      ],
      "env": {
        "AST_COMPRESSION_LEVEL": "standard",
        "PRESERVE_JSDOC": "true"
      }
    }
  }
}, null, 2)
  );

  const getActiveContentString = (): string => {
    switch (activePlatform) {
      case 'hn': return hnContent;
      case 'twitter': return twitterThread.join('\n\n---\n\n');
      case 'ph': return phPitch;
      case 'reddit': return redditPost;
      case 'mcp_json': return mcpConfigJson;
      default: return '';
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getActiveContentString());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRegenerate = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch('/api/generate-launch-copy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platform: activePlatform,
          keyword: customKeyword,
          projectName: PROJECT_METADATA.name,
          language,
          customApiConfig: getStoredApiConfig(),
        })
      });
      if (response.ok) {
        const data = await response.json();
        if (data.content) {
          if (activePlatform === 'hn') setHnContent(data.content);
          else if (activePlatform === 'twitter') setTwitterThread(data.content.split('\n\n---\n\n'));
          else if (activePlatform === 'ph') setPhPitch(data.content);
          else if (activePlatform === 'reddit') setRedditPost(data.content);
        }
      }
    } catch {
      // Keep existing content
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Banner */}
      <div className="p-5 rounded-xl bg-[#0c0c0e] border border-white/10 space-y-2">
        <div className="flex items-center gap-2">
          <Share2 className="w-5 h-5 text-emerald-400" />
          <h2 className="text-base font-semibold text-white tracking-tight">Launch Kit & Social Copy Generator</h2>
        </div>
        <p className="text-xs text-gray-400 leading-relaxed">
          一键生成符合 2026 年 Hacker News、Twitter/X、Product Hunt、Reddit 爆火范式的宣发文案与 <code>mcp.json</code> 安装配置文件。
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left Column: Platform Tabs & Customizer */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-xl bg-[#0c0c0e] border border-white/10 space-y-3">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-widest block border-b border-white/5 pb-2">
              Select Launch Channel
            </span>

            <div className="space-y-1.5">
              <button
                onClick={() => setActivePlatform('hn')}
                className={`w-full p-2.5 rounded text-xs font-mono text-left flex items-center justify-between border transition-all ${
                  activePlatform === 'hn'
                    ? 'bg-white/10 border-white/15 text-white font-semibold'
                    : 'bg-[#050506] border-white/10 text-gray-400 hover:text-gray-200'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-emerald-400" /> Show HN Launch Post
                </span>
                <span className="text-[10px] text-emerald-400 font-bold">HN #1</span>
              </button>

              <button
                onClick={() => setActivePlatform('twitter')}
                className={`w-full p-2.5 rounded text-xs font-mono text-left flex items-center justify-between border transition-all ${
                  activePlatform === 'twitter'
                    ? 'bg-white/10 border-white/15 text-white font-semibold'
                    : 'bg-[#050506] border-white/10 text-gray-400 hover:text-gray-200'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-emerald-400" /> X / Twitter Viral Thread
                </span>
                <span className="text-[10px] text-gray-400">7 Tweets</span>
              </button>

              <button
                onClick={() => setActivePlatform('ph')}
                className={`w-full p-2.5 rounded text-xs font-mono text-left flex items-center justify-between border transition-all ${
                  activePlatform === 'ph'
                    ? 'bg-white/10 border-white/15 text-white font-semibold'
                    : 'bg-[#050506] border-white/10 text-gray-400 hover:text-gray-200'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400" /> Product Hunt Tagline
                </span>
                <span className="text-[10px] text-gray-400">Pitch</span>
              </button>

              <button
                onClick={() => setActivePlatform('reddit')}
                className={`w-full p-2.5 rounded text-xs font-mono text-left flex items-center justify-between border transition-all ${
                  activePlatform === 'reddit'
                    ? 'bg-white/10 border-white/15 text-white font-semibold'
                    : 'bg-[#050506] border-white/10 text-gray-400 hover:text-gray-200'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Send className="w-4 h-4 text-emerald-400" /> Reddit r/LocalLLM
                </span>
                <span className="text-[10px] text-gray-400">Post</span>
              </button>

              <button
                onClick={() => setActivePlatform('mcp_json')}
                className={`w-full p-2.5 rounded text-xs font-mono text-left flex items-center justify-between border transition-all ${
                  activePlatform === 'mcp_json'
                    ? 'bg-white/10 border-white/15 text-white font-semibold'
                    : 'bg-[#050506] border-white/10 text-gray-400 hover:text-gray-200'
                }`}
              >
                <span className="flex items-center gap-2">
                  <FileCode2 className="w-4 h-4 text-emerald-400" /> mcp.json Config File
                </span>
                <span className="text-[10px] text-emerald-400 font-bold">Cursor / Claude</span>
              </button>
            </div>

            {/* Custom Keyword Prompt Input */}
            {activePlatform !== 'mcp_json' && (
              <div className="pt-3 border-t border-white/5 space-y-2 text-xs">
                <label className="text-gray-400 font-medium">Custom Pitch Focus / Keywords:</label>
                <input
                  type="text"
                  value={customKeyword}
                  onChange={(e) => setCustomKeyword(e.target.value)}
                  className="w-full p-2 bg-[#050506] text-gray-200 rounded border border-white/10 text-xs font-mono focus:outline-none focus:border-emerald-500/50"
                  placeholder="e.g. 70% token savings, @babel/parser AST parser..."
                />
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
                  onClick={handleRegenerate}
                  disabled={isGenerating}
                  className="w-full py-2 px-3 rounded bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-emerald-500/20 disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5 fill-black" />
                  <span>{isGenerating ? "Synthesizing Copy..." : "Re-Synthesize via Gemini"}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Output Area */}
        <div className="lg:col-span-8 space-y-4">
          <div className="p-4 rounded-xl bg-[#0c0c0e] border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-semibold text-white flex items-center gap-2">
                <Cpu className="w-4 h-4 text-emerald-400" />
                {activePlatform === 'hn' && "Show HN Launch Template"}
                {activePlatform === 'twitter' && "X / Twitter Viral 7-Tweet Thread"}
                {activePlatform === 'ph' && "Product Hunt Launch Copy"}
                {activePlatform === 'reddit' && "Reddit Community Post"}
                {activePlatform === 'mcp_json' && "Ready-to-use mcp.json Installer Config"}
              </span>

              <button
                onClick={handleCopy}
                className="px-3 py-1 rounded bg-white/5 hover:bg-white/10 text-xs font-mono text-gray-300 flex items-center gap-1.5 transition-colors border border-white/10"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied!" : "Copy Format"}</span>
              </button>
            </div>

            {/* Display Box */}
            {activePlatform === 'twitter' ? (
              <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
                {twitterThread.map((tweet, tIdx) => (
                  <div key={tIdx} className="p-3.5 bg-[#050506] rounded border border-white/10 space-y-1.5 text-xs font-sans text-gray-300 leading-relaxed">
                    <div className="text-[10px] font-mono text-emerald-400 font-bold">Tweet {tIdx + 1} of 7</div>
                    <p className="whitespace-pre-wrap">{tweet}</p>
                  </div>
                ))}
              </div>
            ) : (
              <pre className="p-4 font-mono text-xs bg-[#050506] text-gray-300 rounded border border-white/10 max-h-[520px] overflow-y-auto leading-relaxed whitespace-pre-wrap">
                {getActiveContentString()}
              </pre>
            )}

            {/* MCP Config Help Banner */}
            {activePlatform === 'mcp_json' && (
              <div className="p-3 rounded bg-white/5 border border-white/10 text-xs text-gray-400 space-y-1 font-sans">
                <div className="font-semibold text-white flex items-center gap-1">
                  <ArrowRight className="w-3.5 h-3.5 text-emerald-400" /> Installation Guide:
                </div>
                <p>Paste this config into your Cursor (<code>~/.cursor/mcp.json</code>) or Claude Desktop (<code>Claude/claude_desktop_config.json</code>) settings file.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
