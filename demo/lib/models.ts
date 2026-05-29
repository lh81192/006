// Mock 数据：模型清单 / 价格 / 套餐
// 注意：所有数值均为 PRD 中样例值，仅用于 demo 展示，未来由 new-api 后端返回真实数据替换。

export type Capability =
  | "reasoning"
  | "long"
  | "multilang"
  | "vision"
  | "voice"
  | "video";

export type Modality = "text" | "video" | "audio";

export interface ModelInfo {
  id: string;
  name: string;
  modality: Modality;
  contextWindow?: number; // tokens
  inputPricePerM?: number; // USD per million tokens
  outputPricePerM?: number; // USD per million tokens
  unitPrice?: number; // for video (per second) / audio (per minute)
  unitLabel?: "perSecond" | "perMillionTokens";
  capabilities: Capability[];
  highlight?: "competitor-cant" | "uk-bpo";
}

export const MODELS: ModelInfo[] = [
  {
    id: "qwen3.6-plus",
    name: "Qwen3.6-Plus",
    modality: "text",
    contextWindow: 1_000_000,
    inputPricePerM: 0.276,
    outputPricePerM: 0.828,
    capabilities: ["reasoning", "long", "multilang"],
  },
  {
    id: "qwen3.6-flash",
    name: "Qwen3.6-Flash",
    modality: "text",
    contextWindow: 256_000,
    inputPricePerM: 0.083,
    outputPricePerM: 0.221,
    capabilities: ["multilang"],
  },
  {
    id: "deepseek-v4-pro",
    name: "DeepSeek-V4-Pro",
    modality: "text",
    contextWindow: 128_000,
    inputPricePerM: 0.34,
    outputPricePerM: 1.1,
    capabilities: ["reasoning", "multilang"],
  },
  {
    id: "kimi-k2.6",
    name: "Kimi-K2.6",
    modality: "text",
    contextWindow: 2_000_000,
    inputPricePerM: 0.31,
    outputPricePerM: 0.93,
    capabilities: ["long", "multilang"],
  },
  {
    id: "glm-5.1",
    name: "GLM-5.1",
    modality: "text",
    contextWindow: 128_000,
    inputPricePerM: 0.42,
    outputPricePerM: 0.98,
    capabilities: ["reasoning", "multilang"],
  },
  {
    id: "minimax-m2.5",
    name: "MiniMax-M2.5",
    modality: "text",
    contextWindow: 256_000,
    inputPricePerM: 0.36,
    outputPricePerM: 1.05,
    capabilities: ["multilang"],
  },
  {
    id: "wan2.7",
    name: "Wan2.7",
    modality: "video",
    unitPrice: 0.6,
    unitLabel: "perSecond",
    capabilities: ["video"],
    highlight: "competitor-cant",
  },
  {
    id: "cosyvoice-tts",
    name: "CosyVoice TTS",
    modality: "audio",
    unitPrice: 0.05,
    capabilities: ["voice"],
    highlight: "uk-bpo",
  },
  {
    id: "funasr",
    name: "FunASR",
    modality: "audio",
    unitPrice: 0.03,
    capabilities: ["voice"],
    highlight: "uk-bpo",
  },
];

// 用于价格对比表（PRD §5.1 价格对比区）
export interface ComparisonRow {
  model: string;
  inputPrice: number; // USD per M tokens
  outputPrice: number;
  isMondon?: boolean;
}

export const COMPARISON: ComparisonRow[] = [
  { model: "Qwen3.6-Plus (Mondon)", inputPrice: 0.276, outputPrice: 0.828, isMondon: true },
  { model: "GPT-5.4", inputPrice: 2.5, outputPrice: 10.0 },
  { model: "Claude Sonnet", inputPrice: 3.0, outputPrice: 15.0 },
  { model: "Gemini 2.5 Pro", inputPrice: 1.25, outputPrice: 5.0 },
  { model: "DeepSeek-V4 (Mondon)", inputPrice: 0.34, outputPrice: 1.1 },
];

export type PlanKey = "starter" | "growth" | "business" | "enterprise";

export interface Plan {
  key: PlanKey;
  monthlyPriceGBP: number; // 0 for custom
  tokenAllowanceM: number; // millions
  maxKeys: number; // -1 = unlimited
  yearlyDiscount: number; // 0.15 means 15% off
}

export const PLANS: Record<PlanKey, Plan> = {
  starter: { key: "starter", monthlyPriceGBP: 99, tokenAllowanceM: 5, maxKeys: 3, yearlyDiscount: 0.15 },
  growth: { key: "growth", monthlyPriceGBP: 499, tokenAllowanceM: 500, maxKeys: 10, yearlyDiscount: 0.15 },
  business: { key: "business", monthlyPriceGBP: 1999, tokenAllowanceM: 5000, maxKeys: -1, yearlyDiscount: 0.15 },
  enterprise: { key: "enterprise", monthlyPriceGBP: 0, tokenAllowanceM: -1, maxKeys: -1, yearlyDiscount: 0 },
};

export const FEATURE_MATRIX: Array<{
  label: string;
  values: Record<PlanKey, string | boolean>;
}> = [
  {
    label: "Text models (Qwen / DeepSeek / Kimi / GLM / MiniMax)",
    values: { starter: "Qwen3.5-Flash only", growth: true, business: true, enterprise: true },
  },
  { label: "Video model (Wan2.7)", values: { starter: false, growth: true, business: true, enterprise: true } },
  { label: "Voice (CosyVoice / FunASR)", values: { starter: false, growth: true, business: true, enterprise: true } },
  { label: "Streaming / OpenAI SDK", values: { starter: true, growth: true, business: true, enterprise: true } },
  { label: "GDPR / DPA signed by Mondon Ltd", values: { starter: true, growth: true, business: true, enterprise: true } },
  { label: "Support", values: { starter: "Email", growth: "Weekday", business: "Priority", enterprise: "24×7 + CSM" } },
  { label: "Monthly TAM call", values: { starter: false, growth: false, business: true, enterprise: true } },
  { label: "Private deployment", values: { starter: false, growth: false, business: false, enterprise: true } },
  { label: "API keys per account", values: { starter: "3", growth: "10", business: "Unlimited", enterprise: "Unlimited" } },
];
