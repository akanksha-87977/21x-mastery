import axios from 'axios';
import { OPENAI_CONFIG, API_CONFIG } from '../config/env';

class AIService {
  constructor() {
    this.baseURL = API_CONFIG.openaiApiUrl;
    this.apiKey = OPENAI_CONFIG.apiKey;
    this.model = OPENAI_CONFIG.model || 'gpt-4';
  }

  // Validate API key is configured
  validateConfig() {
    if (!this.apiKey || this.apiKey === 'your_openai_api_key_here') {
      throw new Error('OpenAI API key not configured. Please add OPENAI_API_KEY to your environment configuration.');
    }
    return true;
  }

  async generateRoadmap(skillData) {
    try {
      this.validateConfig();
      
      const prompt = this.buildRoadmapPrompt(skillData);
      
      const response = await axios.post(
        `${this.baseURL}/chat/completions`,
        {
          model: this.model,
          messages: [
            {
              role: 'system',
              content: 'You are an expert skill development coach. Generate structured 21-day learning roadmaps.',
            },
            {
              role: 'user',
              content: prompt,
            },
          ],
          temperature: 0.7,
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return this.parseRoadmapResponse(response.data.choices[0].message.content);
    } catch (error) {
      console.error('AI roadmap generation error:', error);
      return this.getFallbackRoadmap(skillData);
    }
  }

  buildRoadmapPrompt(skillData) {
    return `
Create a 21-day mastery roadmap for:
- Skill: ${skillData.skill}
- Goal: ${skillData.goalOutcome}
- Current Level: ${skillData.skillLevel}
- Learning Preference: ${skillData.learningPreference}
- Daily Time: ${skillData.dailyTime} minutes

Provide a structured JSON response with:
- Day-by-day tasks
- Task difficulty (easy/medium/hard)
- Estimated time per task
- Key concepts
- Practice exercises
- Milestones (Day 7, 14, 21)

Format as JSON with this structure:
{
  "days": [
    {
      "day": 1,
      "title": "",
      "tasks": [],
      "difficulty": "",
      "concepts": [],
      "exercises": [],
      "estimatedTime": 30
    }
  ]
}
    `.trim();
  }

  parseRoadmapResponse(response) {
    try {
      // Extract JSON from response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      throw new Error('Invalid JSON in response');
    } catch (error) {
      console.error('Parse roadmap error:', error);
      return null;
    }
  }

  async adjustRoadmap(currentRoadmap, adaptationData) {
    try {
      const prompt = `
Adjust this learning roadmap based on user performance:

Current Progress:
- Day: ${adaptationData.currentDay}/21
- Focus Score: ${adaptationData.focusScore}
- Energy Level: ${adaptationData.energyLevel}/5
- Motivation: ${adaptationData.motivationLevel}/5
- Missed Days: ${adaptationData.missedDays}
- Task Completion Rate: ${adaptationData.completionRate}%

Adaptation Needed:
${this.determineAdaptationType(adaptationData)}

Current Roadmap:
${JSON.stringify(currentRoadmap.days.slice(adaptationData.currentDay), null, 2)}

Provide adjusted roadmap for remaining days.
      `.trim();

      const response = await axios.post(
        `${this.baseURL}/chat/completions`,
        {
          model: 'gpt-4',
          messages: [
            {
              role: 'system',
              content: 'You are an adaptive learning AI. Adjust roadmaps based on user performance.',
            },
            {
              role: 'user',
              content: prompt,
            },
          ],
          temperature: 0.7,
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return this.parseRoadmapResponse(response.data.choices[0].message.content);
    } catch (error) {
      console.error('AI roadmap adjustment error:', error);
      return null;
    }
  }

  determineAdaptationType(data) {
    const adaptations = [];
    
    if (data.completionRate < 40) {
      adaptations.push('SIMPLIFY: User struggling, reduce difficulty');
    }
    if (data.completionRate > 80 && data.focusScore > 80) {
      adaptations.push('INCREASE: User advancing fast, add challenges');
    }
    if (data.motivationLevel < 3) {
      adaptations.push('QUICK_WIN: Insert motivational quick-win tasks');
    }
    if (data.missedDays > 0) {
      adaptations.push('RECOVERY: Activate recovery protocol');
    }
    
    return adaptations.join('\n');
  }

  async getChatResponse(message, context) {
    try {
      const response = await axios.post(
        `${this.baseURL}/chat/completions`,
        {
          model: 'gpt-4',
          messages: [
            {
              role: 'system',
              content: `You are an encouraging AI skill coach. User is learning: ${context.skill}. 
                       Current day: ${context.currentDay}/21. Be supportive, specific, and actionable.`,
            },
            {
              role: 'user',
              content: message,
            },
          ],
          temperature: 0.8,
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return response.data.choices[0].message.content;
    } catch (error) {
      console.error('AI chat error:', error);
      return this.getFallbackResponse(message);
    }
  }

  detectMotivationLevel(message) {
    const lowMotivationKeywords = [
      'tired', 'can\'t', 'hard', 'difficult', 'quit', 'give up',
      'frustrated', 'stuck', 'confused', 'lost'
    ];
    
    const messageLower = message.toLowerCase();
    const hasLowMotivation = lowMotivationKeywords.some(keyword => 
      messageLower.includes(keyword)
    );
    
    return hasLowMotivation ? 2 : 4;
  }

  getFallbackRoadmap(skillData) {
    // Provide basic roadmap structure if AI fails
    const days = [];
    for (let i = 1; i <= 21; i++) {
      days.push({
        day: i,
        title: `Day ${i}: ${this.getDayTitle(i, skillData.skill)}`,
        tasks: this.getDefaultTasks(i),
        difficulty: this.getDifficulty(i),
        concepts: [],
        exercises: [],
        estimatedTime: 30,
      });
    }
    return { days };
  }

  getDayTitle(day, skill) {
    if (day === 1) return `Introduction to ${skill}`;
    if (day <= 7) return `Building Foundations`;
    if (day <= 14) return `Developing Skills`;
    if (day <= 21) return `Advanced Practice`;
    return 'Practice Session';
  }

  getDefaultTasks(day) {
    return [
      `Complete Day ${day} learning module`,
      'Practice core concepts',
      'Review and reflect',
    ];
  }

  getDifficulty(day) {
    if (day <= 7) return 'easy';
    if (day <= 14) return 'medium';
    return 'hard';
  }

  getFallbackResponse(message) {
    return "I'm here to support your learning journey! Keep practicing, and remember that every step forward counts. 💪";
  }
}

export default new AIService();