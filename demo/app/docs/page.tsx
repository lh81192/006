"use client";

import * as React from "react";
import { Header } from "@/components/header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useLocale } from "@/components/locale-provider";
import { MODELS } from "@/lib/models";
import { Copy, Check, BookOpen, KeyRound, Cpu, Zap } from "lucide-react";
import Link from "next/link";

const BASE_URL = "https://api.mondon.ai/v1";

const CODE = {
  python: `from openai import OpenAI

client = OpenAI(
    api_key="sk-mondon-xxxxxxxxxxxxxxxx",
    base_url="${BASE_URL}",
)

resp = client.chat.completions.create(
    model="qwen3.6-plus",
    messages=[
        {"role": "system", "content": "You are a helpful assistant."},
        {"role": "user", "content": "Summarise GDPR Article 28 in 3 bullets."},
    ],
)
print(resp.choices[0].message.content)`,
  javascript: `import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.MONDON_API_KEY,
  baseURL: "${BASE_URL}",
});

const resp = await client.chat.completions.create({
  model: "qwen3.6-plus",
  messages: [
    { role: "system", content: "You are a helpful assistant." },
    { role: "user", content: "Summarise GDPR Article 28 in 3 bullets." },
  ],
});

console.log(resp.choices[0].message.content);`,
  curl: `curl ${BASE_URL}/chat/completions \\
  -H "Authorization: Bearer $MONDON_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "qwen3.6-plus",
    "messages": [
      {"role": "user", "content": "Hello in one sentence."}
    ]
  }'`,
};

export default function DocsPage() {
  const { dict, locale } = useLocale();
  const d = dict.docs;
  const [lang, setLang] = React.useState<keyof typeof CODE>("python");
  const [copied, setCopied] = React.useState(false);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(CODE[lang]);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[220px_1fr]">
        {/* 左侧导航 */}
        <aside className="hidden lg:block">
          <nav className="sticky top-24 space-y-1 rounded-2xl border border-slate-200 bg-white p-3 shadow-soft">
            {[
              { id: "quickstart", label: d.nav.quickstart, Icon: Zap },
              { id: "models", label: d.nav.models, Icon: Cpu },
              { id: "auth", label: locale === "zh" ? "鉴权" : "Authentication", Icon: KeyRound },
              { id: "api", label: d.nav.api, Icon: BookOpen },
            ].map((it) => (
              <a
                key={it.id}
                href={`#${it.id}`}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900"
              >
                <it.Icon className="h-4 w-4 text-slate-500" />
                {it.label}
              </a>
            ))}
            <div className="h-px bg-slate-100" />
            <Link
              href="/dashboard/keys"
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-brand-600 hover:bg-brand-50"
            >
              <KeyRound className="h-4 w-4" />
              {locale === "zh" ? "管理 API Key →" : "Manage API keys →"}
            </Link>
          </nav>
        </aside>

        <main className="min-w-0 space-y-10">
          <header>
            <h1 className="text-3xl font-bold text-slate-900">{d.title}</h1>
            <p className="mt-2 text-sm text-slate-600">{d.sub}</p>
            <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1 font-mono text-xs text-emerald-200">
              <span className="text-slate-400">base_url</span>
              <code>{BASE_URL}</code>
            </div>
          </header>

          {/* Quickstart */}
          <section id="quickstart" className="space-y-3 scroll-mt-24">
            <h2 className="text-lg font-semibold text-slate-900">{d.quickstart}</h2>
            <p className="text-sm text-slate-600">{d.quickstartSub}</p>
            <Card className="overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-3 py-2">
                <Tabs value={lang} onValueChange={(v) => setLang(v as keyof typeof CODE)}>
                  <TabsList>
                    <TabsTrigger value="python">Python</TabsTrigger>
                    <TabsTrigger value="javascript">Node.js</TabsTrigger>
                    <TabsTrigger value="curl">cURL</TabsTrigger>
                  </TabsList>
                </Tabs>
                <button
                  onClick={copyCode}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-white hover:text-slate-900"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? d.copied : d.copyCode}
                </button>
              </div>
              <pre className="overflow-x-auto bg-slate-950 p-4 text-xs leading-relaxed text-emerald-100">
                <code>{CODE[lang]}</code>
              </pre>
            </Card>
            <p className="text-xs text-slate-500">
              {locale === "zh"
                ? "提示：把 base_url 改成 Mondon、把 API key 换成你刚生成的 sk-mondon-… 就行，其它代码无需改动。"
                : "Tip: just point base_url at Mondon and swap in your sk-mondon-… key. No SDK change required."}
            </p>
          </section>

          {/* Auth */}
          <section id="auth" className="space-y-3 scroll-mt-24">
            <h2 className="text-lg font-semibold text-slate-900">
              {locale === "zh" ? "鉴权" : "Authentication"}
            </h2>
            <Card className="p-5 text-sm text-slate-700">
              <p>
                {locale === "zh"
                  ? "所有请求需在 Header 中携带 "
                  : "Every request must include "}
                <code className="rounded bg-slate-100 px-1 font-mono text-xs">
                  Authorization: Bearer sk-mondon-...
                </code>
                {locale === "zh"
                  ? "。Key 在控制台的 API Keys 页面生成，仅展示一次，请妥善保存。"
                  : ". Keys are created in the dashboard and shown once — store them securely."}
              </p>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-slate-500">
                <li>{locale === "zh" ? "撤销后立即失效（< 60 秒生效到边缘节点）" : "Revoke takes effect within 60s at the edge"}</li>
                <li>{locale === "zh" ? "Key 不应提交到 Git；推荐放在环境变量中" : "Never commit keys to Git — use env vars"}</li>
                <li>{locale === "zh" ? "如怀疑泄漏，立即在 Dashboard 撤销并重新生成" : "If a key leaks, revoke it from the dashboard immediately"}</li>
              </ul>
            </Card>
          </section>

          {/* Models */}
          <section id="models" className="space-y-3 scroll-mt-24">
            <h2 className="text-lg font-semibold text-slate-900">{d.modelsHeading}</h2>
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                      <th className="px-4 py-3">Model ID</th>
                      <th className="px-4 py-3">{locale === "zh" ? "模态" : "Modality"}</th>
                      <th className="px-4 py-3">{locale === "zh" ? "上下文" : "Context"}</th>
                      <th className="px-4 py-3">{locale === "zh" ? "输入价" : "Input"}</th>
                      <th className="px-4 py-3">{locale === "zh" ? "输出价" : "Output"}</th>
                      <th className="px-4 py-3">{locale === "zh" ? "能力" : "Capabilities"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MODELS.map((m) => (
                      <tr key={m.id} className="border-b border-slate-50 align-top text-slate-700">
                        <td className="px-4 py-3 font-mono text-xs text-slate-900">{m.id}</td>
                        <td className="px-4 py-3 capitalize">{m.modality}</td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-500">
                          {m.contextWindow ? `${(m.contextWindow / 1000).toFixed(0)}k` : "—"}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs">
                          {m.inputPricePerM != null
                            ? `$${m.inputPricePerM}/M`
                            : m.unitPrice != null
                              ? `$${m.unitPrice}${m.unitLabel === "perSecond" ? "/s" : ""}`
                              : "—"}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs">
                          {m.outputPricePerM != null ? `$${m.outputPricePerM}/M` : "—"}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1">
                            {m.capabilities.map((c) => (
                              <Badge key={c} tone="default">
                                {c}
                              </Badge>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
            <p className="text-xs text-slate-500">
              {locale === "zh"
                ? "真实接入：模型列表由 new-api 的 GET /v1/models 返回（已包装上下游通道）。"
                : "In production this list is served by new-api's GET /v1/models (which fans out to upstream channels)."}
            </p>
          </section>

          {/* API reference */}
          <section id="api" className="space-y-3 scroll-mt-24">
            <h2 className="text-lg font-semibold text-slate-900">{d.nav.api}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { method: "POST", path: "/v1/chat/completions", desc: locale === "zh" ? "对话生成（支持流式 SSE）" : "Chat completions (SSE streaming supported)" },
                { method: "POST", path: "/v1/embeddings", desc: locale === "zh" ? "文本向量化" : "Generate embeddings" },
                { method: "GET", path: "/v1/models", desc: locale === "zh" ? "可用模型列表" : "List available models" },
                { method: "POST", path: "/v1/videos/generations", desc: locale === "zh" ? "视频生成（Wan2.7）" : "Video generation (Wan2.7)" },
                { method: "POST", path: "/v1/audio/speech", desc: locale === "zh" ? "TTS 语音合成" : "Text-to-speech (CosyVoice)" },
                { method: "POST", path: "/v1/audio/transcriptions", desc: locale === "zh" ? "ASR 语音识别" : "Speech-to-text (FunASR)" },
              ].map((row) => (
                <Card key={row.path} className="p-4">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-brand-50 px-2 py-0.5 font-mono text-xs font-semibold text-brand-700">
                      {row.method}
                    </span>
                    <code className="font-mono text-xs text-slate-900">{row.path}</code>
                  </div>
                  <p className="mt-2 text-xs text-slate-500">{row.desc}</p>
                </Card>
              ))}
            </div>
            <p className="text-xs text-slate-500">
              {locale === "zh"
                ? "完整字段与 OpenAI 1:1 兼容。如需私有部署或新接口，请联系销售。"
                : "All fields are 1:1 compatible with OpenAI. Contact sales for private deployment or custom endpoints."}
            </p>
          </section>
        </main>
      </div>
    </div>
  );
}
