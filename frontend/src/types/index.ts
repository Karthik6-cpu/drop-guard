export type PriorityLevel =
  | 'Low support priority'
  | 'Moderate support priority'
  | 'High support priority'
  | 'Urgent support priority';

export interface StudentAssessmentInput {
  display_name?: string;
  state: string;
  course: string;
  year_of_study: number;
  institution_type: 'Government' | 'Aided' | 'Private';

  academic_percentage: number;
  attendance_percentage: number;
  backlogs: number;
  daily_study_hours: number;
  learning_resources_available: boolean;

  annual_income: number;
  annual_fees: number;
  pending_fees: number;
  scholarship_amount: number;
  financial_assistance_available: boolean;

  internet_available: boolean;
  laptop_available: boolean;
  travel_time_minutes: number;
  family_responsibilities: 'low' | 'moderate' | 'high';
  academic_guidance_available: boolean;
}

export interface CategoryScores {
  financial: number;
  academic: number;
  attendance: number;
  environment: number;
}

export interface AssessmentResult {
  overall_score: number;
  priority_level: PriorityLevel;
  category_scores: CategoryScores;
  net_fee_gap: number;
  reasons: {
    financial: string[];
    academic: string[];
    attendance: string[];
    environment: string[];
  };
  positives: string[];
  recommendations: string[];
  timestamp: string;
}

export interface Scholarship {
  id: string;
  name: string;
  provider: string;
  state: string;
  category: 'State Government' | 'Central Government' | 'Merit-cum-Means' | 'Demo';
  benefit_amount: number;
  benefit_label: string;
  max_income: number;
  min_percentage: number;
  eligible_courses: string[];
  eligibility_summary: string;
  required_documents: string[];
  deadline: string;
  official_url: string;
  is_demo: boolean;
}

export type MatchStatus =
  | 'Potentially eligible'
  | 'Additional information required'
  | 'Criteria not currently met';

export interface ScholarshipMatch {
  scholarship: Scholarship;
  status: MatchStatus;
  explanation: string;
}

export interface SyntheticStudent {
  id: string;
  department: string;
  year: number;
  attendance: number;
  academic_percentage: number;
  annual_income: number;
  fee_gap: number;
  has_scholarship: boolean;
  support_score: number;
  priority: PriorityLevel;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  source?: 'amazon-bedrock' | 'offline-guidance';
  timestamp: string;
}

export interface SavedScenario {
  id: string;
  name: string;
  created_at: string;
  baseline_score: number;
  simulated_score: number;
  improvement: number;
}
