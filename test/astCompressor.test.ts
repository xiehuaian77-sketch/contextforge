/**
 * ContextForge 单元测试
 * 运行: env NODE_OPTIONS="--use-system-ca" npx tsx --test test/*.test.ts
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  compressCodeAst,
  extractKeySignatures,
  estimateTokens,
} from "../src/utils/astCompressor";

// ── extractKeySignatures ──
test("提取导出的 class/interface/function 签名", () => {
  const code = `
export interface Config {
  apiKey: string;
}
export class Router {
  constructor() {}
}
export function parseAST(code: string): AST {
  return code as any;
}
export type Result<T> = { data: T };
`;
  const sigs = extractKeySignatures(code);
  assert.ok(sigs.some((s) => s.includes("interface Config")), `应包含 interface Config，实际: ${sigs}`);
  assert.ok(sigs.some((s) => s.includes("class Router")), `应包含 class Router，实际: ${sigs}`);
  assert.ok(sigs.some((s) => s.includes("function parseAST")), `应包含 function parseAST，实际: ${sigs}`);
  assert.ok(sigs.some((s) => s.includes("type Result")), `应包含 type Result，实际: ${sigs}`);
});

test("空输入返回空签名", () => {
  assert.deepEqual(extractKeySignatures(""), []);
  assert.deepEqual(extractKeySignatures("   "), []);
});

test("无法解析的内容回退到正则提取", () => {
  const sigs = extractKeySignatures("export function foo() {} this is not valid js @@@");
  assert.ok(Array.isArray(sigs));
});

// ── estimateTokens ──
test("token 估算与文本长度成正比", () => {
  assert.equal(estimateTokens(""), 0);
  assert.ok(estimateTokens("abc") >= 1);
  assert.ok(estimateTokens("a".repeat(1000)) > estimateTokens("a".repeat(100)));
});

// ── compressCodeAst ──
test("压缩保留关键代码、剔除注释与空行", () => {
  const code = `// 顶部注释
export interface User { id: string; }

// 内部注释
export function greet(name: string) {
  return "hello " + name;
}

const internalHelper = () => { return 42; };
`;
  const result = compressCodeAst(code, 50, "typescript");
  assert.ok(result.originalTokens > result.compressedTokens, "压缩后 token 应更少");
  assert.ok(result.compressedCode.includes("greet"), "应保留函数");
  assert.ok(!result.compressedCode.includes("顶部注释"), "应剔除注释");
  assert.ok(result.reductionPercent > 0, "应有正压缩率");
  assert.ok(result.summary.length > 0, "应有摘要");
  assert.ok(Array.isArray(result.keySignatures), "应有签名数组");
});

test("空代码压缩不崩溃", () => {
  const result = compressCodeAst("", 50, "typescript");
  assert.equal(result.compressedCode, "");
  assert.equal(result.reductionPercent, 0);
});

test("纯文本降级压缩", () => {
  const text = "line1\n\nline2\n// comment\nline3";
  const result = compressCodeAst(text, 50, "markdown");
  assert.ok(!result.compressedCode.includes("comment"), "应剔除注释行");
});
