MedTwin —— AI数字健康孪生与智能医疗辅助系统

1. 项目概述

MedTwin 是一个基于人工智能的健康管理平台，通过构建用户的 数字健康孪生模型，对健康数据进行分析与预测，从而实现健康风险评估、症状分析、健康趋势预测以及健康干预建议。

系统定位为：

AI辅助健康管理平台，而非医疗诊断系统。

涉及核心技术：

Digital Twin（数字孪生健康模型）

Multimodal Learning（多模态数据融合）

Predictive Analytics（疾病风险预测）

2. 系统架构

系统采用 前后端分离 + AI服务独立部署 的架构。

前端 (React)
│
API Gateway
│
后端服务 (nestjs)
│
AI服务 (第三方大模型接入 Vercel AI SDK)
│
数据库 (PostgreSQL + Redis) 3. 技术栈
前端

技术：

React

TypeScript

TailwindCSS

Antv（数据可视化）

后端

技术：

NestJS

Prisma

PostgreSQL

Redis

JWT认证

第三方AI服务 : Vercel AI SDK

1. 用户角色

系统包含两种主要角色。

4.1 普通用户

用户可以：

注册账号

登录系统

管理个人健康数据

上传体检报告

上传症状图片

查看AI健康分析

进行健康趋势预测

进行健康干预模拟

使用AI健康助手

4.2 管理员

管理员可以：

管理用户

管理系统数据

查看平台统计信息

管理AI模型

5. 核心功能模块

系统主要包含以下模块。

5.1 用户认证模块

功能：

用户注册

用户登录

JWT身份认证

修改密码

更新用户资料

用户资料字段：

id
username
password
age
gender
height
weight
family_history
created_at
5.2 健康数据管理模块

用户可以记录日常健康指标。

支持记录的数据：

血压

血糖

心率

体重

睡眠时长

每日运动时间

功能：

新增健康记录

修改健康记录

删除健康记录

查看历史健康记录

生成健康趋势图

5.3 体检报告解析模块

用户可以上传体检报告。

支持格式：

PDF

图片

系统通过：

Optical Character Recognition

自动提取指标，例如：

血糖

胆固醇

尿酸

血脂

肝功能指标

系统输出：

异常指标提示

健康评分

风险提示

5.4 AI症状分析模块

用户可以上传患处图片并输入症状描述。

系统使用 AI 进行辅助筛查。

输入：

症状图片
症状描述
持续时间
疼痛程度

输出：

可能疾病
概率
风险等级
建议处理方式

示例输出：

可能疾病：
皮肤过敏（62%）
湿疹（24%）

风险等级：
低风险

建议：
避免刺激性护肤品，如症状持续建议就医。
5.5 疾病风险预测模块

系统根据用户健康数据预测未来疾病风险。

预测疾病：

糖尿病

心血管疾病

高血压

肥胖

使用算法：

XGBoost

Random Forest

输入数据：

年龄
BMI
血压
血糖
运动习惯
饮食习惯
家族病史

输出：

疾病风险概率
风险等级
预测时间
5.6 健康趋势预测模块

系统预测未来健康指标变化趋势。

预测指标：

体重

血压

血糖

模型：

Long Short-Term Memory

输出：

未来体重变化
未来血压变化
未来血糖变化
趋势图
5.7 健康干预模拟模块

用户可以模拟生活方式改变。

用户可以调整：

每日运动时间

睡眠时间

糖摄入量

每日热量摄入

系统预测：

BMI变化
血压变化
疾病风险变化
5.8 AI健康助手模块

用户可以咨询健康问题。

例如：

最近经常疲劳怎么办？

系统返回：

可能原因
建议检查项目
生活方式建议

技术：

Large Language Model

1. 数据库设计

系统核心数据表：

users
health_records
medical_reports
symptom_analysis
disease_predictions
health_simulations
chat_history

数据表名称和相关字段：
users
id BIGINT PRIMARY KEY
username VARCHAR
password VARCHAR
age INT
gender VARCHAR
height FLOAT
weight FLOAT
family_history TEXT
created_at DATETIME

health_records
id BIGINT PRIMARY KEY
user_id BIGINT
blood_pressure VARCHAR
blood_sugar FLOAT
heart_rate INT
weight FLOAT
sleep_hours FLOAT
exercise_minutes INT
record_date DATE

medical_reports
id BIGINT PRIMARY KEY
user_id BIGINT
report_url VARCHAR
parsed_data JSON
created_at DATETIME
symptom_analysis
id BIGINT PRIMARY KEY
user_id BIGINT
symptom_text TEXT
image_url VARCHAR
ai_result JSON
risk_level VARCHAR
created_at DATETIME

disease_predictions
id BIGINT PRIMARY KEY
user_id BIGINT
diabetes_risk FLOAT
heart_disease_risk FLOAT
hypertension_risk FLOAT
obesity_risk FLOAT
created_at DATETIME
health_simulations
id BIGINT PRIMARY KEY
user_id BIGINT
simulation_input JSON
simulation_result JSON
created_at DATETIME

chat_history
id BIGINT PRIMARY KEY
user_id BIGINT
question TEXT
answer TEXT
created_at DATETIME 7. API接口设计

用户接口：

POST /api/auth/register
POST /api/auth/login
GET /api/user/profile
PUT /api/user/profile

健康数据接口：

POST /api/health/record
GET /api/health/history

体检报告接口：

POST /api/report/upload
GET /api/report/{id}

症状分析接口：

POST /api/symptom/analyze

疾病预测接口：

GET /api/health/predict

健康模拟接口：

POST /api/health/simulate

AI聊天接口：

POST /api/chat 8. 非功能需求

性能要求：

API响应时间 < 500ms

AI分析时间 < 5秒

安全要求：

HTTPS通信

JWT认证

密码加密存储

扩展性：

支持新增AI模型

支持新增健康指标

支持新增疾病预测类型
