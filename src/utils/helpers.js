import { format, differenceInDays, parseISO } from 'date-fns';

export const formatDate = (date, formatString = 'MMM dd, yyyy') => {
  return format(date, formatString);
};

export const calculateDayNumber = (startDate) => {
  const today = new Date();
  const start = parseISO(startDate);
  return differenceInDays(today, start) + 1;
};

export const calculateStreak = (completionHistory) => {
  if (!completionHistory || completionHistory.length === 0) return 0;
  
  let streak = 0;
  const today = new Date().setHours(0, 0, 0, 0);
  
  for (let i = completionHistory.length - 1; i >= 0; i--) {
    const date = new Date(completionHistory[i].date).setHours(0, 0, 0, 0);
    const expectedDate = new Date(today - streak * 24 * 60 * 60 * 1000);
    
    if (date === expectedDate.getTime()) {
      streak++;
    } else {
      break;
    }
  }
  
  return streak;
};

export const calculateFocusScore = (sessionData) => {
  const { completionTime, energyLevel, consistencyRate } = sessionData;
  
  const timeScore = Math.min(completionTime / 30, 1) * 40;
  const energyScore = (energyLevel / 5) * 30;
  const consistencyScore = consistencyRate * 30;
  
  return Math.round(timeScore + energyScore + consistencyScore);
};

export const calculateDisciplineScore = (userData) => {
  const { missedDays, totalDays, onTimeCompletions } = userData;
  
  const completionRate = ((totalDays - missedDays) / totalDays) * 50;
  const punctualityRate = (onTimeCompletions / totalDays) * 50;
  
  return Math.round(completionRate + punctualityRate);
};

export const generateMotivationalMessage = (score) => {
  if (score >= 90) return "🔥 You're absolutely crushing it!";
  if (score >= 75) return "💪 Strong performance! Keep it up!";
  if (score >= 60) return "📈 Good progress! Stay consistent!";
  if (score >= 40) return "🎯 You're on the right track!";
  return "💡 Every expert was once a beginner. Keep going!";
};

export const shouldTriggerRecovery = (missedDays) => {
  if (missedDays >= 3) return 'MOMENTUM_RESET';
  if (missedDays >= 2) return 'COMPRESS';
  if (missedDays >= 1) return 'CATCH_UP';
  return null;
};

export const interpolateColor = (color1, color2, factor) => {
  const c1 = parseInt(color1.slice(1), 16);
  const c2 = parseInt(color2.slice(1), 16);
  
  const r1 = (c1 >> 16) & 0xff;
  const g1 = (c1 >> 8) & 0xff;
  const b1 = c1 & 0xff;
  
  const r2 = (c2 >> 16) & 0xff;
  const g2 = (c2 >> 8) & 0xff;
  const b2 = c2 & 0xff;
  
  const r = Math.round(r1 + factor * (r2 - r1));
  const g = Math.round(g1 + factor * (g2 - g1));
  const b = Math.round(b1 + factor * (b2 - b1));
  
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
};