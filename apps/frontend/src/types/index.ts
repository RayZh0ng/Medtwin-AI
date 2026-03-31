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
  created_at: string;
  updated_at?: string;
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
    predicted_weight?: number;
    predicted_blood_sugar?: number;
    predicted_blood_pressure?: number;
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
  parsed_data?: {
    blood_glucose?: { value: number; unit: string; status: string };
    cholesterol?: { value: number; unit: string; status: string };
    uric_acid?: { value: number; unit: string; status: string };
    liver_function?: { value: number; unit: string; status: string };
    blood_routine?: Record<string, unknown>;
    urine_routine?: Record<string, unknown>;
    other?: Record<string, unknown>;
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

export interface DiseasePrediction {
  id: number;
  user_id: number;
  diabetes_risk: number;
  heart_disease_risk: number;
  hypertension_risk: number;
  obesity_risk: number;
  input_data?: Record<string, unknown>;
  prediction_date?: string;
  created_at: string;
}

export interface HealthSimulation {
  id: number;
  user_id: number;
  simulation_input: Record<string, unknown>;
  simulation_result?: Record<string, unknown>;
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
