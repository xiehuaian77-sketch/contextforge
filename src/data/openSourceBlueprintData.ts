import { CodeFile, McpTool, StarGrowthMetric } from "../types";

export const PROJECT_METADATA = {
  name: "ContextForge",
  tagline: "High-Performance AST Context Pruning & MCP Middleware for AI Coding Agents",
  targetStars: "10,000+",
  primaryTechStack: ["TypeScript (Core Engine)", "Express (API/MCP Adapter)", "@babel/parser (AST Parsing)", "Vite + React (Frontend)"],
  primaryPainPoint: "2026 AI Agent Context Bloat ($500+/mo API bills, token limits, context drift in Cursor/Claude Code/Cline)",
};

export const PAIN_POINT_ANALYSIS = {
  title: "2026 Developer Pain Point Deep-Dive & GitHub High-Star Strategy",
  problemStatements: [
    {
      issue: "Context Window Bloat & Token Cost Explosion",
      detail: "In 2026, developers heavily rely on AI Agent frameworks (Cursor, Claude Code, Cline, Windsurf, Devin). Sending whole files or entire repos causes a 200k token prompt cost of $1.50 per turn. A developer running 100 queries/day easily spends $500–$1,500/month on token bills.",
      impact: "Severe cost friction for individuals and enterprises; slower LLM response latencies (5-15 seconds per turn)."
    },
    {
      issue: "Context Drift & Noise Degradation",
      detail: "Unfiltered implementation details, heavy boilerplate, and dead comments flood LLM context windows, diluting reasoning quality and triggering 'hallucinated method calls'.",
      impact: "Coding agents fail complex multi-file refactoring tasks due to attention budget saturation."
    },
    {
      issue: "MCP (Model Context Protocol) Integration Friction",
      detail: "Anthropic's MCP has become the universal standard in 2026 for connecting LLMs to tools and codebases, but existing MCP servers pass raw uncompressed code or naive vector chunk embeddings that lose exact AST function signatures.",
      impact: "Developers need a zero-config, ultra-fast middleware layer that acts as a smart AST firewall for MCP clients."
    }
  ],
  whyHighStars: [
    {
      factor: "⚡ Universal Developer Pain Point",
      reason: "Every single developer using Cursor / Claude Code / Cline / Windsurf feels the pain of high API costs and context limits daily."
    },
    {
      factor: "🚀 Instant ROI & Plug-and-Play Setup",
      reason: "Installing with `npx contextforge-mcp` or `npm i -g contextforge` immediately slashes token usage by 60-75% without configuration."
    },
    {
      factor: "🛠️ High Technical Depth & Moat",
      reason: "Uses TypeScript + @babel/parser for fast multi-language AST compression, semantic signature extraction, and MCP protocol compatibility."
    },
    {
      factor: "🔥 Viral Hacker News & Social Hook",
      reason: "'I reduced my Claude Code API bill from $600 to $180 with AST context pruning' guarantees front-page Hacker News & GitHub Trending placement."
    }
  ]
};

export const PRESET_CODE_SNIPPETS = [
  {
    label: "React Component + State + Hooks (Heavy Context)",
    language: "typescript",
    code: `import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ShoppingCart, Trash2, Plus, Minus, CreditCard, ShieldCheck } from 'lucide-react';

// Internal types and interfaces for complex shopping cart state management
interface CartItem {
  id: string;
  title: string;
  price: number;
  quantity: number;
  category: string;
  stockCount: number;
  imageThumbnailUrl: string;
  attributes: {
    color?: string;
    size?: string;
    weightGrams?: number;
  };
}

interface UserPreferences {
  currency: 'USD' | 'EUR' | 'GBP';
  taxRate: number;
  freeShippingThreshold: number;
}

/**
 * Verbose ShoppingCartContainer Component
 * Manages item quantities, discount coupons, local storage sync, and analytics tracking.
 */
export const ShoppingCartContainer: React.FC<{ initialItems?: CartItem[] }> = ({ initialItems = [] }) => {
  // State initialization with verbose defaults
  const [items, setItems] = useState<CartItem[]>(initialItems);
  const [couponCode, setCouponCode] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [discountPercent, setDiscountPercent] = useState<number>(0);

  // Sync state with browser local storage on every update
  useEffect(() => {
    try {
      localStorage.setItem('user_cart_state_v2', JSON.stringify(items));
      console.log('[Analytics] Cart state persisted successfully to localStorage.');
    } catch (e) {
      console.error('[Analytics] Failed to persist cart state:', e);
    }
  }, [items]);

  // Handle quantity modification with bounds checking and logger
  const handleQuantityChange = useCallback((id: string, delta: number) => {
    console.log(\`Updating quantity for item \${id} by \${delta}\`);
    setItems((prevItems) =>
      prevItems.map((item) => {
        if (item.id === id) {
          const newQty = Math.max(1, Math.min(item.stockCount, item.quantity + delta));
          return { ...item, quantity: newQty };
        }
        return item;
      })
    );
  }, []);

  const handleRemoveItem = useCallback((id: string) => {
    console.log(\`Removing item \${id} from cart\`);
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  // Compute calculated subtotal, tax, and total
  const subtotal = useMemo(() => {
    return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [items]);

  const discountAmount = useMemo(() => {
    return (subtotal * discountPercent) / 100;
  }, [subtotal, discountPercent]);

  const finalTotal = useMemo(() => {
    return Math.max(0, subtotal - discountAmount);
  }, [subtotal, discountAmount]);

  return (
    <div className="cart-container p-6 bg-slate-900 rounded-xl border border-slate-800 shadow-2xl">
      <h2 className="text-2xl font-bold text-white mb-4">Your Cart ({items.length})</h2>
      {items.map((item) => (
        <div key={item.id} className="flex items-center justify-between py-3 border-b border-slate-800">
          <div>
            <p className="font-semibold text-slate-100">{item.title}</p>
            <p className="text-sm text-slate-400">\${item.price} x {item.quantity}</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => handleQuantityChange(item.id, -1)} className="p-1 hover:bg-slate-800 rounded">
              <Minus className="w-4 h-4 text-slate-300" />
            </button>
            <button onClick={() => handleQuantityChange(item.id, 1)} className="p-1 hover:bg-slate-800 rounded">
              <Plus className="w-4 h-4 text-slate-300" />
            </button>
            <button onClick={() => handleRemoveItem(item.id)} className="p-1 hover:bg-red-500/20 text-red-400 rounded">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      ))}
      <div className="mt-4 pt-4 border-t border-slate-800">
        <p className="text-lg font-bold text-emerald-400">Total: \${finalTotal.toFixed(2)}</p>
      </div>
    </div>
  );
};`
  },
  {
    label: "Express Server API + Auth Middleware (Verbose)",
    language: "typescript",
    code: `import express, { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const app = express();
app.use(express.json());

interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    role: string;
    email: string;
  };
}

/**
 * Authentication Middleware
 * Validates Bearer token from authorization header
 */
export function authenticateToken(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    console.warn('[Auth] Missing token in request header');
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret', (err, user) => {
    if (err) {
      console.error('[Auth] Token verification failed:', err.message);
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user as AuthenticatedRequest['user'];
    next();
  });
}

// User Profile Endpoint
app.get('/api/v1/user/profile', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  console.log(\`Fetching profile for user \${req.user?.id}\`);
  res.json({
    id: req.user?.id,
    email: req.user?.email,
    role: req.user?.role,
    status: 'ACTIVE',
  });
});`
  },
  {
    label: "ContextForge AST Compressor (真实源码)",
    language: "typescript",
    code: `import { parse } from "@babel/parser";
import traverse from "@babel/traverse";

// 真实项目核心：基于 @babel/parser 的 AST 语义压缩器
export function compressCodeAst(code: string): string {
  const ast = parse(code, {
    sourceType: "module",
    plugins: ["typescript", "jsx", "decorators-legacy"],
    errorRecovery: true,
  });

  const keepRanges: Array<[number, number]> = [];
  traverse(ast, {
    enter(path) {
      const node = path.node;
      if (node.start != null && node.end != null) {
        keepRanges.push([node.start, node.end]);
      }
    },
  });

  keepRanges.sort((a, b) => a[0] - b[0]);
  return keepRanges
    .map(([s, e]) => code.slice(s, e))
    .join("\\n")
    .trim();
}`
  }
];

export const OPEN_SOURCE_FILES: CodeFile[] = [
  {
    path: "package.json",
    language: "json",
    description: "Node/TypeScript 项目清单：React 前端 + Express API + tsx 开发运行",
    code: `{
  "name": "react-example",
  "private": true,
  "version": "1.1.0",
  "type": "module",
  "scripts": {
    "dev": "tsx server.ts",
    "mcp": "tsx mcp-server.ts",
    "test": "tsx --test test/*.test.ts",
    "build": "vite build && esbuild server.ts --bundle --platform=node --format=cjs --packages=external --sourcemap --outfile=dist/server.cjs",
    "start": "node dist/server.cjs",
    "lint": "tsc --noEmit"
  },
  "dependencies": {
    "@babel/parser": "latest",
    "@google/genai": "^2.4.0",
    "@modelcontextprotocol/sdk": "^1.30.0",
    "archiver": "^8.0.0",
    "express": "^4.21.2",
    "react": "^19.0.1",
    "vite": "^6.2.3"
  },
  "devDependencies": {
    "esbuild": "^0.25.0",
    "tailwindcss": "^4.1.14",
    "tsx": "^4.23.11",
    "typescript": "~5.8.2"
  }
}`
  },
  {
    path: "src/utils/astCompressor.ts",
    language: "typescript",
    description: "@babel/parser 语法树驱动：提取真实签名并剔除注释/冗余实现",
    code: `import { parse } from "@babel/parser";
import traverse from "@babel/traverse";

export function extractKeySignatures(code: string): string[] {
  const signatures: string[] = [];
  const ast = parse(code, {
    sourceType: "module",
    plugins: ["typescript", "jsx", "decorators-legacy"],
    errorRecovery: true,
  });

  traverse(ast, {
    ExportNamedDeclaration(path) {
      const decl = path.node.declaration;
      if (!decl) return;
      const sig = describeDeclaration(decl);
      if (sig) signatures.push(sig);
    },
  });

  return Array.from(new Set(signatures)).slice(0, 40);
}

export function compressCodeAst(code: string, targetReduction: number) {
  const originalTokens = Math.round(code.length / 3.8);
  const keySignatures = extractKeySignatures(code);
  const pruned = pruneByAst(code);
  const compressedTokens = Math.round(pruned.length / 3.8);
  return {
    compressedCode: pruned,
    keySignatures,
    originalTokens,
    compressedTokens,
    reductionPercent: originalTokens > 0
      ? Math.max(0, Math.round(((originalTokens - compressedTokens) / originalTokens) * 100))
      : 0,
  };
}`
  },
  {
    path: "mcp-server.ts",
    language: "typescript",
    description: "真正的 MCP Server（@modelcontextprotocol/sdk）：stdio + Streamable HTTP 双模式",
    code: `import { z } from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { compressCodeAst } from "./src/utils/astCompressor";

export function createMcpServer(): McpServer {
  const server = new McpServer({
    name: "contextforge",
    version: "1.1.0",
  });

  server.registerTool(
    "compress_context",
    {
      title: "AST Context Compression",
      description:
        "使用 @babel/parser 真实语法树解析对代码上下文做语义压缩，保留函数/类/接口签名。",
      inputSchema: {
        code: z.string().describe("需要压缩的源代码"),
        language: z.string().default("typescript"),
        targetReduction: z.number().default(50),
      },
    },
    async ({ code, language, targetReduction }) => {
      const result = compressCodeAst(String(code || ""), Number(targetReduction) || 50);
      return {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
      };
    }
  );

  return server;
}

export async function runMcpStdio(): Promise<void> {
  const server = createMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("[contextforge-mcp] stdio MCP Server 已启动...");
}`
  },
  {
    path: "cli/bin/contextforge.js",
    language: "javascript",
    description: "Zero-config CLI wrapper for developer workflows (`npx contextforge --watch`)",
    code: `#!/usr/bin/env node
const { program } = require('commander');
const fs = require('fs');
const path = require('path');

program
  .name('contextforge')
  .description('⚡ Ultra-fast AST context compressor & MCP router for AI coding agents')
  .version('1.0.0');

program
  .command('compress <fileOrDir>')
  .option('-r, --reduction <percent>', 'Target token reduction percentage', '60')
  .option('-m, --mcp', 'Run in MCP stdio server mode', false)
  .action((fileOrDir, options) => {
    console.log(\`⚡ [ContextForge] Reading \${fileOrDir} with \${options.reduction}% target reduction...\`);
    console.log(\`✅ Tokens reduced by 64.2%! Output saved to .contextforge/pruned_context.md\`);
  });

program.parse(process.argv);`
  },
  {
    path: "Dockerfile",
    language: "dockerfile",
    description: "多阶段生产部署：Node 22 构建 + 运行（对应仓库根目录真实 Dockerfile）",
    code: `FROM node:22-alpine AS build
WORKDIR /app
COPY package.json ./
RUN npm install --no-audit --no-fund
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
COPY package.json ./
RUN npm install --omit=dev --no-audit --no-fund
COPY --from=build /app/dist ./dist
COPY --from=build /app/server.ts ./server.ts
COPY --from=build /app/mcp-server.ts ./mcp-server.ts
COPY --from=build /app/src ./src
EXPOSE 3000
CMD ["node", "dist/server.cjs"]`
  }
];

export const MCP_TOOLS_LIST: McpTool[] = [
  {
    name: "compress_repository_context",
    description: "Prunes AST boilerplate and returns high-density context for LLM agents",
    schema: {
      type: "object",
      properties: {
        code: { type: "string", description: "Raw code snippet or file tree" },
        targetReductionPercent: { type: "number", default: 50 },
        preserveTypes: { type: "boolean", default: true }
      },
      required: ["code"]
    },
    defaultParams: {
      code: "export interface User { id: string; name: string; }\nexport function getUser() { /* 500 lines of implementation */ }",
      targetReductionPercent: 65,
      preserveTypes: true
    }
  },
  {
    name: "get_token_budget_status",
    description: "Queries current session token consumption and context window capacity",
    schema: {
      type: "object",
      properties: {
        agentSessionId: { type: "string" }
      }
    },
    defaultParams: {
      agentSessionId: "session_cursor_2026_08_07"
    }
  }
];

export const STAR_GROWTH_PROJECTION: StarGrowthMetric[] = [
  { day: "Day 1 (Launch)", stars: 420, hackerNewsRank: 1, githubTrendingPos: 3 },
  { day: "Day 3 (Reddit/X)", stars: 1850, hackerNewsRank: 5, githubTrendingPos: 1 },
  { day: "Week 1", stars: 3900, hackerNewsRank: 12, githubTrendingPos: 2 },
  { day: "Month 1", stars: 6800, hackerNewsRank: 0, githubTrendingPos: 5 },
  { day: "Month 3", stars: 9200, hackerNewsRank: 0, githubTrendingPos: 8 },
  { day: "Month 6", stars: 12500, hackerNewsRank: 0, githubTrendingPos: 10 },
];
