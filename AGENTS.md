# Simple Boot Mock Server - AGENTS.md

## 1. 项目概览 (Project Overview)
Simple Boot Mock Server 是一个基于 Spring Boot 开发的轻量级、高性能 Mock 数据服务器。它旨在为前端开发和接口测试提供灵活、强大的 API 模拟能力。

- **核心目标**: 让 API 模拟变得简单而强大，支持局部代理和复杂逻辑模拟。
- **主要仓库**: [fugary/simple-boot-mock-server](https://github.com/fugary/simple-boot-mock-server)

## 2. 技术栈 (Tech Stack)

### 后端 (simple-boot-mock-server)
- **核心框架**: Spring Boot 2.7.x
- **运行基线**: JDK 11，保持较低版本运行门槛，避免引入不必要的高版本 JDK 要求
- **数据库**: H2 (模型/开发), MySQL (生产支持)
- **持久层**: MyBatis Plus, FlywayDB (数据库版本管理)
- **脚本引擎**: GraalVM JavaScript Engine (执行 MockJS 和自定义脚本)
- **日志**: Logback
- **工具库**: Lombok, CryptoJS (内嵌支持)

### 前端 (simple-boot-mock-newui)
- **框架**: Vue 3
- **基础库**: [simple-element-plus-template](https://github.com/fugary/simple-element-plus-template)
- **编辑器**: Monaco Editor (用于渲染和编辑请求/响应体)

## 3. 核心功能 (Core Features)

| 功能模块 | 说明 |
| :--- | :--- |
| **局部 Mock & 代理** | 支持配置代理地址，仅 Mock 指定请求，其他转发至真实后端。 |
| **MockJS 集成** | 内置 MockJS 语法支持，生成随机生动的测试数据。 |
| **多场景管理** | 一个 API 集合支持多个场景切片，可快速切换响应状态。 |
| **动态响应脚本** | 支持 async/await 调用外部 API，支持 require 加载外部库。 |
| **变量替换** | `{{request.params.id}}` 等语法实现响应内容的动态回显。 |
| **多重匹配** | 根据路径、Method、Body、Headers、Params 等多维度表达式分发请求。 |
| **加解密支持** | 内置 AES, RSA, MD5, SHA256 等算法，支持解密请求/加密响应。 |
| **版本记录** | 自动记录响应数据的修改历史，支持对比与回滚。 |
| **用户权限** | 支持多用户隔离，管理员可全局查看。 |

## 4. 项目结构 (Project Structure)
- `/simple-boot-mock-server`: 后端 Java 项目源码。
- `/simple-boot-mock-newui`: 前端 Vue 3 项目源码。
- `/docs`: 项目文档及静态引导页。
- `/bin`: 启动脚本 (`start.bat`, `start.sh`)。
- `/config`: 外部配置文件目录。

## 5. 当前开发进度 (Current Status)
- [x] Mock 脚本引擎隔离：同一请求复用引擎，SSE 后处理按流独占引擎，临时借用的引擎执行完即关闭。请求绑定、脚本与结果转换共用执行时限，池耗尽时入口返回 503，排队的 fetch 取消或超时后释放名额。
- [x] AI 配置版本管理：管理员可查看修改历史、对比（包括 API Key）及回滚；普通用户不可访问历史，历史版本不参与配置调用，回滚生成新版本。
- [x] AI 配置测试对齐 simple-api-doc：异步 SSE 增量输出，支持三种供应商协议、停止取消上游请求、结束校验及统一日志。
- [x] 帮助页与 AI 提问：使用指南按主题导航，顶部帮助弹窗与当前主题 AI 预填入口；支持选择已启用的公共 AI 配置及临时模型，优先默认配置、无默认时使用首个可用项，切换保留对话、新对话保留选择，基于精简本地功能文档流式问答，支持最近最多 3 轮成功问答及历史长度限制、新对话清空上下文和默认简洁回答，支持取消、滚动跟随、Markdown 高亮、图表和公式预览，复用统一使用日志。功能变更时同步维护 `simple-boot-mock-server/src/main/resources/ai/help.md`。
- [x] 本地 AI 配置与统一使用日志：管理员维护公共 OpenAI 兼容、Anthropic 和 Gemini 配置；普通用户只读查看（不返回 API Key）并使用已启用配置，默认 AI 全局共用，使用日志普通用户仅可访问本人记录，管理员可全局查看、按用户筛选及删除，支持加载或手填模型、临时切换测试模型及日志筛选、详情和删除，无需配置文件预置。
- [x] MockTips 使用指南：补充请求诊断、轮询、Schema 示例、AI、导入及场景置顶说明，使用中英文资源词条。
- [x] GitHub Actions 同版本覆盖发布：默认关闭，仅从 master 覆盖最新正式版本，构建前校验版本及不可变 Release，更新标签时检查分支、旧标签对象与最新版本；正文保持分类更新说明，标签保留追溯信息，支持原运行失败重试。
- [x] 数据导入格式智能识别与提前验证：前端秒级指纹嗅探自动匹配类型、冲突警告与拦截防错，后端 Importer 特征匹配与精准错误诊断。
- [x] 支持 HAR (HTTP Archive 1.2) 抓包文件一键导入 Mock 分组与请求。
- [x] 项目关联升级：非默认项目统一切换为 `projectId` 关联，默认项目继续保留 `projectCode=default` 兼容逻辑，并通过 Flyway 自动修复历史数据。
- [x] v2.12.3 版本发布：修复 Post Processor 多线程冲突及脚本引擎泄漏。
- [x] 场景管理功能完善。
- [x] Mock 字典布局优化及 MockJS 函数提示增强。
- [x] 仪表盘图表增强：Top Active Users, Top Contributors。
- [x] 项目、分组及请求置顶功能：支持在项目、分组与请求列表将常用记录置顶排列 (`top_flag`)。
- [x] UI/UX 优化：菜单动画、响应式侧边栏等。

---
*Last Updated: 2026-11-02*

## 6. 项目规则 (Project Rules)
为了保证项目的开发的一致性和质量，AI 代理在协作时需遵循项目内置的规则：

详细规则请参考：[.agents/rules/rules.md](.agents/rules/rules.md)

主要包含：
1. **提交日志**: 生成提交日志时请使用 **中文**。
2. **前端开发**: 修改前端 JS、Vue 等文件时需通过 **ESLint** 验证。
3. **内置工具与文件检索**: 阅读、分析和检索代码与项目文件时，必须优先使用内置专有工具（如 `view_file`、`grep_search` 等），避免随意通过终端执行 `Get-Content`/`cat`/`type` 等 shell 命令读取文件。
4. **进度记录**: 每次提交后及时同步更新 [DEVELOPMENT_LOG.md](DEVELOPMENT_LOG.md)。
5. **架构同步**: 发生重大功能变更时更新 [AGENTS.md](AGENTS.md)。

6. **界面文案国际化**: 新增或修改的界面文案必须使用中英文资源文件 key，优先复用现有 key，不使用 `$i18nMsg` 内联中英文字面量。
7. **精简开发**：优先采用满足当前需求、简洁易读的实现。避免重复校验、无依据的兜底逻辑和过早抽象，保留必要的边界校验与错误处理。
