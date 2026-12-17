import React, { useState } from 'react';
import { 
  Flame, Clock, Star, TrendingUp, Trash2 
} from 'lucide-react';
import type { FullGoalDetails } from '../types';

interface GoalAnalyticsViewProps {
  goal: FullGoalDetails;
  onDeleteGoal: (goalId: string) => Promise<void>;
}

export const GoalAnalyticsView: React.FC<GoalAnalyticsViewProps> = ({ goal, onDeleteGoal }) => {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const completedTasks = goal.tasks.filter((t) => t.status === 'completed');
  const keystoneTasks = goal.tasks.filter((t) => t.is_keystone === 1);
  const completedKeystones = keystoneTasks.filter((t) => t.status === 'completed');

  // Minutes invested
  const totalMinutesInvested = completedTasks.reduce(
    (acc, t) => acc + (t.time_estimate_mins || 30),
    0
  );
  const totalHoursInvested = (totalMinutesInvested / 60).toFixed(1);

  // Keystone habit completion rate
  const keystoneRate = keystoneTasks.length > 0
    ? Math.round((completedKeystones.length / keystoneTasks.length) * 100)
    : 0;

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await onDeleteGoal(goal.id);
    } catch (err) {
      console.error(err);
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Top Bento Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Overall Completion */}
        <div className="p-6 rounded-3xl glass-panel glass-card-glow border border-white/[0.08] bg-gradient-to-br from-[#0c1426]/90 to-[#070b14]/90 space-y-3 shadow-xl">
          <div className="flex items-center justify-between text-xs text-slate-400 font-bold uppercase tracking-wider">
            <span>Roadmap Completion</span>
            <TrendingUp className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="text-4xl font-black text-white font-mono tracking-tight">
            {goal.progress_percent}%
          </div>
          <div className="w-full bg-[#060a14] h-2 rounded-full overflow-hidden border border-white/[0.05]">
            <div
              className="bg-gradient-to-r from-cyan-400 via-indigo-500 to-purple-500 h-full rounded-full transition-all duration-700"
              style={{ width: `${goal.progress_percent}%` }}
            />
          </div>
        </div>

        {/* Focused Time */}
        <div className="p-6 rounded-3xl glass-panel glass-card-glow border border-white/[0.08] bg-gradient-to-br from-[#0c1426]/90 to-[#070b14]/90 space-y-3 shadow-xl">
          <div className="flex items-center justify-between text-xs text-slate-400 font-bold uppercase tracking-wider">
            <span>Deliberate Focus</span>
            <Clock className="h-4 w-4 text-purple-400" />
          </div>
          <div className="text-4xl font-black text-white font-mono tracking-tight">
            {totalHoursInvested} <span className="text-sm font-bold text-slate-400">hours</span>
          </div>
          <p className="text-[11px] text-slate-400 font-medium">{totalMinutesInvested} total minutes logged</p>
        </div>

        {/* Streak */}
        <div className="p-6 rounded-3xl glass-panel glass-card-glow border border-white/[0.08] bg-gradient-to-br from-[#0c1426]/90 to-[#070b14]/90 space-y-3 shadow-xl">
          <div className="flex items-center justify-between text-xs text-slate-400 font-bold uppercase tracking-wider">
            <span>Day Streak</span>
            <Flame className="h-4 w-4 text-amber-500 fill-amber-500" />
          </div>
          <div className="text-4xl font-black text-white font-mono tracking-tight flex items-center gap-1.5">
            <span>{goal.streak_days}</span>
            <span className="text-sm font-bold text-slate-400">days</span>
          </div>
          <p className="text-[11px] text-amber-400 font-semibold">Habit momentum active</p>
        </div>

        {/* Keystone Adherence */}
        <div className="p-6 rounded-3xl glass-panel glass-card-glow border border-white/[0.08] bg-gradient-to-br from-[#0c1426]/90 to-[#070b14]/90 space-y-3 shadow-xl">
          <div className="flex items-center justify-between text-xs text-slate-400 font-bold uppercase tracking-wider">
            <span>Keystone Habit Fidelity</span>
            <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
          </div>
          <div className="text-4xl font-black text-white font-mono tracking-tight">
            {keystoneRate}%
          </div>
          <p className="text-[11px] text-slate-400 font-medium">
            {completedKeystones.length} of {keystoneTasks.length} keystones won
          </p>
        </div>
      </div>

      {/* Phase Breakdown Progress */}
      <div className="rounded-3xl glass-panel space-hud-corners border border-cyan-500/20 p-7 sm:p-8 space-y-6 bg-gradient-to-br from-[#0b1326]/95 to-[#050812]/95 shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-base text-white">Strategic Phase Completion Breakdown</h3>
            <p className="text-xs text-slate-400 mt-0.5">Visualizing pacing across foundational, intermediate, and peak phases</p>
          </div>
          <span className="text-xs px-3 py-1 rounded-full bg-white/[0.05] text-indigo-300 font-bold border border-white/[0.08]">
            {goal.phases.length} Phases
          </span>
        </div>

        <div className="space-y-4">
          {goal.phases.map((phase) => {
            const phaseWeeks = goal.weeks.filter((w) => w.phase_id === phase.id);
            const phaseWeekIds = phaseWeeks.map((w) => w.id);
            const phaseTasks = goal.tasks.filter((t) => phaseWeekIds.includes(t.week_id));
            const phaseCompleted = phaseTasks.filter((t) => t.status === 'completed').length;
            const phasePct = phaseTasks.length > 0 ? Math.round((phaseCompleted / phaseTasks.length) * 100) : 0;

            return (
              <div key={phase.id} className="space-y-2 p-4 rounded-2xl bg-[#080d19]/80 border border-white/[0.05]">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <span className="font-black text-white">
                      Phase {phase.phase_number}: {phase.title}
                    </span>
                    <span className="text-[10px] text-slate-400">({phase.duration_weeks} wks)</span>
                  </div>
                  <span className="font-mono text-cyan-300 font-black text-sm">{phasePct}%</span>
                </div>
                <div className="w-full bg-[#060a14] h-2.5 rounded-full overflow-hidden border border-white/[0.05]">
                  <div
                    className="bg-gradient-to-r from-cyan-400 via-indigo-500 to-purple-600 h-full rounded-full transition-all duration-700"
                    style={{ width: `${phasePct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Danger Zone: Delete Goal */}
      <div className="rounded-3xl bg-red-950/20 border border-red-500/25 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
        <div className="space-y-1">
          <h4 className="font-extrabold text-sm text-red-200 flex items-center gap-2">
            <Trash2 className="h-4 w-4" />
            <span>Manage Goal Lifecycle</span>
          </h4>
          <p className="text-xs text-slate-400">
            Permanently delete this goal, roadmap phases, weekly milestones, and task completion history.
          </p>
        </div>

        {confirmDelete ? (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setConfirmDelete(false)}
              className="px-4 py-2 rounded-xl text-slate-300 hover:text-white text-xs font-bold"
            >
              Cancel
            </button>
            <button
              disabled={deleting}
              onClick={handleDelete}
              className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold shadow-lg transition-all"
            >
              {deleting ? 'Deleting...' : 'Confirm Delete'}
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirmDelete(true)}
            className="px-4 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/30 text-xs font-bold transition-all shrink-0"
          >
            Delete Goal
          </button>
        )}
      </div>
    </div>
  );
};
