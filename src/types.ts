export type TabType = 
  | 'concept' 
  | 'compressor' 
  | 'architecture' 
  | 'readme' 
  | 'mcp' 
  | 'calculator'
  | 'generator'
  | 'ast_rules';

export interface CompressionResult {
  originalTokens: number;
  compressedTokens: number;
  compressedContent: string;
  keySignatures: string[];
  summary: string;
  reductionPercent: number;
}

export interface CodeFile {
  path: string;
  language: string;
  description: string;
  code: string;
}

export interface McpTool {
  name: string;
  description: string;
  schema: object;
  defaultParams: object;
}

export interface StarGrowthMetric {
  day: string;
  stars: number;
  hackerNewsRank: number;
  githubTrendingPos: number;
}

export type ApiProviderType = 
  | 'default' 
  | 'zhipu' 
  | 'siliconflow' 
  | 'qwen' 
  | 'deepseek' 
  | 'openai' 
  | 'gemini' 
  | 'custom';

export interface CustomApiConfig {
  provider: ApiProviderType;
  apiKey: string;
  baseUrl: string;
  modelName: string;
}
