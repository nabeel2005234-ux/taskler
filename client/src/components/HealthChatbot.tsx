import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  X,
  Trash2,
  Sparkles,
  AlertTriangle,
  ShieldCheck,
  Plus,
  Check,
  Maximize2,
  Minimize2,
  Loader2,
  Copy
} from 'lucide-react';
import type { Goal, HealthChatMessage, RecommendedHealthHabit } from '../types';
import { getGoalDomainVisuals } from '../domainVisuals';

function renderInlineFormatting(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|_[^_]+_|`[^`]+`)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**')) {
      return (
        <strong key={idx} className="font-bold text-black">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('_') && token.endsWith('_')) {
      return (
        <em key={idx} className="italic text-zinc-500 text-[11px]">
          {token.slice(1, -1)}
        </em>
      );
    }
    if (token.startsWith('`') && token.endsWith('`')) {
      return (
        <code key={idx} className="px-1.5 py-0.5 rounded bg-black/10 text-black font-mono text-[11px]">
          {token.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}

function FormattedChatContent({ content }: { content: string }) {
  const lines = content.split('\n');
  return (
    <div className="space-y-1.5 text-[13px] leading-relaxed text-zinc-800">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1" />;
        if (trimmed.startsWith('- ')) {
          return (
            <div key={i} className="flex items-start gap-2.5 pl-1">
              <span className="mt-2 h-1.5 w-1.5 rounded-full bg-black shrink-0" />
              <span>{renderInlineFormatting(trimmed.slice(2))}</span>
            </div>
          );
        }
        return <p key={i}>{renderInlineFormatting(trimmed)}</p>;
      })}
    </div>
  );
}

export interface SharedHealthChatProps {
  messages: HealthChatMessage[];
  loadingHistory: boolean;
  sending: boolean;
  error: string | null;
  activeGoal: Goal | null;
  onSendQuery: (message: string) => Promise<void>;
  onClearChat: () => Promise<void>;
  onAddHealthHabit?: (
    goalId: string,
    taskData: { title: string; time_estimate_mins?: number; is_keystone?: boolean; category?: string }
  ) => Promise<void>;
}

interface ChatFeedProps extends SharedHealthChatProps {
  heightClass?: string;
}

const ChatFeedAndInput: React.FC<ChatFeedProps> = ({
  messages,
  loadingHistory,
  sending,
  error,
  activeGoal,
  onSendQuery,
  onAddHealthHabit,
  heightClass = 'h-[360px]'
}) => {
  const [input, setInput] = useState('');
  const [addedHabitKeys, setAddedHabitKeys] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesContainerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const domain = getGoalDomainVisuals(activeGoal);

  useEffect(() => {
    const el = messagesContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages.length, sending]);

  const submitQuery = async (text?: string) => {
    const queryText = (text ?? input).trim();
    if (!queryText || sending) return;
    if (!text) setInput('');
    await onSendQuery(queryText);
    inputRef.current?.focus();
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleAddHabitToRoadmap = async (msgId: string, habit: RecommendedHealthHabit) => {
    if (!activeGoal || !onAddHealthHabit || addedHabitKeys[msgId]) return;
    await onAddHealthHabit(activeGoal.id, {
      title: habit.title,
      time_estimate_mins: habit.time_estimate_mins || 20,
      is_keystone: Boolean(habit.is_keystone),
      category: 'action'
    });
    setAddedHabitKeys((prev) => ({ ...prev, [msgId]: true }));
  };

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {/* Scrollable ChatGPT / Gemini Style Thread */}
      <div
        ref={messagesContainerRef}
        className={`${heightClass} overflow-y-auto px-4 py-4 space-y-4`}
      >
        {loadingHistory ? (
          <div className="h-full flex flex-col items-center justify-center text-zinc-500 gap-2">
            <Loader2 className="h-5 w-5 animate-spin text-black" />
            <span className="text-xs font-mono">Loading AI conversation...</span>
          </div>
        ) : messages.length === 0 ? (
          <div className="h-full flex flex-col justify-center space-y-4">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-[#F7F9FC] to-[#EEF3FB] border border-[#DCE4F2] space-y-2.5">
              <div className="flex items-center gap-3">
                <img
                  src={domain.image}
                  alt={domain.imageAlt}
                  className="h-12 w-16 rounded-xl object-cover shadow-sm shrink-0"
                />
                <div>
                  <div className="flex items-center gap-1.5 text-[#1428A0] font-bold text-xs">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{domain.assistantTitle}</span>
                  </div>
                  <p className="text-[11px] text-[#555555] mt-0.5">
                    Plan · Track · Achieve within your defined timeline
                  </p>
                </div>
              </div>
              <p className="text-xs text-[#333333] leading-relaxed">
                {activeGoal
                  ? `Synced with your mission "${activeGoal.title}". TasklerAI guides you step-by-step with disciplined workflows so you finish on time.`
                  : 'TasklerAI helps you complete every goal within a defined deadline using daily discipline, guided workflows, and zero-friction micro-steps.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {domain.quickPrompts.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => submitQuery(item.prompt)}
                  className="text-left px-3 py-2.5 rounded-xl bg-white hover:bg-black hover:text-white border border-black/15 text-xs text-zinc-800 transition-all flex items-center justify-between gap-2 group"
                >
                  <span className="line-clamp-2 font-medium">{item.prompt}</span>
                  <Sparkles className="h-3.5 w-3.5 opacity-60 group-hover:opacity-100 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg, idx) => {
            const isUser = msg.role === 'user';
            const isLatestAssistant = !isUser && idx === messages.length - 1;
            const isUrgent = msg.urgency === 'urgent';
            const isMonitor = msg.urgency === 'monitor';

            if (isUser) {
              return (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl rounded-br-sm px-4 py-2.5 bg-black text-white font-medium text-[13px] shadow-sm">
                    {msg.content}
                  </div>
                </div>
              );
            }

            return (
              <div key={msg.id} className="space-y-2.5">
                <div
                  className={`rounded-2xl rounded-tl-sm p-4 border ${
                    isUrgent
                      ? 'bg-rose-50 border-rose-400'
                      : 'bg-zinc-50 border-black/12'
                  }`}
                >
                  {/* Top Header Meta */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5 pb-2 border-b border-black/10">
                    <span className="text-[10px] font-bold font-mono uppercase tracking-wider text-black flex items-center gap-1.5">
                      <Sparkles className="h-3 w-3" />
                      {msg.category}
                    </span>

                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          isUrgent
                            ? 'bg-rose-600 text-white'
                            : isMonitor
                            ? 'bg-zinc-200 text-black border border-black/15'
                            : 'bg-black text-white'
                        }`}
                      >
                        {isUrgent ? (
                          <AlertTriangle className="h-3 w-3" />
                        ) : (
                          <ShieldCheck className="h-3 w-3" />
                        )}
                        {isUrgent
                          ? 'Urgent Care Alert'
                          : isMonitor
                          ? 'Monitor Closely'
                          : 'Verified Guide'}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleCopy(msg.id, msg.content)}
                        title="Copy AI response"
                        className="p-1 rounded-md text-zinc-500 hover:text-black hover:bg-black/10 transition-colors"
                      >
                        {copiedId === msg.id ? <Check className="h-3 w-3 text-black" /> : <Copy className="h-3 w-3" />}
                      </button>
                    </div>
                  </div>

                  <FormattedChatContent content={msg.content} />

                  {/* 1-Click Add to Taskler Roadmap */}
                  {msg.recommended_habit && activeGoal && onAddHealthHabit && (
                    <div className="mt-3 pt-2.5 border-t border-black/10 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[10px] uppercase tracking-wider font-mono font-bold text-zinc-500">
                          Recommended Action ({msg.recommended_habit.time_estimate_mins}m)
                        </div>
                        <div className="text-xs text-black font-semibold truncate">
                          {msg.recommended_habit.title}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleAddHabitToRoadmap(msg.id, msg.recommended_habit!)}
                        disabled={Boolean(addedHabitKeys[msg.id])}
                        className={`shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                          addedHabitKeys[msg.id]
                            ? 'bg-zinc-200 text-black border border-black/20'
                            : 'bg-black hover:bg-zinc-800 text-white shadow-sm'
                        }`}
                      >
                        {addedHabitKeys[msg.id] ? (
                          <>
                            <Check className="h-3 w-3" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-3 w-3" />
                            <span>Add to Roadmap</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>

                {/* Clickable Follow-up Suggestions */}
                {isLatestAssistant && msg.follow_up_questions && msg.follow_up_questions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pl-1">
                    {msg.follow_up_questions.map((q, qIdx) => (
                      <button
                        key={qIdx}
                        type="button"
                        onClick={() => submitQuery(q)}
                        className="text-left text-[11px] px-2.5 py-1.5 rounded-xl bg-white hover:bg-black hover:text-white border border-black/15 text-zinc-800 transition-colors"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}

        {sending && (
          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-zinc-100 border border-black/15 w-fit text-xs text-black">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            <span>Thinking...</span>
          </div>
        )}

        {error && (
          <div className="px-3 py-2 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 text-xs">
            {error}
          </div>
        )}
      </div>

      {/* Gemini / ChatGPT Style Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitQuery();
        }}
        className="p-3.5 border-t border-black/10 bg-zinc-50 space-y-2"
      >
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={domain.placeholder}
            disabled={sending}
            className="flex-1 px-4 py-2.5 rounded-xl bg-white border border-black/15 focus:border-black text-xs sm:text-sm text-black placeholder-zinc-400 focus:outline-none transition-all"
          />
          <button
            type="submit"
            disabled={!input.trim() || sending}
            aria-label="Send message to Taskler AI"
            className="px-4 py-2.5 rounded-xl bg-black hover:bg-zinc-800 text-white font-extrabold text-xs shadow-md transition-all disabled:opacity-35 disabled:cursor-not-allowed flex items-center gap-1.5"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </div>
        <p className="text-[10px] text-zinc-500 text-center leading-tight">
          Gemini & ChatGPT style assistant synced to your active goal · Educational guidance only
        </p>
      </form>
    </div>
  );
};

/**
 * Embedded Homepage Task-Aware AI Chatbot Pod (Directly below User Info)
 */
export const HomepageHealthChatbotPod: React.FC<SharedHealthChatProps> = (props) => {
  const { messages, sending, activeGoal, onSendQuery, onClearChat } = props;
  const [collapsed, setCollapsed] = useState(false);
  const domain = getGoalDomainVisuals(activeGoal);

  if (collapsed) {
    return (
      <section
        aria-label="Taskler AI Copilot"
        className="bg-white rounded-[24px] p-5 border border-[#E0E2E7] shadow-[0_12px_36px_rgba(0,0,0,0.06)] flex items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={domain.image}
            alt={domain.imageAlt}
            className="h-11 w-14 rounded-xl object-cover shrink-0 border border-[#E0E2E7]"
          />
          <div className="min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#4A4A4F]">
              {domain.badge}
            </div>
            <h3 className="font-bold text-sm sm:text-base text-[#141414] truncate">
              {domain.assistantTitle}
            </h3>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className="px-4 py-2 rounded-full bg-[#141414] hover:bg-black text-white text-xs font-semibold shrink-0 cursor-pointer transition-colors"
        >
          Open Copilot
        </button>
      </section>
    );
  }

  return (
    <section
      aria-label="Taskler AI Copilot"
      className="bg-white rounded-[24px] overflow-hidden relative flex flex-col border border-[#E5E5E5] shadow-[0_12px_36px_rgba(0,0,0,0.06)]"
    >
      {/* Colourful Theme-Matched Visual Header */}
      <div className="relative h-32 w-full overflow-hidden border-b border-[#EAEAEA]">
        <img
          src={domain.image}
          alt={domain.imageAlt}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className={`absolute inset-0 bg-gradient-to-r ${domain.accentGradient}`} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
        <div className="relative z-10 h-full px-5 py-3 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[9px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-white text-black shadow-sm">
                {domain.badge}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase bg-[#1428A0] text-white">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-300 animate-pulse" />
                TasklerAI Guided Workflow
              </span>
            </div>
            <h3 className="font-bold text-base sm:text-lg text-white tracking-tight truncate mt-1.5 drop-shadow-sm">
              {domain.assistantTitle}
            </h3>
            <p className="text-[11px] text-white/90 truncate">
              {domain.assistantSubtitle}
            </p>
          </div>

          <div className="self-start flex items-center gap-1.5 shrink-0">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={onClearChat}
                title="New AI Chat"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white hover:bg-zinc-100 text-[11px] font-bold text-black transition-all shadow-sm cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>New Chat</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              aria-label="Close AI Copilot pod"
              title="Close Copilot"
              className="h-8 w-8 rounded-full bg-black/65 hover:bg-black text-white border border-white/30 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Task-Specific Quick Prompts Strip */}
      <div className="px-4 py-2.5 border-b border-black/10 bg-zinc-50 flex items-center gap-1.5 overflow-x-auto">
        {domain.quickPrompts.map((item, idx) => (
          <button
            key={idx}
            type="button"
            disabled={sending}
            onClick={() => onSendQuery(item.prompt)}
            className="shrink-0 px-3 py-1 rounded-full bg-white hover:bg-black hover:text-white border border-black/15 text-[11px] font-semibold text-zinc-800 transition-all disabled:opacity-50"
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Live Chat Thread & Input */}
      <div className="flex flex-col bg-white flex-1">
        <ChatFeedAndInput {...props} heightClass="h-[370px]" />
      </div>
    </section>
  );
};

interface HealthChatbotDrawerProps extends SharedHealthChatProps {
  isOpen: boolean;
  onToggleOpen: (open: boolean) => void;
}

/**
 * Floating Task-Aware Gemini/ChatGPT Chatbot Dock & Drawer
 */
export const HealthChatbot: React.FC<HealthChatbotDrawerProps> = ({
  isOpen,
  onToggleOpen,
  ...sharedProps
}) => {
  const [expanded, setExpanded] = useState(false);
  const domain = getGoalDomainVisuals(sharedProps.activeGoal);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onToggleOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onToggleOpen]);

  return (
    <>
      {!isOpen && (
        <div className="fixed bottom-5 right-5 z-50">
          <button
            type="button"
            onClick={() => onToggleOpen(true)}
            aria-label="Open TasklerAI Copilot"
            title={domain.assistantTitle}
            className="h-11 w-11 rounded-full bg-white/95 backdrop-blur-md text-[#141414] border border-[#E0E2E7] shadow-[0_8px_22px_rgba(20,20,20,0.14)] hover:scale-105 active:scale-95 transition-transform flex items-center justify-center cursor-pointer"
          >
            <Sparkles className="h-4 w-4 text-[#141414]" />
          </button>
        </div>
      )}

      {isOpen && (
        <aside
          aria-label="Taskler Gemini-Style AI Assistant"
          className={`fixed bottom-4 right-4 sm:right-5 z-50 flex flex-col rounded-[26px] border border-black/20 bg-white/95 backdrop-blur-2xl shadow-[0_24px_80px_rgba(0,0,0,0.22)] overflow-hidden transition-all duration-200 ${
            expanded
              ? 'w-[calc(100vw-2rem)] sm:w-[580px] h-[84vh]'
              : 'w-[calc(100vw-2rem)] sm:w-[440px] h-[630px] max-h-[84vh]'
          }`}
        >
          <div className="relative h-24 border-b border-[#EAEAEA] overflow-hidden shrink-0">
            <img
              src={domain.image}
              alt={domain.imageAlt}
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className={`absolute inset-0 bg-gradient-to-r ${domain.accentGradient}`} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
            <div className="relative z-10 h-full px-4 py-3 flex items-start justify-between gap-2">
              <div className="min-w-0 self-center">
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-white text-black shadow-sm">
                    {domain.badge}
                  </span>
                </div>
                <h2 className="text-sm font-bold text-white tracking-tight truncate mt-1 drop-shadow-sm">
                  {domain.assistantTitle}
                </h2>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {sharedProps.messages.length > 0 && (
                  <button
                    type="button"
                    onClick={sharedProps.onClearChat}
                    title="New Chat"
                    aria-label="Clear chat history"
                    className="h-8 w-8 rounded-full bg-black/45 hover:bg-black/75 text-white border border-white/20 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => !prev)}
                  title={expanded ? 'Compact view' : 'Expand chat window'}
                  aria-label={expanded ? 'Compact chat view' : 'Expand chat window'}
                  className="hidden sm:inline-flex h-8 w-8 rounded-full bg-black/45 hover:bg-black/75 text-white border border-white/20 items-center justify-center transition-colors cursor-pointer"
                >
                  {expanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => onToggleOpen(false)}
                  title="Close AI Chatbot"
                  aria-label="Close AI Chatbot"
                  className="h-8 w-8 rounded-full bg-black/70 hover:bg-black text-white border border-white/30 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <ChatFeedAndInput {...sharedProps} heightClass="flex-1" />
        </aside>
      )}
    </>
  );
};
