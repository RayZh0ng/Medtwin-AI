-- ============================================================
-- MedTwin-AI 数据库初始化脚本
-- 数据库名: medtwindb
-- ============================================================


-- 1. 用户表
CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    age INT,
    gender VARCHAR(10),
    height FLOAT,           -- 身高 (cm)
    weight FLOAT,           -- 体重 (kg)
    family_history TEXT,   -- 家族病史
    pregnancy BOOLEAN,      -- 是否怀孕（可空表示不适用/未知）
    medications TEXT[] DEFAULT '{}', -- 用药信息
    allergies TEXT[] DEFAULT '{}',   -- 过敏信息
    health_status VARCHAR(300), -- 健康状况（最长300字）
    blood_type VARCHAR(5),    -- 血型
    role VARCHAR(20) DEFAULT 'user',  -- 'user' 或 'admin'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. 健康记录表
CREATE TABLE IF NOT EXISTS health_records (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    blood_pressure VARCHAR(20),    -- 血压，如 "120/80"
    blood_sugar FLOAT,             -- 血糖 (mmol/L)
    heart_rate INT,                -- 心率 (bpm)
    weight FLOAT,                  -- 体重 (kg)
    sleep_hours FLOAT,             -- 睡眠时长 (小时)
    exercise_minutes INT,          -- 运动时长 (分钟)
    record_date DATE NOT NULL,     -- 记录日期
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. 体检报告表
CREATE TABLE IF NOT EXISTS medical_reports (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    report_name VARCHAR(255),       -- 报告名称
    report_url VARCHAR(500),        -- 文件存储路径/URL
    file_type VARCHAR(20),         -- 文件类型: pdf, image
    parsed_data JSONB,              -- OCR解析后的结构化数据
    health_score FLOAT,            -- 健康评分
    abnormal_indicators TEXT[],    -- 异常指标列表
    risk_warnings TEXT[],          -- 风险提示
    summary TEXT,                  -- AI 总结
    recommendations TEXT[] DEFAULT '{}', -- AI 建议列表
    status VARCHAR(20) DEFAULT 'pending',  -- pending, processed, failed
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. 症状分析表
CREATE TABLE IF NOT EXISTS symptom_analysis (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    symptom_text TEXT NOT NULL,     -- 症状描述
    image_url VARCHAR(500),         -- 症状图片URL
    duration VARCHAR(50),           -- 持续时间
    pain_level INT,                -- 疼痛程度 (1-10)
    ai_result JSONB,               -- AI分析结果（可能疾病、概率等）
    risk_level VARCHAR(20),        -- 风险等级: low, medium, high
    suggestions TEXT,              -- 建议处理方式
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. 疾病风险预测表
CREATE TABLE IF NOT EXISTS disease_predictions (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    diabetes_risk FLOAT,          -- 糖尿病风险 (0-1)
    heart_disease_risk FLOAT,     -- 心血管疾病风险 (0-1)
    hypertension_risk FLOAT,     -- 高血压风险 (0-1)
    obesity_risk FLOAT,           -- 肥胖风险 (0-1)
    input_data JSONB,             -- 预测输入数据快照
    prediction_detail JSONB,      -- AI 结构化输出（summary、各病 factors 等）
    prediction_date DATE,         -- 预测日期
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. 健康干预模拟表
CREATE TABLE IF NOT EXISTS health_simulations (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    simulation_input JSONB NOT NULL,   -- 模拟输入参数
    -- 输入参数包括:
    -- {
    --   "exercise_minutes": 60,
    --   "sleep_hours": 8,
    --   "sugar_intake": 50,
    --   "daily_calories": 2000
    -- }
    simulation_result JSONB,       -- 模拟结果
    -- 输出结果包括:
    -- {
    --   "bmi_change": -0.5,
    --   "blood_pressure_change": "120/80 -> 118/78",
    --   "disease_risk_change": { "diabetes": -0.1 }
    -- }
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 7. AI聊天历史表
CREATE TABLE IF NOT EXISTS chat_history (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    metadata JSONB,                -- 额外元数据（如对话轮次、模型版本等）
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- 索引优化
-- ============================================================

-- 用户索引
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- 健康记录索引
CREATE INDEX IF NOT EXISTS idx_health_records_user_id ON health_records(user_id);
CREATE INDEX IF NOT EXISTS idx_health_records_date ON health_records(record_date);
CREATE INDEX IF NOT EXISTS idx_health_records_user_date ON health_records(user_id, record_date);

-- 体检报告索引
CREATE INDEX IF NOT EXISTS idx_medical_reports_user_id ON medical_reports(user_id);
CREATE INDEX IF NOT EXISTS idx_medical_reports_status ON medical_reports(status);
CREATE INDEX IF NOT EXISTS idx_medical_reports_created ON medical_reports(created_at);

-- 症状分析索引
CREATE INDEX IF NOT EXISTS idx_symptom_analysis_user_id ON symptom_analysis(user_id);
CREATE INDEX IF NOT EXISTS idx_symptom_analysis_risk_level ON symptom_analysis(risk_level);

-- 疾病预测索引
CREATE INDEX IF NOT EXISTS idx_disease_predictions_user_id ON disease_predictions(user_id);
CREATE INDEX IF NOT EXISTS idx_disease_predictions_date ON disease_predictions(prediction_date);

-- 健康模拟索引
CREATE INDEX IF NOT EXISTS idx_health_simulations_user_id ON health_simulations(user_id);

-- 聊天历史索引
CREATE INDEX IF NOT EXISTS idx_chat_history_user_id ON chat_history(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_history_created ON chat_history(created_at);

-- ============================================================
-- 默认种子数据（可重复执行）
-- ============================================================

-- 默认用户: zhangsan / SecurePass123
INSERT INTO users (
    username,
    email,
    password,
    age,
    gender,
    height,
    weight,
    family_history,
    pregnancy,
    medications,
    allergies,
    health_status,
    blood_type,
    role
) VALUES (
    'zhangsan',
    'zhangsan@medtwin.local',
    '$2b$10$qkBGZAZ2wEFRK6JLJNWsWuvrhjF9fR.1EPzPGGSSLJDCNwZ3QwvI.',
    29,
    'male',
    175,
    72,
    '父亲有高血压史，母亲有2型糖尿病史',
    FALSE,
    ARRAY['维生素D补充剂'],
    ARRAY['青霉素'],
    'stable',
    'O+',
    'user'
) ON CONFLICT (username) DO UPDATE
SET
    email = EXCLUDED.email,
    password = EXCLUDED.password,
    age = EXCLUDED.age,
    gender = EXCLUDED.gender,
    height = EXCLUDED.height,
    weight = EXCLUDED.weight,
    family_history = EXCLUDED.family_history,
    pregnancy = EXCLUDED.pregnancy,
    medications = EXCLUDED.medications,
    allergies = EXCLUDED.allergies,
    health_status = EXCLUDED.health_status,
    blood_type = EXCLUDED.blood_type,
    role = EXCLUDED.role,
    updated_at = CURRENT_TIMESTAMP;

-- 默认健康记录（最近20天）
INSERT INTO health_records (
    user_id,
    blood_pressure,
    blood_sugar,
    heart_rate,
    weight,
    sleep_hours,
    exercise_minutes,
    record_date
)
SELECT
    u.id,
    CASE (g.day_offset % 5)
        WHEN 0 THEN '118/78'
        WHEN 1 THEN '120/80'
        WHEN 2 THEN '122/82'
        WHEN 3 THEN '124/84'
        ELSE '126/85'
    END AS blood_pressure,
    ROUND((5.2 + (g.day_offset % 6) * 0.2)::numeric, 1)::float AS blood_sugar,
    (68 + (g.day_offset % 10))::int AS heart_rate,
    ROUND((71.5 + (g.day_offset % 5) * 0.3)::numeric, 1)::float AS weight,
    ROUND((6.5 + (g.day_offset % 6) * 0.2)::numeric, 1)::float AS sleep_hours,
    (25 + (g.day_offset % 8) * 5)::int AS exercise_minutes,
    (CURRENT_DATE - (g.day_offset || ' day')::interval)::date AS record_date
FROM users u
JOIN generate_series(1, 20) AS g(day_offset) ON TRUE
WHERE u.username = 'zhangsan'
  AND NOT EXISTS (
      SELECT 1
      FROM health_records h
      WHERE h.user_id = u.id
        AND h.record_date = (CURRENT_DATE - (g.day_offset || ' day')::interval)::date
  );

-- 默认体检报告
INSERT INTO medical_reports (
    user_id,
    report_name,
    report_url,
    file_type,
    parsed_data,
    health_score,
    abnormal_indicators,
    risk_warnings,
    summary,
    recommendations,
    status
)
SELECT
    u.id,
    '2026年度基础体检报告',
    'https://example.com/reports/zhangsan-2026-checkup.pdf',
    'pdf',
    '{"blood_pressure":"122/82","blood_sugar":5.6,"cholesterol":"5.1 mmol/L"}'::jsonb,
    82.5,
    ARRAY['总胆固醇偏高'],
    ARRAY['建议3个月内复查血脂'],
    '整体健康状况良好，代谢指标有轻微异常，建议通过饮食和运动干预。',
    ARRAY['减少高脂饮食','每周有氧运动不少于150分钟','保持规律作息'],
    'processed'
FROM users u
WHERE u.username = 'zhangsan'
  AND NOT EXISTS (
      SELECT 1
      FROM medical_reports m
      WHERE m.user_id = u.id
        AND m.report_name = '2026年度基础体检报告'
  );

-- 默认症状分析
INSERT INTO symptom_analysis (
    user_id,
    symptom_text,
    image_url,
    duration,
    pain_level,
    ai_result,
    risk_level,
    suggestions
)
SELECT
    u.id,
    '最近两天轻微头晕，偶尔伴随乏力，无明显胸痛或呼吸困难',
    NULL,
    '2天',
    3,
    '{"possible_conditions":[{"name":"睡眠不足","probability":0.48},{"name":"轻度应激反应","probability":0.32},{"name":"体位性低血压","probability":0.20}]}'::jsonb,
    'low',
    '建议优先保证睡眠和补水，观察48小时；若症状加重或持续，请尽快线下就医。'
FROM users u
WHERE u.username = 'zhangsan'
  AND NOT EXISTS (
      SELECT 1
      FROM symptom_analysis s
      WHERE s.user_id = u.id
        AND s.symptom_text = '最近两天轻微头晕，偶尔伴随乏力，无明显胸痛或呼吸困难'
  );

-- 默认疾病风险预测
INSERT INTO disease_predictions (
    user_id,
    diabetes_risk,
    heart_disease_risk,
    hypertension_risk,
    obesity_risk,
    input_data,
    prediction_date
)
SELECT
    u.id,
    0.23,
    0.18,
    0.27,
    0.21,
    '{"age":29,"gender":"male","height":175,"weight":72,"family_history":"父亲高血压，母亲2型糖尿病"}'::jsonb,
    CURRENT_DATE
FROM users u
WHERE u.username = 'zhangsan'
  AND NOT EXISTS (
      SELECT 1
      FROM disease_predictions d
      WHERE d.user_id = u.id
        AND d.prediction_date = CURRENT_DATE
  );

-- 默认健康干预模拟
INSERT INTO health_simulations (
    user_id,
    simulation_input,
    simulation_result
)
SELECT
    u.id,
    '{"exercise_minutes":45,"sleep_hours":8,"sugar_intake":40,"daily_calories":2100}'::jsonb,
    '{"bmi_change":-0.3,"blood_pressure_change":"122/82 -> 118/80","disease_risk_change":{"diabetes":-0.05,"hypertension":-0.04}}'::jsonb
FROM users u
WHERE u.username = 'zhangsan'
  AND NOT EXISTS (
      SELECT 1
      FROM health_simulations hs
      WHERE hs.user_id = u.id
        AND hs.simulation_input = '{"exercise_minutes":45,"sleep_hours":8,"sugar_intake":40,"daily_calories":2100}'::jsonb
  );

-- 默认聊天历史
INSERT INTO chat_history (
    user_id,
    question,
    answer,
    metadata
)
SELECT
    u.id,
    '最近体检提示胆固醇偏高，我应该怎么调整饮食？',
    '建议减少油炸和高饱和脂肪食物，优先全谷物、鱼类、蔬果和豆类，每周至少运动150分钟，并在3个月后复查血脂。',
    '{"round":1,"source":"seed","model":"gpt-4o-mini"}'::jsonb
FROM users u
WHERE u.username = 'zhangsan'
  AND NOT EXISTS (
      SELECT 1
      FROM chat_history c
      WHERE c.user_id = u.id
        AND c.question = '最近体检提示胆固醇偏高，我应该怎么调整饮食？'
  );

-- ============================================================
-- 注释说明
-- ============================================================

COMMENT ON TABLE users IS '用户表 - 存储用户基本信息和认证数据';
COMMENT ON TABLE health_records IS '健康记录表 - 存储用户日常健康指标';
COMMENT ON TABLE medical_reports IS '体检报告表 - 存储用户上传的体检报告及OCR解析结果';
COMMENT ON TABLE symptom_analysis IS '症状分析表 - 存储AI症状分析结果';
COMMENT ON TABLE disease_predictions IS '疾病风险预测表 - 存储AI疾病风险预测结果';
COMMENT ON TABLE health_simulations IS '健康干预模拟表 - 存储健康生活方式干预模拟结果';
COMMENT ON TABLE chat_history IS 'AI聊天历史表 - 存储用户与AI健康助手的对话';