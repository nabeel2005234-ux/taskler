import React, { useState, useEffect } from 'react';
import { X, Sparkles, Dumbbell, GraduationCap, Briefcase, Code, Brain, ChevronRight, AlertCircle, Clock, Calendar, Zap, ChefHat } from 'lucide-react';
import type { CreateGoalInput } from '../api';
import type { GoalCategory, GoalPacing } from '../types';

interface GoalWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateGoalInput) => Promise<void>;
  initialData?: Partial<CreateGoalInput> | null;
}

const TEMPLATES = [
  {
    category: 'culinary',
    title: '100 Recipes in 100 Days: International Chef Challenge',
    target: 'Master 100 globally recognized restaurant dishes across French, Italian, Japanese, Indian, Mexican, Spanish & Thai cuisines',
    baseline: 'Home cook wanting Michelin-grade technique, Escoffier mother sauces & knife mastery',
    weeks: 15,
    mins: 60,
    pacing: 'balanced',
    constraints: 'Daily 1-dish kitchen lab with structured mise en place and restaurant plating'
  },
  {
    category: 'fitness',
    title: 'Lose 10kg & Build Core Stamina',
    target: 'Reach 72kg with 16% body fat, 8k daily steps, and 3x weekly strength',
    baseline: 'Currently 82kg, sedentary office job, elevated stress, low endurance',
    weeks: 12,
    mins: 45,
    pacing: 'balanced',
    constraints: 'Long seated hours, mild lower back stiffness, cravings in evenings'
  },
  {
    category: 'exam',
    title: 'Crack High-Stakes Competitive Exam',
    target: 'Score in 98th percentile, complete 10 full-length mock papers with 85%+ accuracy',
    baseline: 'Scoring 55% on preliminary diagnostic, weak in quantitative reasoning & time management',
    weeks: 16,
    mins: 90,
    pacing: 'balanced',
    constraints: 'Working 9-5 full-time, can dedicate 1.5h early morning and 4h on weekends'
  },
  {
    category: 'career',
    title: 'Land Senior Full-Stack Engineer Role',
    target: 'Receive 2+ competitive senior offers ($140k+), pass live coding & system design loops',
    baseline: 'Mid-level developer, rusty on distributed systems & LeetCode medium algorithms',
    weeks: 10,
    mins: 60,
    pacing: 'balanced',
    constraints: 'Parenting duties in evening; best focus window is 6:00 AM - 7:30 AM'
  },
  {
    category: 'skills',
    title: 'Master Conversational Spanish (B1 Level)',
    target: 'Hold a fluent 30-minute conversation with native speaker without translating in head',
    baseline: 'Know basic greeting vocabulary from high school, zero speaking confidence',
    weeks: 12,
    mins: 30,
    pacing: 'gentle',
    constraints: 'Get easily intimidated when practicing speech out loud'
  }
];

export const GoalWizardModal: React.FC<GoalWizardModalProps> = ({ isOpen, onClose, onSubmit, initialData }) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<GoalCategory>('fitness');
  const [targetOutcome, setTargetOutcome] = useState('');
  const [baseline, setBaseline] = useState('');
  const [durationWeeks, setDurationWeeks] = useState(12);
  const [dailyTimeMinutes, setDailyTimeMinutes] = useState(45);
  const [pacing, setPacing] = useState<GoalPacing>('balanced');
  const [constraints, setConstraints] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        if (initialData.title) setTitle(initialData.title);
        if (initialData.category) setCategory(initialData.category as GoalCategory);
        if (initialData.target_outcome) setTargetOutcome(initialData.target_outcome);
        if (initialData.baseline !== undefined) setBaseline(initialData.baseline);
        if (initialData.duration_weeks) setDurationWeeks(initialData.duration_weeks);
        if (initialData.daily_time_minutes) setDailyTimeMinutes(initialData.daily_time_minutes);
        if (initialData.pacing) setPacing(initialData.pacing as GoalPacing);
        if (initialData.constraints !== undefined) setConstraints(initialData.constraints);
        setStep(2);
      } else {
        setStep(1);
      }
    }
  }, [isOpen, initialData]);

  // AI loading step simulator
  const [aiStepIndex, setAiStepIndex] = useState(0);
  const aiSteps = [
    'Deconstructing target outcome & baseline gap...',
    'Architecting strategic progression phases...',
    'Formulating weekly milestone checkpoints...',
    'Breaking down daily actions into minute friction-free steps...',
    'Calibrating keystone habit anchors and psychological pacing...',
    'Finalizing personalized Taskler roadmap...'
  ];

  if (!isOpen) return null;

  const handleApplyTemplate = (tmpl: typeof TEMPLATES[0]) => {
    setTitle(tmpl.title);
    setCategory(tmpl.category as GoalCategory);
    setTargetOutcome(tmpl.target);
    setBaseline(tmpl.baseline);
    setDurationWeeks(tmpl.weeks);
    setDailyTimeMinutes(tmpl.mins);
    setPacing(tmpl.pacing as GoalPacing);
    setConstraints(tmpl.constraints);
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !targetOutcome.trim()) {
      setError('Please provide both a goal title and target outcome.');
      return;
    }

    setError(null);
    setLoading(true);

    const stepInterval = setInterval(() => {
      setAiStepIndex((prev) => (prev < aiSteps.length - 1 ? prev + 1 : prev));
    }, 900);

    try {
      await onSubmit({
        title,
        category,
        target_outcome: targetOutcome,
        baseline,
        duration_weeks: durationWeeks,
        daily_time_minutes: dailyTimeMinutes,
        pacing,
        constraints
      });
      clearInterval(stepInterval);
      setLoading(false);
      onClose();
    } catch (err: any) {
      clearInterval(stepInterval);
      setLoading(false);
      setError(err.message || 'Failed to generate goal roadmap.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-[#0c1322]/95 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.8)] overflow-hidden my-8">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4 bg-white/[0.02]">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-semibold text-lg text-white">Taskler AI Goal Architect</h2>
              <p className="text-xs text-gray-400">Deep-dive goal intake & minute roadmap synthesis</p>
            </div>
          </div>
          {!loading && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-all"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* AI Loading Screen */}
        {loading ? (
          <div className="p-12 text-center flex flex-col items-center justify-center space-y-6">
            <div className="relative">
              <div className="h-20 w-20 rounded-2xl bg-gradient-to-tr from-indigo-500 via-purple-600 to-pink-500 animate-spin p-1 flex items-center justify-center shadow-xl shadow-indigo-500/30">
                <div className="h-full w-full bg-[#0c1322] rounded-xl flex items-center justify-center">
                  <Brain className="h-9 w-9 text-indigo-400 animate-pulse" />
                </div>
              </div>
            </div>
            <div className="space-y-2 max-w-md">
              <h3 className="text-lg font-bold text-white tracking-wide">Synthesizing Dedicated Roadmap...</h3>
              <p className="text-sm text-indigo-300 font-medium transition-all duration-300">
                {aiSteps[aiStepIndex]}
              </p>
              <p className="text-xs text-gray-400">
                AI is structuring strategic phases, weekly benchmarks, and low-friction daily micro-steps.
              </p>
            </div>
            <div className="w-full max-w-sm bg-white/5 h-2 rounded-full overflow-hidden border border-white/10">
              <div
                className="bg-gradient-to-r from-indigo-500 to-purple-600 h-full rounded-full transition-all duration-700"
                style={{ width: `${Math.min(100, ((aiStepIndex + 1) / aiSteps.length) * 100)}%` }}
              />
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {error && (
              <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Quick Templates Bar */}
            {step === 1 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Quick-Start Blueprints
                  </span>
                  <span className="text-xs text-indigo-400">Click to autofill</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {TEMPLATES.map((tmpl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleApplyTemplate(tmpl)}
                      className="p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 hover:border-indigo-500/50 text-left transition-all group"
                    >
                      <div className="flex items-center gap-2 font-medium text-sm text-white group-hover:text-indigo-300">
                        {tmpl.category === 'culinary' && <ChefHat className="h-4 w-4 text-amber-400" />}
                        {tmpl.category === 'fitness' && <Dumbbell className="h-4 w-4 text-emerald-400" />}
                        {tmpl.category === 'exam' && <GraduationCap className="h-4 w-4 text-amber-400" />}
                        {tmpl.category === 'career' && <Briefcase className="h-4 w-4 text-blue-400" />}
                        {tmpl.category === 'skills' && <Code className="h-4 w-4 text-purple-400" />}
                        <span>{tmpl.title}</span>
                      </div>
                      <p className="text-xs text-gray-400 mt-1 line-clamp-1">{tmpl.target}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 1: Goal Core & Domain */}
            {step === 1 && (
              <div className="space-y-4 pt-2">
                <div>
                  <label className="block text-sm font-medium text-gray-200 mb-1.5">
                    What is your ambitious goal? <span className="text-indigo-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Lose 10kg weight, Crack UPSC Exam, Land a React Dev Job"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#07090e]/80 border border-white/10 focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/30 text-white placeholder-gray-500 text-sm focus:outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-200 mb-2">
                    Select Domain / Category
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-7 gap-2">
                    {[
                      { id: 'culinary', label: 'Chef / Food', icon: ChefHat, color: 'text-amber-400' },
                      { id: 'fitness', label: 'Fitness', icon: Dumbbell, color: 'text-emerald-400' },
                      { id: 'exam', label: 'Exam', icon: GraduationCap, color: 'text-amber-400' },
                      { id: 'career', label: 'Career', icon: Briefcase, color: 'text-blue-400' },
                      { id: 'skills', label: 'Skills', icon: Code, color: 'text-purple-400' },
                      { id: 'finance', label: 'Finance', icon: Zap, color: 'text-yellow-400' },
                      { id: 'other', label: 'Other', icon: Brain, color: 'text-indigo-400' },
                    ].map((cat) => {
                      const Icon = cat.icon;
                      const isSelected = category === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setCategory(cat.id as GoalCategory)}
                          className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all ${
                            isSelected
                              ? 'bg-indigo-600/25 border-indigo-500 text-white shadow-lg shadow-indigo-500/10'
                              : 'bg-white/[0.03] border-white/10 text-gray-400 hover:text-white hover:bg-white/[0.07] hover:border-white/20'
                          }`}
                        >
                          <Icon className={`h-5 w-5 ${cat.color}`} />
                          <span className="text-xs font-medium">{cat.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      if (!title.trim()) {
                        setError('Please enter a goal title.');
                        return;
                      }
                      setError(null);
                      setStep(2);
                    }}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white text-sm font-medium transition-all shadow-lg shadow-indigo-500/25"
                  >
                    <span>Next: Metrics & Baseline</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Target & Starting Baseline */}
            {step === 2 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-200 mb-1.5">
                    Concrete Target Outcome (Measurable Definition of Done) <span className="text-indigo-400">*</span>
                  </label>
                  <textarea
                    required
                    rows={2}
                    placeholder="e.g. Weigh 72kg, 15% body fat, 8k daily steps. Or: Score 90%+ on exam. Or: Signed offer letter as Senior Software Engineer."
                    value={targetOutcome}
                    onChange={(e) => setTargetOutcome(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#07090e]/80 border border-white/10 focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/30 text-white placeholder-gray-500 text-sm focus:outline-none transition-all"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    The clearer and more quantifiable your target, the sharper the AI's roadmap will be.
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-200 mb-1.5">
                    Current Starting Baseline
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Currently 82kg, haven't worked out in a year. Or: Scoring 45% in practice tests. Or: 0 coding interviews done so far."
                    value={baseline}
                    onChange={(e) => setBaseline(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#07090e]/80 border border-white/10 focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/30 text-white placeholder-gray-500 text-sm focus:outline-none transition-all"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    Helps the AI calculate your exact skill/energy gap and pace week 1 gently.
                  </p>
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-4 py-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 text-sm font-medium transition-all"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!targetOutcome.trim()) {
                        setError('Please specify your target outcome.');
                        return;
                      }
                      setError(null);
                      setStep(3);
                    }}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white text-sm font-medium transition-all shadow-lg shadow-indigo-500/25"
                  >
                    <span>Next: Pacing & Constraints</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Commitment, Pacing & Roadblocks */}
            {step === 3 && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Timeline */}
                  <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
                    <label className="block text-sm font-medium text-gray-200 mb-1.5 flex items-center gap-1.5">
                      <Calendar className="h-4 w-4 text-indigo-400" />
                      <span>Duration (Weeks)</span>
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min={4}
                        max={24}
                        step={1}
                        value={durationWeeks}
                        onChange={(e) => setDurationWeeks(parseInt(e.target.value, 10))}
                        className="w-full accent-indigo-500 cursor-pointer"
                      />
                      <span className="font-bold text-sm text-indigo-300 w-16 text-right">
                        {durationWeeks} wks
                      </span>
                    </div>
                  </div>

                  {/* Daily Time */}
                  <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
                    <label className="block text-sm font-medium text-gray-200 mb-1.5 flex items-center gap-1.5">
                      <Clock className="h-4 w-4 text-purple-400" />
                      <span>Daily Focus Time</span>
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min={15}
                        max={180}
                        step={15}
                        value={dailyTimeMinutes}
                        onChange={(e) => setDailyTimeMinutes(parseInt(e.target.value, 10))}
                        className="w-full accent-purple-500 cursor-pointer"
                      />
                      <span className="font-bold text-sm text-purple-300 w-16 text-right">
                        {dailyTimeMinutes}m/day
                      </span>
                    </div>
                  </div>
                </div>

                {/* Pacing */}
                <div>
                  <label className="block text-sm font-medium text-gray-200 mb-2">
                    Pacing Strategy
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'gentle', title: 'Gentle / Sustainable', desc: 'Burnout-proof, habit-first' },
                      { id: 'balanced', title: 'Balanced (Recommended)', desc: 'Steady, optimal progress' },
                      { id: 'aggressive', title: 'Aggressive Sprint', desc: 'High intensity, strict daily cadence' },
                    ].map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPacing(p.id as GoalPacing)}
                        className={`p-2.5 rounded-xl border text-left transition-all ${
                          pacing === p.id
                            ? 'bg-purple-600/25 border-purple-500/60 shadow-lg shadow-purple-600/10 text-white'
                            : 'bg-white/[0.03] border-white/10 text-gray-400 hover:text-white hover:bg-white/[0.06]'
                        }`}
                      >
                        <div className="font-medium text-xs">{p.title}</div>
                        <div className="text-[10px] text-gray-400 mt-0.5">{p.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Constraints */}
                <div>
                  <label className="block text-sm font-medium text-gray-200 mb-1.5">
                    Personal Constraints & Friction Points (Optional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Knee soreness (no running), working 9-6 on weekdays, travel scheduled in week 4"
                    value={constraints}
                    onChange={(e) => setConstraints(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#07090e]/80 border border-white/10 focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/30 text-white placeholder-gray-500 text-sm focus:outline-none transition-all"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    Taskler will adapt minute exercise selections or study schedules around these constraints.
                  </p>
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="px-4 py-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 text-sm font-medium transition-all"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-600 to-pink-600 hover:from-indigo-600 hover:to-purple-700 text-white text-sm font-semibold shadow-lg shadow-indigo-500/25 transition-all hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>Generate AI Roadmap</span>
                  </button>
                </div>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  );
};
