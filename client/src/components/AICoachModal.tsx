import React, { useState } from 'react';
import { Bot, Sparkles, X, Clock, AlertTriangle, HeartHandshake, Loader2 } from 'lucide-react';
import { rebalanceGoal } from '../api';
import type { FullGoalDetails } from '../types';

interface AICoachModalProps {
  isOpen: boolean;
  onClose: () => void;
  goal: FullGoalDetails;
  onSuccess: () => void;
}

export const AICoachModal: React.FC<AICoachModalProps> = ({ isOpen, onClose, goal, onSuccess }) => {
  const [mode, setMode] = useState<'behind' | 'time_crunch' | 'overwhelmed'>('behind');
  const [missedDays, setMissedDays] = useState(2);
  const [availableMinutes, setAvailableMinutes] = useState(20);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleRebalance = async () => {
    setLoading(true);
    setFeedback(null);
    try {
      const res = await rebalanceGoal(goal.id, {
        reason: mode,
        missedDays: mode === 'behind' ? missedDays : 0,
        availableMinutesToday: mode === 'time_crunch' ? availableMinutes : undefined
      });
      setFeedback(res.message);
      onSuccess();
    } catch (err: any) {
      setFeedback(err.message || 'Failed to rebalance schedule.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-lg bg-[#0c1322]/95 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.8)] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4 bg-white/[0.02]">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-purple-500/20 text-purple-400 border border-purple-500/30 flex items-center justify-center">
              <Bot className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-semibold text-base text-white">Taskler AI Behavioral Coach</h2>
              <p className="text-xs text-gray-400">Dynamic Roadmap Adjustment & Recovery</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-all"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {feedback ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-purple-950/40 border border-purple-500/30 text-purple-200 text-sm leading-relaxed space-y-2">
                <div className="flex items-center gap-2 font-bold text-purple-300">
                  <Sparkles className="h-4 w-4" />
                  <span>Coach Strategy Update:</span>
                </div>
                <p>{feedback}</p>
              </div>
              <button
                onClick={onClose}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-medium text-sm transition-all shadow-lg shadow-indigo-500/20"
              >
                Back to Dashboard
              </button>
            </div>
          ) : (
            <>
              <p className="text-xs text-gray-300">
                Life is non-linear. Taskler's AI does not penalize you for unexpected events—it recalculates and protects your habit streak.
              </p>

              {/* Mode Selection */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  What situation describes your status?
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {[
                    {
                      id: 'behind',
                      title: 'I fell behind or missed recent days',
                      desc: 'AI will re-calibrate without double-cramming guilt',
                      icon: AlertTriangle,
                      color: 'text-amber-400'
                    },
                    {
                      id: 'time_crunch',
                      title: 'Time Crunch: I only have a few minutes today',
                      desc: 'AI will condense today into a micro-keystone action',
                      icon: Clock,
                      color: 'text-indigo-400'
                    },
                    {
                      id: 'overwhelmed',
                      title: 'I feel overwhelmed or burnt out',
                      desc: 'AI will dial back intensity for the next 72 hours',
                      icon: HeartHandshake,
                      color: 'text-pink-400'
                    }
                  ].map((m) => {
                    const Icon = m.icon;
                    const isSelected = mode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMode(m.id as any)}
                        className={`p-3 rounded-xl border text-left flex items-start gap-3 transition-all ${
                          isSelected
                            ? 'bg-purple-600/20 border-purple-500/60 shadow-lg shadow-purple-600/10 text-white'
                            : 'bg-white/[0.03] border-white/5 text-gray-400 hover:text-white hover:border-white/15'
                        }`}
                      >
                        <Icon className={`h-5 w-5 ${m.color} shrink-0 mt-0.5`} />
                        <div>
                          <div className="font-medium text-sm text-white">{m.title}</div>
                          <div className="text-xs text-gray-400 mt-0.5">{m.desc}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sub-inputs */}
              {mode === 'behind' && (
                <div className="space-y-2 p-3 rounded-xl bg-white/[0.02] border border-white/5">
                  <label className="text-xs text-gray-300 flex justify-between">
                    <span>Missed days count:</span>
                    <span className="font-bold text-amber-400">{missedDays} days</span>
                  </label>
                  <input
                    type="range"
                    min={1}
                    max={7}
                    value={missedDays}
                    onChange={(e) => setMissedDays(parseInt(e.target.value, 10))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </div>
              )}

              {mode === 'time_crunch' && (
                <div className="space-y-2 p-3 rounded-xl bg-white/[0.02] border border-white/5">
                  <label className="text-xs text-gray-300 flex justify-between">
                    <span>Maximum minutes you can spare today:</span>
                    <span className="font-bold text-indigo-400">{availableMinutes} minutes</span>
                  </label>
                  <input
                    type="range"
                    min={10}
                    max={30}
                    step={5}
                    value={availableMinutes}
                    onChange={(e) => setAvailableMinutes(parseInt(e.target.value, 10))}
                    className="w-full accent-indigo-500 cursor-pointer"
                  />
                </div>
              )}

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-gray-400 hover:text-white text-xs font-medium hover:bg-white/5 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleRebalance}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white text-xs font-semibold shadow-lg shadow-purple-600/25 transition-all"
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{loading ? 'Rebalancing...' : 'Execute AI Re-balance'}</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
