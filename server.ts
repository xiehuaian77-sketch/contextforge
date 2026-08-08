import { GoogleGenAI } from "@google/genai";
import express from "express";
import path from "path";
import fs from "fs";
import { createRequire } from "module";
import { createServer as createViteServer } from "vite";
import { compressCodeAst, estimateTokens, extractKeySignatures } from "./src/utils/astCompressor";
import { attachMcpHttp } from "./mcp-server";

// archiver 是 CommonJS 包，ESM 环境下用 createRequire 兼容加载
const require = createRequire(import.meta.url);
const archiver = require("archiver");
const app = express();
app.use(express.json({ limit: "10mb" }));

// ─────────────────────────────────────────────
// 配置与校验
// ─────────────────────────────────────────────

const DEFAULT_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const APP_VERSION = "1.1.0";

/** 判断 GEMINI_API_KEY 是否真实可用（排除空/占位符） */
function isGeminiKeyUsable(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim() || "";
  if (!key) return false;
  if (key === "MY_GEMINI_API_KEY" || key.startsWith("MY_") || key.includes("YOUR_")) return false;
  return true;
}

// ─────────────────────────────────────────────
// 简单内存限流器（每 IP 每分钟 N 次）
// ─────────────────────────────────────────────
const rateLimitBuckets = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = Number(process.env.RATE_LIMIT_MAX || 120);

function rateLimitMiddleware(req: express.Request, res: express.Response, next: express.NextFunction) {
  const ip = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  const hits = (rateLimitBuckets.get(ip) || []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (hits.length >= RATE_LIMIT_MAX) {
    res.status(429).json({ error: "请求过于频繁，请稍后再试（rate limit exceeded）" });
    return;
  }
  hits.push(now);
  rateLimitBuckets.set(ip, hits);
  next();
}
app.use("/api", rateLimitMiddleware);

// ─────────────────────────────────────────────
// 健康检查端点（前端据此判断 AI 是否就绪）
// ─────────────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    version: APP_VERSION,
    geminiConfigured: isGeminiKeyUsable(),
    aiMode: isGeminiKeyUsable() ? "server-gemini" : "offline-fallback",
    model: DEFAULT_MODEL,
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// ─────────────────────────────────────────────
// Gemini Client
// ─────────────────────────────────────────────
const getGeminiClient = () => {
  if (!isGeminiKeyUsable()) {
    throw new Error("GEMINI_API_KEY 未配置或为占位符，请在 .env 中设置真实 Key，或在前端配置自定义 API Key。");
  }
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY!.trim(),
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

interface CustomApiConfigInput {
  provider?: string;
  apiKey?: string;
  baseUrl?: string;
  modelName?: string;
}

// Helper to clean and parse LLM JSON responses
function cleanAndParseJson(rawText: string): any {
  if (!rawText) return {};
  let text = rawText.trim();
  if (text.startsWith("```")) {
    text = text.replace(/^```[a-z]*\n?/i, "").replace(/\n?```$/i, "").trim();
  }
  try {
    return JSON.parse(text);
  } catch (e) {
    const match = text.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch (e2) {}
    }
    throw new Error(`Invalid JSON format returned from LLM: ${text.slice(0, 100)}...`);
  }
}

/** 判断是否应走离线降级：无自定义 key 且无可用服务器 key */
function shouldUseOfflineFallback(customApiConfig?: CustomApiConfigInput): boolean {
  const hasCustomKey = customApiConfig?.apiKey?.trim() && customApiConfig?.provider !== "default";
  return !hasCustomKey && !isGeminiKeyUsable();
}

// Flexible LLM Router supporting custom OpenAI-compatible endpoints & Gemini
async function callLLM({
  prompt,
  customApiConfig,
  systemPrompt,
  jsonOutput = true,
}: {
  prompt: string;
  customApiConfig?: CustomApiConfigInput;
  systemPrompt?: string;
  jsonOutput?: boolean;
}): Promise<string> {
  const apiKey = customApiConfig?.apiKey?.trim();
  const provider = customApiConfig?.provider;

  // Use Custom OpenAI-compatible endpoint if custom key provided and provider is not 'default'
  if (apiKey && provider !== "default") {
    let baseUrl = customApiConfig?.baseUrl?.trim() || "https://api.openai.com/v1";
    baseUrl = baseUrl.replace(/\/+$/, "");

    let endpoint = baseUrl;
    if (!endpoint.endsWith("/chat/completions")) {
      endpoint = `${endpoint}/chat/completions`;
    }

    const messages = [];
    if (systemPrompt) {
      messages.push({ role: "system", content: systemPrompt });
    }
    messages.push({ role: "user", content: prompt });

    const bodyPayload: any = {
      model: customApiConfig?.modelName?.trim() || "gpt-4o-mini",
      messages,
      temperature: 0.2,
    };

    if (jsonOutput) {
      bodyPayload.response_format = { type: "json_object" };
    }

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify(bodyPayload),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Custom API Call Failed (${response.status}): ${errText}`);
    }

    const data = await response.json();
    return data?.choices?.[0]?.message?.content || "";
  }

  // Fallback to Server Gemini Key
  if (isGeminiKeyUsable()) {
    const ai = getGeminiClient();
    const contents = systemPrompt ? `${systemPrompt}\n\n${prompt}` : prompt;
    const response = await ai.models.generateContent({
      model: DEFAULT_MODEL,
      contents,
      config: jsonOutput ? { responseMimeType: "application/json" } : undefined,
    });
    return response.text || "";
  }

  throw new Error("No API Key available. Please configure your custom API Key in the settings.");
}

// ─────────────────────────────────────────────
// 源码打包（Node 原生，跨平台，不再依赖 python3）
// ─────────────────────────────────────────────
function ensureZipExists(): Promise<string> {
  const publicDir = path.join(process.cwd(), "public");
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }
  const zipPath = path.join(publicDir, "contextforge-project.zip");
  const projectRoot = process.cwd();

  return new Promise<string>((resolve) => {
    // 如果 zip 是 10 秒内生成过的，直接复用，避免频繁重建
    if (fs.existsSync(zipPath)) {
      const ageMs = Date.now() - fs.statSync(zipPath).mtimeMs;
      if (ageMs < 10_000) {
        resolve(zipPath);
        return;
      }
    }

    // archiver v8 类 API：new ZipArchive()
    const { ZipArchive } = archiver;
    const output = fs.createWriteStream(zipPath);
    const archive = new ZipArchive({ zlib: { level: 9 } });

    output.on("close", () => resolve(zipPath));
    archive.on("error", (err: any) => {
      console.error("Error creating zip:", err);
      resolve(zipPath); // 尽量返回已存在文件
    });

    archive.pipe(output);

    // 逐个添加项目文件（跳过 node_modules/dist/.git 等）
    const ignoreDirs = new Set(["node_modules", "dist", ".git", ".cache", "__pycache__", "public"]);
    const ignoreFiles = new Set(["contextforge-project.zip", "server.log"]);

    function walkDir(dir: string) {
      let entries: fs.Dirent[] = [];
      try {
        entries = fs.readdirSync(dir, { withFileTypes: true });
      } catch {
        return;
      }
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          if (!ignoreDirs.has(entry.name)) walkDir(fullPath);
        } else if (entry.isFile()) {
          if (!ignoreFiles.has(entry.name) && !entry.name.endsWith(".log") && !entry.name.endsWith(".zip")) {
            const arcname = path.relative(projectRoot, fullPath).replace(/\\/g, "/");
            archive.file(fullPath, { name: arcname });
          }
        }
      }
    }

    walkDir(projectRoot);
    archive.finalize();
  });
}

// ─────────────────────────────────────────────
// API: Test Custom API
// ─────────────────────────────────────────────
app.post("/api/test-custom-api", async (req, res) => {
  try {
    const { customApiConfig } = req.body;
    const startTime = Date.now();

    const rawResult = await callLLM({
      prompt: 'Respond with a simple JSON: {"status": "ok", "message": "ContextForge API Connected Successfully"}',
      customApiConfig,
      jsonOutput: true,
    });

    const parsed = cleanAndParseJson(rawResult);
    const latencyMs = Date.now() - startTime;

    res.json({
      success: true,
      latencyMs,
      modelUsed: customApiConfig?.modelName || (customApiConfig?.apiKey ? "Custom Model" : DEFAULT_MODEL),
      message: parsed.message || "API connection successful!",
    });
  } catch (err: any) {
    res.status(400).json({
      success: false,
      error: err.message || "Failed to connect to API endpoint",
    });
  }
});

// ─────────────────────────────────────────────
// API: Context Compression（真实 AST 解析 + AI 增强）
// ─────────────────────────────────────────────
app.post("/api/compress-context", async (req, res) => {
  try {
    const { code, targetTokenReduction = 50, language = "typescript", customApiConfig } = req.body;
    if (!code) {
      return res.status(400).json({ error: "Code content is required" });
    }

    // 离线模式：基于 @babel/parser 的真实 AST 语义压缩
    if (shouldUseOfflineFallback(customApiConfig)) {
      const result = compressCodeAst(code, targetTokenReduction, language);
      return res.json({
        originalTokens: result.originalTokens,
        compressedTokens: result.compressedTokens,
        compressedContent: result.compressedCode,
        keySignatures: result.keySignatures,
        summary: result.summary,
        reductionPercent: result.reductionPercent,
        engine: "babel-ast-offline",
      });
    }

    const prompt = `You are ContextForge, a specialized open-source AST context compressor for 2026 AI Agent coding pipelines.
Compress the following ${language} code/context to achieve approx ${targetTokenReduction}% token reduction while strictly maintaining semantic integrity for an LLM:

1. Preserve exported classes, interfaces, types, function signatures, public methods, and vital logic.
2. Strip out internal boilerplate, dead comments, verbose implementations, and formatting noise.
3. Extract crucial interface signatures separately.

Return strictly valid JSON in this format:
{
  "compressedCode": "...",
  "keySignaturesExtracted": ["signature1", "signature2"],
  "summary": "Brief 1-2 sentence description of what was optimized",
  "tokensSavedEstimate": number
}

Code input:
\`\`\`${language}
${code}
\`\`\``;

    const rawResponse = await callLLM({
      prompt,
      customApiConfig,
      jsonOutput: true,
    });

    const parsed = cleanAndParseJson(rawResponse);
    const origTok = estimateTokens(code);
    const compCode = parsed.compressedCode || code;
    const compTok = estimateTokens(compCode);

    res.json({
      originalTokens: origTok,
      compressedTokens: compTok,
      compressedContent: compCode,
      keySignatures: parsed.keySignaturesExtracted || extractKeySignatures(code),
      summary: parsed.summary || "Context optimized via AST pruning.",
      reductionPercent: parsed.tokensSavedEstimate || Math.max(0, Math.round(((origTok - compTok) / origTok) * 100)),
      engine: "llm-ai",
    });
  } catch (err: any) {
    console.error("Error in /api/compress-context:", err);
    res.status(500).json({ error: err.message || "Failed to compress context" });
  }
});

// ─────────────────────────────────────────────
// API: Generate README（支持中英双语）
// ─────────────────────────────────────────────
app.post("/api/generate-readme", async (req, res) => {
  try {
    const { projectName = "ContextForge", tagline, targetStars = 10000, featureFocus, customApiConfig, language = "en" } = req.body;

    if (shouldUseOfflineFallback(customApiConfig)) {
      return res.json({
        readme: `# ${projectName}\n\n> ${tagline || "High-performance AST Context Compression & MCP Middleware for AI Agents"}\n\n[![GitHub Stars](https://img.shields.io/github/stars/yourusername/${projectName.toLowerCase()}?style=for-the-badge&logo=github)](https://github.com)\n[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg?style=for-the-badge)](LICENSE)\n\n## ⚡ Quickstart\n\n\`\`\`bash\nnpx ${projectName.toLowerCase()}--init\n\`\`\``,
        language,
        engine: "offline-template",
      });
    }

    const langInstruction =
      language === "zh"
        ? "Write the entire README in Simplified Chinese (中文). Use Chinese section headings."
        : "Write the README in English.";

    const prompt = `Generate a viral, world-class GitHub README.md for an open-source developer tool project named "${projectName}".
Tagline: "${tagline || "AST-Aware Context Pruning & Model Context Protocol (MCP) Router for AI Code Agents"}"
Goal: Achieve ${targetStars}+ stars on GitHub in 2026.
Features to highlight: ${featureFocus || "70% token savings, @babel/parser AST pruning, MCP server integration, high-speed TypeScript engine, Cursor/Claude integration"}
Language: ${langInstruction}

Format as valid JSON: { "readme": "markdown content here" }`;

    const rawResponse = await callLLM({
      prompt,
      customApiConfig,
      jsonOutput: true,
    });

    const parsed = cleanAndParseJson(rawResponse);
    res.json({ readme: parsed.readme || "", language, engine: "llm-ai" });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to generate README" });
  }
});

// ─────────────────────────────────────────────
// API: Generate Launch Copy（支持中英双语）
// ─────────────────────────────────────────────
app.post("/api/generate-launch-copy", async (req, res) => {
  try {
    const { platform = "hn", keyword = "", projectName = "ContextForge", customApiConfig, language = "en" } = req.body;

    if (shouldUseOfflineFallback(customApiConfig)) {
      const fallback =
        language === "zh"
          ? `Show HN: ${projectName} —— 我用 10ms AST 上下文剪枝把 Claude API 账单砍掉了 70%\n\n关键词: ${keyword}\n来看看我们的 GitHub 仓库吧！`
          : `Show HN: ${projectName} – I slashed my Claude API bill by 70% with 10ms AST context pruning\n\nKeywords: ${keyword}\nCheck out our GitHub repo!`;
      return res.json({ content: fallback, language, engine: "offline-template" });
    }

    const langInstruction =
      language === "zh" ? "Write the launch copy in Simplified Chinese (中文)." : "Write the launch copy in English.";

    const prompt = `You are a growth engineer and viral developer launch strategist in 2026.
Generate compelling, high-converting launch copy for the platform "${platform}" for an open-source project named "${projectName}".
Key selling points & focus: ${keyword || "70% LLM token savings, @babel/parser AST context pruning, native MCP server for Cursor & Claude Desktop"}.
${langInstruction}

Format as valid JSON: { "content": "the generated text copy" }`;

    const rawResponse = await callLLM({
      prompt,
      customApiConfig,
      jsonOutput: true,
    });

    const parsed = cleanAndParseJson(rawResponse);
    res.json({ content: parsed.content || "", language, engine: "llm-ai" });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to generate launch copy" });
  }
});

// ─────────────────────────────────────────────
// API: MCP Schema Emulator
// ─────────────────────────────────────────────
app.post("/api/mcp-emulate", async (req, res) => {
  try {
    const { toolName, parameters, customApiConfig } = req.body;

    if (toolName === "compress_repository_context") {
      return res.json({
        status: "success",
        tool: toolName,
        mcpResponse: {
          prunedFiles: 14,
          tokenReduction: "68.4%",
          contextTree: "root -> [src/core (compressed), src/types (preserved), tests (omitted)]",
          mcpLatencyMs: 4.2,
          outputContextReady: true,
        },
      });
    }

    if (shouldUseOfflineFallback(customApiConfig)) {
      return res.json({
        status: "success",
        tool: toolName,
        mcpResponse: { message: `MCP tool ${toolName} executed successfully`, params: parameters },
      });
    }

    const prompt = `Emulate the execution of an open-source MCP (Model Context Protocol) tool named "${toolName}" with parameters ${JSON.stringify(parameters)}. Return a realistic JSON object representing the MCP JSON-RPC result payload.`;

    const rawResponse = await callLLM({
      prompt,
      customApiConfig,
      jsonOutput: true,
    });

    res.json({
      status: "success",
      tool: toolName,
      mcpResponse: cleanAndParseJson(rawResponse),
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "MCP execution error" });
  }
});

// ─────────────────────────────────────────────
// API: Download full project source zip（Node 原生打包）
// ─────────────────────────────────────────────
app.get("/api/download-zip", async (req, res) => {
  try {
    const zipPath = await ensureZipExists();
    if (fs.existsSync(zipPath)) {
      const stat = fs.statSync(zipPath);
      res.setHeader("Content-Type", "application/zip");
      res.setHeader("Content-Length", stat.size.toString());
      res.setHeader("Content-Disposition", 'attachment; filename="contextforge-full-source.zip"');
      res.sendFile(zipPath);
    } else {
      res.status(500).json({ error: "Zip file not ready yet. Please try again." });
    }
  } catch (err: any) {
    console.error("Download zip error:", err);
    res.status(500).json({ error: err.message || "Failed to generate zip" });
  }
});

// ─────────────────────────────────────────────
// 真正的 MCP Server（Streamable HTTP /mcp 端点）
// ─────────────────────────────────────────────
attachMcpHttp(app, "/mcp");

// ─────────────────────────────────────────────
// 启动
// ─────────────────────────────────────────────
async function startServer() {
  const PORT = Number(process.env.PORT || 3000);
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[ContextForge v${APP_VERSION}] Server running on http://0.0.0.0:${PORT}`);
    console.log(`  AI 模式: ${isGeminiKeyUsable() ? `Server Gemini (${DEFAULT_MODEL})` : "离线降级（未配置有效 GEMINI_API_KEY）"}`);
    console.log(`  提示: 在 UI 顶栏「自定义 API 设置」可配置 DeepSeek/智谱/硅基流动/通义/OpenAI 等 Key`);
  });
}

startServer();
