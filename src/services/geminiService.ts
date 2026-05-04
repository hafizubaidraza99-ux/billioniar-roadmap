import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface RoadmapStep {
  title: string;
  description: string;
  keyAction: string;
}

export interface DailyTask {
  day: number;
  task: string;
  isCompleted?: boolean;
}

export interface YearlyGoal {
  year: number | string;
  goal: string;
  milestone: string;
}

export interface MilestoneGoal {
  period: string | number;
  goal: string;
  explanation: string;
}

export interface Project {
  title: string;
  description: string;
  romanUrduTask: string;
}

export interface Roadmap {
  path: 'ai' | 'business';
  title: string;
  overview: string;
  steps: RoadmapStep[];
  dailySchedule: DailyTask[];
  weeklyGoal: string;
  weeklyProject?: Project;
  suggestedProjects?: Project[];
  monthOverview: MilestoneGoal[];
  yearOverview: MilestoneGoal[];
  yearlyGoals: YearlyGoal[];
  weekNumber: number;
}

export interface BusinessIdea {
  englishName: string;
  romanUrduName: string;
  description: string;
}

export async function fetchBusinessRecommendations(budget: string, type: 'Local Physical' | 'Online Ecommerce'): Promise<BusinessIdea[]> {
  const marketContext = type === 'Local Physical' 
    ? "the Pakistani local market (specific to cities like Karachi, Lahore, Islamabad, etc. in PKR)" 
    : "the global market trends for 2026 (high-tech niches, cross-border scalability in PKR context)";

  const result = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Acting as a Top-tier Strategic Business Consultant, give me exactly 10 high-profit business ideas for ${type}.
    Budget: ${budget} PKR.
    Context: ${marketContext}.
    Ensure these are the latest, data-driven ideas suitable for mid-2026.
    Avoid generic clones; focus on high ROI and market disruption.
    
    For each idea, provide:
    1. A clear English name.
    2. A Rooman (Urdu) English name (translation/transliteration).
    3. A short 1-sentence description focusing on PKR scalability and required mindset.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          ideas: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                englishName: { type: Type.STRING },
                romanUrduName: { type: Type.STRING },
                description: { type: Type.STRING },
              },
              required: ["englishName", "romanUrduName", "description"],
            },
          },
        },
        required: ["ideas"],
      },
    },
  });

  return JSON.parse(result.text).ideas;
}

export interface AISkill {
  name: string;
  romanUrduName: string;
  description: string;
}

export async function fetchAISkills(): Promise<AISkill[]> {
  const result = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Identify exactly 10 most high-demand, cutting-edge AI skills for 2026 based on GLOBAL economic shifts and technological breakthroughs.
    Focus on skills that allow individuals to charge premium rates globally or build multi-million PKR enterprises.
    Include specific domains like: Agentic Workflow Engineering, Multimodal Model fine-tuning, AI Cybersecurity, etc.
    
    For each skill, provide:
    1. A clear English name.
    2. A Rooman (Urdu) English name.
    3. A short 1-sentence description highlighting the global market value and complexity.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          skills: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                romanUrduName: { type: Type.STRING },
                description: { type: Type.STRING },
              },
              required: ["name", "romanUrduName", "description"],
            },
          },
        },
        required: ["skills"],
      },
    },
  });

  return JSON.parse(result.text).skills;
}

export async function generateRoadmap(
  path: 'AI' | 'Business', 
  context: string, 
  businessType?: string, 
  specificIdea?: string,
  weekNumber: number = 1,
  completedTasksInPrevWeek: number[] = [],
  aiPathMode?: 'learning' | 'earning'
): Promise<Roadmap> {
  let contextPrefix = "";
  if (path === 'AI') {
    contextPrefix = aiPathMode === 'learning' 
      ? `Goal: Learn the skill of "${specificIdea || context}". Context: The user is a beginner or intermediate looking to master this through practical building.`
      : `Goal: Start earning from the AI skill: "${context}". Specific focus: "${specificIdea || context}". Build a minimum viable product.`;
  } else {
    contextPrefix = `Starting budget/capital: "${context} PKR". Business model: "${businessType}". Specific venture: "${specificIdea}".`;
  }
  
  const historyContext = weekNumber > 1 
    ? `The user just finished Week ${weekNumber - 1}. Adjust the difficulty and tasks for Week ${weekNumber} accordingly.` 
    : "";

  const result = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate a detailed, step-by-step strategic roadmap to become extremely successful (billionaire mindset) through the lens of ${path}. 
    ${contextPrefix}
    All financial references and valuations must be in PKR (Pakistani Rupee). Do not use USD.
    Focus on high-level strategy, scaling, and market dominance. 
    
    PATH-SPECIFIC INSTRUCTIONS:
    - IF LEARNING: Focus exclusively on DEEP skill mastery. Each step and goal must include a detailed "explanation" that teaches the underlying concepts. The "weeklyProject" should be a practical exercise to internalize knowledge. Use technical depth and aim for expert-level competency.
    - IF EARNING: Focus exclusively on the tactical business roadmap to generate PKR-based wealth from scratch. DO NOT focus on basic learning; assume the user is ready to execute. Focus on market positioning, client acquisition, SaaS/Product development, revenue optimization, and scaling to a massive valuation (millions/billions in PKR).
    
    The roadmap MUST include:
    1. 5-7 distinct long-term stages (in English).
    2. A "Daily Work" schedule for WEEK ${weekNumber} (Days 1-7 of this week) written in ROMAN URDU.
    3. A primary "Weekly Goal" for this active week (in English).
    4. A "weeklyProject": A hands-on build task for this current week.
    5. A "suggestedProjects" list: Exactly 3 high-impact projects the user should tackle after this week to accelerate growth.
    6. A "monthOverview": Exactly 4 goals for Week 1-4. Each goal MUST include:
       - A target PKR amount to achieve this week (even if 0 for Week 1).
       - An "explanation" field describing the strategy AND stating: "Try to save 30% of this amount and reinvest it in your business to scale faster."
    7. A "yearOverview": Exactly 12 goals for Month 1-12. Each goal MUST include an "explanation" field.
    8. A set of Yearly Goals (Year 2, Year 5, Year 10) to reach massive PKR-based targets.
    9. IMPORTANT: ALL Daily Work tasks (the 'task' field) MUST be written in ROMAN URDU.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          overview: { type: Type.STRING },
          weeklyGoal: { type: Type.STRING },
          weeklyProject: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              romanUrduTask: { type: Type.STRING },
            },
            required: ["title", "description", "romanUrduTask"],
          },
          suggestedProjects: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                romanUrduTask: { type: Type.STRING },
              },
              required: ["title", "description", "romanUrduTask"],
            },
          },
          steps: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                keyAction: { type: Type.STRING },
              },
              required: ["title", "description", "keyAction"],
            },
          },
          dailySchedule: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                day: { type: Type.NUMBER },
                task: { type: Type.STRING },
              },
              required: ["day", "task"],
            },
          },
          monthOverview: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                period: { type: Type.STRING, description: "e.g. Week 1" },
                goal: { type: Type.STRING },
                explanation: { type: Type.STRING, description: "Detailed strategy for this week" },
              },
              required: ["period", "goal", "explanation"],
            },
          },
          yearOverview: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                period: { type: Type.STRING, description: "e.g. Month 1" },
                goal: { type: Type.STRING },
                explanation: { type: Type.STRING, description: "Detailed strategy for this month" },
              },
              required: ["period", "goal", "explanation"],
            },
          },
          yearlyGoals: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                year: { type: Type.STRING },
                goal: { type: Type.STRING },
                milestone: { type: Type.STRING },
              },
              required: ["year", "goal", "milestone"],
            },
          },
        },
        required: ["title", "overview", "steps", "dailySchedule", "weeklyGoal", "yearlyGoals", "monthOverview", "yearOverview", "weeklyProject", "suggestedProjects"],
      },
    },
  });

  const parsed = JSON.parse(result.text);
  return {
    ...parsed,
    path: path.toLowerCase() as 'ai' | 'business',
    weekNumber
  };
}
