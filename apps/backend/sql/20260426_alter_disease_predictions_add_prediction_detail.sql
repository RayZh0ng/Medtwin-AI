-- ============================================================
-- disease_predictions 增加 AI 结构化详情字段（可重复执行）
-- ============================================================

BEGIN;

ALTER TABLE disease_predictions
  ADD COLUMN IF NOT EXISTS prediction_detail JSONB;

COMMENT ON COLUMN disease_predictions.prediction_detail IS 'AI 结构化输出：summary、各疾病 probability/level/factors 等';

COMMIT;
