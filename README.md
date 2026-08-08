# ContextForge — Open-Source AI Agent AST Context Optimizer & MCP Server

ContextForge is a full-stack web application designed for open-source AI agent tooling in 2026. It features real AST context compression (@babel/parser 驱动), a genuine Model Context Protocol (MCP) server, Star Growth playbooks, Token ROI calculations, and Custom LLM Provider configurations (OpenAI, DeepSeek, SiliconFlow, DashScope Qwen, Zhipu GLM, Google Gemini).

---

## ✨ v1.1 新增能力

- **真实 AST 压缩引擎**：离线模式不再只是删注释/空行，而是用 `@babel/parser` 做语法树解析，提取真实的关键签名（class/interface/function/type），压缩率真实可量化。
- **真正的 MCP Server**：基于 `@modelcontextprotocol/sdk`，提供 `compress_context` / `extract_signatures` 工具，可被 Cursor / Claude Desktop 直接连接。
- **/api/health 健康检查**：前端据此显示真实的 AI 连接状态（不再硬编码"已连接"）。
- **API 限流**：每 IP 每分钟 120 次（可通过 `RATE_LIMIT_MAX` 调整），防止公网被刷。
- **中英文双语输出**：README 生成器与宣发文案生成器支持中文/English 切换。
- **Node 原生源码打包**：`/api/download-zip` 不再依赖 python3，跨平台（Windows/macOS/Linux）可用。
- **Docker 一键部署**：附 `Dockerfile` 与 `docker-compose.yml`。
- **单元测试**：`npm test`（7 个用例覆盖 AST 压缩与签名提取）。

---

## 🚀 Local Quickstart Guide (运行指南)

### Prerequisites (前置要求)
- **Node.js**: v18.0.0 or higher
- **npm** / **pnpm** / **yarn** / **bun**

### 1. Install Dependencies (安装依赖)

```bash
npm install
```

> ⚠️ Windows 用户提示：若 npm install 卡死或出现 `[safe-delete]` 报错，请改用
> `env NODE_OPTIONS="--use-system-ca" npm install`（本机注入的安全删除钩子与 npm 冲突所致）。

### 2. Configure Environment Variables (配置环境变量)

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

*(Optional)* Edit `.env` to set your server-side `GEMINI_API_KEY`:

```env
GEMINI_API_KEY=your_gemini_api_key_here
# 可选：自定义默认 Gemini 模型名（默认 gemini-2.5-flash）
GEMINI_MODEL=gemini-2.5-flash
# 可选：API 限流（默认 120 次/分钟/IP）
RATE_LIMIT_MAX=120
```

> **Note**: If you don't set a server-side `GEMINI_API_KEY`, you can directly use the **"自定义 API 设置"** modal in the top navigation bar to configure your own LLM Key (Zhipu, SiliconFlow, Qwen, DeepSeek, OpenAI, etc.). 未配置任何 Key 时自动进入离线 AST 压缩模式（功能完整可用）。

### 3. Development Mode (开发模式)

Start the Express + Vite server locally on port 3000:

```bash
npm run dev
```

Open your browser and navigate to: `http://localhost:3000`

### 4. MCP Server（供 Cursor / Claude Desktop 使用）

```bash
npm run mcp
```

将以下配置加入 `claude_desktop_config.json` 或 Cursor MCP 设置（stdio 模式）：

```json
{
  "mcpServers": {
    "contextforge": {
      "command": "node",
      "args": ["<本项目路径>/node_modules/tsx/dist/cli.cjs", "<本项目路径>/mcp-server.ts"]
    }
  }
}
```

也可通过 HTTP 调用：`POST http://localhost:3000/mcp`（Streamable HTTP transport），
GET `/mcp` 返回工具清单。内置工具：`compress_context`（AST 语义压缩）、`extract_signatures`（签名提取）。

### 5. 单元测试

```bash
npm test
```

### 6. Docker 部署

```bash
docker compose up -d --build
# 或
docker build -t contextforge . && docker run -p 3000:3000 contextforge
```

---

## 📦 Production Build & Launch (生产环境构建与启动)

To compile the application into a standalone distribution bundle:

```bash
# 1. Build client static files & compile server.ts via esbuild
npm run build

# 2. Start production server
npm start
```

---

## 📁 Project Architecture (项目目录结构)

```text
.
├── server.ts                 # Express backend API & Vite server integration
├── src/                      # React frontend source
│   ├── components/           # UI Components (Navbar, Compressor, MCP Emulator, etc.)
│   ├── utils/                # Utility helpers (API Config, localStorage helpers)
│   ├── data/                 # Benchmark data & Open Source blueprints
│   ├── App.tsx               # Primary layout & state root
│   └── types.ts              # TypeScript interfaces & types
├── package.json              # Package manifest & run scripts
├── vite.config.ts            # Vite configuration
├── tsconfig.json             # TypeScript configuration
└── .env.example              # Environment variable declaration
```

---

## ⚡ Features

- **Real AST Context Pruning**：基于 @babel/parser 语法树，离线模式即可真实提取签名与压缩，不依赖云端。
- **Genuine MCP Server**：基于 @modelcontextprotocol/sdk，stdio + Streamable HTTP 双模式，供 Cursor & Claude Desktop 连接。
- **Custom LLM Provider Integration**：Full OpenAI-compatible proxy support (Zhipu AI, SiliconFlow, DeepSeek, Qwen, Gemini)。
- **Star Growth & ROI Calculator**：Analyzes developer productivity, token bills, and viral launch strategies（2026 最新模型单价）。
- **API 健康检查与限流**：/api/health 真实反映 AI 状态；内置速率限制保护。
- **中英双语生成**：README 与宣发文案支持中文/English 输出。
- **Docker 一键部署**：Dockerfile + docker-compose.yml 开箱即用。

---

## 🔒 Security Notes（安全说明）

- 自定义 API Key 以明文存储在浏览器 `localStorage`（仅本机、不上传服务器）。建议仅在本机个人环境使用；服务器在调用时通过请求体临时接收 key，不做持久化。
- 生产部署建议在反向代理层启用 HTTPS 与更严格的 CORS。

License: Apache-2.0
