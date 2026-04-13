export const ONBOARDING_STEPS = {
  WELCOME: 'welcome',
  SKILL_INPUT: 'skill_input',
  GOAL_OUTCOME: 'goal_outcome',
  SKILL_LEVEL: 'skill_level',
  LEARNING_PREFERENCE: 'learning_preference',
  TIME_COMMITMENT: 'time_commitment',
  WHY_21_DAYS: 'why_21_days',
};

export const SKILL_LEVELS = [
  { id: 'beginner', label: 'Beginner', description: 'Just starting out' },
  { id: 'intermediate', label: 'Intermediate', description: 'Some experience' },
  { id: 'advanced', label: 'Advanced', description: 'Refining mastery' },
];

export const LEARNING_PREFERENCES = [
  { id: 'video', label: 'Video', icon: '🎥', description: 'Visual demonstrations' },
  { id: 'practice', label: 'Practice', icon: '💪', description: 'Hands-on exercises' },
  { id: 'theory', label: 'Theory', icon: '📚', description: 'Conceptual learning' },
  { id: 'mixed', label: 'Mixed', icon: '🎯', description: 'Balanced approach' },
];

export const NEUROSYNC_THRESHOLDS = {
  STRUGGLING: 0.4,
  ADVANCING_FAST: 0.8,
  LOW_MOTIVATION: 0.5,
  MISSED_DAYS: 1,
};

export const RECOVERY_MODES = {
  CATCH_UP: 'catch_up',
  COMPRESS: 'compress',
  MOMENTUM_RESET: 'momentum_reset',
};

export const TASK_DIFFICULTY = {
  EASY: 'easy',
  MEDIUM: 'medium',
  HARD: 'hard',
};

export const DEFAULT_SESSION_DURATION = 30; // minutes