export interface User {
  id: number;
  username: string;
  age?: number;
  gender?: 'male' | 'female' | 'other';
  height?: number;
  weight?: number;
  family_history?: string;
  created_at: string;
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
  record_date: string;
}

export interface MedicalReport {
  id: number;
  user_id: number;
  report_url: string;
  parsed_data: {
    blood_sugar?: number;
    cholesterol?: number;
    uric_acid?: number;
    blood_liver_function?: number;
    indicators?: Array<{
      name: string;
      value: number;
      unit: string;
      normal_range: string;
      status: 'normal' | 'abnormal';
    }>;
    health_score?: number;
    risk_warnings?: string[];
  };
  created_at: string;
}

export interface SymptomAnalysis {
  id: number;
  user_id: number;
  symptom_text: string;
  image_url?: string;
  ai_result: {
    possible_diseases: Array<{
      name: string;
      probability: number;
    }>;
    risk_level: 'low' | 'medium' | 'high';
    suggestions: string;
  };
  created_at: string;
}

export interface DiseasePrediction {
  id: number;
  user_id: number;
  diabetes_risk: number;
  heart_disease_risk: number;
  hypertension_risk: number;
  obesity_risk: number;
  created_at: string;
}

export interface HealthSimulation {
  id: number;
  user_id: number;
  simulation_input: {
    daily_exercise_minutes: number;
    sleep_hours: number;
    sugar_intake: number;
    daily_calories: number;
  };
  simulation_result: {
    bmi_change: number;
    blood_pressure_change: string;
    disease_risk_change: {
      diabetes: number;
      heart_disease: number;
      hypertension: number;
    };
  };
  created_at: string;
}

export interface ChatMessage {
  id: number;
  user_id: number;
  question: string;
  answer: string;
  created_at: string;
}

export type RiskLevel = 'low' | 'medium' | 'high';
