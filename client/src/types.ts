export type GoalCategory = 
  | 'culinary'
  | 'fitness' 
  | 'exam' 
  | 'career' 
  | 'skills' 
  | 'finance' 
  | 'other';

export type GoalPacing = 'gentle' | 'balanced' | 'aggressive';

export interface Goal {
  id: string;
  user_id: string;
  title: string;
  category: GoalCategory;
  description: string;
  target_outcome: string;
  baseline?: string;
  deadline_date?: string;
  duration_weeks: number;
  daily_time_minutes: number;
  pacing: GoalPacing;
  constraints?: string;
  status: 'active' | 'completed' | 'paused';
  progress_percent: number;
  streak_days: number;
  created_at: string;
  updated_at: string;
  total_tasks?: number;
  completed_tasks?: number;
}

export interface Phase {
  id: string;
  goal_id: string;
  phase_number: number;
  title: string;
  focus: string;
  duration_weeks: number;
  rationale: string;
  order_index: number;
}

export interface Week {
  id: string;
  phase_id: string;
  goal_id: string;
  week_number: number;
  title: string;
  target_milestone: string;
  advice: string;
  order_index: number;
  is_current: number;
}

export interface DailyTask {
  id: string;
  week_id: string;
  goal_id: string;
  day_number: number;
  day_of_week: string;
  scheduled_date?: string;
  title: string;
  micro_steps: string[];
  rationale?: string;
  time_estimate_mins: number;
  category: 'action' | 'review' | 'preparation' | 'recovery';
  is_keystone: number;
  status: 'pending' | 'completed' | 'skipped';
  notes?: string;
  completed_at?: string;
  order_index: number;
}

export interface FullGoalDetails extends Goal {
  phases: Phase[];
  weeks: Week[];
  tasks: DailyTask[];
}

export interface UserStats {
  active_goals: number;
  completed_tasks: number;
  total_tasks: number;
  overall_completion: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar_url: string;
  role?: string;
}

export interface RecommendedHealthHabit {
  title: string;
  time_estimate_mins: number;
  is_keystone?: boolean;
}

export interface HealthChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  category: string;
  urgency: 'routine' | 'monitor' | 'urgent';
  follow_up_questions: string[];
  recommended_habit: RecommendedHealthHabit | null;
  created_at: string;
}

export type DeviceTheme =
  | 'macbook-pro'
  | 'galaxy-ultra'
  | 'galaxy-aurora'
  | 'studio-titanium';

export type FontStyle =
  | 'apple-pro'
  | 'galaxy-oneui'
  | 'innovative-grotesk';
