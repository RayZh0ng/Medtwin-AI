# MedTwin AI

MedTwin AI 是一个基于 AI 的健康管理平台，包含前后端分离应用，支持：

- 健康档案管理
- 症状分析与 AI 建议
- 疾病风险预测
- 健康趋势与干预模拟
- 医疗报告解析与问答

> [!IMPORTANT]
> 本项目仅用于学习、课程实践和技术演示，不是医疗器械，也不提供诊断、治疗或紧急医疗建议。AI 输出可能不准确，不能替代执业医务人员的判断。请勿向公开演示环境上传真实患者资料；如有紧急健康问题，请联系当地急救机构或专业医务人员。

## 项目状态

项目仍处于学习和实验阶段，不建议直接用于生产环境。公开部署者需要自行完成访问控制、隐私合规、安全评估、数据备份和第三方 AI 服务条款审查。

本文档提供中文版的本地开发与生产部署教程（Linux + Nginx + PM2）。

## 1. 项目结构

```text
Medtwin-AI/
├── apps/
│   ├── frontend/    # React + Vite 前端
│   └── backend/     # NestJS + Prisma 后端
├── packages/        # 共享包（ui/utils）
└── package.json     # Monorepo 顶层脚本
```

## 2. 技术栈

- 前端：React 19、Vite、TypeScript、TanStack Router
- 后端：NestJS 11、Prisma、PostgreSQL
- 包管理：pnpm workspace
- 进程管理（生产）：PM2
- 反向代理（生产）：Nginx

## 3. 环境要求

- Node.js >= 20（建议 20 LTS）
- pnpm >= 9
- PostgreSQL >= 14（建议 14/15/16）
- Linux 生产服务器（Ubuntu 22.04+/Debian 12+）

快速检查：

```bash
node -v
pnpm -v
psql --version
```

## 4. 快速开始（本地开发）

### 4.1 克隆并安装依赖

```bash
git clone https://github.com/RayZh0ng/Medtwin-AI.git
cd Medtwin-AI
pnpm install
```

### 4.2 配置环境变量

1. 后端环境变量（开发）

```bash
cp apps/backend/.env.example apps/backend/.env.development
```

编辑 `apps/backend/.env.development`，至少配置：

```env
DATABASE_URL="postgresql://<db_user>:<url_encoded_password>@<db_host>:<db_port>/<db_name>"
AI_API_KEY="<your_ai_api_key>"
JWT_SECRET="<strong_random_secret>"
```

生成随机 JWT 密钥的示例：

```bash
openssl rand -base64 48
```

2. 前端环境变量（开发）

项目采用 Vite 按模式加载环境变量：

- 开发：`apps/frontend/.env.development`
- 生产：`apps/frontend/.env.production`

开发环境通常使用：

```env
VITE_API_BASE_URL=http://localhost:3010
```

### 4.3 初始化数据库（基础版）

#### 方案 A：执行项目 SQL（推荐快速启动）

1. 创建数据库

```sql
CREATE DATABASE medtwindb;
```

2. 导入 SQL

```bash
psql -h <db_host> -p <db_port> -U <db_user> -d medtwindb -f apps/backend/sql/medtwin.sql
```

3. 执行增量脚本（按需，确保最新字段存在）

```bash
psql -h <db_host> -p <db_port> -U <db_user> -d medtwindb -f apps/backend/sql/20260426_alter_users_add_medical_fields.sql
psql -h <db_host> -p <db_port> -U <db_user> -d medtwindb -f apps/backend/sql/20260426_alter_disease_predictions_add_prediction_detail.sql
```

#### 方案 B：仅生成 Prisma Client（已存在库结构时）

```bash
pnpm -C apps/backend exec prisma generate
```

### 4.4 启动项目

一键启动前后端（顶层）：

```bash
pnpm dev
```

或分开启动：

```bash
pnpm dev:backend
pnpm dev:frontend
```

默认访问：

- 前端：`http://localhost:5173`
- 后端：`http://localhost:3010`

## 5. 常用脚本

在仓库根目录执行：

```bash
pnpm dev                # 前后端联调
pnpm build              # 构建所有工作区
pnpm build:backend      # 构建后端
pnpm build:frontend     # 构建前端
pnpm lint               # 全量 lint
pnpm typecheck          # 全量类型检查
pnpm start:prod         # 启动后端生产进程（需先 build）
```

## 6. 生产部署教程（Linux + Nginx + PM2）

以下示例以服务器目录 `/srv/medtwin/Medtwin-AI` 为例。

### 6.1 服务器准备

```bash
sudo apt update
sudo apt install -y git nginx
```

安装 Node.js 与 pnpm（示例，按团队规范替换）：

```bash
curl -fsSL https://fnm.vercel.app/install | bash
source ~/.bashrc
fnm install 20
fnm use 20
npm i -g pnpm pm2
```

### 6.2 拉取代码并安装依赖

```bash
sudo mkdir -p /srv/medtwin
sudo chown -R $USER:$USER /srv/medtwin
cd /srv/medtwin
git clone https://github.com/RayZh0ng/Medtwin-AI.git Medtwin-AI
cd Medtwin-AI
pnpm install --frozen-lockfile
```

### 6.3 生产环境变量

后端：

```bash
cp apps/backend/.env.example apps/backend/.env.production
```

请填写 `apps/backend/.env.production` 的必要字段（严禁提交到 Git）：

- `DATABASE_URL`
- `AI_API_KEY`
- `JWT_SECRET`
- （可选）`SEAWEEDFS_*`、`REPORT_FILE_FETCH_BASE_URL`

前端：

`apps/frontend/.env.production` 默认可使用：

```env
VITE_API_BASE_URL=/api
```

### 6.4 构建

```bash
cd /srv/medtwin/Medtwin-AI
pnpm build
```

### 6.5 启动后端（PM2）

在仓库根目录执行：

```bash
pm2 start "pnpm -C apps/backend start:prod" --name medtwin-backend
pm2 save
pm2 startup
```

检查状态：

```bash
pm2 ls
pm2 logs medtwin-backend
```

### 6.6 Nginx 反向代理（前端静态 + 后端 API）

创建配置 `/etc/nginx/sites-available/medtwin.conf`：

```nginx
server {
    listen 80;
    server_name <your_domain_or_ip>;

    root /srv/medtwin/Medtwin-AI/apps/frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:3010/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

启用并重载：

```bash
sudo ln -sf /etc/nginx/sites-available/medtwin.conf /etc/nginx/sites-enabled/medtwin.conf
sudo nginx -t
sudo systemctl reload nginx
```

如使用 HTTPS，请额外配置证书（例如 Certbot）。

## 7. 发布流程建议

每次发布建议按以下顺序：

```bash
git pull
pnpm install --frozen-lockfile
pnpm build
pm2 restart medtwin-backend
```

前端静态文件已更新至 `apps/frontend/dist`，Nginx 会直接提供新版本页面。

## 8. 验证清单

部署后请逐项确认：

- `pm2 ls` 显示 `medtwin-backend` 为 `online`
- `curl http://127.0.0.1:3010` 有后端响应（或健康检查接口）
- 浏览器访问 `http://<domain_or_ip>` 正常打开前端
- 前端调用 `/api/*` 接口无 404/502
- 登录、疾病预测、症状分析、报告上传等核心流程可用

## 9. 常见问题与排障

### 9.1 前端请求 404 或 502

- 检查 `apps/frontend/.env.production` 是否为 `VITE_API_BASE_URL=/api`
- 检查 Nginx `location /api/` 与 `proxy_pass` 配置
- 检查后端是否在 `3010` 端口监听，`pm2 logs` 是否报错

### 9.2 数据库连接失败

- 检查 `DATABASE_URL` 格式是否正确
- 密码中含特殊字符时需 URL 编码
- 确认数据库防火墙与端口放行

### 9.3 AI 功能不可用

- 检查 `AI_API_KEY` 是否有效
- 如配置了 `AI_BASE_URL`，确认服务可达
- 查看后端日志中的 AI 请求错误信息

### 9.4 静态资源 404（刷新页面白屏）

通常是 Nginx 未配置 SPA 回退，请确认：

```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

## 10. 安全建议

- 不要将 `.env.development`、`.env.production` 提交到仓库。
- 生产环境请使用高强度 `JWT_SECRET`，并定期轮换。
- 上线前轮换所有历史泄露风险密钥（数据库、AI、对象存储）。
- 建议仅开放 80/443，对数据库端口做白名单限制。

## 11. 数据与隐私

- 仓库中的 SQL 种子数据均应保持为明确的虚构演示数据。
- 不要提交 PostgreSQL、Redis、对象存储或上传目录的运行数据。
- 不要在 Issue、日志、截图或 Pull Request 中提交真实健康信息、访问令牌或连接字符串。
- 公开部署前，请根据服务地区和实际使用场景完成隐私告知、用户同意、数据保留与删除机制设计。

## 12. 参与贡献

提交改动前请阅读 [CONTRIBUTING.md](CONTRIBUTING.md)。安全问题请按照 [SECURITY.md](SECURITY.md) 私下报告，第三方资源信息见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。首次公开仓库前还必须完成 [OPEN_SOURCE_RELEASE.md](OPEN_SOURCE_RELEASE.md) 中的历史清理与凭据轮换。

## 13. 开源许可证

项目源代码采用 [MIT License](LICENSE)。仓库内字体等第三方资源继续适用其各自的许可证。
