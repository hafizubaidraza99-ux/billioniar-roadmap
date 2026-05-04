/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TrendingUp, 
  Cpu, 
  Briefcase, 
  ArrowRight, 
  CheckCircle2, 
  Crown, 
  Sparkles,
  ChevronRight,
  ArrowLeft,
  Loader2,
  ListChecks,
  Calendar,
  Check,
  X,
  RefreshCw
} from 'lucide-react';
import { generateRoadmap, fetchBusinessRecommendations, fetchAISkills, Roadmap, RoadmapStep, BusinessIdea, AISkill } from './services/geminiService';

type View = 'welcome' | 'choice' | 'subChoice' | 'businessType' | 'recommendations' | 'aiModeChoice' | 'aiLearnOptionChoice' | 'aiSkillList' | 'roadmap';

export default function App() {
  const [view, setView] = useState<View>('welcome');
  const [selection, setSelection] = useState<'AI' | 'Business' | null>(null);
  const [aiPathMode, setAiPathMode] = useState<'learning' | 'earning' | null>(null);
  const [contextInput, setContextInput] = useState('');
  const [businessType, setBusinessType] = useState<'Local Physical' | 'Online Ecommerce' | null>(null);
  const [businessIdeas, setBusinessIdeas] = useState<BusinessIdea[]>([]);
  const [aiSkills, setAiSkills] = useState<AISkill[]>([]);
  const [selectedIdea, setSelectedIdea] = useState<string | null>(null);
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);
  const [loading, setLoading] = useState(false);
  const [completedTasks, setCompletedTasks] = useState<number[]>([]);
  const [failedTasks, setFailedTasks] = useState<number[]>([]);
  const [completedWeeks, setCompletedWeeks] = useState<string[]>([]);
  const [completedMonths, setCompletedMonths] = useState<string[]>([]);

  const handleStart = () => {
    window.scrollTo(0, 0);
    setView('choice');
  };

  const handleSelection = (type: 'AI' | 'Business') => {
    window.scrollTo(0, 0);
    setSelection(type);
    setContextInput('');
    if (type === 'AI') {
      setView('aiModeChoice');
    } else {
      setView('subChoice');
    }
  };

  const handleAiMode = (mode: 'learning' | 'earning') => {
    window.scrollTo(0, 0);
    setAiPathMode(mode);
    if (mode === 'learning') {
      setView('aiLearnOptionChoice');
    } else {
      setView('subChoice');
    }
  };

  const fetchSkills = async () => {
    window.scrollTo(0, 0);
    setLoading(true);
    setView('aiSkillList');
    try {
      const skills = await fetchAISkills();
      setAiSkills(skills);
    } catch (error) {
      console.error("Failed to fetch AI skills:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSkill = async (skill: AISkill) => {
    window.scrollTo(0, 0);
    setSelectedIdea(skill.name);
    await handleGenerate(skill.name);
  };

  const handleNextStep = async () => {
    if (!selection) return;
    
    if (selection === 'AI') {
      window.scrollTo(0, 0);
      await handleGenerate();
    } else {
      if (!contextInput.trim()) return;
      window.scrollTo(0, 0);
      setView('businessType');
    }
  };

  const handleBusinessTypeChoice = async (type: 'Local Physical' | 'Online Ecommerce') => {
    window.scrollTo(0, 0);
    setBusinessType(type);
    setLoading(true);
    setView('recommendations');
    try {
      const ideas = await fetchBusinessRecommendations(contextInput, type);
      setBusinessIdeas(ideas);
    } catch (error) {
      console.error("Failed to fetch recommendations:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectBusiness = async (idea: BusinessIdea) => {
    window.scrollTo(0, 0);
    setSelectedIdea(`${idea.englishName} (${idea.romanUrduName})`);
    await handleGenerate(idea.englishName);
  };

  const handleGenerate = async (specificIdea?: string, nextWeek: boolean = false) => {
    window.scrollTo(0, 0);
    setLoading(true);
    if (!nextWeek) setView('roadmap');
    
    const currentWeek = nextWeek && roadmap ? roadmap.weekNumber + 1 : 1;
    const prevCompleted = nextWeek ? completedTasks : [];

    try {
      const data = await generateRoadmap(
        selection!, 
        contextInput, 
        businessType || undefined, 
        specificIdea || selectedIdea || undefined,
        currentWeek,
        prevCompleted,
        aiPathMode || undefined
      );
      setRoadmap(data);
      setCompletedTasks([]);
      setFailedTasks([]);
    } catch (error) {
      console.error("Failed to generate roadmap:", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleTaskSuccess = (day: number) => {
    if (completedTasks.includes(day)) {
      setCompletedTasks(prev => prev.filter(d => d !== day));
      setFailedTasks(prev => [...prev, day]);
    } else if (failedTasks.includes(day)) {
      setFailedTasks(prev => prev.filter(d => d !== day));
    } else {
      setCompletedTasks(prev => [...prev, day]);
    }
  };

  const toggleWeekSuccess = (period: string) => {
    setCompletedWeeks(prev => 
      prev.includes(period) ? prev.filter(p => p !== period) : [...prev, period]
    );
  };

  const toggleMonthSuccess = (period: string) => {
    setCompletedMonths(prev => 
      prev.includes(period) ? prev.filter(p => p !== period) : [...prev, period]
    );
  };

  const reset = () => {
    setView('welcome');
    setSelection(null);
    setAiPathMode(null);
    setContextInput('');
    setBusinessType(null);
    setBusinessIdeas([]);
    setAiSkills([]);
    setSelectedIdea(null);
    setRoadmap(null);
    setCompletedTasks([]);
    setFailedTasks([]);
    setCompletedWeeks([]);
    setCompletedMonths([]);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 font-sans selection:bg-amber-500/30">
      <AnimatePresence mode="wait">
        {view === 'welcome' && (
          <motion.div
            key="welcome"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center min-h-screen px-6 text-center space-y-8"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="p-4 rounded-full bg-gradient-to-br from-amber-500/20 to-transparent border border-amber-500/30"
            >
              <Crown className="w-12 h-12 text-amber-500" />
            </motion.div>
            
            <div className="max-w-2xl space-y-4">
              <motion.h1 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-5xl md:text-7xl font-bold tracking-tighter text-zinc-50"
              >
                Roadmap to <span className="text-amber-500">Billionaire</span>
              </motion.h1>
              <motion.p 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="text-lg md:text-xl text-zinc-400 font-light"
              >
                The calculated pursuit of extreme wealth. Choose your catalyst and witness the strategic blueprint of a empire.
              </motion.p>
            </div>

            <motion.button
              id="start-btn"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleStart}
              className="group relative flex items-center px-8 py-4 bg-zinc-50 text-zinc-950 rounded-full font-semibold text-lg overflow-hidden"
            >
              <div className="absolute inset-0 bg-amber-500 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
              <span className="relative z-10 mr-2 uppercase tracking-widest">Begin Journey</span>
              <ArrowRight className="relative z-10 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </motion.button>
          </motion.div>
        )}

        {view === 'choice' && (
          <motion.div
            key="choice"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex flex-col items-center justify-center min-h-screen px-6 space-y-12"
          >
            <div className="text-center space-y-4">
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Select Your Empire's Foundation</h2>
              <p className="text-zinc-500">Will you leverage synthetic intelligence or market-leading enterprise?</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
              <ChoiceCard 
                id="ai-choice"
                title="Synthetic Intelligence"
                description="Explosion of AI agents, vertical SaaS, and LLM-native platforms. High volatility, exponential scale."
                icon={<Cpu className="w-8 h-8 text-cyan-500" />}
                color="cyan"
                onClick={() => handleSelection('AI')}
              />
              <ChoiceCard 
                id="business-choice"
                title="Business Mastery"
                description="Consolidation of legacy markets, disruptive fintech, or global logistics. Strategic complexity, defensible moats."
                icon={<Briefcase className="w-8 h-8 text-amber-500" />}
                color="amber"
                onClick={() => handleSelection('Business')}
              />
            </div>

            <button 
              onClick={() => setView('welcome')}
              className="flex items-center text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Return
            </button>
          </motion.div>
        )}

        {view === 'aiModeChoice' && (
          <motion.div
            key="aiModeChoice"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex flex-col items-center justify-center min-h-screen px-6 space-y-12"
          >
            <div className="text-center space-y-4">
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight">AI Strategic Alignment</h2>
              <p className="text-zinc-500">Are you building the engine or utilizing the power?</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
              <ChoiceCard 
                id="ai-learn-choice"
                title="Learn AI Skill"
                description="Master the core competencies of the future. From Prompt Engineering to Agent Architecture."
                icon={<Sparkles className="w-8 h-8 text-cyan-500" />}
                color="cyan"
                onClick={() => handleAiMode('learning')}
              />
              <ChoiceCard 
                id="ai-earn-choice"
                title="Start Earning from AI"
                description="Leverage existing models to generate massive PKR-based revenue streams."
                icon={<TrendingUp className="w-8 h-8 text-amber-500" />}
                color="amber"
                onClick={() => handleAiMode('earning')}
              />
            </div>

            <button 
              onClick={() => setView('choice')}
              className="flex items-center text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Change Sector
            </button>
          </motion.div>
        )}

        {view === 'aiLearnOptionChoice' && (
          <motion.div
            key="aiLearnOptionChoice"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex flex-col items-center justify-center min-h-screen px-6 space-y-12"
          >
            <div className="text-center space-y-4">
              <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 inline-block mb-2">
                <Sparkles className="w-8 h-8 text-cyan-500" />
              </div>
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight">AI Knowledge Acquisition</h2>
              <p className="text-zinc-500">Pick your path to mastery. Targeted focus or market-led exploration?</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
              <ChoiceCard 
                id="ai-manual-skill"
                title="Enter Your Own Skill"
                description="You already know what you want to master. Define your specific technical domain."
                icon={<ArrowRight className="w-8 h-8 text-cyan-500" />}
                color="cyan"
                onClick={() => setView('subChoice')}
              />
              <ChoiceCard 
                id="ai-suggested-skills"
                title="Browse Suggestions"
                description="Discover the highest-demand skills for 2026 curated for maximum market value."
                icon={<ListChecks className="w-8 h-8 text-amber-500" />}
                color="amber"
                onClick={fetchSkills}
              />
            </div>

            <button 
              onClick={() => setView('aiModeChoice')}
              className="flex items-center text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </button>
          </motion.div>
        )}

        {view === 'aiSkillList' && (
          <motion.div
            key="aiSkillList"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="max-w-6xl mx-auto py-20 px-6 min-h-screen flex flex-col items-center"
          >
            <div className="text-center mb-16 space-y-4">
              <h1 className="text-4xl font-bold">Top 10 High-Demand AI Skills</h1>
              <p className="text-zinc-500">Selected for maximum market impact and future-proofing in 2026.</p>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-32 space-y-6">
                <Loader2 className="w-12 h-12 text-amber-500 animate-spin" />
                <p className="text-zinc-500 font-medium">Scanning global talent demands...</p>
              </div>
            ) : (
              <motion.div 
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full"
                variants={{
                  show: { transition: { staggerChildren: 0.05 } }
                }}
                initial="hidden"
                animate="show"
              >
                {aiSkills.map((skill, idx) => (
                  <motion.button
                    key={idx}
                    variants={{
                      hidden: { opacity: 0, y: 10 },
                      show: { opacity: 1, y: 0 }
                    }}
                    whileHover={{ y: -5, borderColor: 'rgba(6, 182, 212, 0.5)' }}
                    onClick={() => handleSelectSkill(skill)}
                    className="flex flex-col text-left p-6 bg-zinc-900/40 border border-zinc-800 rounded-2xl hover:bg-zinc-900 transition-all group"
                  >
                    <div className="mb-4">
                      <h4 className="text-lg font-bold text-zinc-100 uppercase tracking-tight">{skill.name}</h4>
                      <h5 className="text-cyan-500 font-medium text-sm italic">{skill.romanUrduName}</h5>
                    </div>
                    <p className="text-zinc-500 text-sm flex-grow line-clamp-3 mb-6 group-hover:text-zinc-400">
                      {skill.description}
                    </p>
                    <div className="flex items-center text-xs font-bold uppercase tracking-widest text-zinc-600 group-hover:text-cyan-500 transition-colors">
                      Select Mastery
                      <ChevronRight className="ml-1 w-3 h-3 text-cyan-500" />
                    </div>
                  </motion.button>
                ))}
              </motion.div>
            )}

            <button 
              onClick={() => setView('aiModeChoice')}
              className="mt-12 flex items-center text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </button>
          </motion.div>
        )}

        {view === 'subChoice' && (
          <motion.div
            key="subChoice"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            className="flex flex-col items-center justify-center min-h-screen px-6 space-y-12 max-w-lg mx-auto"
          >
            <div className="text-center space-y-4">
              <div className={`inline-flex p-3 rounded-xl bg-zinc-900 border border-zinc-800 mb-2`}>
                {selection === 'AI' ? <Cpu className="w-6 h-6 text-cyan-500" /> : <Briefcase className="w-6 h-6 text-amber-500" />}
              </div>
              <h2 className="text-3xl font-bold tracking-tight">
                {selection === 'AI' ? 'Specify Your AI Skill' : 'Starting Capital (PKR)'}
              </h2>
              <p className="text-zinc-500 italic">
                {selection === 'AI' 
                  ? 'E.g., Prompt Engineering, Video Generation, AI Automation...' 
                  : 'E.g., 50,000 (Saber) 500,000 (Ziyada)...'}
              </p>
            </div>

            <div className="w-full space-y-4">
              <input 
                id="context-input"
                autoFocus
                type="text"
                placeholder={selection === 'AI' ? "What is your skill?" : "Enter budget in PKR"}
                value={contextInput}
                onChange={(e) => setContextInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleNextStep()}
                className="w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl px-6 py-4 text-lg focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/20 transition-all placeholder:text-zinc-700 font-mono"
              />
              
              <motion.button
                id="generate-btn"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleNextStep}
                disabled={!contextInput.trim()}
                className="w-full py-4 bg-amber-500 hover:bg-amber-400 disabled:bg-zinc-800 disabled:text-zinc-600 text-zinc-950 font-bold rounded-2xl transition-all shadow-lg shadow-amber-500/10 flex items-center justify-center space-x-2"
              >
                <span>{selection === 'AI' ? 'Generate Roadmap' : 'Next Step'}</span>
                <ArrowRight className="w-5 h-5" />
              </motion.button>
            </div>

            <button 
              onClick={() => selection === 'AI' ? setView('aiModeChoice') : setView('choice')}
              className="flex items-center text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Go Back
            </button>
          </motion.div>
        )}

        {view === 'businessType' && (
          <motion.div
            key="businessType"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            className="flex flex-col items-center justify-center min-h-screen px-6 space-y-12"
          >
            <div className="text-center space-y-4">
              <h2 className="text-3xl font-bold tracking-tight">Strategy Model</h2>
              <p className="text-zinc-500">Budget: PKR {contextInput} — Select your operational foundation</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
              <ChoiceCard 
                id="local-choice"
                title="Local Physical"
                description="Real estate, retail chains, or infrastructure. Dominating high-value physical territories."
                icon={<Briefcase className="w-8 h-8 text-amber-500" />}
                color="amber"
                onClick={() => handleBusinessTypeChoice('Local Physical')}
              />
              <ChoiceCard 
                id="ecommerce-choice"
                title="Online E-commerce"
                description="Global marketplaces, digital logistics, or D2C empires. Boundaryless scaling."
                icon={<TrendingUp className="w-8 h-8 text-cyan-500" />}
                color="cyan"
                onClick={() => handleBusinessTypeChoice('Online Ecommerce')}
              />
            </div>

            <button 
              onClick={() => setView('subChoice')}
              className="flex items-center text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Adjust Budget
            </button>
          </motion.div>
        )}

        {view === 'recommendations' && (
          <motion.div
            key="recommendations"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="max-w-6xl mx-auto py-20 px-6 min-h-screen flex flex-col items-center"
          >
            <div className="text-center mb-16 space-y-4">
              <h1 className="text-4xl font-bold">10 Best Ventures for You</h1>
              <p className="text-zinc-500">Selected based on your PKR {contextInput} budget and {businessType} preference.</p>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-32 space-y-6">
                <Loader2 className="w-12 h-12 text-amber-500 animate-spin" />
                <p className="text-zinc-500 font-medium">Analyzing market gaps for your budget...</p>
              </div>
            ) : (
              <motion.div 
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full"
                variants={{
                  show: { transition: { staggerChildren: 0.05 } }
                }}
                initial="hidden"
                animate="show"
              >
                {businessIdeas.map((idea, idx) => (
                  <motion.button
                    key={idx}
                    variants={{
                      hidden: { opacity: 0, y: 10 },
                      show: { opacity: 1, y: 0 }
                    }}
                    whileHover={{ y: -5, borderColor: 'rgba(245, 158, 11, 0.5)' }}
                    onClick={() => handleSelectBusiness(idea)}
                    className="flex flex-col text-left p-6 bg-zinc-900/40 border border-zinc-800 rounded-2xl hover:bg-zinc-900 transition-all group"
                  >
                    <div className="mb-4">
                      <h4 className="text-lg font-bold text-zinc-100 uppercase tracking-tight">{idea.englishName}</h4>
                      <h5 className="text-amber-500 font-medium text-sm italic">{idea.romanUrduName}</h5>
                    </div>
                    <p className="text-zinc-500 text-sm flex-grow line-clamp-3 mb-6 group-hover:text-zinc-400">
                      {idea.description}
                    </p>
                    <div className="flex items-center text-xs font-bold uppercase tracking-widest text-zinc-600 group-hover:text-amber-500 transition-colors">
                      Select Venture
                      <ChevronRight className="ml-1 w-3 h-3 text-amber-500" />
                    </div>
                  </motion.button>
                ))}
              </motion.div>
            )}

            <button 
              onClick={() => setView('businessType')}
              className="mt-12 flex items-center text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to types
            </button>
          </motion.div>
        )}

        {view === 'roadmap' && (
          <motion.div
            key="roadmap"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="max-w-6xl mx-auto py-20 px-6 min-h-screen"
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
              <div className="space-y-4">
                <div className="flex items-center space-x-3 text-zinc-500 text-sm font-medium uppercase tracking-widest">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Strategic Execution Blueprint</span>
                </div>
                <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
                  {selection}: {selectedIdea || contextInput}
                </h1>
                <p className="text-zinc-500 font-medium">Path to <span className="text-amber-500">Billionaire Status</span></p>
              </div>
              <button 
                onClick={reset}
                className="flex items-center text-zinc-500 hover:text-zinc-300 transition-colors text-sm font-medium uppercase tracking-widest border border-zinc-800 px-4 py-2 rounded-lg"
              >
                Reset Strategy
              </button>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-32 space-y-6">
                <Loader2 className="w-12 h-12 text-amber-500 animate-spin" />
                <p className="text-zinc-500 font-medium animate-pulse text-center">
                  Synthesizing market dynamics...<br/>
                  <span className="text-xs uppercase mt-2 block opacity-50">Mapping exponential growth curves</span>
                </p>
              </div>
            ) : roadmap && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                <div className="lg:col-span-2 space-y-12">
                  <section className="pt-12 border-t border-zinc-900">
                    <div className="flex items-center space-x-3 mb-8">
                      <div className="p-2 rounded-lg bg-red-500/10 text-red-500">
                        <ListChecks className="w-6 h-6" />
                      </div>
                      <h2 className="text-2xl font-bold tracking-tight uppercase tracking-widest">Week {roadmap.weekNumber}: Daily Execution</h2>
                    </div>
                    
                    <div className="grid gap-4">
                      {roadmap.dailySchedule.map((day) => {
                        const isSuccess = completedTasks.includes(day.day);
                        const isFail = failedTasks.includes(day.day);
                        return (
                          <motion.div
                            key={day.day}
                            onClick={() => toggleTaskSuccess(day.day)}
                            className={`flex items-center p-5 rounded-2xl border transition-all cursor-pointer ${
                              isSuccess 
                              ? 'bg-emerald-500/10 border-emerald-500/40 opacity-100' 
                              : isFail 
                              ? 'bg-rose-500/10 border-rose-500/40 opacity-100'
                              : 'bg-zinc-900/30 border-zinc-800 opacity-70 hover:opacity-100 hover:bg-zinc-900/50'
                            }`}
                          >
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-6 font-bold flex-shrink-0 transition-colors ${
                               isSuccess ? 'bg-emerald-500 text-zinc-950' : isFail ? 'bg-rose-500 text-zinc-950' : 'bg-zinc-800 text-zinc-500'
                            }`}>
                              {isSuccess ? <Check className="w-5 h-5" /> : isFail ? <X className="w-5 h-5" /> : day.day}
                            </div>
                            <div>
                              <div className="flex items-center space-x-2 mb-1">
                                <span className="text-[10px] uppercase tracking-widest font-black text-zinc-500">Day {day.day}</span>
                                {isSuccess && <span className="text-[10px] bg-emerald-500/20 text-emerald-500 px-1.5 py-0.5 rounded font-bold uppercase">Success</span>}
                                {isFail && <span className="text-[10px] bg-rose-500/20 text-rose-500 px-1.5 py-0.5 rounded font-bold uppercase">Missed</span>}
                              </div>
                              <p className={`font-medium ${isSuccess ? 'text-emerald-50' : isFail ? 'text-rose-50' : 'text-zinc-400'}`}>
                                {day.task}
                              </p>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>

                    {roadmap.weeklyProject && roadmap.weeklyProject.title && (
                      <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        className="mt-12 p-8 rounded-3xl bg-gradient-to-br from-amber-500/10 to-orange-500/5 border border-amber-500/20 relative overflow-hidden group"
                      >
                        <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform">
                          <Cpu className="w-24 h-24" />
                        </div>
                        <div className="flex items-center space-x-2 text-amber-500 mb-4 font-black uppercase tracking-[0.2em] text-xs">
                          <Sparkles className="w-4 h-4" />
                          <span>Active Weekly Project</span>
                        </div>
                        <h3 className="text-2xl font-black mb-3">{roadmap.weeklyProject.title}</h3>
                        <p className="text-zinc-400 mb-6 leading-relaxed max-w-2xl">{roadmap.weeklyProject.description}</p>
                        
                        <div className="bg-zinc-950/50 p-6 rounded-2xl border border-zinc-800">
                          <span className="text-[10px] uppercase tracking-widest font-bold text-zinc-600 block mb-3">Execution Instruction (Urdu)</span>
                          <p className="text-amber-50 font-medium italic">
                            "{roadmap.weeklyProject.romanUrduTask}"
                          </p>
                        </div>
                      </motion.div>
                    )}

                    {roadmap.suggestedProjects && roadmap.suggestedProjects.length > 0 && (
                      <div className="mt-24 space-y-8">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-500">
                            <TrendingUp className="w-6 h-6" />
                          </div>
                          <h2 className="text-2xl font-bold tracking-tight uppercase tracking-widest">Next-Level Projects (Post-Week 1)</h2>
                        </div>
                        <div className="grid gap-6">
                          {roadmap.suggestedProjects.map((project, idx) => (
                            <motion.div 
                              key={idx}
                              initial={{ opacity: 0, x: -20 }}
                              whileInView={{ opacity: 1, x: 0 }}
                              transition={{ delay: idx * 0.1 }}
                              className="p-6 bg-zinc-900/30 border border-zinc-800 rounded-2xl hover:border-cyan-500/30 transition-all group"
                            >
                              <div className="flex justify-between items-start mb-4">
                                <div>
                                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-cyan-500 mb-1 block">Accelerator Project {idx + 1}</span>
                                  <h4 className="text-xl font-bold">{project.title}</h4>
                                </div>
                                <div className="p-2 rounded-lg bg-zinc-800 text-zinc-500 group-hover:text-cyan-500 transition-colors">
                                  <ArrowRight className="w-4 h-4" />
                                </div>
                              </div>
                              <p className="text-zinc-500 text-sm mb-4 leading-relaxed">{project.description}</p>
                              <div className="text-xs text-zinc-400 italic bg-zinc-900/50 p-3 rounded-lg border border-zinc-800/50">
                                <span className="font-bold text-cyan-500/50 mr-2">Action:</span>
                                {project.romanUrduTask}
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    )}

                    {(completedTasks.length + failedTasks.length >= 7) && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-12 p-8 rounded-3xl bg-zinc-900 border border-amber-500/20 flex flex-col items-center text-center space-y-6"
                      >
                        <div className="p-3 rounded-full bg-amber-500/10 text-amber-500">
                          <Crown className="w-8 h-8" />
                        </div>
                        <div className="space-y-2">
                          <h3 className="text-2xl font-bold">Week {roadmap.weekNumber} Concluded</h3>
                          <p className="text-zinc-500 max-w-md">Your performance has been measured. Ready for the next phase of empire building?</p>
                        </div>
                        <button
                          onClick={() => handleGenerate(undefined, true)}
                          disabled={loading}
                          className="flex items-center px-8 py-4 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold rounded-2xl transition-all shadow-xl shadow-amber-500/20 disabled:bg-zinc-800 disabled:text-zinc-600"
                        >
                          {loading ? (
                            <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                          ) : (
                            <TrendingUp className="w-5 h-5 mr-2" />
                          )}
                          Stratergy for Week {roadmap.weekNumber + 1}
                        </button>
                      </motion.div>
                    )}
                  </section>

                  <section className="pt-12 border-t border-zinc-900">
                    <div className="flex items-center space-x-3 mb-8">
                      <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-500">
                        <Calendar className="w-6 h-6" />
                      </div>
                      <h2 className="text-2xl font-bold tracking-tight uppercase tracking-widest">30-Day Trajectory (Week-to-Week)</h2>
                    </div>
                    <div className="grid grid-cols-1 gap-4">
                      {roadmap.monthOverview.map((item, idx) => (
                        <div 
                          key={idx} 
                          onClick={() => toggleWeekSuccess(String(item.period))}
                          className={`p-6 border rounded-2xl transition-all cursor-pointer ${
                            completedWeeks.includes(String(item.period))
                            ? 'bg-indigo-500/10 border-indigo-500/40 opacity-100'
                            : 'bg-zinc-900/40 border-zinc-800 opacity-60 hover:opacity-100'
                          }`}
                        >
                          <div className="flex justify-between items-start mb-2">
                            <span className="text-[10px] font-black uppercase tracking-widest text-indigo-500">{item.period}</span>
                            {completedWeeks.includes(String(item.period)) && <Check className="w-4 h-4 text-indigo-500" />}
                          </div>
                          <h4 className="text-lg font-bold text-zinc-100 mb-2">{item.goal}</h4>
                          <p className="text-sm text-zinc-500 leading-relaxed italic">{item.explanation}</p>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="pt-24 border-t border-zinc-900">
                    <div className="flex items-center space-x-3 mb-8">
                      <div className="p-2 rounded-lg bg-pink-500/10 text-pink-500">
                        <Sparkles className="w-6 h-6" />
                      </div>
                      <h2 className="text-2xl font-bold tracking-tight uppercase tracking-widest">12-Month Scale-up Plan</h2>
                    </div>
                    <div className="grid grid-cols-1 gap-4">
                      {roadmap.yearOverview.map((item, idx) => (
                        <div 
                          key={idx} 
                          onClick={() => toggleMonthSuccess(String(item.period))}
                          className={`p-6 border rounded-2xl transition-all cursor-pointer ${
                            completedMonths.includes(String(item.period))
                            ? 'bg-pink-500/10 border-pink-500/40 opacity-100'
                            : 'bg-zinc-900/30 border-zinc-800 opacity-50 hover:opacity-100'
                          }`}
                        >
                          <div className="flex justify-between items-start mb-2">
                            <span className="text-[10px] font-black uppercase tracking-widest text-pink-400">{item.period}</span>
                            {completedMonths.includes(String(item.period)) && <Check className="w-4 h-4 text-pink-400" />}
                          </div>
                          <h4 className="text-lg font-bold text-zinc-100 mb-2">{item.goal}</h4>
                          <p className="text-sm text-zinc-500 leading-relaxed italic">{item.explanation}</p>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="pt-24 border-t border-zinc-900">
                    <div className="flex items-center space-x-3 mb-8">
                      <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500">
                        <ListChecks className="w-6 h-6" />
                      </div>
                      <h2 className="text-2xl font-bold tracking-tight uppercase tracking-widest">Growth Milestones (Yearly)</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {roadmap.yearlyGoals.map((goal, idx) => (
                        <div key={idx} className="p-6 bg-zinc-900/50 border border-zinc-800 rounded-2xl space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold uppercase tracking-widest text-amber-500">Year {goal.year}</span>
                            <div className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-zinc-800 text-zinc-400">Target</div>
                          </div>
                          <h4 className="text-lg font-bold leading-snug">{goal.goal}</h4>
                          <p className="text-sm text-zinc-500">{goal.milestone}</p>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="pt-24 border-t border-zinc-900">
                    <div className="flex items-center space-x-3 mb-8">
                      <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-500">
                        <TrendingUp className="w-6 h-6" />
                      </div>
                      <h2 className="text-2xl font-bold tracking-tight uppercase tracking-widest">The Billion-Dollar Staging</h2>
                    </div>
                    <div className="grid gap-6">
                      {roadmap.steps.map((step, idx) => (
                        <RoadmapStepCard key={idx} step={step} index={idx} />
                      ))}
                    </div>
                  </section>
                </div>

                <div className="space-y-8">
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-amber-500/5 border border-amber-500/10 p-8 rounded-3xl sticky top-8"
                  >
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center space-x-2 text-amber-500 font-bold uppercase tracking-widest text-sm">
                        <Calendar className="w-4 h-4" />
                        <span>Execution Dashboard</span>
                      </div>
                      <div className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-500 text-[10px] font-black uppercase">
                        Month {Math.ceil(roadmap.weekNumber / 4)}
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div>
                        <span className="text-[10px] uppercase tracking-widest font-black text-zinc-600 block mb-2">Current Week Target</span>
                        <h3 className="text-xl font-bold leading-tight">"{roadmap.weeklyGoal}"</h3>
                      </div>
                      
                      <div className="pt-6 border-t border-zinc-800">
                        <div className="flex justify-between items-end mb-2">
                          <span className="text-xs uppercase tracking-widest font-bold text-zinc-600">Weekly Progress</span>
                          <span className="text-amber-500 font-bold">Day {completedTasks.length + failedTasks.length}/7</span>
                        </div>
                        <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden flex">
                          {Array.from({ length: 7 }).map((_, i) => {
                            const day = i + 1;
                            const isSuccess = completedTasks.includes(day);
                            const isFail = failedTasks.includes(day);
                            return (
                              <div 
                                key={i} 
                                className={`flex-1 h-full border-r border-zinc-950/20 last:border-0 ${
                                  isSuccess ? 'bg-emerald-500' : isFail ? 'bg-rose-500' : 'bg-zinc-800'
                                }`} 
                              />
                            );
                          })}
                        </div>
                        
                        <div className="mt-6 flex items-center justify-between text-[10px] font-bold uppercase tracking-tighter">
                          <div className="flex items-center text-emerald-500"><Check className="w-3 h-3 mr-1"/> {completedTasks.length} Done</div>
                          <div className="flex items-center text-rose-500"><X className="w-3 h-3 mr-1"/> {failedTasks.length} Missed</div>
                          <div className="flex items-center text-zinc-600">{7 - (completedTasks.length + failedTasks.length)} Left</div>
                        </div>

                        <p className="text-[10px] text-zinc-600 mt-6 leading-normal italic">
                          "Billionaires are made in the hours others waste. Every 'Missed' day is a delay in your legacy."
                        </p>
                      </div>
                    </div>
                  </motion.div>

                  <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-2xl">
                    <h3 className="text-xs uppercase tracking-widest font-bold text-zinc-500 mb-4 px-2">Market Sentiment</h3>
                    <p className="text-zinc-400 text-sm leading-relaxed px-2">
                      {roadmap.overview}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ChoiceCard({ id, title, description, icon, color, onClick }: { 
  id: string,
  title: string, 
  description: string, 
  icon: React.ReactNode, 
  color: 'cyan' | 'amber',
  onClick: () => void 
}) {
  const borderColors = {
    cyan: 'hover:border-cyan-500/50',
    amber: 'hover:border-amber-500/50'
  };

  const iconBorderColors = {
    cyan: 'group-hover:border-cyan-500/50',
    amber: 'group-hover:border-amber-500/50'
  };

  const textColors = {
    cyan: 'text-cyan-500',
    amber: 'text-amber-500'
  };

  return (
    <motion.button
      id={id}
      whileHover={{ y: -8 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`relative group bg-zinc-900/40 border border-zinc-800 p-8 rounded-3xl text-left transition-all hover:bg-zinc-900/60 ${borderColors[color]}`}
    >
      <div className={`p-4 rounded-2xl bg-zinc-950 border border-zinc-800 mb-6 w-fit ${iconBorderColors[color]} transition-colors`}>
        {icon}
      </div>
      <h3 className="text-2xl font-bold mb-3">{title}</h3>
      <p className="text-zinc-500 leading-relaxed group-hover:text-zinc-400 transition-colors">{description}</p>
      <div className="mt-8 flex items-center text-sm font-semibold uppercase tracking-widest text-zinc-400 group-hover:text-zinc-50 transition-colors">
        Infiltrate Sector
        <ChevronRight className={`ml-2 w-4 h-4 ${textColors[color]}`} />
      </div>
    </motion.button>
  );
}

function RoadmapStepCard({ step, index }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 }}
      className="group relative flex gap-6 p-8 rounded-3xl bg-zinc-900/30 border border-zinc-800/50 hover:bg-zinc-900/50 hover:border-zinc-700 transition-all"
    >
      <div className="flex-shrink-0 flex flex-col items-center">
        <div className="w-12 h-12 rounded-full border border-zinc-700 bg-zinc-950 flex items-center justify-center font-bold text-lg text-amber-500">
          0{index + 1}
        </div>
        {index < 5 && <div className="w-[1px] h-full bg-zinc-800 my-4" />}
      </div>
      
      <div className="space-y-4">
        <h3 className="text-2xl font-bold tracking-tight group-hover:text-amber-500 transition-colors">{step.title}</h3>
        <p className="text-zinc-400 leading-relaxed max-w-2xl">{step.description}</p>
        <div className="flex items-start bg-zinc-950/50 border border-zinc-800 p-4 rounded-xl">
          <div className="p-1 rounded-md bg-amber-500/10 text-amber-500 mr-3 mt-1">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <span className="text-xs uppercase tracking-widest font-bold text-zinc-600 block mb-1">Critical Vector</span>
            <p className="text-zinc-300 text-sm font-medium">{step.keyAction}</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
