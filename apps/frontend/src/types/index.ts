export interface User {
  id: number;
  username: string;
  email: string;
  role: string;
  age?: number;
  gender?: string;
  height?: number;
  weight?: number;
  family_history?: string;
  pregnancy?: boolean | null;
  medications?: string[];
  allergies?: string[];
  health_status?: string;
  blood_type?: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
  created_at: string;
  updated_at?: string;
}

export interface MedicalProfilePayload {
  username?: string;
  age?: number;
  gender?: 'male' | 'female' | 'other';
  height?: number;
  weight?: number;
  family_history?: string;
  pregnancy?: boolean;
  medications?: string[];
  allergies?: string[];
  health_status?: string;
  blood_type?: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface HealthRecord {
  id: number;
  user_id: number;
  blood_pressure?: string;
  blood_sugar?: number;
  heart_rate?: number;
  weight?: number;
  sleep_hours?: number;
  exercise_minutes?: number;
  record_date: string | Date;
  created_at?: string;
}

export interface HealthStatistics {
  avg_blood_sugar: number | null;
  avg_heart_rate: number | null;
  avg_weight: number | null;
  avg_sleep_hours: number | null;
  avg_exercise_minutes: number | null;
  total_records: number;
  latest_record: HealthRecord | null;
}

export interface HealthTrend {
  date: string;
  blood_sugar?: number;
  heart_rate?: number;
  weight?: number;
  sleep_hours?: number;
  exercise_minutes?: number;
}

export interface HealthTrendResponse {
  data: HealthTrend[];
  predictions: Array<{
    date: string;
    predicted_weight: number | null;
    predicted_blood_sugar: number | null;
    predicted_blood_pressure: number | null;
    confidence: number;
  }>;
  summary: string;
  suggestions: string[];
}

export interface MedicalReport {
  id: number;
  user_id: number;
  report_name?: string;
  report_url?: string;
  file_type?: string;
  summary?: string;
  recommendations?: string[];
  parsed_data?: {
    blood_glucose?: { content?: string } | Record<string, unknown>;
    cholesterol?: { content?: string } | Record<string, unknown>;
    uric_acid?: { content?: string } | Record<string, unknown>;
    liver_function?: { content?: string } | Record<string, unknown>;
    blood_routine?: { content?: string } | Record<string, unknown>;
    urine_routine?: { content?: string } | Record<string, unknown>;
    other?: { content?: string } | Record<string, unknown>;
    indicators?: Array<{
      name: string;
      value: number;
      unit: string;
      normal_range: string;
      status: 'normal' | 'abnormal';
    }>;
    health_score?: number;
    abnormal_indicators?: string[];
    risk_warnings?: string[];
    summary?: string;
    recommendations?: string[];
  };
  health_score?: number;
  abnormal_indicators?: string[];
  risk_warnings?: string[];
  status?: string;
  created_at: string;
  updated_at?: string;
}

export interface SymptomAnalysis {
  id: number;
  user_id: number;
  symptom_text: string;
  image_url?: string;
  duration?: string;
  pain_level?: number;
  ai_result: Record<string, unknown>;
  risk_level?: string;
  suggestions?: string;
  created_at: string;
}

/** GET /symptom-analysis/detail/:id */
export interface SymptomAnalysisPossibleCondition {
  name: string;
  probability: number;
  description?: string;
}

export interface SymptomAnalysisDetail {
  id: number;
  created_at: string;
  symptom: {
    text?: string | null;
    duration?: string | null;
    pain_level?: number | null;
    image_url?: string | null;
  };
  suggestions_text?: string | null;
  analysis: {
    risk_level?: string | null;
    possible_conditions?: SymptomAnalysisPossibleCondition[];
    suggestions_list?: string[];
    recommended_actions?: string[];
    raw?: Record<string, unknown>;
  };
}

/** 与后端 `prediction_detail` JSON 一致，字段均可选以兼容旧数据 */
export interface DiseasePredictionRiskDetail {
  probability?: number;
  level?: string;
  factors?: string[];
}

export interface DiseasePredictionDetail {
  summary?: string;
  diabetes_risk?: DiseasePredictionRiskDetail;
  heart_disease_risk?: DiseasePredictionRiskDetail;
  hypertension_risk?: DiseasePredictionRiskDetail;
  obesity_risk?: DiseasePredictionRiskDetail;
}

export interface DiseasePrediction {
  id: number;
  user_id: number;
  diabetes_risk: number;
  heart_disease_risk: number;
  hypertension_risk: number;
  obesity_risk: number;
  input_data?: Record<string, unknown>;
  prediction_detail?: DiseasePredictionDetail | null;
  prediction_date?: string;
  created_at: string;
}

/** POST /health-simulations request body mirrors this shape */
export interface SimulationInputPayload {
  sleep_hours: number;
  sugar_intake: number;
  daily_calories: number;
  daily_exercise_minutes: number;
}

export interface SimulationInputSummary {
  sleep_hours?: number;
  daily_sugar_grams?: number;
  daily_calories_kcal?: number;
  daily_exercise_minutes?: number;
}

export interface SimulationRecommendations {
  medical_advice?: string;
  priority_actions?: string[];
}

export interface SimulationOverallAssessment {
  summary?: string;
  confidence?: string;
  risk_level?: string;
}

/** Single dimension under predicted_health_effects — fields vary by dimension */
export type HealthEffectBlock = Record<string, string>;

export interface SimulationEstimatedOutcomes {
  time_frame?: string;
  likely_changes?: string[];
}

/** Full nested payload returned in simulation_result */
export interface SimulationResultPayload {
  input_summary?: SimulationInputSummary;
  recommendations?: SimulationRecommendations;
  overall_assessment?: SimulationOverallAssessment;
  predicted_health_effects?: Record<string, HealthEffectBlock>;
  estimated_short_term_outcomes?: SimulationEstimatedOutcomes;
  estimated_long_term_outcomes?: SimulationEstimatedOutcomes;
}

export interface HealthSimulation {
  id: number;
  user_id: number;
  simulation_input: SimulationInputPayload | Record<string, unknown>;
  simulation_result?: SimulationResultPayload | Record<string, unknown>;
  created_at: string;
}

export interface ChatMessage {
  id: number;
  question: string;
  answer: string;
  metadata?: Record<string, unknown>;
  created_at: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  limit: number;
  offset: number;
}

export type RiskLevel = 'low' | 'medium' | 'high';
