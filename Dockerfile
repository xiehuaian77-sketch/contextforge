# ContextForge 生产部署镜像
# 多阶段构建：Node 22 + 编译 + 运行

# ── Stage 1: 依赖与构建 ──
FROM node:22-alpine AS build
WORKDIR /app

# 先拷贝 manifest 以利用层缓存
COPY package.json bun.lock* ./
RUN npm install --no-audit --no-fund

COPY . .
# 生产构建：vite build 前端 + esbuild 打包 server.ts
RUN npm run build

# ── Stage 2: 运行时镜像 ──
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000

# 仅拷贝生产依赖与构建产物
COPY package.json ./
RUN npm install --omit=dev --no-audit --no-fund
COPY --from=build /app/dist ./dist
COPY --from=build /app/server.ts ./server.ts
COPY --from=build /app/mcp-server.ts ./mcp-server.ts
COPY --from=build /app/src ./src

EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s \
  CMD wget -qO- http://localhost:3000/api/health || exit 1

CMD ["node", "dist/server.cjs"]
