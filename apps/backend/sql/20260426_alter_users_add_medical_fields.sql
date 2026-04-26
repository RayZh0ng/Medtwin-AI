-- ============================================================
-- MedTwin-AI users 表医疗字段增量升级脚本
-- 适用场景: 线上已有库平滑升级（可重复执行）
-- ============================================================

BEGIN;

-- 1) 新增字段（幂等）
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS pregnancy BOOLEAN,
  ADD COLUMN IF NOT EXISTS medications TEXT[],
  ADD COLUMN IF NOT EXISTS allergies TEXT[],
  ADD COLUMN IF NOT EXISTS health_status VARCHAR(300),
  ADD COLUMN IF NOT EXISTS blood_type VARCHAR(5);

-- 1.1) 兼容已有列长度（幂等）
ALTER TABLE users
  ALTER COLUMN health_status TYPE VARCHAR(300);

-- 2) 补充默认值（保持与应用层约定一致）
ALTER TABLE users
  ALTER COLUMN medications SET DEFAULT '{}'::text[],
  ALTER COLUMN allergies SET DEFAULT '{}'::text[];

-- 3) 历史数据回填（仅回填 NULL，不覆盖已有值）
UPDATE users
SET medications = '{}'::text[]
WHERE medications IS NULL;

UPDATE users
SET allergies = '{}'::text[]
WHERE allergies IS NULL;

-- 4) 字段注释（可重复执行）
COMMENT ON COLUMN users.pregnancy IS '是否怀孕（可空表示未知或不适用）';
COMMENT ON COLUMN users.medications IS '用药信息（字符串数组）';
COMMENT ON COLUMN users.allergies IS '过敏信息（字符串数组）';
COMMENT ON COLUMN users.health_status IS '用户自述健康状况（最多300字）';
COMMENT ON COLUMN users.blood_type IS '血型（A+/A-/B+/B-/AB+/AB-/O+/O-）';

COMMIT;
