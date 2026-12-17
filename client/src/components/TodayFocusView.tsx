import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { 
  CheckCircle2, Circle, Clock, Sparkles, Star, Play, 
  Pause, RotateCcw, Bot, Check, Zap 
} from 'lucide-react';
import type { DailyTask, FullGoalDetails } from '../types';

interface TodayFocusViewProps {
  goal: FullGoalDetails;
  onUpdateTask: (taskId: string, status: 'pending' | 'completed' | 'skipped', notes?: string) => Promise<void>;
  onOpenAICoach: () => void;
}

export const TodayFocusView: React.FC<TodayFocusViewProps> = ({ goal, onUpdateTask, onOpenAICoach }) => {
  // Find current week and today's tasks
  const currentWeek = goal.weeks.find((w) => w.is_current === 1) || goal.weeks[0];
  const weekTasks = goal.tasks.filter((t) => currentWeek && t.week_id === currentWeek.id);

  // Group or identify today's active pending tasks
  const pendingTasks = weekTasks.filter((t) => t.status === 'pending');
  const completedTasks = weekTasks.filter((t) => t.status === 'completed');

  // Selected task for focus / timer
  const [selectedTask, setSelectedTask] = useState<DailyTask | null>(
    pendingTasks.find((t) => t.is_keystone) || pendingTasks[0] || weekTasks[0] || null
  );

  // Local state for micro-steps checklist per task
  const [checkedMicroSteps, setCheckedMicroSteps] = useState<{ [taskId: string]: number[] }>({});

  // Focus Timer state
  const [timerSeconds, setTimerSeconds] = useState(25 * 60);
  const [timerActive, setTimerActive] = useState(false);
  const [timerDuration, setTimerDuration] = useState(25);

  useEffect(() => {
    let interval: any = null;
    if (timerActive && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0 && timerActive) {
      setTimerActive(false);
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 }
      });
    }
    return () => clearInterval(interval);
  }, [timerActive, timerSeconds]);

  const setTimerPreset = (minutes: number) => {
    setTimerDuration(minutes);
    setTimerSeconds(minutes * 60);
    setTimerActive(false);
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleMicroStep = (taskId: string, stepIdx: number) => {
    setCheckedMicroSteps((prev) => {
      const currentList = prev[taskId] || [];
      const updated = currentList.includes(stepIdx)
        ? currentList.filter((idx) => idx !== stepIdx)
        : [...currentList, stepIdx];
      return { ...prev, [taskId]: updated };
    });
  };

  const handleCompleteTask = async (task: DailyTask) => {
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.7 }
    });
    await onUpdateTask(task.id, 'completed');
  };

  const handleReopenTask = async (task: DailyTask) => {
    await onUpdateTask(task.id, 'pending');
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Current Week Milestone & Strategic Coaching Banner */}
      {currentWeek && (
        <div className="relative overflow-hidden rounded-3xl glass-panel space-hud-corners p-7 sm:p-8 border border-cyan-500/30 bg-gradient-to-r from-[#0a1328]/95 via-[#0d1124]/92 to-[#120e28]/95 shadow-2xl">
          <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="px-3 py-0.5 rounded-full text-xs font-black uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 shadow-sm">
                  {currentWeek.title}
                </span>
                <span className="text-xs text-slate-400 font-medium">Sprint Focus</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight leading-snug">
                {currentWeek.target_milestone}
              </h2>
              {currentWeek.advice && (
                <p className="text-xs sm:text-sm text-indigo-200/90 italic flex items-center gap-2 pt-0.5">
                  <Sparkles className="h-4 w-4 text-amber-400 shrink-0 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]" />
                  <span>AI Coaching Principle: "{currentWeek.advice}"</span>
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={onOpenAICoach}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/35 text-purple-200 text-xs font-bold transition-all shadow-md hover:scale-[1.02]"
              >
                <Bot className="h-4 w-4 text-purple-400" />
                <span>Pace Rebalancer</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Grid: Left: Daily Tasks & Micro-steps, Right: Interactive Focus Timer & Keystone */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        {/* Left Column (7 cols): Today's Micro-Task Stream */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <h3 className="font-extrabold text-base text-white">Daily Action Breakdown</h3>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/[0.06] text-slate-300 font-bold border border-white/[0.08]">
                {completedTasks.length} / {weekTasks.length} Completed
              </span>
            </div>
            <span className="text-xs text-slate-400 font-medium">Minute micro-steps</span>
          </div>

          {/* Pending Tasks List */}
          {pendingTasks.length > 0 ? (
            <div className="space-y-3">
              {pendingTasks.map((task) => {
                const checkedSteps = checkedMicroSteps[task.id] || [];
                const microStepsList = task.micro_steps || [];
                const isSelected = selectedTask?.id === task.id;

                return (
                  <div
                    key={task.id}
                    onClick={() => setSelectedTask(task)}
                    className={`rounded-3xl glass-panel transition-all duration-300 cursor-pointer p-5 border ${
                      isSelected
                        ? 'bg-[#10172b]/95 border-indigo-500/80 shadow-2xl shadow-indigo-500/15 ring-1 ring-indigo-500/40'
                        : 'bg-[#090e1c]/80 border-white/[0.07] hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 flex-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCompleteTask(task);
                          }}
                          title="Mark task completed"
                          className="mt-0.5 text-slate-500 hover:text-emerald-400 transition-colors"
                        >
                          <Circle className="h-5 w-5" />
                        </button>
                        <div className="space-y-1.5 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-sm text-white">{task.title}</span>
                            {task.is_keystone === 1 && (
                              <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10px] font-black uppercase tracking-wider">
                                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                                Keystone Habit
                              </span>
                            )}
                            <span className="text-xs text-slate-400 flex items-center gap-1 font-semibold">
                              <Clock className="h-3 w-3" />
                              {task.time_estimate_mins}m
                            </span>
                          </div>

                          {task.rationale && (
                            <p className="text-xs text-slate-400 leading-relaxed">{task.rationale}</p>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCompleteTask(task);
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500 text-emerald-300 hover:text-slate-950 border border-emerald-500/30 text-xs font-black transition-all shrink-0 hover:scale-[1.02]"
                      >
                        Done
                      </button>
                    </div>

                    {/* Micro-steps Sub-checklist */}
                    {microStepsList.length > 0 && (
                      <div className="mt-4 pt-3.5 border-t border-white/[0.06] space-y-2">
                        <div className="flex items-center justify-between text-[11px] text-slate-400 font-semibold">
                          <span>Granular Micro-Steps:</span>
                          <span>
                            {checkedSteps.length}/{microStepsList.length} ready
                          </span>
                        </div>
                        <div className="space-y-2">
                          {microStepsList.map((stepText, idx) => {
                            const isDone = checkedSteps.includes(idx);
                            return (
                              <div
                                key={idx}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleMicroStep(task.id, idx);
                                }}
                                className={`flex items-start gap-2.5 p-2.5 rounded-xl text-xs transition-all ${
                                  isDone
                                    ? 'bg-emerald-950/20 text-emerald-300 line-through opacity-70'
                                    : 'bg-[#060a14]/80 text-slate-200 hover:bg-[#060a14] border border-white/[0.04]'
                                }`}
                              >
                                <div
                                  className={`h-4 w-4 rounded mt-0.5 flex items-center justify-center border transition-all ${
                                    isDone
                                      ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                                      : 'border-slate-500 bg-transparent'
                                  }`}
                                >
                                  {isDone && <Check className="h-3 w-3 stroke-[3]" />}
                                </div>
                                <span className="leading-relaxed flex-1">{stepText}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-10 rounded-3xl glass-panel text-center space-y-3 border border-white/[0.08]">
              <div className="h-14 w-14 rounded-2xl bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center border border-emerald-500/30 shadow-lg shadow-emerald-500/20">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h4 className="font-extrabold text-white text-lg">All Daily Actions Crushed!</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                You have completed all scheduled tasks for today. Rest, recover, and let your habits compound.
              </p>
            </div>
          )}

          {/* Completed Tasks Accordion */}
          {completedTasks.length > 0 && (
            <div className="pt-2">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5 px-1">
                Completed Today ({completedTasks.length})
              </div>
              <div className="space-y-2 opacity-80">
                {completedTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between p-3.5 rounded-2xl glass-panel border border-white/[0.05] text-xs text-slate-300"
                  >
                    <div className="flex items-center gap-2 line-through">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span>{task.title}</span>
                    </div>
                    <button
                      onClick={() => handleReopenTask(task)}
                      className="text-slate-400 hover:text-indigo-400 text-[11px] font-semibold"
                    >
                      Undo
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column (5 cols): Live Focus Session Timer & Keystone Habit Card */}
        <div className="lg:col-span-5 space-y-4">
          {/* Focus Timer Box */}
          <div className="rounded-3xl glass-panel glass-card-glow border border-white/[0.09] p-6 space-y-4 shadow-2xl bg-gradient-to-b from-[#0c1428]/90 to-[#070b14]/90">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
                <span className="font-extrabold text-sm text-white flex items-center gap-1.5">
                  <Zap className="h-4 w-4 text-cyan-400" />
                  Focus Engine
                </span>
              </div>
              <div className="flex items-center gap-1 bg-[#070c18] rounded-xl p-1 text-xs border border-white/[0.06]">
                {[15, 25, 45].map((m) => (
                  <button
                    key={m}
                    onClick={() => setTimerPreset(m)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                      timerDuration === m
                        ? 'bg-cyan-500 text-slate-950 shadow-md font-extrabold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {m}m
                  </button>
                ))}
              </div>
            </div>

            {/* Timer Display */}
            <div className="py-6 text-center">
              <div className="text-5xl sm:text-6xl font-black tracking-tight text-white font-mono drop-shadow-[0_0_15px_rgba(6,182,212,0.4)]">
                {formatTimer(timerSeconds)}
              </div>
              <p className="text-xs text-cyan-300 mt-2.5 font-semibold">
                {selectedTask ? `Locked on: ${selectedTask.title}` : 'Pick an action step to execute'}
              </p>
            </div>

            {/* Timer Controls */}
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => setTimerActive(!timerActive)}
                className={`flex items-center gap-2 px-7 py-3 rounded-2xl text-xs font-extrabold shadow-xl transition-all hover:scale-[1.02] ${
                  timerActive
                    ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-amber-600/30'
                    : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-cyan-500/30'
                }`}
              >
                {timerActive ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                <span>{timerActive ? 'Pause' : 'Start Focus'}</span>
              </button>
              <button
                onClick={() => {
                  setTimerActive(false);
                  setTimerSeconds(timerDuration * 60);
                }}
                className="p-3 rounded-2xl border border-white/10 text-slate-400 hover:text-white hover:bg-white/[0.05] transition-all"
                title="Reset Timer"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Goal Architecture Snapshot */}
          <div className="rounded-3xl glass-panel border border-white/[0.08] p-6 space-y-3 bg-[#0a0f1d]/80">
            <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-400">
              Strategy & Target Metric
            </h4>
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between py-1.5 border-b border-white/[0.06]">
                <span className="text-slate-400">Target Outcome:</span>
                <span className="font-bold text-white text-right max-w-[200px]">{goal.target_outcome}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-white/[0.06]">
                <span className="text-slate-400">Current Baseline:</span>
                <span className="font-medium text-slate-300 text-right max-w-[200px]">{goal.baseline || 'N/A'}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-white/[0.06]">
                <span className="text-slate-400">Daily Commitment:</span>
                <span className="font-bold text-indigo-300">{goal.daily_time_minutes} mins / day</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-slate-400">Pacing Profile:</span>
                <span className="font-bold capitalize text-purple-300">{goal.pacing}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
