import { 
  calculateFocusScore, 
  calculateDisciplineScore,
  shouldTriggerRecovery 
} from '../utils/helpers';
import aiService from './aiService';

class NeuroSyncEngine {
  constructor() {
    this.adaptationHistory = [];
  }

  async analyzeUserProgress(userData, sessionHistory) {
    const metrics = this.calculateMetrics(userData, sessionHistory);
    const adaptationType = this.determineAdaptation(metrics);
    const adjustedRoadmap = await this.applyAdaptation(
      userData.roadmap,
      adaptationType,
      metrics
    );

    return {
      metrics,
      adaptationType,
      adjustedRoadmap,
      recommendations: this.generateRecommendations(metrics, adaptationType),
    };
  }

  calculateMetrics(userData, sessionHistory) {
    const recentSessions = sessionHistory.slice(-7); // Last 7 days
    
    // Consistency Pattern Analysis
    const consistencyRate = this.calculateConsistencyRate(sessionHistory);
    const averageCompletionTime = this.calculateAverageTime(recentSessions);
    const averageEnergyLevel = this.calculateAverageEnergy(recentSessions);
    const averageMotivation = this.calculateAverageMotivation(recentSessions);
    
    // Difficulty Struggle Detection
    const struggleRate = this.detectStruggleRate(recentSessions);
    const missedDays = this.countMissedDays(sessionHistory, userData.currentDay);
    
    // Performance Scores
    const focusScore = calculateFocusScore({
      completionTime: averageCompletionTime,
      energyLevel: averageEnergyLevel,
      consistencyRate,
    });
    
    const disciplineScore = calculateDisciplineScore({
      missedDays,
      totalDays: userData.currentDay,
      onTimeCompletions: this.countOnTimeCompletions(sessionHistory),
    });
    
    // Skill Acceleration
    const accelerationCurve = this.calculateAccelerationCurve(sessionHistory);
    const adaptationLevel = this.calculateAdaptationLevel(this.adaptationHistory);
    
    return {
      consistencyRate,
      averageCompletionTime,
      averageEnergyLevel,
      averageMotivation,
      struggleRate,
      missedDays,
      focusScore,
      disciplineScore,
      accelerationCurve,
      adaptationLevel,
      completionRate: this.calculateCompletionRate(recentSessions),
    };
  }

  determineAdaptation(metrics) {
    const adaptations = [];

    // Struggling Detection
    if (metrics.struggleRate > 0.6 || metrics.completionRate < 0.4) {
      adaptations.push({
        type: 'SIMPLIFY',
        reason: 'High struggle rate detected',
        urgency: 'high',
        duration: 3, // days
      });
    }

    // Fast Advancement Detection
    if (metrics.completionRate > 0.9 && metrics.focusScore > 80) {
      adaptations.push({
        type: 'INCREASE_DIFFICULTY',
        reason: 'User advancing rapidly',
        urgency: 'medium',
        duration: 7,
      });
    }

    // Low Motivation Detection
    if (metrics.averageMotivation < 2.5 || metrics.averageEnergyLevel < 2.5) {
      adaptations.push({
        type: 'QUICK_WIN',
        reason: 'Motivation needs boost',
        urgency: 'high',
        duration: 1,
      });
    }

    // Missed Sessions Detection
    const recoveryMode = shouldTriggerRecovery(metrics.missedDays);
    if (recoveryMode) {
      adaptations.push({
        type: 'RECOVERY',
        mode: recoveryMode,
        reason: `${metrics.missedDays} missed days`,
        urgency: 'critical',
      });
    }

    return adaptations.length > 0 ? adaptations : [{ type: 'MAINTAIN', reason: 'On track' }];
  }

  async applyAdaptation(currentRoadmap, adaptations, metrics) {
    let adjustedRoadmap = { ...currentRoadmap };

    for (const adaptation of adaptations) {
      switch (adaptation.type) {
        case 'SIMPLIFY':
          adjustedRoadmap = this.simplifyRoadmap(adjustedRoadmap, metrics.currentDay, 3);
          break;

        case 'INCREASE_DIFFICULTY':
          adjustedRoadmap = this.increaseDifficulty(adjustedRoadmap, metrics.currentDay);
          break;

        case 'QUICK_WIN':
          adjustedRoadmap = this.insertQuickWin(adjustedRoadmap, metrics.currentDay);
          break;

        case 'RECOVERY':
          adjustedRoadmap = this.applyRecoveryMode(
            adjustedRoadmap,
            adaptation.mode,
            metrics
          );
          break;

        default:
          break;
      }

      // Log adaptation
      this.adaptationHistory.push({
        date: new Date(),
        type: adaptation.type,
        reason: adaptation.reason,
        metrics: { ...metrics },
      });
    }

    // Use AI for intelligent adjustments
    const aiAdjusted = await aiService.adjustRoadmap(adjustedRoadmap, metrics);
    if (aiAdjusted) {
      adjustedRoadmap = aiAdjusted;
    }

    return adjustedRoadmap;
  }

  simplifyRoadmap(roadmap, currentDay, duration) {
    const newRoadmap = { ...roadmap };
    
    for (let i = currentDay; i < currentDay + duration && i <= 21; i++) {
      if (newRoadmap.days[i - 1]) {
        const day = newRoadmap.days[i - 1];
        
        // Reduce task count
        day.tasks = day.tasks.slice(0, Math.ceil(day.tasks.length * 0.6));
        
        // Lower difficulty
        day.difficulty = day.difficulty === 'hard' ? 'medium' : 'easy';
        
        // Reduce time
        day.estimatedTime = Math.max(20, day.estimatedTime - 10);
        
        // Add encouragement
        day.note = '✨ Simplified for better learning flow';
      }
    }
    
    return newRoadmap;
  }

  increaseDifficulty(roadmap, currentDay) {
    const newRoadmap = { ...roadmap };
    
    for (let i = currentDay; i <= 21; i++) {
      if (newRoadmap.days[i - 1]) {
        const day = newRoadmap.days[i - 1];
        
        // Increase difficulty
        day.difficulty = day.difficulty === 'easy' ? 'medium' : 'hard';
        
        // Add bonus challenges
        day.bonusChallenges = [
          'Advanced practice exercise',
          'Real-world application task',
        ];
        
        day.note = '🚀 Challenge level increased - you\'re ready!';
      }
    }
    
    return newRoadmap;
  }

  insertQuickWin(roadmap, currentDay) {
    const newRoadmap = { ...roadmap };
    const nextDay = newRoadmap.days[currentDay];
    
    if (nextDay) {
      // Make tomorrow an easy, rewarding day
      nextDay.difficulty = 'easy';
      nextDay.estimatedTime = 20;
      nextDay.tasks = [
        'Quick review of progress so far',
        'One simple, enjoyable practice',
        'Celebrate your consistency!',
      ];
      nextDay.note = '🎉 Quick Win Day - Rebuild momentum!';
    }
    
    return newRoadmap;
  }

  applyRecoveryMode(roadmap, mode, metrics) {
    const newRoadmap = { ...roadmap };
    
    switch (mode) {
      case 'CATCH_UP':
        // Give 24-hour extension
        newRoadmap.recoveryMode = {
          type: 'CATCH_UP',
          message: 'You have 24 hours to catch up. You\'ve got this! 💪',
          deadline: new Date(Date.now() + 24 * 60 * 60 * 1000),
        };
        break;

      case 'COMPRESS':
        // Compress next 2 days into 1
        if (newRoadmap.days[metrics.currentDay]) {
          const day = newRoadmap.days[metrics.currentDay];
          day.tasks = day.tasks.slice(0, 2); // Keep only essential tasks
          day.estimatedTime = 20;
          day.note = '⚡ Compressed session - focused essentials';
        }
        break;

      case 'MOMENTUM_RESET':
        // Reset with motivational content
        newRoadmap.recoveryMode = {
          type: 'MOMENTUM_RESET',
          message: 'Let\'s rebuild your momentum together',
          microLesson: this.getMomentumResetLesson(),
          restructuredPlan: true,
        };
        break;

      default:
        break;
    }
    
    return newRoadmap;
  }

  generateRecommendations(metrics, adaptations) {
    const recommendations = [];

    if (metrics.focusScore < 60) {
      recommendations.push({
        type: 'focus',
        title: 'Improve Focus',
        suggestions: [
          'Find a quieter environment',
          'Remove phone distractions',
          'Try the Pomodoro technique',
        ],
      });
    }

    if (metrics.averageEnergyLevel < 3) {
      recommendations.push({
        type: 'energy',
        title: 'Boost Energy',
        suggestions: [
          'Schedule sessions when you\'re most alert',
          'Take a 5-minute walk before starting',
          'Ensure adequate sleep',
        ],
      });
    }

    if (metrics.consistencyRate < 0.7) {
      recommendations.push({
        type: 'consistency',
        title: 'Build Consistency',
        suggestions: [
          'Set a daily alarm reminder',
          'Link practice to existing habit',
          'Prepare materials the night before',
        ],
      });
    }

    return recommendations;
  }

  // Helper calculation methods
  calculateConsistencyRate(sessions) {
    if (sessions.length === 0) return 0;
    const completedSessions = sessions.filter(s => s.completed).length;
    return completedSessions / sessions.length;
  }

  calculateAverageTime(sessions) {
    if (sessions.length === 0) return 0;
    const total = sessions.reduce((sum, s) => sum + (s.completionTime || 0), 0);
    return total / sessions.length;
  }

  calculateAverageEnergy(sessions) {
    if (sessions.length === 0) return 0;
    const total = sessions.reduce((sum, s) => sum + (s.energyLevel || 3), 0);
    return total / sessions.length;
  }

  calculateAverageMotivation(sessions) {
    if (sessions.length === 0) return 0;
    const total = sessions.reduce((sum, s) => sum + (s.motivationLevel || 3), 0);
    return total / sessions.length;
  }

  detectStruggleRate(sessions) {
    if (sessions.length === 0) return 0;
    const struggles = sessions.filter(s => s.struggled || s.completionTime > 40).length;
    return struggles / sessions.length;
  }

  countMissedDays(sessions, currentDay) {
    const completedDays = sessions.filter(s => s.completed).length;
    return currentDay - completedDays;
  }

  countOnTimeCompletions(sessions) {
    return sessions.filter(s => s.completed && s.completionTime <= 30).length;
  }

  calculateCompletionRate(sessions) {
    if (sessions.length === 0) return 0;
    const completed = sessions.filter(s => s.completed).length;
    return completed / sessions.length;
  }

  calculateAccelerationCurve(sessions) {
    // Calculate skill improvement rate over time
    const windows = [];
    for (let i = 0; i < sessions.length; i += 7) {
      const week = sessions.slice(i, i + 7);
      const avgScore = week.reduce((sum, s) => sum + (s.selfRating || 3), 0) / week.length;
      windows.push(avgScore);
    }
    
    if (windows.length < 2) return 0;
    return windows[windows.length - 1] - windows[0];
  }

  calculateAdaptationLevel(history) {
    if (history.length === 0) return 0;
    // More adaptations = higher adaptation level (up to 100)
    return Math.min(history.length * 10, 100);
  }

  getMomentumResetLesson() {
    return {
      title: 'The Science of Momentum',
      content: `
Missing a few days doesn't erase your progress. 

Your brain has already formed new neural pathways. The key is to restart with compassion, not guilt.

Research shows:
• Skill retention remains for 72 hours
• One missed day ≠ starting over
• Consistent restart > perfect streak

Your new plan focuses on rebuilding rhythm, not making up lost time.
      `.trim(),
      actionStep: 'Start with just 15 minutes today',
    };
  }
}

export default new NeuroSyncEngine();