# 启动指南

## 前置条件

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) 已安装并**运行**
- Node.js 已安装
- 已配置 `.env` 文件（参考 `.env.example`）

---

## 首次初始化（仅需执行一次）

```bash
# 1. 复制环境变量配置
cp .env.example .env
# 编辑 .env，修改必要的密钥（NEXTAUTH_SECRET、CRON_SECRET 等）

# 2. 安装依赖
npm install

# 3. 初始化数据库表结构
npx prisma db push
```

---

## 每次启动步骤

### 第一步：启动 Docker Desktop

手动打开 Docker Desktop，等待其完全就绪（托盘图标变为稳定状态）。

### 第二步：启动基础设施容器

```bash
cd D:/TechenMeta/AI_Film-Video_Platform/AI-Film-Platform

docker compose up mysql redis minio -d
```

等待三个容器状态变为 `healthy`：

```bash
docker compose ps
```

| 容器 | 端口 | 说明 |
|------|------|------|
| waoowaoo-mysql | 13306 | MySQL 数据库 |
| waoowaoo-redis | 16379 | Redis 队列 |
| waoowaoo-minio | 19000 / 19001 | 对象存储 |

### 第三步：启动开发服务

```bash
npm run dev
```

该命令会并发启动 4 个进程：

| 进程 | 说明 |
|------|------|
| `dev:next` | Next.js 主应用（Turbopack） |
| `dev:worker` | BullMQ 任务处理 Worker |
| `dev:watchdog` | 任务心跳监控 |
| `dev:board` | Bull Board 管理面板 |

---

## 服务地址

| 服务 | 地址 |
|------|------|
| 主应用 | http://localhost:3000 |
| Bull Board 管理面板 | http://localhost:3010/admin/queues |
| MinIO 控制台 | http://localhost:19001 |

---

## 常见问题

### Docker 连接失败

```
failed to connect to the docker API
```

原因：Docker Desktop 未启动。手动打开 Docker Desktop 后重试。

### 端口已被占用

检查并终止占用进程：

```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <pid> /F
```

### 数据库连接失败

确认 MySQL 容器健康后，重新推送 schema：

```bash
npx prisma db push
```

---

## 停止服务

```bash
# 停止 Next.js 等开发进程
Ctrl + C

# 停止并保留数据
docker compose stop

# 停止并删除容器（数据卷保留）
docker compose down
```
