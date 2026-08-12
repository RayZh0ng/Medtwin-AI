# 首次公开发布清单

当前工作区已经停止跟踪私有环境配置和数据库运行数据，但这些内容仍存在于旧的 Git 提交中。**完成以下步骤前，不要把现有仓库直接切换为 Public。**

## 1. 轮换凭据

在对应服务商或服务器上轮换并吊销旧值：

- 数据库用户密码；
- `JWT_SECRET`；
- AI API Key；
- SeaweedFS/S3 Access Key 与 Secret Key；
- 其他曾写入 `.env` 或数据库快照的会话与访问令牌。

轮换完成前，应将相关服务视为可能泄露。

## 2. 推荐发布方法：新建干净仓库

对学习项目，最容易审计的方法是从清理后的工作树创建不包含旧历史的新公开仓库：

```bash
git clone --no-local /path/to/private/Medtwin-AI Medtwin-AI-public
cd Medtwin-AI-public

# 在确认工作树仅包含可公开文件后创建无历史分支
git switch --orphan public-main
git add --all
git commit -m "Initial open-source release"

# 将下面地址替换为全新的空公开仓库
git remote set-url origin <new-public-repository-url>
git branch -M main
git push -u origin main
```

执行前再次检查：

```bash
git status --short
git ls-files | grep -E '(^|/)(\.env($|\.(development|production)$)|docker/(postgres|redis)/data|\.cursor/)' && exit 1 || true
pnpm install --frozen-lockfile
pnpm check
pnpm test:e2e
pnpm audit --prod
```

## 3. 如果必须保留现有历史

需要使用 `git filter-repo` 删除所有历史版本中的敏感路径，再进行强制推送。历史重写会改变全部相关提交 ID，并影响其他克隆和分支，因此应先备份仓库、停止协作写入并通知所有协作者。

仅清理当前提交、删除远端文件或把仓库先设为 Private，都不能清除历史中的敏感内容；无论是否重写历史，凭据轮换都是必须的。

## 4. 发布设置

公开后建议启用：

- Private vulnerability reporting；
- Dependabot alerts 与安全更新；
- 默认分支保护和 Pull Request 检查；
- Secret scanning；
- GitHub Actions 中的 `pnpm check`、`pnpm test:e2e` 与生产依赖审计。
