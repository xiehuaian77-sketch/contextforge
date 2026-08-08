/**
 * ContextForge 真正的 MCP Server
 * ------------------------------------------------
 * 基于 @modelcontextprotocol/sdk，提供真实的 Model Context Protocol 服务，
 * 可直接被 Cursor / Claude Desktop / 任意 MCP 客户端连接调用。
 *
 * 两种运行方式：
 * 1. stdio 模式（推荐给 Cursor/Claude Desktop）：
 *      env NODE_OPTIONS="--use-system-ca" npx tsx mcp-server.ts
 *    客户端配置：command=node, args=[...tsx路径, mcp-server.ts]
 * 2. 作为库被 server.ts 挂载到 HTTP 端点（Streamable HTTP）：
 *      import { attachMcpHttp } from "./mcp-server";
 *      attachMcpHttp(app);
 */

import { z } from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import type { Express, Request, Response } from "express";
import { compressCodeAst, extractKeySignatures } from "./src/utils/astCompressor";

const SERVER_INFO = {
  name: "contextforge",
  version: "1.1.0",
} as const;

export function createMcpServer(): McpServer {
  const server = new McpServer({
    name: SERVER_INFO.name,
    version: SERVER_INFO.version,
  });

  // ── 工具 1: compress_context ──
  server.registerTool(
    "compress_context",
    {
      title: "AST Context Compression",
      description:
        "使用 @babel/parser 真实语法树解析对代码上下文做语义压缩，保留函数/类/接口签名，剔除注释与冗余实现，返回压缩结果与关键签名列表。",
      inputSchema: {
        code: z
          .string()
          .describe("需要压缩的源代码 / 上下文内容"),
        language: z
          .string()
          .default("typescript")
          .describe("代码语言（typescript/javascript/python/rust/go 等）"),
        targetReduction: z
          .number()
          .default(50)
          .describe("目标压缩比例（30-85，默认 50）"),
      },
    },
    async ({ code, language, targetReduction }) => {
      const codeStr = String(code || "");
      const lang = String(language || "typescript");
      const reduction = Math.min(85, Math.max(30, Number(targetReduction) || 50));

      const result = compressCodeAst(codeStr, reduction, lang);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                compressedContent: result.compressedCode,
                keySignatures: result.keySignatures,
                summary: result.summary,
                originalTokens: result.originalTokens,
                compressedTokens: result.compressedTokens,
                reductionPercent: result.reductionPercent,
                engine: "babel-ast",
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // ── 工具 2: extract_signatures ──
  server.registerTool(
    "extract_signatures",
    {
      title: "Extract Key Signatures",
      description: "从代码中提取导出的 class/interface/function/type 签名列表（不压缩内容）。",
      inputSchema: {
        code: z.string().describe("源代码"),
      },
    },
    async ({ code }) => {
      const signatures = extractKeySignatures(String(code || ""));
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ signatures, count: signatures.length }, null, 2),
          },
        ],
      };
    }
  );

  return server;
}

/** 以 stdio 方式启动（供 Cursor / Claude Desktop 等客户端连接） */
export async function runMcpStdio(): Promise<void> {
  const server = createMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("[contextforge-mcp] stdio MCP Server 已启动，等待客户端连接...");
}

/** 将 MCP Server 挂载到 Express 的 /mcp 端点（Streamable HTTP transport） */
export function attachMcpHttp(app: Express, basePath = "/mcp"): void {
  const server = createMcpServer();

  app.get(basePath, (_req: Request, res: Response) => {
    res.json({
      name: SERVER_INFO.name,
      version: SERVER_INFO.version,
      tools: ["compress_context", "extract_signatures"],
      transport: "streamable-http",
      doc: "POST JSON-RPC 请求到此端点，或使用 /mcp?session_id=... 建立会话",
    });
  });

  // POST: 处理 MCP JSON-RPC 请求（流式 HTTP transport）
  app.post(basePath, async (req: Request, res: Response) => {
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      onsessioninitialized: () => {},
    });
    res.on("close", () => {
      transport.close();
    });
    try {
      await server.connect(transport);
      // express.json() 已解析请求体，作为 parsedBody 传入避免二次读取流
      await transport.handleRequest(req, res, req.body);
    } catch (err: any) {
      console.error("[contextforge-mcp] HTTP 请求处理失败:", err?.message);
      if (!res.headersSent) {
        res.status(500).json({ error: err?.message || "MCP request failed" });
      }
    }
  });
}

// 直接运行时（node mcp-server.ts）→ stdio 模式
const isDirectRun = process.argv[1] && import.meta.url === `file://${process.argv[1].replace(/\\/g, "/")}`;
if (isDirectRun) {
  runMcpStdio().catch((err) => {
    console.error("[contextforge-mcp] 启动失败:", err);
    process.exit(1);
  });
}
