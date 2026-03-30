# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

**waoowaoo** 是一款基于 AI 技术的短剧/漫画视频制作工具。支持从小说文本自动生成分镜、角色、场景，并制作成完整视频，包含 AI 配音功能。

## 常用命令

### 开发环境

```bash
# 初始化配置（必须在 npm install 之前完成）
cp .env.example .env
# 编辑 .env，填入你的 AI API Key

# 安装依赖
npm install

# 启动基础设施（MySQL、Redis、MinIO）
docker compose up mysql redis minio -d

# 初始化数据库表结构（首次必须执行）
npx prisma db push

# 启动所有服务（Next.js、Worker、Watchdog、Bull Board）
npm run dev

# 仅启动 Next.js 开发服务器（Turbopack 模式）
npm run dev:turbo
```

### 构建与生产

```bash
# 构建生产版本
npm run build

# 启动生产模式
npm run start
```

### 测试

```bash
# 运行全部测试
npm run test:all

# 运行特定类型的测试
npm run test:unit:all           # 仅单元测试
npm run test:integration:api    # API 集成测试
npm run test:integration:provider  # Provider 契约测试
npm run test:billing            # 计费测试（含覆盖率）

# 运行行为测试（快速反馈）
npm run test:behavior:full

# 运行静态检查（Guards）
npm run test:guards
```

### 代码质量

```bash
# 代码检查
npm run lint:all

# 类型检查
npm run typecheck

# 提交前完整验证
npm run verify:commit

# 推送前完整验证（含构建）
npm run verify:push
```

### 数据库

```bash
# 生成 Prisma 客户端（postinstall 自动执行）
npx prisma generate

# 推送 schema 变更到数据库
npx prisma db push
```

## 架构说明

### 前端（Next.js App Router）

- **`src/app/[locale]/`** - 基于 next-intl 的多语言页面
- **`src/app/[locale]/workspace/[projectId]/`** - 主工作区，包含多个阶段：
  - 小说输入 → 剧本 → 资产（角色/场景）→ 提示词 → 分镜 → 配音 → 视频
- **`src/components/`** - 共享 UI 组件
- **`src/hooks/`** - 自定义 React Hooks
- **`src/contexts/`** - React Context providers

### 后端服务

开发模式下同时运行 4 个进程：

1. **Next.js Server** (`npm run dev:next`) - HTTP API 和页面服务
2. **Worker** (`npm run dev:worker`) - BullMQ 任务处理（图片、视频、语音、文本）
3. **Watchdog** (`npm run dev:watchdog`) - 监控任务心跳，恢复卡死任务
4. **Bull Board** (`npm run dev:board`) - 管理面板，访问 `http://localhost:3010/admin/queues`

### 核心后端目录

- **`src/lib/workers/`** - BullMQ Worker 实现
  - `image.worker.ts`、`video.worker.ts`、`voice.worker.ts`、`text.worker.ts`
- **`src/lib/workflow-engine/`** - 基于图的流程编排引擎
- **`src/lib/model-gateway/`** - AI 模型调用统一接口（LLM、图片、视频）
- **`src/lib/billing/`** - 用量追踪和费用计算
- **`src/lib/storage/`** - 媒体存储抽象层（兼容 MinIO/S3）

### API 路由 (`src/app/api/`)

- `api/novel-promotion/` - 主工作区操作
- `api/asset-hub/` - 全局资产管理（角色、场景、音色）
- `api/tasks/` - 任务状态和控制
- `api/runs/` - Graph Run 管理
- `api/user-preference/` - 用户设置和模型配置

### 数据模型（Prisma）

核心实体：
- **Project** → **NovelPromotionProject** - 项目配置和模型设置
- **NovelPromotionEpisode** → **NovelPromotionClip** → **NovelPromotionShot** - 剧本层级
- **NovelPromotionStoryboard** → **NovelPromotionPanel** - 分镜面板（含图片/视频）
- **NovelPromotionCharacter** / **NovelPromotionLocation** - 资产（角色/场景）
- **Task** / **GraphRun** - 异步处理状态机
- **MediaObject** - 统一媒体存储引用

### AI 集成

系统支持多种 AI 服务商，通过 UserPreference 配置：
- LLM: OpenRouter、OpenAI 兼容接口
- 图片: FAL、Google Gemini、自定义服务商
- 视频: FAL、自定义服务商
- 语音: FAL、Qwen TTS

模型配置流程：
1. UserPreference（用户的 API Key 和模型选择）
2. `src/lib/model-config-contract.ts`（验证和能力映射）
3. `src/lib/model-gateway/`（统一调用接口）

## 开发注意事项

### 路径别名

使用 `@/` 导入 `src/` 下的模块：
```typescript
import { prisma } from '@/lib/prisma'
import { Button } from '@/components/ui/button'
```

### 多语言支持

所有用户页面都在 `[locale]` 路径下，支持中文（zh）和英文（en）。翻译文件在 `messages/` 目录。

### 任务系统

任务通过 Redis/BullMQ 入队，由 Worker 处理。关键概念：
- **dedupeKey**: 防止同一目标重复创建任务
- **heartbeat**: 任务必须定期上报进度，否则会被 watchdog 恢复
- **billingInfo**: 任务完成后附加的费用信息

### Guards 和契约

代码库使用静态分析 Guards 强制执行模式：
- `check:api-handler` - API 路由契约合规
- `check:no-api-direct-llm-call` - 所有 LLM 调用必须通过 model-gateway
- `check:no-provider-guessing` - 必须显式指定服务商
- 运行 `npm run test:guards` 检查所有 Guards

### 环境变量

本地开发必需：
- `DATABASE_URL` - MySQL 连接
- `REDIS_HOST`、`REDIS_PORT` - Redis 队列
- `MINIO_*` - 对象存储配置
- `NEXTAUTH_SECRET` - Session 加密

AI API Key 存储在 UserPreference 表中（每个用户独立配置），不在环境变量中。