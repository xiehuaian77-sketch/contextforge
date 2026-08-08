import React, { useState } from "react";
import { OPEN_SOURCE_FILES } from "../data/openSourceBlueprintData";
import { FolderTree, FileCode, Copy, Check, Info, Server, Terminal, Shield, Cpu } from "lucide-react";

export const CodebaseExplorer: React.FC = () => {
  const [selectedFileIndex, setSelectedFileIndex] = useState<number>(1); // default to astCompressor.ts
  const [copied, setCopied] = useState<boolean>(false);

  const selectedFile = OPEN_SOURCE_FILES[selectedFileIndex];

  const handleCopyCode = () => {
    navigator.clipboard.writeText(selectedFile.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Overview Header */}
      <div className="p-5 rounded-xl bg-[#0c0c0e] border border-white/10 space-y-2">
        <div className="flex items-center gap-2">
          <FolderTree className="w-5 h-5 text-emerald-400" />
          <h2 className="text-base font-semibold text-white tracking-tight">Project Architecture & Modular Codebase</h2>
        </div>
        <p className="text-xs text-gray-400 leading-relaxed">
          采用 <strong>TypeScript Core（@babel/parser AST 引擎）+ Express MCP Adapter + Vite 前端 + Docker</strong> 模块化单体仓库 (Monorepo) 结构，在纯 Node/TS 技术栈内实现高速 AST 上下文压缩，并提供一键部署与 MCP 生态接入能力。
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left Column: File Tree Sidebar */}
        <div className="lg:col-span-4 space-y-3">
          <div className="p-4 rounded-xl bg-[#0c0c0e] border border-white/10 space-y-3">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-1.5">
              <FolderTree className="w-4 h-4 text-emerald-400" />
              Project Files
            </span>

            <div className="space-y-1">
              {OPEN_SOURCE_FILES.map((file, idx) => {
                const isSelected = selectedFileIndex === idx;
                return (
                  <button
                    key={idx}
                    onClick={() => setSelectedFileIndex(idx)}
                    className={`w-full text-left px-3 py-2 rounded text-xs font-mono flex items-center justify-between transition-all ${
                      isSelected
                        ? 'bg-white/10 border border-white/15 text-white font-semibold'
                        : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-2 overflow-hidden">
                      <FileCode className={`w-4 h-4 shrink-0 ${isSelected ? 'text-emerald-400' : 'text-gray-500'}`} />
                      <span className="truncate">{file.path}</span>
                    </div>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-gray-400 uppercase font-mono border border-white/10">
                      {file.language}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Module Architecture Roles */}
          <div className="p-4 rounded-xl bg-[#0c0c0e] border border-white/10 space-y-3">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-1.5">
              <Info className="w-4 h-4 text-emerald-400" />
              Module Role & Responsibilities
            </span>
            <p className="text-xs text-gray-300 leading-relaxed font-sans">
              {selectedFile.description}
            </p>
          </div>
        </div>

        {/* Right Column: Code Viewer */}
        <div className="lg:col-span-8 space-y-3">
          <div className="p-4 rounded-xl bg-[#0c0c0e] border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-mono text-xs text-white font-semibold">
                <FileCode className="w-4 h-4 text-emerald-400" />
                <span>{selectedFile.path}</span>
              </div>

              <button
                onClick={handleCopyCode}
                className="px-3 py-1 rounded bg-white/5 hover:bg-white/10 text-xs font-mono text-gray-300 flex items-center gap-1.5 transition-colors border border-white/10"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied" : "Copy Source"}</span>
              </button>
            </div>

            {/* Code Box with Line Numbers */}
            <div className="relative font-mono text-xs bg-[#050506] rounded border border-white/10 overflow-x-auto max-h-[520px]">
              <table className="w-full text-left border-collapse">
                <tbody>
                  {selectedFile.code.split('\n').map((line, lIdx) => (
                    <tr key={lIdx} className="hover:bg-white/5">
                      <td className="w-10 select-none py-1 px-2 text-right text-gray-600 border-r border-white/10 text-[11px]">
                        {lIdx + 1}
                      </td>
                      <td className="py-1 px-4 text-gray-300 whitespace-pre leading-relaxed">
                        {line}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
