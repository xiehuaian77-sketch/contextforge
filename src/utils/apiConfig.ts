import { CustomApiConfig, ApiProviderType } from "../types";

/**
 * ⚠️ 安全提示：自定义 API Key 以明文存储在浏览器 localStorage。
 * - Key 仅保存在本机浏览器，不会上传到服务器（服务器仅收到调用请求中的临时 key）。
 * - 风险：若页面存在 XSS 漏洞，攻击者可读取 localStorage。
 * - 建议：仅在本机个人环境使用；不要在多用户共享机器上保存高权限 Key。
 */
export const LOCAL_STORAGE_KEY = "contextforge_custom_api_config";

export const PROVIDER_PRESETS: Record<ApiProviderType, { 
  name: string; 
  baseUrl: string; 
  defaultModel: string; 
  docUrl: string;
  badge: string;
}> = {
  default: {
    name: "默认 API (服务器 Gemini 3.6 Flash)",
    baseUrl: "",
    defaultModel: "gemini-3.6-flash",
    docUrl: "https://ai.google.dev/",
    badge: "服务器内置"
  },
  zhipu: {
    name: "智谱 AI (GLM API)",
    baseUrl: "https://open.bigmodel.cn/api/paas/v4",
    defaultModel: "glm-4-flash",
    docUrl: "https://open.bigmodel.cn/",
    badge: "GLM-4 / 开放兼容"
  },
  siliconflow: {
    name: "硅基流动 (SiliconFlow)",
    baseUrl: "https://api.siliconflow.cn/v1",
    defaultModel: "deepseek-ai/DeepSeek-V3",
    docUrl: "https://siliconflow.cn/",
    badge: "DeepSeek / Qwen"
  },
  qwen: {
    name: "通义千问 (DashScope)",
    baseUrl: "https://dashscope.aliyuncs.com/compatible-mode/v1",
    defaultModel: "qwen-turbo",
    docUrl: "https://dashscope.aliyun.com/",
    badge: "阿里云 Qwen"
  },
  deepseek: {
    name: "DeepSeek 官方 API",
    baseUrl: "https://api.deepseek.com/v1",
    defaultModel: "deepseek-chat",
    docUrl: "https://platform.deepseek.com/",
    badge: "DeepSeek V3 / R1"
  },
  openai: {
    name: "OpenAI 官方 API",
    baseUrl: "https://api.openai.com/v1",
    defaultModel: "gpt-4o-mini",
    docUrl: "https://platform.openai.com/",
    badge: "GPT-4o"
  },
  gemini: {
    name: "Google Gemini (OpenAI 兼容)",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
    defaultModel: "gemini-2.5-flash",
    docUrl: "https://aistudio.google.com/",
    badge: "Gemini 2.5 Flash"
  },
  custom: {
    name: "自定义 OpenAI 兼容 Endpoint",
    baseUrl: "https://your-api-proxy.com/v1",
    defaultModel: "gpt-4o-mini",
    docUrl: "",
    badge: "Custom Proxy"
  }
};

export const getStoredApiConfig = (): CustomApiConfig => {
  try {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      const provider = (parsed.provider || 'default') as ApiProviderType;
      const preset = PROVIDER_PRESETS[provider];
      return {
        provider,
        apiKey: parsed.apiKey || '',
        baseUrl: parsed.baseUrl !== undefined && parsed.baseUrl !== null ? parsed.baseUrl : (preset?.baseUrl || ''),
        modelName: parsed.modelName || preset?.defaultModel || 'glm-4-flash',
      };
    }
  } catch (e) {
    console.warn("Failed to read custom API config from localStorage", e);
  }
  return {
    provider: 'default',
    apiKey: '',
    baseUrl: '',
    modelName: 'gemini-3.6-flash',
  };
};

export const saveStoredApiConfig = (config: CustomApiConfig) => {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(config));
  } catch (e) {
    console.error("Failed to save custom API config to localStorage", e);
  }
};
