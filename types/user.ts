export interface UserProfile {
  id: string;
  name: string;
  level: number;
  total_score: number;
  streak_days: number;
  last_active: string;
  created_at: string;
}

export interface Achievement {
  id: string;
  badge_id: string;
  earned_at: string;
}
