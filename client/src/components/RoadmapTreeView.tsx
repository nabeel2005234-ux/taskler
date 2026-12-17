import React, { useState, useEffect } from 'react';
import {
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  Circle,
  Clock,
  Star,
  Layers,
  Sparkles,
  ArrowDown,
  ArrowLeft,
  Calendar
} from 'lucide-react';
import type { FullGoalDetails } from '../types';
import { getGoalDomainVisuals } from '../domainVisuals';
import { ScrollReveal } from './ScrollReveal';

interface RoadmapTreeViewProps {
  goal: FullGoalDetails;
  onUpdateTask: (taskId: string, status: 'pending' | 'completed' | 'skipped') => Promise<void>;
  onBackHome?: () => void;
  onStartToday?: () => void;
}

const PHASE_IMAGES_BY_KEY: Record<
  'culinary' | 'focus' | 'wealth' | 'language' | 'confidence' | 'fitness' | 'wellness' | 'studies' | 'trading' | 'tech',
  string[]
> = {
  culinary: ['/images/culinary.jpg', '/images/studies.jpg', '/images/wellness.jpg', '/images/tech.jpg'],
  focus: ['/images/focus-detox.jpg', '/images/wellness.jpg', '/images/tech.jpg'],
  wealth: ['/images/wealth-freedom.jpg', '/images/trading.jpg', '/images/studies.jpg'],
  language: ['/images/language-global.jpg', '/images/confidence-stage.jpg', '/images/studies.jpg'],
  confidence: ['/images/confidence-stage.jpg', '/images/language-global.jpg', '/images/tech.jpg'],
  fitness: ['/images/fitness.jpg', '/images/wellness.jpg', '/images/culinary.jpg'],
  wellness: ['/images/wellness.jpg', '/images/fitness.jpg', '/images/studies.jpg'],
  studies: ['/images/studies.jpg', '/images/tech.jpg', '/images/focus-detox.jpg'],
  trading: ['/images/trading.jpg', '/images/wealth-freedom.jpg', '/images/tech.jpg'],
  tech: ['/images/tech.jpg', '/images/trading.jpg', '/images/focus-detox.jpg']
};

export const RoadmapTreeView: React.FC<RoadmapTreeViewProps> = ({
  goal,
  onUpdateTask,
  onBackHome,
  onStartToday
}) => {
  const [filter, setFilter] = useState<'all' | 'pending' | 'keystone'>('all');
  const [expandedPhases, setExpandedPhases] = useState<{ [id: string]: boolean }>({});
  const [expandedWeeks, setExpandedWeeks] = useState<{ [id: string]: boolean }>({});
  const [expandedTaskDetails, setExpandedTaskDetails] = useState<{ [id: string]: boolean }>({});
  const [scrollProgress, setScrollProgress] = useState(0);

  const domain = getGoalDomainVisuals(goal);
  const phasePhotos = PHASE_IMAGES_BY_KEY[domain.key];

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setScrollProgress(100);
        return;
      }
      const pct = Math.min(100, Math.max(0, Math.round((scrollTop / docHeight) * 100)));
      setScrollProgress(pct);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [goal.id]);

  const togglePhase = (phaseId: string) => {
    setExpandedPhases((prev) => ({
      ...prev,
      [phaseId]: prev[phaseId] === false ? true : false
    }));
  };

  const toggleWeek = (weekId: string) => {
    setExpandedWeeks((prev) => ({
      ...prev,
      [weekId]: prev[weekId] === false ? true : false
    }));
  };

  const toggleTaskDetail = (taskId: string) => {
    setExpandedTaskDetails((prev) => ({ ...prev, [taskId]: !prev[taskId] }));
  };

  const totalTasks = goal.tasks.length;
  const completedTasks = goal.tasks.filter((t) => t.status === 'completed').length;

  return (
    <div className="space-y-8 pb-20 animate-fadeIn">
      {/* HERO ROADMAP SHOWCASE WITH COLOURFUL GOAL-RELEVANT PHOTOGRAPHY */}
      <section className="relative rounded-[28px] overflow-hidden border border-[#E5E5E5] bg-black shadow-[0_20px_60px_rgba(0,0,0,0.14)] min-h-[360px] flex flex-col justify-end">
        <img
          src={domain.image}
          alt={domain.imageAlt}
          className="absolute inset-0 w-full h-full object-cover opacity-85 scale-[1.02]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-black/25" />

        {/* Top Action Strip Inside Hero */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 px-6 sm:px-10 pt-6">
          <div className="flex items-center gap-2">
            {onBackHome && (
              <button
                type="button"
                onClick={onBackHome}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/90 hover:bg-white text-black text-xs font-bold transition-all cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Overview</span>
              </button>
            )}
            <span className="text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-full bg-[#1428A0] text-white">
              {domain.badge}
            </span>
          </div>

          {onStartToday && (
            <button
              type="button"
              onClick={onStartToday}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white hover:bg-zinc-200 text-black text-xs font-extrabold transition-all shadow-lg cursor-pointer"
            >
              <Calendar className="h-3.5 w-3.5" />
              <span>Execute Today&apos;s Sprint</span>
            </button>
          )}
        </div>

        {/* Bottom Hero Briefing */}
        <div className="relative z-10 p-6 sm:p-10 space-y-6">
          <div className="max-w-3xl space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/80">
              Total Strategic Trajectory
            </div>
            <h1 className="text-3xl sm:text-5xl font-bold text-white tracking-tight leading-[1.08]">
              {goal.title}
            </h1>
            <p className="text-sm sm:text-base text-white/90 leading-relaxed">
              <strong className="text-white">Target Outcome:</strong> {goal.target_outcome}
            </p>
            {goal.baseline && (
              <p className="text-xs text-white/75">
                <strong className="text-white">Starting Baseline:</strong> {goal.baseline}
              </p>
            )}
          </div>

          {/* Telemetry Summary Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="rounded-2xl bg-white/95 backdrop-blur-md p-3.5 text-black">
              <div className="text-[10px] font-bold uppercase tracking-widest text-[#555555]">Phases</div>
              <div className="text-2xl font-black font-mono-telemetry mt-0.5">{goal.phases.length}</div>
            </div>
            <div className="rounded-2xl bg-white/95 backdrop-blur-md p-3.5 text-black">
              <div className="text-[10px] font-bold uppercase tracking-widest text-[#555555]">Timeline</div>
              <div className="text-2xl font-black font-mono-telemetry mt-0.5">{goal.duration_weeks} wks</div>
            </div>
            <div className="rounded-2xl bg-white/95 backdrop-blur-md p-3.5 text-black">
              <div className="text-[10px] font-bold uppercase tracking-widest text-[#555555]">Daily Focus</div>
              <div className="text-2xl font-black font-mono-telemetry mt-0.5">{goal.daily_time_minutes}m/day</div>
            </div>
            <div className="rounded-2xl bg-white/95 backdrop-blur-md p-3.5 text-black">
              <div className="text-[10px] font-bold uppercase tracking-widest text-[#555555]">Completed</div>
              <div className="text-2xl font-black text-[#1428A0] font-mono-telemetry mt-0.5">
                {completedTasks}/{totalTasks}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STICKY SCROLL TELEMETRY RAIL & FILTERS */}
      <div className="sticky top-[88px] z-40 bg-white/95 backdrop-blur-md border border-[#E5E5E5] rounded-2xl px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[0_8px_24px_rgba(0,0,0,0.06)]">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="flex items-center gap-2 shrink-0">
            <Layers className="h-4 w-4 text-[#1428A0]" />
            <span className="text-[11px] font-bold uppercase tracking-widest text-black">
              Scroll Trajectory
            </span>
          </div>
          <div className="flex-1 max-w-xs bg-[#E5E5E5] h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-[#1428A0] h-full rounded-full transition-all duration-150"
              style={{ width: `${scrollProgress}%` }}
            />
          </div>
          <span className="text-xs font-mono font-bold text-black shrink-0">{scrollProgress}%</span>
          <span className="hidden lg:inline-flex items-center gap-1 text-[11px] text-[#555555] ml-2">
            <ArrowDown className="h-3 w-3 animate-bounce" />
            Scroll to animate phases
          </span>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-1.5 bg-[#F4F4F4] border border-[#E5E5E5] rounded-full p-1 text-xs shrink-0 self-start sm:self-auto">
          <button
            onClick={() => setFilter('all')}
            className={`px-3.5 py-1 rounded-full font-bold transition-all cursor-pointer ${
              filter === 'all' ? 'bg-black text-white' : 'text-[#555555] hover:text-black'
            }`}
          >
            All ({totalTasks})
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-3.5 py-1 rounded-full font-bold transition-all cursor-pointer ${
              filter === 'pending' ? 'bg-black text-white' : 'text-[#555555] hover:text-black'
            }`}
          >
            Pending
          </button>
          <button
            onClick={() => setFilter('keystone')}
            className={`flex items-center gap-1 px-3.5 py-1 rounded-full font-bold transition-all cursor-pointer ${
              filter === 'keystone' ? 'bg-black text-white' : 'text-[#555555] hover:text-black'
            }`}
          >
            <Star className="h-3 w-3 fill-current" />
            <span>Keystones</span>
          </button>
        </div>
      </div>

      {/* Strategy Overview Banner (Scroll-Animated) */}
      {goal.description && (
        <ScrollReveal>
          <div className="p-6 rounded-[24px] bg-[#F7F7F7] border border-[#E5E5E5] text-sm text-[#333333] leading-relaxed space-y-2">
            <div className="flex items-center gap-2 font-bold text-[#1428A0] uppercase text-xs tracking-wider">
              <Sparkles className="h-4 w-4" />
              <span>AI Strategic Blueprint Summary</span>
            </div>
            <p>{goal.description}</p>
          </div>
        </ScrollReveal>
      )}

      {/* VERTICAL SCROLL-ANIMATED TIMELINE OF PHASES, IMAGES & WEEKS */}
      <div className="relative pl-4 sm:pl-8 space-y-10">
        {/* Vertical Timeline Spine */}
        <div className="absolute left-1.5 sm:left-3 top-4 bottom-4 w-0.5 bg-gradient-to-b from-[#1428A0] via-black/25 to-black/10 rounded-full" />

        {goal.phases.map((phase, pIdx) => {
          const isPhaseOpen = expandedPhases[phase.id] !== false;
          const phaseWeeks = goal.weeks.filter((w) => w.phase_id === phase.id);
          const phaseWeekIds = phaseWeeks.map((w) => w.id);
          const phaseTasks = goal.tasks.filter((t) => phaseWeekIds.includes(t.week_id));
          const phaseDone = phaseTasks.filter((t) => t.status === 'completed').length;
          const phasePhoto = phasePhotos[pIdx % phasePhotos.length];

          return (
            <ScrollReveal key={phase.id} delayMs={pIdx * 70} className="relative">
              {/* Timeline Node Marker */}
              <div className="absolute -left-[19px] sm:-left-[27px] top-8 h-4 w-4 rounded-full bg-[#1428A0] ring-4 ring-white shadow-md" />

              <div className="rounded-[24px] bg-white overflow-hidden border border-[#E5E5E5]">
                {/* Phase Visual Header with Colourful Domain Image */}
                <div
                  onClick={() => togglePhase(phase.id)}
                  className="grid grid-cols-1 lg:grid-cols-12 cursor-pointer group border-b border-[#EFEFEF]"
                >
                  {/* Visual Photo Tile */}
                  <div className="lg:col-span-4 relative h-44 lg:h-auto min-h-[160px] overflow-hidden bg-black">
                    <img
                      src={phasePhoto}
                      alt={`${phase.title} visual`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                    <div className="absolute bottom-3 left-4 flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-white text-black font-bold text-[10px] uppercase tracking-widest">
                        Phase 0{phase.phase_number}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-black/80 text-white font-mono text-[10px]">
                        {phase.duration_weeks} Weeks
                      </span>
                    </div>
                  </div>

                  {/* Phase Details */}
                  <div className="lg:col-span-8 p-6 sm:p-7 flex flex-col justify-between gap-4 bg-white group-hover:bg-[#FAFAFA] transition-colors">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1.5">
                        <h3 className="font-bold text-xl sm:text-2xl text-black tracking-tight">
                          {phase.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#555555] leading-relaxed">{phase.focus}</p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-xs font-mono font-bold text-[#1428A0] px-3 py-1 rounded-full bg-[#F4F6FA] border border-[#E2E6F0]">
                          {phaseDone}/{phaseTasks.length}
                        </span>
                        {isPhaseOpen ? (
                          <ChevronDown className="h-5 w-5 text-[#555555]" />
                        ) : (
                          <ChevronRight className="h-5 w-5 text-[#555555]" />
                        )}
                      </div>
                    </div>

                    {phase.rationale && (
                      <div className="text-xs text-[#444444] bg-[#F7F7F7] p-3.5 rounded-xl border border-[#EAEAEA]">
                        <strong className="text-black font-semibold">Why This Phase Matters: </strong>
                        {phase.rationale}
                      </div>
                    )}
                  </div>
                </div>

                {/* Phase Content (Weeks & Scroll-Animated Steps) */}
                {isPhaseOpen && (
                  <div className="p-5 sm:p-7 space-y-5 bg-[#FAFAFA]">
                    {phaseWeeks.map((week, wIdx) => {
                      const isWeekOpen = expandedWeeks[week.id] !== false;
                      const allWeekTasks = goal.tasks.filter((t) => t.week_id === week.id);
                      const filteredTasks = allWeekTasks.filter((t) => {
                        if (filter === 'pending') return t.status === 'pending';
                        if (filter === 'keystone') return t.is_keystone === 1;
                        return true;
                      });
                      const completedCount = allWeekTasks.filter((t) => t.status === 'completed').length;

                      return (
                        <ScrollReveal key={week.id} delayMs={wIdx * 40}>
                          <div className="rounded-2xl border border-[#E5E5E5] bg-white overflow-hidden">
                            {/* Week Header */}
                            <div
                              onClick={() => toggleWeek(week.id)}
                              className="flex items-center justify-between p-4 sm:p-5 hover:bg-[#F7F7F7] cursor-pointer transition-colors"
                            >
                              <div className="flex items-center gap-3">
                                {isWeekOpen ? (
                                  <ChevronDown className="h-4 w-4 text-[#555555]" />
                                ) : (
                                  <ChevronRight className="h-4 w-4 text-[#555555]" />
                                )}
                                <div>
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="font-bold text-sm sm:text-base text-black">
                                      {week.title}
                                    </span>
                                    {week.is_current === 1 && (
                                      <span className="text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full bg-[#1428A0] text-white">
                                        Active Week
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-xs text-[#555555] mt-0.5">
                                    Milestone: {week.target_milestone}
                                  </p>
                                </div>
                              </div>

                              <span className="text-xs font-mono text-[#555555] font-bold shrink-0">
                                {completedCount}/{allWeekTasks.length} tasks
                              </span>
                            </div>

                            {/* Week Tasks */}
                            {isWeekOpen && (
                              <div className="p-4 sm:p-5 pt-0 space-y-3 border-t border-[#EFEFEF]">
                                {week.advice && (
                                  <div className="text-xs text-[#444444] italic py-2.5 px-3.5 bg-[#F7F7F7] rounded-xl border border-[#EAEAEA] mt-3">
                                    Coach Note: {week.advice}
                                  </div>
                                )}

                                {filteredTasks.length > 0 ? (
                                  filteredTasks.map((task) => {
                                    const isTaskDetailOpen = expandedTaskDetails[task.id];
                                    const isDone = task.status === 'completed';

                                    return (
                                      <div
                                        key={task.id}
                                        className={`p-4 rounded-2xl border text-xs transition-all ${
                                          isDone
                                            ? 'bg-[#F7F7F7] border-[#EAEAEA] opacity-70'
                                            : 'bg-white border-[#E5E5E5] hover:border-black/40'
                                        }`}
                                      >
                                        <div className="flex items-start justify-between gap-3">
                                          <div className="flex items-start gap-3 flex-1">
                                            <button
                                              onClick={() =>
                                                onUpdateTask(task.id, isDone ? 'pending' : 'completed')
                                              }
                                              className="mt-0.5 cursor-pointer"
                                            >
                                              {isDone ? (
                                                <CheckCircle2 className="h-4.5 w-4.5 text-[#1428A0]" />
                                              ) : (
                                                <Circle className="h-4.5 w-4.5 text-[#888888] hover:text-black" />
                                              )}
                                            </button>
                                            <div className="space-y-1 flex-1">
                                              <div className="flex items-center gap-2 flex-wrap">
                                                <span
                                                  className={`font-bold text-sm ${
                                                    isDone ? 'line-through text-[#757575]' : 'text-black'
                                                  }`}
                                                >
                                                  {task.title}
                                                </span>
                                                {task.is_keystone === 1 && (
                                                  <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-black text-white text-[9px] font-bold uppercase">
                                                    <Star className="h-2.5 w-2.5 fill-white" />
                                                    Keystone
                                                  </span>
                                                )}
                                                <span className="text-[11px] font-mono text-[#555555] flex items-center gap-1 font-semibold">
                                                  <Clock className="h-3 w-3" />
                                                  {task.time_estimate_mins}m
                                                </span>
                                              </div>

                                              {task.rationale && (
                                                <p className="text-[#555555] text-xs leading-relaxed">
                                                  {task.rationale}
                                                </p>
                                              )}
                                            </div>
                                          </div>

                                          <button
                                            onClick={() => toggleTaskDetail(task.id)}
                                            className="text-[#555555] hover:text-black p-1 cursor-pointer"
                                            title="Show micro-steps"
                                          >
                                            {isTaskDetailOpen ? (
                                              <ChevronDown className="h-4 w-4" />
                                            ) : (
                                              <ChevronRight className="h-4 w-4" />
                                            )}
                                          </button>
                                        </div>

                                        {isTaskDetailOpen && task.micro_steps && task.micro_steps.length > 0 && (
                                          <div className="mt-3 pt-3 border-t border-[#EFEFEF] space-y-1.5 pl-7">
                                            <div className="text-[10px] font-bold text-[#1428A0] uppercase tracking-widest">
                                              Execution Steps:
                                            </div>
                                            {task.micro_steps.map((st, sIdx) => (
                                              <div
                                                key={sIdx}
                                                className="flex items-start gap-2 text-xs text-[#333333]"
                                              >
                                                <span className="text-[#1428A0] font-bold shrink-0">•</span>
                                                <span>{st}</span>
                                              </div>
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })
                                ) : (
                                  <div className="text-xs text-[#757575] py-3 text-center">
                                    No tasks matching current filter.
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </ScrollReveal>
                      );
                    })}
                  </div>
                )}
              </div>
            </ScrollReveal>
          );
        })}
      </div>
    </div>
  );
};
