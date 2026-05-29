# Mondon 前端平台 — 完整开发文档 v1.0

> 基于 `Mondon_前端平台PRD_v1.0.pdf` 与 [QuantumNous/new-api](https://github.com/QuantumNous/new-api) 后端的端到端实现指南
>
> 文档版本：v1.0 · 编写日期：2026-05-29 · 适用范围：MVP 至 V2

---

## 目录

1. [项目概述](#1-项目概述)
2. [总体架构](#2-总体架构)
3. [技术选型](#3-技术选型)
4. [仓库与目录结构](#4-仓库与目录结构)
5. [后端 (new-api) 部署与改造](#5-后端-new-api-部署与改造)
6. [认证与计费桥接层 (BFF)](#6-认证与计费桥接层-bff)
7. [前端页面实现详解](#7-前端页面实现详解)
8. [API 对接清单](#8-api-对接清单)
9. [国际化 (i18n) 与品牌规范](#9-国际化-i18n-与品牌规范)
10. [安全、合规与可观测性](#10-安全合规与可观测性)
11. [DevOps 与发布流程](#11-devops-与发布流程)
12. [测试策略](#12-测试策略)
13. [开发里程碑与排期建议](#13-开发里程碑与排期建议)
14. [附录 A：环境变量清单](#附录-a环境变量清单)
15. [附录 B：数据模型映射表](#附录-b数据模型映射表)
16. [附录 C：风险登记与缓解](#附录-c风险登记与缓解)

---

## 1. 项目概述

### 1.1 产品定位

Mondon 是一个面向英国/欧盟企业市场的 **AI 模型聚合网关 SaaS**，主打：

- **价格优势**：以 Qwen、DeepSeek、Kimi、GLM、MiniMax 等模型作为底座，对比 GPT-5.4 实现 ~9× 成本降低。
- **GDPR 合规**：数据存储在阿里云欧洲法兰克福节点（eu-central-1），英国 Ltd 主体签约，ICO 注册。
- **解决方案顾问式销售**：面向跨境电商 / BPO / MarTech 行业，不只是卖 API Key。

### 1.2 PRD 覆盖范围（前端）

| 编号 | 页面 | URL | 优先级 |
|------|------|-----|--------|
| 5.1 | 落地页 (Landing) | `/` | P0 |
| 5.2 | 注册/登录 | `/signup` `/login` | P0 |
| 5.3 | 套餐选择 | `/pricing` | P0 |
| 5.4 | 控制台首页 | `/dashboard` | P0 |
| 5.5 | API Key 管理 | `/dashboard/keys` | P0 |
| 5.6 | 模型与文档 | `/docs` | P0 |
| 5.7 | 账单 | `/dashboard/billing` | P0 |
| 5.8 | 解决方案咨询 | `/solutions` | P1 |
| 5.9 | 合规说明 | `/compliance` | P1 |

### 1.3 后端方案

后端采用 **QuantumNous/new-api**（Go + Gin + React，OpenAI 协议兼容的多模型网关）。我们 **不重写后端**，而是：

1. **独立部署** new-api 作为底层网关（Docker）。
2. **关闭/隐藏** new-api 自带的 React 控制台，仅消费其 REST/Relay API。
3. **新建独立前端**（Next.js 14）实现 PRD 中的全部页面。
4. **构建 BFF（Backend-for-Frontend）适配层**，桥接 Clerk（用户身份）与 Stripe（订阅）到 new-api 的用户/配额/Token 系统。

---

## 2. 总体架构

### 2.1 系统拓扑

```
┌──────────────────────────────────────────────────────────────────────┐
│                          浏览器 (Web Client)                          │
│   Next.js App Router + Tailwind + shadcn/ui + i18n (zh / en)         │
└───────────────┬─────────────────────────────────┬────────────────────┘
                │ Clerk JS SDK                    │ HTTPS
                │ (auth/session)                  │
                ▼                                 ▼
┌───────────────────────┐   ┌──────────────────────────────────────────┐
│        Clerk          │   │  Mondon BFF / API (Next.js Route Handlers)│
│  OAuth + Email 验证   │   │  ├─ /api/me                              │
└───────────────────────┘   │  ├─ /api/keys      (代理 new-api /token) │
                            │  ├─ /api/usage     (代理 new-api /log)   │
                            │  ├─ /api/billing/* (Stripe Checkout/Portal│
                            │  ├─ /api/leads     (Solutions 表单)      │
                            │  └─ /api/webhooks/{clerk,stripe}         │
                            └───────────────┬──────────────────────────┘
                                            │  内网/服务令牌
                                            ▼
                            ┌──────────────────────────────────────────┐
                            │           new-api  (Go + Gin)            │
                            │   ├─ /api/user      用户/配额            │
                            │   ├─ /api/token     API Key              │
                            │   ├─ /api/channel   上游渠道路由         │
                            │   ├─ /api/log /data 用量统计             │
                            │   └─ /v1/*          OpenAI 兼容中继       │
                            └───────┬──────────────────────────────────┘
                                    │
       ┌────────────────────────────┼────────────────────────────┐
       ▼                            ▼                            ▼
┌─────────────┐           ┌──────────────────┐         ┌──────────────────┐
│ 阿里云百炼   │           │ DeepSeek / Kimi  │         │ Wan2.7 / CosyVoice│
│ (eu-central)│           │ GLM / MiniMax    │         │ / FunASR          │
└─────────────┘           └──────────────────┘         └──────────────────┘

外部依赖：
  • Stripe — 订阅、Checkout、Customer Portal、Webhook
  • Resend (或 Postmark) — 事务邮件
  • Calendly — 解决方案预约嵌入
  • Sentry + PostHog — 监控与产品分析
  • Cloudflare — CDN/DNS/WAF
```

### 2.2 关键架构决策（ADR 摘要）

| 决策 | 选择 | 主要理由 |
|------|------|---------|
| 前端框架 | **Next.js 14 App Router** | SSR/ISR 落地页 SEO 友好；与 Clerk/Stripe 生态成熟集成 |
| 鉴权 | **Clerk**（前端）+ JWT Bridge（BFF→new-api） | 满足 PRD 5.2 要求；不直接暴露 new-api 登录 |
| 计费 | **Stripe Subscriptions + Webhook** → 同步 new-api 用户配额 | new-api 自带的 topup/redemption 不适合 B2B 订阅 |
| 部署 | 前端 Vercel（或 Cloudflare Pages），后端 Hetzner/AWS Frankfurt 自建 | 满足 GDPR 数据驻留要求 |
| 数据库 | new-api 默认 MySQL 8 / Redis 7；BFF 端用 Postgres (Neon EU) | 用户元数据与 Lead/订阅状态独立存储，避免污染 new-api |
| 包管理 | **pnpm**（Monorepo via Turborepo） | 一致依赖、共享 UI 组件 |

### 2.3 数据流：一次 API 调用全链路

```
开发者调用 https://api.mondon.ai/v1/chat/completions
   ↓ Bearer sk-mondon-xxxx
Cloudflare WAF → new-api (Gin)
   ↓ middleware: token 解析 → 用户 → 配额校验 → 速率限制
relay-router 路由到对应 channel (qwen/deepseek/kimi)
   ↓ 协议转换（new-api 已实现 OpenAI ⇄ Qwen 等）
上游模型供应商 (阿里云百炼 eu-central-1)
   ↓ 流式 SSE 回传
new-api 写入 log 表 (用量、成本)
   ↓
客户端收到 OpenAI 标准响应
```

控制台侧：Web 端通过 BFF (`/api/usage`) 调用 new-api `GET /api/log/self` 与 `/api/data/self`，聚合后渲染图表。

---

## 3. 技术选型

### 3.1 前端

| 维度 | 选择 | 版本 / 说明 |
|------|------|------------|
| 框架 | Next.js | 14.x（App Router、Server Actions） |
| 语言 | TypeScript | 5.x，strict |
| UI 基座 | Tailwind CSS + shadcn/ui | 自带可访问性、易于品牌定制 |
| 设计令牌 | CSS variables + Tailwind theme | 蓝（#2563EB）+ 橙（#F97316）+ 中性灰 |
| 表单 | React Hook Form + Zod | 与 Clerk/Stripe 表单解耦 |
| 状态 | React Query (TanStack v5) | 服务端状态；客户端状态用 Zustand（轻量） |
| 国际化 | next-intl | 中英双语，URL `/zh/*` `/en/*` |
| 图表 | Recharts | 账单/用量可视化（MVP 用表格、V2 加图） |
| 富文档 | MDX + Contentlayer | `/docs` 与博客复用 |
| 代码高亮 | Shiki | `/docs` 中 Python/JS/curl 代码块 |
| 表情/图标 | Lucide React | 与 shadcn 风格一致 |
| 动效 | Framer Motion | Hero 区域与 CTA 微交互 |

### 3.2 BFF / 服务

| 维度 | 选择 |
|------|------|
| Route Handlers | Next.js `app/api/**/route.ts` |
| ORM | Drizzle ORM（Postgres） |
| 队列/异步 | Upstash QStash（轻量、HTTP）或 BullMQ |
| Webhook 校验 | Stripe SDK + Clerk Svix |
| 邮件 | Resend + React Email |
| Feature Flag | PostHog Feature Flags |

### 3.3 后端 (new-api)

- 语言：Go 1.22
- 框架：Gin
- 数据库：MySQL 8 / Redis 7
- 部署：Docker Compose（image `calciumion/new-api:latest`）
- 自定义点：在中间件中实现 Clerk JWT → 内部 user 映射（见 §6.2）

### 3.4 基础设施

- 域名：`mondon.ai`（产品）、`api.mondon.ai`（网关）、`app.mondon.ai`（控制台，可选）
- DNS / CDN / WAF：Cloudflare
- 主机：Hetzner Frankfurt（new-api 与 MySQL/Redis）；Vercel 或 Cloudflare Pages（前端）
- 对象存储（DPA PDF、发票）：Cloudflare R2 (EU 数据中心)
- 监控：Grafana Cloud + Sentry
- CI/CD：GitHub Actions

---

## 4. 仓库与目录结构

推荐 **Turborepo Monorepo**：

```
mondon/
├── apps/
│   ├── web/                       # Next.js 前端 + BFF
│   │   ├── app/
│   │   │   ├── [locale]/
│   │   │   │   ├── (marketing)/   # 落地、定价、解决方案、合规
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   ├── pricing/page.tsx
│   │   │   │   │   ├── solutions/page.tsx
│   │   │   │   │   └── compliance/page.tsx
│   │   │   │   ├── (auth)/
│   │   │   │   │   ├── signup/[[...rest]]/page.tsx
│   │   │   │   │   └── login/[[...rest]]/page.tsx
│   │   │   │   ├── (dashboard)/
│   │   │   │   │   ├── dashboard/page.tsx
│   │   │   │   │   ├── dashboard/keys/page.tsx
│   │   │   │   │   ├── dashboard/billing/page.tsx
│   │   │   │   │   └── settings/page.tsx
│   │   │   │   └── docs/[[...slug]]/page.tsx
│   │   │   └── api/
│   │   │       ├── me/route.ts
│   │   │       ├── keys/route.ts
│   │   │       ├── keys/[id]/route.ts
│   │   │       ├── usage/route.ts
│   │   │       ├── billing/checkout/route.ts
│   │   │       ├── billing/portal/route.ts
│   │   │       ├── leads/route.ts
│   │   │       └── webhooks/
│   │   │           ├── clerk/route.ts
│   │   │           └── stripe/route.ts
│   │   ├── components/
│   │   │   ├── marketing/        # Hero, Pricing table, ROI calculator…
│   │   │   ├── dashboard/        # UsageCard, KeyTable, BillingPanel…
│   │   │   ├── docs/             # MDX 组件、CodeTabs
│   │   │   └── ui/               # shadcn 生成
│   │   ├── lib/
│   │   │   ├── newapi/           # new-api client (REST)
│   │   │   ├── clerk/            # 工具函数
│   │   │   ├── stripe/           # 价格映射、Checkout 工厂
│   │   │   └── i18n/             # next-intl 配置
│   │   ├── content/              # MDX 文档
│   │   ├── messages/             # i18n JSON
│   │   │   ├── en.json
│   │   │   └── zh.json
│   │   ├── public/
│   │   └── tests/
│   └── newapi/                    # Docker 部署清单（不直接修改源码）
│       ├── docker-compose.yml
│       ├── .env.example
│       └── patches/              # 仅维护少量补丁（middleware）
├── packages/
│   ├── ui/                        # 跨 app 共享的设计系统
│   ├── config/                    # eslint / tsconfig / tailwind preset
│   ├── analytics/                 # PostHog + Sentry 封装
│   └── schema/                    # Zod schemas（API 契约共享）
├── infra/
│   ├── terraform/                 # Cloudflare DNS, R2, Postgres
│   └── github-actions/
├── docs/
│   ├── architecture.md
│   ├── runbooks/
│   └── prd-mapping.md            # PRD 章节 ↔ 实现位置 索引
├── turbo.json
├── pnpm-workspace.yaml
└── package.json
```

### 4.1 路由分组说明

- `(marketing)` 路由组：使用 ISR（`revalidate: 3600`），公开可索引。
- `(auth)` 路由组：客户端组件包裹 Clerk `<SignIn />` `<SignUp />`。
- `(dashboard)` 路由组：`middleware.ts` 强制登录；layout 注入侧边栏。

---

## 5. 后端 (new-api) 部署与改造

### 5.1 部署清单（Docker Compose）

`apps/newapi/docker-compose.yml`：

```yaml
services:
  new-api:
    image: calciumion/new-api:latest
    container_name: mondon-newapi
    restart: always
    ports:
      - "3000:3000"
    environment:
      - SQL_DSN=mondon:${MYSQL_PASSWORD}@tcp(mysql:3306)/mondon
      - REDIS_CONN_STRING=redis://redis:6379
      - SESSION_SECRET=${SESSION_SECRET}
      - TZ=Europe/London
      - INITIAL_ROOT_TOKEN=${ROOT_TOKEN}     # 用于 BFF 提权调用
      - GLOBAL_API_RATE_LIMIT=180
    depends_on: [mysql, redis]
    volumes:
      - ./data:/data
      - ./logs:/app/logs

  mysql:
    image: mysql:8.0
    environment:
      MYSQL_DATABASE: mondon
      MYSQL_USER: mondon
      MYSQL_PASSWORD: ${MYSQL_PASSWORD}
      MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD}
    volumes: [./mysql:/var/lib/mysql]

  redis:
    image: redis:7-alpine
    volumes: [./redis:/data]
```

> 部署位置：Hetzner Frankfurt 节点；MySQL/Redis 走内网；对外仅暴露 443，TLS 终结在 Cloudflare/Nginx。

### 5.2 渠道（Channel）初始化

PRD 要求支持的模型，按以下 channel 配置（在 new-api 后台 `/channel` 创建）：

| Channel 名称 | type | base_url | models | 备注 |
|---|---|---|---|---|
| qwen-international | 阿里云通义千问 | `https://dashscope-intl.aliyuncs.com` | `qwen3.6-plus, qwen3.6-flash` | EU eu-central-1 |
| deepseek | DeepSeek | `https://api.deepseek.com` | `deepseek-v4-pro` | |
| kimi | Moonshot | `https://api.moonshot.cn` | `kimi-k2.6` | |
| glm | 智谱 | `https://open.bigmodel.cn` | `glm-5.1` | |
| minimax | MiniMax | `https://api.minimax.chat` | `minimax-m2.5` | |
| wan-video | 阿里云万相 | `https://dashscope-intl.aliyuncs.com` | `wan2.7` | 视频，按秒计费 |
| cosyvoice | 阿里云语音 | `https://dashscope-intl.aliyuncs.com` | `cosyvoice-tts, funasr` | TTS / ASR |

在 new-api 中给每个 channel 设置 **权重**（用于加权随机）与 **模型重映射**（`qwen3.6-plus → qwen-plus-2026-xx`），上层对外仍暴露 PRD 中的统一名称。

### 5.3 必要补丁（patches/）

针对 new-api 我们仅做**最小侵入**的补丁，保持升级能力：

1. **`middleware/auth.go` 扩展**：识别 `Authorization: Bearer <CLERK_JWT>` 头，调用 BFF `/internal/resolve-user`（带 mTLS 或共享密钥），换取/创建 new-api user_id，再走原逻辑。
2. **隐藏自带控制台 UI**：通过反向代理屏蔽 `/`, `/login`, `/register` 等前端路径；只保留 `/api/*` 与 `/v1/*` 对外。
3. **关闭注册**：`Option: RegisterEnabled=false`，所有用户由 BFF 通过 root token 调用 `POST /api/user/` 创建。

> 补丁以 `git format-patch` 方式存放在 `apps/newapi/patches/`，构建时通过自定义 Dockerfile 应用。

### 5.4 计费数据同步策略

new-api 的「配额」模型基于 **quota（整数）**，每次调用按模型成本扣减。我们将「订阅套餐」转换为 quota：

| 套餐 | 月 Token | quota（new-api 单位，1 quota = 1 USD ≈ 50万 tokens for qwen） |
|---|---|---|
| Starter | 500 万 | 充值 quota = 等价 USD |
| Growth | 5 亿 | 同上 |
| Business | 50 亿 | 同上 |

Stripe `invoice.paid` Webhook → BFF → 调用 new-api `POST /api/user/topup` 给该用户充值；同时记录在 BFF 的 `subscriptions` 表用于展示与对账。

---

## 6. 认证与计费桥接层 (BFF)

### 6.1 BFF 职责

- 鉴权代理：Clerk 会话 → new-api 操作
- Stripe 订阅生命周期管理
- Lead 收集（`/solutions` 表单）
- 内部领域事件（用户首次登录、首次成功调用 API、套餐变更）
- 不向前端泄漏 new-api Root Token / Stripe Secret

### 6.2 鉴权流程

```
1. 用户在前端登录 → Clerk 设置 session cookie
2. 前端请求 /api/keys
3. Next.js Route Handler:
     a. 用 currentUser() 校验 Clerk session
     b. 取 user.id (clerk_id)
     c. 在 BFF Postgres 查 / 创建 mapping (clerk_id ↔ newapi_user_id)
        若不存在 → 用 ROOT_TOKEN 调 new-api POST /api/user/ 创建
     d. 用「Access Token」（new-api 用户的 access_token）代表该用户调用
        new-api 接口（GET /api/token/, POST /api/token/ 等）
4. 返回给前端
```

> 用户的 new-api `access_token` 在创建用户时一并生成，加密后存在 BFF Postgres 的 `user_links` 表。

### 6.3 Postgres 数据模型（BFF 侧）

```sql
-- 用户身份映射
CREATE TABLE user_links (
  clerk_id          TEXT PRIMARY KEY,
  newapi_user_id    INTEGER NOT NULL UNIQUE,
  newapi_access_token TEXT NOT NULL,     -- 加密存储 (libsodium)
  email             TEXT NOT NULL,
  created_at        TIMESTAMPTZ DEFAULT now()
);

-- 订阅
CREATE TYPE plan_tier AS ENUM ('starter','growth','business','enterprise');
CREATE TABLE subscriptions (
  id                BIGSERIAL PRIMARY KEY,
  clerk_id          TEXT NOT NULL REFERENCES user_links(clerk_id),
  stripe_customer   TEXT NOT NULL,
  stripe_subscription TEXT NOT NULL UNIQUE,
  plan              plan_tier NOT NULL,
  interval          TEXT NOT NULL,        -- 'month' | 'year'
  status            TEXT NOT NULL,        -- 'active' | 'past_due' | 'canceled' ...
  current_period_end TIMESTAMPTZ NOT NULL,
  created_at        TIMESTAMPTZ DEFAULT now(),
  updated_at        TIMESTAMPTZ DEFAULT now()
);

-- 解决方案 Lead
CREATE TABLE leads (
  id           BIGSERIAL PRIMARY KEY,
  name         TEXT NOT NULL,
  work_email   TEXT NOT NULL,
  company      TEXT NOT NULL,
  needs        TEXT[] NOT NULL,
  team_size    TEXT NOT NULL,
  budget       TEXT,
  notes        TEXT,
  source       TEXT,                       -- utm_source
  created_at   TIMESTAMPTZ DEFAULT now()
);

-- 审计日志（可选 V2）
CREATE TABLE audit_logs (
  id BIGSERIAL PRIMARY KEY,
  clerk_id TEXT,
  action   TEXT,
  payload  JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

### 6.4 BFF 路由契约

| 方法 | 路径 | 说明 | 上游调用 |
|---|---|---|---|
| GET | `/api/me` | 当前用户信息 + 套餐 + 配额 | new-api `GET /api/user/self` |
| GET | `/api/keys` | 列出当前用户的 API Key | `GET /api/token/` |
| POST | `/api/keys` | 创建（强校验数量限制） | `POST /api/token/` |
| DELETE | `/api/keys/:id` | 撤销 | `DELETE /api/token/:id` |
| GET | `/api/usage?range=30d` | 用量聚合 | `GET /api/log/self` + `GET /api/data/self` |
| POST | `/api/billing/checkout` | 创建 Stripe Checkout Session | Stripe API |
| POST | `/api/billing/portal` | Customer Portal URL | Stripe API |
| POST | `/api/leads` | 表单提交（hCaptcha 校验） | DB + Resend |
| POST | `/api/webhooks/clerk` | Svix 校验后处理 user.created | new-api 创建 user |
| POST | `/api/webhooks/stripe` | 校验签名后处理订阅事件 | new-api topup + DB |

### 6.5 套餐数量与限额校验（示例伪代码）

```ts
// app/api/keys/route.ts
export async function POST(req: Request) {
  const { userId } = auth();                                 // Clerk
  if (!userId) return NextResponse.json({error:'unauth'},{status:401});

  const link = await db.userLinks.findByClerkId(userId);
  const sub  = await db.subscriptions.activeFor(userId);
  const max  = PLAN_LIMITS[sub?.plan ?? 'starter'].maxKeys;  // 3/10/∞

  const tokens = await newapi.listTokens(link);
  if (tokens.length >= max) {
    return NextResponse.json(
      { error: 'PLAN_LIMIT', upgradeUrl: '/pricing' },
      { status: 402 }
    );
  }
  const body = await req.json();
  const key  = await newapi.createToken(link, body.name);
  return NextResponse.json({ key }, { status: 201 });
}
```

---

## 7. 前端页面实现详解

### 7.1 公共：Header / Footer / 主题

- 顶部导航：Logo、产品 / 套餐 / 文档 / 解决方案 / 合规、CTA「免费开始」/「登录」。
- 语言切换：`<LocaleSwitcher />`，通过 `next-intl` 路由前缀切换。
- 底部 Footer：按 PRD §5.1 末尾三列 + ICO 注册号 + 公司编号。
- 主题：浅色优先；深色模式 V2。

### 7.2 落地页 `/` （PRD §5.1）

组件清单：

| 组件 | 关键点 |
|---|---|
| `<Hero />` | 大标题（H1，48–64px），副标题，双 CTA，背景 SVG/Lottie；首屏 LCP < 2s |
| `<TrustBar />` | UK GDPR / Frankfurt / ICO / Alibaba Partner（4 个 logo + 文案） |
| `<FeatureGrid />` | 3 列特性卡，hover 浮起；图标用 Lucide |
| `<ModelShowcase />` | shadcn `Tabs`：文本 / 视频 / 语音；卡片含价格与「了解更多」 |
| `<PricingCompare />` | 5 行 3 列对比表，Mondon 行 `bg-orange-50` 高亮 |
| `<RoiCalculator />` | 客户端组件：输入月用量 → 实时计算节省金额（基于 Mondon vs GPT-5.4 单价） |
| `<IndustryCards />` | 3 张大卡片：电商 / BPO / MarTech，含具体 ROI 文案 |
| `<ComplianceTrustBlock />` | 4 个图标 + 折叠 FAQ + DPA 下载链接 |
| `<Footer />` | 三列结构 + ICO/公司号 |

性能要点：
- 图片使用 `next/image` AVIF/WebP；
- ROI Calculator 用 `dynamic(..., { ssr:false })`；
- 中英文文案放 `messages/{en,zh}.json`。

### 7.3 注册/登录 `/signup` `/login` （§5.2）

- 使用 `@clerk/nextjs` 的 `<SignUp />` / `<SignIn />`，禁用 Username，强制邮箱 + Google OAuth。
- `appearance` 通过 Tailwind tokens 与品牌色对齐。
- 注册成功 → Clerk Webhook (`user.created`) → BFF 在 new-api 中创建用户与 access_token → 同时 `redirect_url=/pricing?onboarding=1`。
- 邮箱未验证状态：在 `/dashboard` 顶部展示横幅，禁用「创建 Key」按钮。

### 7.4 套餐选择 `/pricing` （§5.3）

- `<PlanCards />` 4 张卡片，Growth 加 `Badge` + `ring-2 ring-blue-500`。
- 年付开关：`Tabs` 控制；显示 "节省 15%"。
- `<PlanCompareMatrix />`：功能矩阵表，所有特性按行展开。
- `<PricingFaq />`：shadcn `Accordion`。
- CTA：
  - Starter / Growth → 调 `/api/billing/checkout`（创建 Stripe Checkout Session）→ `redirectToCheckout()`。
  - Business → 同样跳 Stripe Checkout（手动联系销售开通）或表单 → `/solutions`。
  - Enterprise → 跳 `/contact`。

### 7.5 控制台首页 `/dashboard` （§5.4）

页面结构（Server Component 拉取数据）：

```tsx
// app/[locale]/(dashboard)/dashboard/page.tsx
export default async function Page() {
  const me     = await api.me();            // BFF /api/me
  const usage  = await api.usage('mtd');    // month to date
  const recent = await api.usage.recent(5);
  return (
    <>
      <WelcomeBar user={me.user} plan={me.plan} />
      <UsageCards usage={usage} />
      <QuickStart hasFirstCall={usage.totalCalls > 0} keys={me.keys.length} />
      <RecentCalls items={recent} />
      <QuickLinks />
    </>
  );
}
```

要点：
- 4 张概览卡：Token 用量 / 剩余额度 / 调用次数 / 当前套餐。
- 进度条：`>80%` 应用 `text-red-600 bg-red-50`，并显示「升级」按钮。
- 快速开始 3 步可勾选完成（状态保存到 BFF `user_progress` 表）。

### 7.6 API Key 管理 `/dashboard/keys` （§5.5）

- 列表：shadcn `Table` + 列：名称、创建时间、最后使用、状态、操作。
- 新建：`Dialog` 弹窗 → 输入名称 → 调 `POST /api/keys` → **成功后弹出 Modal 显示完整 Key 一次**（带「复制」按钮 + 大字「请立即保存」警告 + 不可关闭遮罩，必须点「我已保存」）。
- 撤销：`AlertDialog` 二次确认，文案：`Revoking this key will immediately invalidate it. This cannot be undone.`。
- 计数上限：超出展示 `Banner` + 「升级到 Growth →」CTA。

### 7.7 模型与文档 `/docs/*` （§5.6）

- 内容用 **MDX + Contentlayer**：`content/docs/{en,zh}/...`。
- 左侧导航自动从前置文件 frontmatter 生成。
- `<CodeTabs python js curl>` 组件：使用 Shiki 双主题；右上角「复制」按钮。
- 模型卡片由 `content/models/*.mdx` 数据驱动，字段：`name, modality, contextWindow, inputPrice, outputPrice, tags[]`。
- 搜索：使用 Algolia DocSearch（小成本）或本地 FlexSearch。
- 「快速开始」示例 base_url 注入：`https://api.mondon.ai/v1`，登录用户自动替换为「YOUR_KEY」占位（不真渲染明文）。

### 7.8 账单 `/dashboard/billing` （§5.7）

- 当前套餐：来自 BFF `subscriptions` 表。
- 本月用量：调用 `GET /api/usage?groupBy=model`，MVP 用 `Table`，V2 加 `Recharts BarChart`。
- 账单历史：聚合 Stripe `invoices.list`，下载链接直接用 Stripe `invoice.invoice_pdf`。
- 支付方式：按钮跳 `/api/billing/portal` → Stripe Customer Portal。
- 取消订阅：使用 Stripe Portal（避免自实现）；前端展示提示文案。

### 7.9 解决方案 `/solutions` （§5.8）

- 标题区 + 3 行业卡 + 4 步流程图（用 SVG）。
- Calendly：`<InlineWidget url="https://calendly.com/mondon/15min" />` 通过 `react-calendly`。
- 表单：React Hook Form + Zod；提交到 `/api/leads`：
  - 校验 hCaptcha；
  - 写入 `leads` 表；
  - 通过 Resend 给 sales@ 发邮件；
  - 推送到 Slack `#sales-leads` 频道（webhook）。
- 字段、校验完全按 PRD 表格。

### 7.10 合规说明 `/compliance` （§5.9）

- 静态页面（MDX）：
  - 数据存储声明（含地图：法兰克福节点）
  - 公司主体 / ICO 注册号（编辑成 ENV，避免硬编码）
  - DPA 模板下载链接 → R2 公开桶
  - 「数据不传输至中国」声明
  - AI 模型溯源说明
  - 联系法务 `compliance@mondon.ai`（用 `mailto:`）

---

## 8. API 对接清单

### 8.1 new-api 控制面（管理 API）— 我们消费的部分

> 完整接口见 `router/api-router.go`。这里列出 BFF 实际调用的子集。

| 用途 | 方法 | 路径 | 备注 |
|---|---|---|---|
| 当前用户 | GET | `/api/user/self` | 需 access_token |
| 更新自己 | PUT | `/api/user/self` | 修改邮箱/昵称 |
| 注销自己 | DELETE | `/api/user/self` | 仅在用户主动删除账号时 |
| 创建用户 | POST | `/api/user/` | Root 调用，注册流程 |
| 充值 | POST | `/api/user/topup` | Stripe webhook 调用 |
| 列出 Token | GET | `/api/token/` | 列出当前用户的 API Key |
| 创建 Token | POST | `/api/token/` | 校验套餐数量上限 |
| 更新 Token | PUT | `/api/token/` | 改名 |
| 删除 Token | DELETE | `/api/token/:id` | 撤销 |
| 获取 Key 值 | GET | `/api/token/:id/key` | 仅创建后一次性显示 |
| 调用日志（自己） | GET | `/api/log/self` | 控制台「最近调用」「用量」 |
| 配额按日聚合 | GET | `/api/data/self` | 控制台「Token 用量曲线」 |
| 订阅信息 | GET | `/dashboard/billing/subscription` | OpenAI 客户端兼容 |
| 用量 | GET | `/dashboard/billing/usage` | 同上 |
| 模型列表 | GET | `/api/option/`（root）→ 派生 | 拉取启用的模型并供 `/docs` 展示 |

### 8.2 new-api 数据面（用户实际调用）

| 路径 | 用途 |
|---|---|
| `POST /v1/chat/completions` | 聊天补全（流式/非流式） |
| `POST /v1/completions` | 文本补全 |
| `GET  /v1/models` `GET /v1/models/:model` | 模型列表 |
| `POST /v1/embeddings` | 向量 |
| `POST /v1/images/generations` `POST /v1/images/edits` | 图像 |
| `POST /v1/audio/transcriptions` `POST /v1/audio/translations` `POST /v1/audio/speech` | 语音 |
| `POST /v1/rerank` `POST /v1/moderations` | Rerank / 审核 |
| `POST /v1/messages` | Claude 兼容 |
| `WS   /v1/realtime` | Realtime API |
| `POST /mj/*` `POST /suno/*` `POST /v1beta/models` | 渠道特定 |

### 8.3 Stripe Webhook 处理矩阵

| 事件 | BFF 行为 |
|---|---|
| `checkout.session.completed` | 标记订阅 active；调用 new-api topup（首次配额） |
| `invoice.paid` | 周期续订：再次 topup（按套餐） |
| `customer.subscription.updated` | 升级/降级：更新 `subscriptions.plan`；调整 new-api 用户 `group` |
| `customer.subscription.deleted` | status=canceled；周期末禁用 Token（cron） |
| `invoice.payment_failed` | status=past_due；前端 Banner 提示 |

### 8.4 Clerk Webhook 处理矩阵

| 事件 | BFF 行为 |
|---|---|
| `user.created` | 在 new-api 创建对应用户；写入 `user_links` |
| `user.updated` | 同步邮箱/姓名到 new-api |
| `user.deleted` | 软删除 new-api 用户（保留账单数据） |
| `session.created` | （可选）写 `audit_logs` |

---

## 9. 国际化 (i18n) 与品牌规范

### 9.1 i18n 策略

- 路由：`/zh/*`、`/en/*`，根路径根据 `Accept-Language` 头或 Cloudflare 国家码做 302。
- 文案库：`messages/{en,zh}.json`，按页面命名空间组织（`landing`, `pricing`, `dashboard`, `docs`…）。
- 复数与格式化：`Intl.NumberFormat` / `Intl.DateTimeFormat`，价格统一用 `formatGBP()`、token 数用 `formatCompactNumber()`。
- SEO：`<html lang>` 与 `next/head` `hreflang` 与 `<link rel="alternate">`。

### 9.2 品牌规范（建议初版）

| 项 | 值 |
|---|---|
| 主色 | `#2563EB`（Mondon Blue） |
| 强调色 | `#F97316`（Mondon Orange） |
| 中性 | Tailwind `slate` 色阶 |
| 字体 | `Inter`（拉丁）/ `Noto Sans SC`（中文） |
| 圆角 | `rounded-xl` / `rounded-2xl`（卡片） |
| 阴影 | shadcn 默认 + 自定义 `shadow-glow-blue` |
| 间距 | 8pt 网格 |
| 图标 | Lucide |

> 在 `packages/config/tailwind-preset.ts` 中统一导出 token，所有 app 复用。

---

## 10. 安全、合规与可观测性

### 10.1 安全

- 全站强制 HTTPS（HSTS preload）。
- CSP：默认 `default-src 'self'`，按需 allowlist Clerk/Stripe/Calendly/PostHog 域。
- Bearer Token：仅出现在 Authorization 头；前端永不持久化（创建 Key 后强制用户复制后清空状态）。
- BFF → new-api 的 root token 与 Stripe secret 仅注入到服务端环境变量，绝不可访问于客户端。
- 速率限制：Cloudflare 边缘 + new-api 中间件 `GLOBAL_API_RATE_LIMIT`。
- 表单防滥用：`/api/leads` 加 hCaptcha + 5/min IP 节流。
- 2FA：开放 Clerk 的 TOTP；新-api 自带的 `/user/2fa/*` 暂时关闭。
- 依赖治理：`pnpm audit`、Snyk PR 检查。

### 10.2 合规

- 数据驻留：所有用户数据与模型流量留在 EU（法兰克福）。
- Cookie：使用 OneTrust 或自实现 banner，区分 essential / analytics。
- DPA：PDF 模板 + 客户签署版本号管理。
- 日志保留：访问日志 ≤30 天；调用日志 ≤90 天（可配置）；满足 GDPR 数据最小化。
- 用户数据导出 / 删除：`/dashboard/settings` 提供两个按钮（V2），对接 Clerk + new-api delete + Stripe customer 匿名化。
- 审计：所有写操作经 BFF 写 `audit_logs`。

### 10.3 可观测性

| 工具 | 用途 |
|---|---|
| Sentry | 前端 + Node 报错 |
| PostHog | 产品分析（首次创建 Key、首次成功调用、价格页转化等漏斗） |
| Grafana Cloud (Prometheus) | new-api 指标（QPS、p95 延迟、错误率，按 channel） |
| Loki | 集中日志 |
| BetterUptime | 状态页（`status.mondon.ai`） |

关键 SLI：
- 网关 `/v1/chat/completions` p95 < 2000ms（不含 token 生成时间）
- 控制台 TTFB p75 < 800ms
- 注册→首个成功 API 调用转化率 ≥ 35%

---

## 11. DevOps 与发布流程

### 11.1 环境

| 环境 | 域名 | 用途 |
|---|---|---|
| local | `localhost:3000` / `localhost:3001` | 开发 |
| staging | `staging.mondon.ai` / `api.staging.mondon.ai` | 集成验证 |
| production | `mondon.ai` / `api.mondon.ai` | 正式 |

### 11.2 CI/CD

GitHub Actions：

- **PR**：lint、typecheck、unit、e2e（Playwright on PR 标签）、Lighthouse CI（落地页）。
- **main 合并**：
  - `apps/web` → Vercel 自动部署（Preview / Production）
  - `apps/newapi` 补丁变化 → 构建自定义镜像推到 GHCR → 在 Hetzner 上 `docker compose pull && up -d`
  - DB Migration（Drizzle）：手动 approve job
- **Release Tag**：触发变更日志生成（changesets）+ 发邮件给 ops 邮箱。

### 11.3 配置/密钥

- 使用 1Password Connect 或 Doppler 集中管理。
- Vercel/GitHub Actions/Hetzner 通过 OIDC 拉取密钥。

### 11.4 备份与灾备

- MySQL：每日全量 + 每小时 binlog，保留 30 天，存 R2 EU。
- Postgres：Neon 自带 PITR 7 天；额外每日导出。
- 关键 Stripe / Clerk 事件落到本地 `event_log` 表，便于回放。
- DR 演练每季度一次。

---

## 12. 测试策略

| 层级 | 范围 | 工具 |
|---|---|---|
| 单元 | 工具函数、Zod schema、价格计算 | Vitest |
| 组件 | UI 行为、可访问性 | React Testing Library + axe |
| 集成 | BFF Route Handlers + Drizzle in-memory | Vitest + msw |
| E2E | 注册 → 选择套餐 → Stripe Checkout（test mode）→ 创建 Key → 调用 `/v1` | Playwright |
| 视觉回归 | 关键营销页 | Chromatic |
| 性能 | 落地页 LCP/INP | Lighthouse CI（PR Gate） |
| 安全 | 依赖、Secret 扫描、ZAP 基线扫描 | GitHub Advanced Security |

E2E 关键脚本（伪）：

```ts
test('happy path: signup → starter checkout → key → call', async ({ page, request }) => {
  await page.goto('/en/signup');
  await signupWithEmail(page, randomEmail());
  await page.click('text=Start with Starter');
  await stripeFillTestCard(page);                 // Stripe iframe helper
  await expect(page).toHaveURL(/\/dashboard/);
  await page.click('text=Create new Key');
  const key = await page.locator('[data-testid=key-value]').innerText();
  const res = await request.post('https://api.staging.mondon.ai/v1/chat/completions', {
    headers: { Authorization: `Bearer ${key}` },
    data: { model: 'qwen3.6-flash', messages: [{role:'user',content:'ping'}] }
  });
  expect(res.status()).toBe(200);
});
```

---

## 13. 开发里程碑与排期建议

> 不附绝对工时；按里程碑列出可交付物与验收标准。

### M0 · 基础建设（前置）
- 仓库、CI、域名、Cloudflare、EU 主机就绪。
- new-api 部署 staging 并接入 1 个 Qwen 渠道，能用 root token 调通 `/v1/chat/completions`。

### M1 · MVP-α（内部可用）
- Clerk + BFF 鉴权桥接打通。
- 页面：`/`、`/signup`、`/login`、`/pricing`、`/dashboard`、`/dashboard/keys`、`/docs`。
- Stripe Checkout（Starter / Growth）+ Webhook → new-api 配额同步。
- 中英双语。
- **验收**：注册到首个成功调用全程跑通；E2E happy path 绿色。

### M2 · MVP-β（外测）
- `/dashboard/billing`：当前套餐 + 历史发票 + Customer Portal。
- `/solutions` + `/compliance` 上线。
- 文档站完善（Python/JS/curl 三套示例 + 6 个模型卡 + 案例 3 篇）。
- 监控：Sentry / PostHog / Status Page。
- **验收**：可邀请 10–20 名种子客户使用。

### M3 · GA（正式发布）
- Business 套餐 + Enterprise 询单流程。
- 邮件营销（Resend + React Email）：欢迎、用量提醒、超额预警、月度账单摘要。
- ROI Calculator 优化（按用量数据预填）。
- SOC/合规：DPA 完成签署流程、Cookie 同意管理。
- **验收**：通过法务复核；公开发布。

### V2 · 增强
- API Key 范围权限（PRD §5.5 V2）。
- 用量图表化（Recharts）、Webhook（用户可订阅自己的事件）。
- 深色模式。
- 团队/组织（Clerk Organizations）+ 多人成员管理。
- 移动端优化（控制台响应式）。

---

## 附录 A：环境变量清单

### `apps/web/.env.example`

```env
# 基础
NEXT_PUBLIC_APP_URL=https://mondon.ai
NEXT_PUBLIC_API_BASE=https://api.mondon.ai/v1

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
CLERK_WEBHOOK_SECRET=

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PRICE_STARTER_MONTHLY=
STRIPE_PRICE_STARTER_YEARLY=
STRIPE_PRICE_GROWTH_MONTHLY=
STRIPE_PRICE_GROWTH_YEARLY=
STRIPE_PRICE_BUSINESS_MONTHLY=
STRIPE_PRICE_BUSINESS_YEARLY=

# new-api (内部)
NEWAPI_BASE_URL=http://newapi.internal:3000
NEWAPI_ROOT_TOKEN=

# DB
DATABASE_URL=postgresql://...

# 邮件 / 反垃圾 / 分析
RESEND_API_KEY=
HCAPTCHA_SECRET=
NEXT_PUBLIC_POSTHOG_KEY=
NEXT_PUBLIC_SENTRY_DSN=
SENTRY_AUTH_TOKEN=

# 合规配置（避免硬编码）
NEXT_PUBLIC_COMPANY_NUMBER=
NEXT_PUBLIC_ICO_REGISTRATION=
NEXT_PUBLIC_DPA_PDF_URL=

# Calendly
NEXT_PUBLIC_CALENDLY_URL=
```

### `apps/newapi/.env.example`

```env
MYSQL_PASSWORD=
MYSQL_ROOT_PASSWORD=
SESSION_SECRET=
ROOT_TOKEN=               # 等同 NEWAPI_ROOT_TOKEN
GLOBAL_API_RATE_LIMIT=180
TZ=Europe/London
```

---

## 附录 B：数据模型映射表

| 概念 | Clerk | BFF Postgres | new-api MySQL |
|---|---|---|---|
| 用户身份 | `user` | `user_links.clerk_id` | `users.id` |
| 邮箱 | `user.primaryEmailAddress` | `user_links.email` | `users.email` |
| 套餐 | — | `subscriptions.plan` | `users.group` (mapping) |
| API Key | — | （不存） | `tokens.key` |
| 用量配额 | — | （不存） | `users.quota` |
| 调用日志 | — | （不存） | `logs.*` |
| 订阅状态 | — | `subscriptions.status` | — |
| 发票 | — | （只读 Stripe） | — |

> 原则：**身份**信息在 Clerk；**订阅**在 Stripe + BFF；**API/用量**在 new-api。BFF 是「编排者」，不重复存底层数据。

---

## 附录 C：风险登记与缓解

| # | 风险 | 影响 | 缓解 |
|---|---|---|---|
| R1 | new-api 升级后接口或行为变化 | 控制台功能受损 | 锁定镜像版本；E2E 覆盖所有 BFF→new-api 接口；季度滚动升级 |
| R2 | 上游模型（阿里云国际站）服务不可用 | 关键卖点失效 | 多渠道权重切换 + 健康检查；公告与备份模型 |
| R3 | GDPR 投诉或数据请求 | 法律风险 | 数据驻留严格执行；DPO 邮箱 + 标准响应流程 |
| R4 | Stripe Webhook 丢失 | 配额未同步 | 幂等 + 重放表 `event_log`；定时对账 cron |
| R5 | API Key 泄漏 | 客户损失 | Key 只在创建时一次性显示；后台用 hash 存；可一键全部撤销 |
| R6 | 跨境合规变化（数据出境法规） | 必须迁移 | 架构隔离上游适配层；预案：替换为本地化镜像 |
| R7 | 控制台与文档双语漂移 | 体验割裂 | 文案 lint：缺 key 的 build 失败 |
| R8 | 落地页 SEO 不达预期 | 获客成本上升 | ISR + 结构化数据 + 内容站点（博客）持续输出 |

---

## 附录 D：与 PRD 章节的精确映射

| PRD 章节 | 实现位置 | 关键依赖 |
|---|---|---|
| §5.1 Landing | `app/[locale]/(marketing)/page.tsx` + `components/marketing/*` | 静态 + ISR |
| §5.2 Signup/Login | `app/[locale]/(auth)/{signup,login}/...` | Clerk |
| §5.3 Pricing | `app/[locale]/(marketing)/pricing/page.tsx` | Stripe Checkout |
| §5.4 Dashboard | `app/[locale]/(dashboard)/dashboard/page.tsx` | BFF `/api/me`, `/api/usage` |
| §5.5 API Keys | `app/[locale]/(dashboard)/dashboard/keys/page.tsx` | BFF `/api/keys` |
| §5.6 Docs | `app/[locale]/docs/[[...slug]]/page.tsx` + `content/docs` | Contentlayer/MDX |
| §5.7 Billing | `app/[locale]/(dashboard)/dashboard/billing/page.tsx` | Stripe Portal |
| §5.8 Solutions | `app/[locale]/(marketing)/solutions/page.tsx` + `/api/leads` | Calendly / Resend |
| §5.9 Compliance | `app/[locale]/(marketing)/compliance/page.tsx` + `content/legal` | 静态 |

---

**文档结束。**

如需进一步细化（如：每页的 Figma 标注、API 契约 OpenAPI Spec、Drizzle Schema 完整版、邮件模板正文），可作为本文档的附属交付物在下一轮迭代中产出。
