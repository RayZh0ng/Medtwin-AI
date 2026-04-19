import type { BadgeProps } from '@/components/ui/Badge';

/** Maps API risk text to Badge variant */
export function riskLabelToBadgeVariant(label: string | undefined): BadgeProps['variant'] {
  if (!label) return 'default';
  const t = label.trim().toLowerCase();
  if (
    t.includes('极低') ||
    t.includes('低') ||
    t === 'low' ||
    t.includes('minimal')
  ) {
    return 'success';
  }
  if (t.includes('中') || t === 'medium' || t === 'moderate') {
    return 'warning';
  }
  if (
    t.includes('极高') ||
    t.includes('高') ||
    t.includes('严重') ||
    t === 'high' ||
    t === 'critical'
  ) {
    return 'danger';
  }
  return 'info';
}

const EFFECT_DIMENSION_LABELS: Record<string, string> = {
  lipids: '血脂',
  body_weight: '体重',
  liver_health: '肝脏健康',
  blood_glucose: '血糖',
  blood_pressure: '血压',
  insulin_resistance: '胰岛素抵抗',
  body_fat_percentage: '体脂率',
  cardiovascular_risk: '心血管风险',
  sleep_related_effects: '睡眠相关影响',
  exercise_related_effects: '运动相关影响',
};

export function predictedEffectKeyToLabel(key: string): string {
  return EFFECT_DIMENSION_LABELS[key] ?? key.replace(/_/g, ' ');
}

/** Labels for fields inside a single effect block (English keys from API) */
const EFFECT_FIELD_LABELS: Record<string, string> = {
  risk: '风险等级',
  direction: '变化方向',
  expected_change: '预期变化',
  hdl_c: 'HDL-C',
  ldl_c: 'LDL-C',
  triglycerides: '甘油三酯',
};

export function effectFieldKeyToLabel(key: string): string {
  return EFFECT_FIELD_LABELS[key] ?? key.replace(/_/g, ' ');
}
