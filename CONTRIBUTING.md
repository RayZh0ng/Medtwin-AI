# 贡献指南

感谢你对 MedTwin AI 的关注。本项目以学习、课程实践和技术交流为主要目的。

## 开始贡献

1. Fork 仓库并从 `master` 创建功能分支。
2. 使用 Node.js 20+ 和 pnpm 9+ 安装依赖：`pnpm install --frozen-lockfile`。
3. 不要提交真实患者数据、密钥、`.env`、数据库目录或构建产物。
4. 提交前运行 `pnpm check`；涉及接口流程时还应运行 `pnpm test:e2e`。
5. Pull Request 应说明改动目的、验证方式和可能的兼容性影响。

## 提交建议

- 一个提交尽量只解决一个问题。
- 功能和修复应补充相应测试。
- UI 变更建议附截图。
- 医疗相关文案必须避免表达为诊断结论或替代专业医生意见。

安全漏洞请不要提交公开 Issue，请遵循 [SECURITY.md](SECURITY.md) 中的流程。
