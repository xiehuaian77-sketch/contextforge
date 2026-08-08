import React, { useState } from "react";
import { MCP_TOOLS_LIST } from "../data/openSourceBlueprintData";
import { McpTool } from "../types";
import { getStoredApiConfig } from "../utils/apiConfig";
import { Cpu, Play, CheckCircle2, Code2, Terminal, Layers, RefreshCw } from "lucide-react";

export const McpEmulator: React.FC = () => {
  const [selectedToolIndex, setSelectedToolIndex] = useState<number>(0);
  const selectedTool: McpTool = MCP_TOOLS_LIST[selectedToolIndex];

  const [paramInput, setParamInput] = useState<string>(
    JSON.stringify(selectedTool.defaultParams, null, 2)
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [mcpResult, setMcpResult] = useState<any>(null);

  const handleSelectTool = (idx: number) => {
    setSelectedToolIndex(idx);
    setParamInput(JSON.stringify(MCP_TOOLS_LIST[idx].defaultParams, null, 2));
    setMcpResult(null);
  };

  const handleRunTool = async () => {
    setIsLoading(true);
    try {
      let parsedParams = {};
      try {
        parsedParams = JSON.parse(paramInput);
      } catch (e) {
        // ignore parse error
      }

      const resp = await fetch("/api/mcp-emulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          toolName: selectedTool.name,
          parameters: parsedParams,
          customApiConfig: getStoredApiConfig(),
        }),
      });

      const data = await resp.json();
      setMcpResult(data);
    } catch (err: any) {
      console.error("MCP tool emulation error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Overview Header */}
      <div className="p-5 rounded-xl bg-[#0c0c0e] border border-white/10 space-y-2">
        <div className="flex items-center gap-2">
          <Cpu className="w-5 h-5 text-emerald-400" />
          <h2 className="text-base font-semibold text-white tracking-tight">Model Context Protocol (MCP) Emulator</h2>
        </div>
        <p className="text-xs text-gray-400 leading-relaxed">
          MCP (Model Context Protocol) 是 Anthropic 在 2026 年主导的 AI Agent 通用协议。ContextForge 原生支持 MCP JSON-RPC 2.0 规范，在此可以模拟 Cursor 或 Claude Desktop 调起 Tool 的真实 payload 返回。
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left Sidebar: Tools Picker */}
        <div className="lg:col-span-4 space-y-3">
          <div className="p-4 rounded-xl bg-[#0c0c0e] border border-white/10 space-y-3">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-emerald-400" />
              Exposed MCP Tools
            </span>

            <div className="space-y-1.5">
              {MCP_TOOLS_LIST.map((tool, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectTool(idx)}
                  className={`w-full text-left p-3 rounded text-xs transition-all border ${
                    selectedToolIndex === idx
                      ? 'bg-white/10 border-white/15 text-white font-semibold'
                      : 'bg-[#050506] border-white/10 text-gray-400 hover:text-gray-200'
                  }`}
                >
                  <div className="font-mono text-xs">{tool.name}</div>
                  <div className="text-[11px] text-gray-500 mt-1 font-sans line-clamp-2">
                    {tool.description}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Schema & Live Run */}
        <div className="lg:col-span-8 space-y-4">
          <div className="p-4 rounded-xl bg-[#0c0c0e] border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-mono text-xs text-white font-semibold">
                <Terminal className="w-4 h-4 text-emerald-400" />
                <span>Tool JSON Schema & Payload Runner</span>
              </div>

              <button
                onClick={handleRunTool}
                disabled={isLoading}
                className="px-4 py-1.5 rounded bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-xs flex items-center gap-1.5 shadow-md transition-all active:scale-95 disabled:opacity-50"
              >
                {isLoading ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-black" />
                )}
                <span>Emulate MCP Tool</span>
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-mono text-gray-400">Payload Parameters (JSON):</label>
              <textarea
                value={paramInput}
                onChange={(e) => setParamInput(e.target.value)}
                rows={6}
                className="w-full p-3 font-mono text-xs bg-[#050506] text-gray-200 rounded border border-white/10 focus:outline-none focus:border-emerald-500/50"
              />
            </div>

            {/* Response Box */}
            <div className="space-y-2 pt-2 border-t border-white/5">
              <span className="text-[11px] font-mono text-gray-400 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                MCP Response Payload (JSON-RPC Result):
              </span>
              <pre className="p-3 font-mono text-xs bg-[#050506] text-emerald-300 rounded border border-white/10 max-h-56 overflow-y-auto">
                {mcpResult
                  ? JSON.stringify(mcpResult, null, 2)
                  : `{\n  "jsonrpc": "2.0",\n  "result": {\n    "message": "Click 'Emulate MCP Tool' to execute JSON-RPC payload"\n  }\n}`}
              </pre>
            </div>
          </div>
        </div>
      </div>

      {/* 真实 MCP Server 连接指南 */}
      <div className="p-5 rounded-xl bg-[#0c0c0e] border border-white/10 space-y-3">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-emerald-400" />
          <h3 className="text-sm font-semibold text-white tracking-tight">🟢 真实 MCP Server 接入（非模拟）</h3>
        </div>
        <p className="text-xs text-gray-400 leading-relaxed">
          本项目已内置基于 <code className="text-emerald-300 font-mono">@modelcontextprotocol/sdk</code> 的<strong>真实 MCP Server</strong>
          （工具：<code className="text-emerald-300 font-mono">compress_context</code>、
          <code className="text-emerald-300 font-mono">extract_signatures</code>），可被 Cursor / Claude Desktop 直接调用。上方为浏览器内 JSON-RPC 仿真，下方为真实接入方式。
        </p>

        <div className="grid lg:grid-cols-2 gap-4">
          {/* 方式 1: HTTP */}
          <div className="p-3.5 rounded bg-[#050506] border border-white/10 space-y-2">
            <span className="text-[11px] font-mono text-emerald-300 font-semibold">方式 1 · Streamable HTTP（本应用内建）</span>
            <p className="text-[11px] text-gray-400 leading-relaxed">
              服务器已挂载 <code className="text-emerald-300 font-mono">POST /mcp</code> 端点，任意 MCP 客户端配置 HTTP URL 即可连接：
            </p>
            <pre className="p-2.5 rounded bg-[#0a0a0b] border border-white/5 font-mono text-[10.5px] text-gray-300 overflow-x-auto leading-relaxed">{`MCP URL: http://localhost:3000/mcp
工具列表: compress_context
         extract_signatures`}</pre>
          </div>

          {/* 方式 2: stdio */}
          <div className="p-3.5 rounded bg-[#050506] border border-white/10 space-y-2">
            <span className="text-[11px] font-mono text-emerald-300 font-semibold">方式 2 · stdio（Cursor / Claude Desktop）</span>
            <p className="text-[11px] text-gray-400 leading-relaxed">
              将以下配置加入 <code className="text-emerald-300 font-mono">claude_desktop_config.json</code> 或 Cursor MCP 设置：
            </p>
            <pre className="p-2.5 rounded bg-[#0a0a0b] border border-white/5 font-mono text-[10.5px] text-gray-300 overflow-x-auto leading-relaxed">{`{
  "mcpServers": {
    "contextforge": {
      "command": "node",
      "args": [
        "<项目路径>/node_modules/tsx/dist/cli.cjs",
        "<项目路径>/mcp-server.ts"
      ]
    }
  }
}`}</pre>
          </div>
        </div>

        <div className="p-3 rounded bg-emerald-500/5 border border-emerald-500/20 text-[11px] text-gray-400 leading-relaxed">
          💡 也可在项目目录运行 <code className="text-emerald-300 font-mono">npm run mcp</code> 直接以 stdio 模式启动 MCP Server，
          或 <code className="text-emerald-300 font-mono">curl http://localhost:3000/mcp</code> 查看 HTTP 端点工具清单。
        </div>
      </div>
    </div>
  );
};
