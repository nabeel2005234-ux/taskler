import React, { Suspense, lazy, useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  Mail,
  Shield,
  Sparkles,
  Flame,
  CheckCircle2,
  ArrowRight,
  Dumbbell,
  GraduationCap,
  Briefcase,
  Code,
  Edit3,
  Clock,
  Zap,
  Check,
  ChevronRight,
  ChevronLeft,
  Calendar,
  Type,
  PlusCircle,
  Play,
  Pause,
  RotateCcw,
  Moon,
  HeartPulse,
  TrendingUp,
  Loader2,
  ArrowUp,
  LogIn,
  UserPlus,
  LogOut,
  UserCheck,
  ChefHat,
  Timer,
  Wallet,
  Languages,
  Mic,
  Plus,
  X,
  Activity,
  ShoppingBag
} from 'lucide-react';
import type { FontStyle, Goal, FullGoalDetails, HealthChatMessage, UserProfile, UserStats } from '../types';
import type { CreateGoalInput } from '../api';
import type { CartItem } from '../bandCatalog';
import { BAND_ADDONS, BAND_FINISHES, BAND_SIZES, TASKLER_BAND_BASE_PRICE } from '../bandCatalog';
import { HomepageHealthChatbotPod } from './HealthChatbot';
import { getGoalDomainVisuals } from '../domainVisuals';
import { ScrollReveal, ScrollParallax } from './ScrollReveal';
const TasklerBandExperience = lazy(() =>
  import('./band3d/TasklerBandExperience').then((m) => ({ default: m.TasklerBandExperience }))
);

interface HomePageProps {
  user: UserProfile | null;
  stats: UserStats | null;
  goals: Goal[];
  activeGoal: Goal | null;
  activeGoalDetails: FullGoalDetails | null;
  onSelectGoal: (goal: Goal) => void;
  onOpenNewGoal: (prefill?: Partial<CreateGoalInput>) => void;
  onQuickLaunchGoal: (input: CreateGoalInput) => Promise<void>;
  onNavigateTab: (tab: 'home' | 'today' | 'roadmap' | 'analytics') => void;
  onUpdateUser: (data: { name?: string; email?: string; avatar_url?: string }) => Promise<void>;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onSignOut: () => Promise<void> | void;
  onOpenSettings: () => void;
  onOpenAICoach: () => void;
  onOpenHealthChat: () => void;
  onAddTask?: (
    goalId: string,
    task: { title: string; time_estimate_mins?: number; is_keystone?: boolean; category?: string }
  ) => Promise<void>;
  onAddToCart?: (item: CartItem) => void;
  onOpenCart?: () => void;
  fontStyle: FontStyle;
  onChangeFontStyle: (font: FontStyle) => void;
  healthChat: {
    messages: HealthChatMessage[];
    loadingHistory: boolean;
    sending: boolean;
    error: string | null;
    onSendQuery: (message: string) => Promise<void>;
    onClearChat: () => Promise<void>;
  };
}

const DESIRE_TEMPLATES: Array<{
  id: string;
  category: 'culinary' | 'fitness' | 'exam' | 'career' | 'skills' | 'finance' | 'other';
  struggleGroup?: boolean;
  title: string;
  subtitle: string;
  badge: string;
  image: string;
  target: string;
  baseline: string;
  weeks: number;
  mins: number;
  pacing: string;
  constraints: string;
  icon: any;
  minutePreview: string[];
}> = [
  {
    id: 'desire-chef-100',
    category: 'culinary',
    title: '100 Recipes in 100 Days: International Chef Challenge',
    subtitle: 'Escoffier mother sauces, Michelin classics & 100 iconic world restaurant dishes',
    badge: 'CHEF · 100 DAYS',
    image: '/images/culinary.jpg',
    target: 'Cook and plate 100 internationally recognized restaurant recipes across French, Italian, Japanese, Indian, Mexican, Spanish, Thai & Patisserie traditions',
    baseline: 'Home cook building restaurant knife precision, emulsion control & global flavor mastery',
    weeks: 15,
    mins: 60,
    pacing: 'balanced',
    constraints: '1 iconic international dish every day with structured mise en place & tasting notes',
    icon: ChefHat,
    minutePreview: ['5 Escoffier mother sauces', 'Sushi, Risotto, Dum Biryani, Paella', 'Wellington, Soufflé & Croissant capstone']
  },
  {
    id: 'desire-detox',
    category: 'other',
    struggleGroup: true,
    title: 'Break Procrastination & Phone Addiction (Dopamine Detox)',
    subtitle: 'Eliminate doom-scrolling, reclaim 3+ hrs daily & execute deep work on schedule',
    badge: 'WORLD STRUGGLE · FOCUS',
    image: '/images/focus-detox.jpg',
    target: 'Cut recreational phone screen time under 60m/day and complete 2 uninterrupted deep-work sprints daily for 8 weeks',
    baseline: 'Checking phone first thing in morning, chronic tab-switching & missed deadlines',
    weeks: 8,
    mins: 35,
    pacing: 'balanced',
    constraints: 'Phone-free mornings, 5-minute friction rule & nightly Top-3 planning',
    icon: Timer,
    minutePreview: ['Phone charger outside bedroom', '45m single-tab deep work sprint', 'Nightly Top-3 priority ritual']
  },
  {
    id: 'desire-debt-free',
    category: 'finance',
    struggleGroup: true,
    title: 'Become Debt-Free & Build 6-Month Emergency Wealth',
    subtitle: 'Plug silent expense leaks, automate payday savings & accelerate debt payoff',
    badge: 'WORLD STRUGGLE · WEALTH',
    image: '/images/wealth-freedom.jpg',
    target: 'Eliminate high-interest debt, automate 20% payday savings, and build a 3–6 month emergency cash cushion',
    baseline: 'Living paycheck to paycheck with untracked impulse expenses and financial stress',
    weeks: 12,
    mins: 25,
    pacing: 'balanced',
    constraints: 'Zero-based weekly budget & automated payday split workflow',
    icon: Wallet,
    minutePreview: ['14-day expense leak audit', 'Automated payday vault transfer', 'Debt snowball weekly payoff']
  },
  {
    id: 'desire-language',
    category: 'skills',
    struggleGroup: true,
    title: 'Speak Fluent English / New Language Without Fear',
    subtitle: 'Stop translating in your head with daily native audio shadowing & live voice reps',
    badge: 'WORLD STRUGGLE · FLUENCY',
    image: '/images/language-global.jpg',
    target: 'Hold confident 20-minute natural conversations without hesitation in 12 weeks',
    baseline: 'Understand basic reading/grammar but freeze when speaking aloud',
    weeks: 12,
    mins: 30,
    pacing: 'balanced',
    constraints: 'Daily 15m audio immersion + 10m out-loud shadowing + 2m solo voice memo',
    icon: Languages,
    minutePreview: ['15m native cadence shadowing', '2-minute unscripted voice note', '5 high-frequency connectors/day']
  },
  {
    id: 'desire-speaking',
    category: 'career',
    struggleGroup: true,
    title: 'Overcome Stage Fright & Master Public Speaking',
    subtitle: 'Calm pre-talk nerves, build vocal authority & deliver magnetic presentations',
    badge: 'WORLD STRUGGLE · CONFIDENCE',
    image: '/images/confidence-stage.jpg',
    target: 'Deliver a 10-minute keynote or high-stakes team presentation with calm posture and persuasive storytelling',
    baseline: 'Heart racing before meetings, rushing sentences, avoiding spotlight opportunities',
    weeks: 8,
    mins: 30,
    pacing: 'gentle',
    constraints: 'Gradual exposure ladder + breathwork + recorded 2-minute story reps',
    icon: Mic,
    minutePreview: ['3-min physiological calm reset', '60-sec story framework rep', 'Weekly recorded mock talk']
  },
  {
    id: 'desire-6am',
    category: 'fitness',
    struggleGroup: true,
    title: 'Wake Up at 6 AM & Build an Unbreakable Morning Routine',
    subtitle: 'Fix late-night revenge scrolling, align circadian energy & win the first hour',
    badge: 'WORLD STRUGGLE · ROUTINE',
    image: '/images/wellness.jpg',
    target: 'Wake consistently at 6:00 AM with 7.5h sleep and complete hydration, sunlight & keystone prep before 7 AM',
    baseline: 'Hitting snooze 5 times, groggy mornings, rushing into reactive workdays',
    weeks: 6,
    mins: 30,
    pacing: 'gentle',
    constraints: 'Evening screen sunset 45m before bed + 10m morning sunlight anchor',
    icon: Moon,
    minutePreview: ['Evening digital sunset alarm', '10m outdoor morning light', 'First-hour keystone ignition']
  },
  {
    id: 'desire-fitness',
    category: 'fitness',
    struggleGroup: true,
    title: 'Build Muscular Physique, Beat Burnout & Quit Sugar',
    subtitle: 'Hypertrophy, clean high-protein nutrition, zero-sugar discipline & recovery',
    badge: 'PHYSIQUE & ENERGY',
    image: '/images/fitness.jpg',
    target: 'Build lean muscle mass, eliminate afternoon energy crashes, achieve 14% body fat & 8k daily steps',
    baseline: 'Inconsistent gym routine, sugar cravings, seated work hours & evening fatigue',
    weeks: 12,
    mins: 45,
    pacing: 'balanced',
    constraints: 'Prefer joint-friendly compound lifts & sustainable high-protein meals',
    icon: Dumbbell,
    minutePreview: ['Morning hydration & protein', '4x Compound hypertrophy split', 'Sleep recovery protocol']
  },
  {
    id: 'desire-exam',
    category: 'exam',
    struggleGroup: true,
    title: 'Crack Competitive Exams & Read 24 Books with Recall',
    subtitle: 'Active recall, Feynman blocks, timed past-paper precision & book synthesis',
    badge: 'BOOKS & DISCIPLINE',
    image: '/images/studies.jpg',
    target: 'Score in 98th+ percentile; complete 12 full simulated mock papers with deep error analysis',
    baseline: 'Struggling with long book retention, distraction & exam pacing',
    weeks: 16,
    mins: 90,
    pacing: 'balanced',
    constraints: 'Deep focus blocks in early morning before daily commitments',
    icon: GraduationCap,
    minutePreview: ['Syllabus 80/20 book mapping', 'Spaced repetition decks', 'Weekly error journal audit']
  },
  {
    id: 'desire-trading',
    category: 'finance',
    title: 'Master Trading Charts, Indicators & Crypto',
    subtitle: 'Candlestick structure, RSI/MACD/EMA confluence & strict 1% risk discipline',
    badge: 'CHARTS & CRYPTO',
    image: '/images/trading.jpg',
    target: 'Execute 100 backtested setups with 1:2R expectancy and disciplined portfolio sizing',
    baseline: 'Following emotional alerts, inconsistent chart levels & overtrading',
    weeks: 12,
    mins: 45,
    pacing: 'balanced',
    constraints: 'Never risk >1% per trade; review higher-timeframe levels daily',
    icon: TrendingUp,
    minutePreview: ['Daily S/R + 50/200 EMA markup', 'RSI & MACD divergence replay', '1% risk & journal review']
  },
  {
    id: 'desire-skills',
    category: 'skills',
    title: 'Master AI Engineering & Ship Full-Stack SaaS',
    subtitle: 'Build production LLM apps, agentic workflows & TypeScript systems on deadline',
    badge: 'PRO TECH & STARTUP',
    image: '/images/tech.jpg',
    target: 'Build and deploy 3 production full-stack AI applications end-to-end',
    baseline: 'Basic coding familiarity; stuck in tutorial loops without shipping',
    weeks: 8,
    mins: 45,
    pacing: 'balanced',
    constraints: 'Hands-on building only, strict weekly shipping deadline',
    icon: Code,
    minutePreview: ['Agentic API architecture', 'TypeScript UI + state craft', 'Live deployment sprint']
  },
  {
    id: 'desire-endurance',
    category: 'fitness',
    title: 'Half Marathon & Zone 2 Cardiovascular Engine',
    subtitle: 'Heart-rate-calibrated endurance training with injury-proof mobility',
    badge: 'CARDIO STRAIN',
    image: '/images/fitness.jpg',
    target: 'Run 21.1 km comfortably with lower resting heart rate and steady pace',
    baseline: 'Can jog 2-3 km before fatiguing; mild shin/knee tightness',
    weeks: 12,
    mins: 45,
    pacing: 'balanced',
    constraints: 'Gradual weekly mileage increase + prehab warmups',
    icon: HeartPulse,
    minutePreview: ['Zone 2 aerobic pace run', 'Ankle & hip mobility prep', 'Progressive weekend long run']
  },
  {
    id: 'desire-career',
    category: 'career',
    title: 'Land Dream Senior Role at Top Firm',
    subtitle: 'Portfolio proof-of-work, system design drills & high-signal referrals',
    badge: 'CAREER ELEVATION',
    image: '/images/tech.jpg',
    target: 'Receive 2+ competitive senior offers, excel in system design & live loops',
    baseline: 'Mid-level engineer, resume overlooked, rusty in algorithmic patterns',
    weeks: 10,
    mins: 60,
    pacing: 'balanced',
    constraints: '1 hour focused sprint daily after work',
    icon: Briefcase,
    minutePreview: ['ATS impact resume rewrite', 'Production showcase deploy', 'Warm referral outreach']
  }
];

const WHOOP_SPOTLIGHT_CARDS = [
  {
    id: 'spotlight-chef',
    title: 'Master 100 global restaurant recipes in 100 days',
    image: '/images/culinary.jpg',
    eyebrow: 'AVAILABLE ON ALL PLANS',
    description:
      'Follow a structured 15-week culinary progression covering Escoffier’s 5 mother sauces, Italian risotto, Japanese dashi & sushi, Indian dum biryani, Spanish paella, and Michelin patisserie—one disciplined dish per day.',
    quote:
      '“Breaking down 100 iconic dishes into 4-step mise en place workflows turned intimidating Michelin techniques into my favorite daily ritual.”',
    author: 'Aarav K. · Culinary Track',
    templateId: 'desire-chef-100',
    metrics: { focus: 92, recovery: 88, strain: 15.4 }
  },
  {
    id: 'spotlight-detox',
    title: 'Beat procrastination & phone addiction on schedule',
    image: '/images/focus-detox.jpg',
    eyebrow: 'AVAILABLE ON ALL PLANS',
    description:
      'Reclaim 3+ focused hours every day with phone-free morning anchors, single-tab 45-minute sprints, and nightly Top-3 planning workflows calibrated to finish your goals on time.',
    quote:
      '“Taskler’s 5-minute friction rule and strain tracking cut my doom-scrolling by 70% in two weeks and helped me ship my capstone early.”',
    author: 'Samantha S. · Focus Track',
    templateId: 'desire-detox',
    metrics: { focus: 86, recovery: 91, strain: 14.2 }
  },
  {
    id: 'spotlight-wealth',
    title: 'Eliminate debt & automate 6-month savings',
    image: '/images/wealth-freedom.jpg',
    eyebrow: 'AVAILABLE ON ALL PLANS',
    description:
      'Spot silent spending leaks, automate payday splits, and execute a weekly debt-snowball checklist without spreadsheets overwhelming your schedule.',
    quote:
      '“Having a 10-minute weekly cashflow workflow removed my money anxiety and got me debt-free three months ahead of my target date.”',
    author: 'Ali M. · Wealth Track',
    templateId: 'desire-debt-free',
    metrics: { focus: 89, recovery: 85, strain: 12.8 }
  },
  {
    id: 'spotlight-language',
    title: 'Speak fluently & command every stage',
    image: '/images/language-global.jpg',
    eyebrow: 'AVAILABLE ON ALL PLANS',
    description:
      'Replace passive flashcard tapping with 15-minute native audio shadowing, daily voice memos, and progressive confidence ladders so real-world fluency sticks.',
    quote:
      '“Practicing 20 minutes out loud every morning built more speaking confidence in 8 weeks than three years of classroom study.”',
    author: 'Michael J. · Fluency Track',
    templateId: 'desire-language',
    metrics: { focus: 94, recovery: 84, strain: 13.9 }
  }
];

const OPTIONAL_DISCIPLINE_TASKS = [
  { title: '15m Phone-Free Morning Ignition & Daylight Anchor', mins: 15, isKeystone: true },
  { title: '25m Zero-Distraction Deep Work Sprint (Single Tab)', mins: 25, isKeystone: true },
  { title: '10m Expense Leak & Daily Budget Check', mins: 10, isKeystone: false },
  { title: '20m Out-Loud Language Shadowing & Voice Drill', mins: 20, isKeystone: false },
  { title: '2L Hydration + 10m Mobility & Sugar-Free Shield', mins: 15, isKeystone: false },
  { title: 'Evening Digital Sunset & Tomorrow’s Top-3 Plan', mins: 15, isKeystone: true }
];

function inferCategoryFromGoalText(text: string): CreateGoalInput['category'] {
  const lower = text.toLowerCase();
  if (/chef|cook|culinary|recipe|recipes|gastronomy|michelin|cuisine|pastry|bake|food|kitchen/.test(lower)) {
    return 'culinary';
  }
  if (/muscle|muscular|fitness|gym|weight|kg|fat|health|sleep|workout|run|marathon|diet|sugar|burnout|6\s*am/.test(lower)) {
    return 'fitness';
  }
  if (/study|studies|book|books|exam|upsc|sat|cfa|neet|jee|college|degree|learn|read/.test(lower)) {
    return 'exam';
  }
  if (/trad|crypto|bitcoin|btc|eth|chart|indicator|rsi|macd|stock|forex|wealth|invest|debt|budget|saving/.test(lower)) {
    return 'finance';
  }
  if (/code|coding|ai|react|app|saas|software|startup|dev|language|speak|english|spanish/.test(lower)) {
    return 'skills';
  }
  if (/job|career|interview|hire|promotion|public speaking|confidence/.test(lower)) {
    return 'career';
  }
  return 'other';
}

const HERO_SLIDES = [
  {
    id: 'taskler-band',
    badge: 'TASKLER.AI · GOAL EXECUTION & DISCIPLINE OS',
    headline: 'Set any goal. Follow the workflow. Finish on time.',
    quote: '“We are what we repeatedly do. Excellence, then, is not an act, but a structured daily system.”',
    subtitle:
      'TASKLER.AI transforms ambitious goals into phased roadmaps, guided daily micro-steps, and live Focus, Recovery & Strain telemetry—synced directly with the Taskler Band so you complete every mission on schedule.',
    image: '/images/taskler-hero-symbol.jpg',
    imageAlt: 'TASKLER.AI symbol — winged chevron and radiant star over frosted alabaster hero theme',
    templateId: 'desire-detox'
  },
  {
    id: 'chef-100',
    badge: '100 RECIPES IN 100 DAYS · CHEF CHALLENGE',
    headline: 'Master 100 global restaurant recipes in 100 days',
    quote: '“Cooking is an art of precision—mastery comes one disciplined day at a time.”',
    subtitle:
      'From Escoffier mother sauces and Milanese risotto to Tokyo nigiri, Hyderabadi dum biryani, and Michelin beef wellington—guided day by day.',
    image: '/images/culinary.jpg',
    imageAlt: 'Michelin-style saffron risotto with seared scallops and micro-herbs',
    templateId: 'desire-chef-100'
  },
  {
    id: 'world-struggles',
    badge: 'WORLD-STRUGGLE WORKFLOWS · DEFINED TIMELINES',
    headline: 'Conquer procrastination, debt, and burnout on schedule',
    quote: '“You do not rise to the level of your goals. You fall to the level of your systems.”',
    subtitle:
      'Guided micro-step workflows for phone detox, debt elimination, fluent speaking, 6 AM mornings, and sustained energy.',
    image: '/images/focus-detox.jpg',
    imageAlt: 'Sunlit architectural desk with golden hourglass and prism light',
    templateId: 'desire-detox'
  }
];

function WhoopRing({
  valueLabel,
  subLabel,
  percent,
  strokeColor,
  size = 96
}: {
  valueLabel: string;
  subLabel: string;
  percent: number;
  strokeColor: string;
  size?: number;
}) {
  const clamped = Math.max(4, Math.min(100, percent));
  const r = (size - 14) / 2;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ - (clamped / 100) * circ;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg className="transform -rotate-90" width={size} height={size}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke="#E5E7EB"
            strokeWidth="7"
            fill="transparent"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={strokeColor}
            strokeWidth="7"
            strokeDasharray={circ}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-[#141414]">
          <span className="text-lg font-extrabold font-mono-telemetry leading-none">{valueLabel}</span>
        </div>
      </div>
      <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#4A4A4F]">{subLabel}</span>
    </div>
  );
}

export const HomePage: React.FC<HomePageProps> = ({
  user,
  stats,
  goals,
  activeGoal,
  activeGoalDetails,
  onSelectGoal,
  onOpenNewGoal,
  onQuickLaunchGoal,
  onNavigateTab,
  onUpdateUser,
  onOpenAuth,
  onSignOut,
  onOpenSettings,
  onOpenAICoach,
  onOpenHealthChat,
  onAddTask,
  onAddToCart,
  onOpenCart,
  fontStyle,
  onChangeFontStyle,
  healthChat
}) => {
  const [heroSlideIdx, setHeroSlideIdx] = useState(0);
  const [spotlightModalItem, setSpotlightModalItem] = useState<(typeof WHOOP_SPOTLIGHT_CARDS)[number] | null>(null);
  const [spotlightIndex, setSpotlightIndex] = useState(0);

  // Taskler Band Product Configurator & Add-Ons State
  const [selectedFinishId, setSelectedFinishId] = useState<string>(BAND_FINISHES[0].id);
  const [selectedSize, setSelectedSize] = useState<string>(BAND_SIZES[0]);
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>(['addon-battery']);
  const [bandAddedFlash, setBandAddedFlash] = useState(false);

  // Instant Goal Launcher
  const [quickGoalText, setQuickGoalText] = useState('');
  const [quickGoalCategory, setQuickGoalCategory] = useState<
    'auto' | 'culinary' | 'fitness' | 'exam' | 'finance' | 'skills'
  >('auto');
  const [launchingGoal, setLaunchingGoal] = useState(false);

  // Recommended Carousel Filter & Scroll Progress
  const [templateFilter, setTemplateFilter] = useState<
    'all' | 'struggles' | 'culinary' | 'fitness' | 'exam' | 'finance' | 'skills'
  >('all');
  const recommendedRef = useRef<HTMLDivElement>(null);
  const [recommendedProgress, setRecommendedProgress] = useState(25);

  // Global Page Scroll Progress & Back-to-Top
  const [pageScrollPct, setPageScrollPct] = useState(0);
  const [showBackToTop, setShowBackToTop] = useState(false);

  // Footer quick email launch
  const [footerEmail, setFooterEmail] = useState('');

  // Profile state
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar_url || '');
  const [savingUser, setSavingUser] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Quick Task Add-on state
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDuration, setNewTaskDuration] = useState(30);
  const [newTaskIsKeystone, setNewTaskIsKeystone] = useState(false);
  const [addingTask, setAddingTask] = useState(false);
  const [addedOptionalMap, setAddedOptionalMap] = useState<Record<string, boolean>>({});
  const [taskAddMessage, setTaskAddMessage] = useState<string | null>(null);

  // Focus Timer state
  const [timerSeconds, setTimerSeconds] = useState(25 * 60);
  const [timerActive, setTimerActive] = useState(false);
  const [timerDuration, setTimerDuration] = useState(25);

  const activeDomain = getGoalDomainVisuals(activeGoal);

  const previewGoalCategory =
    quickGoalCategory === 'auto'
      ? quickGoalText.trim()
        ? inferCategoryFromGoalText(quickGoalText)
        : activeGoal?.category || 'culinary'
      : quickGoalCategory;
  const liveInputVisual = getGoalDomainVisuals({
    title: quickGoalText || activeGoal?.title || 'Chef 100 Recipes',
    category: previewGoalCategory as Goal['category']
  });

  useEffect(() => {
    setName(user?.name || '');
    setEmail(user?.email || '');
    setAvatarUrl(user?.avatar_url || '');
  }, [user]);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setShowBackToTop(scrollTop > 420);
      if (docHeight > 0) {
        setPageScrollPct(Math.min(100, Math.max(0, Math.round((scrollTop / docHeight) * 100))));
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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

  const launchTemplateById = async (templateId: string) => {
    const tmpl = DESIRE_TEMPLATES.find((t) => t.id === templateId);
    if (!tmpl) return;
    setLaunchingGoal(true);
    try {
      await onQuickLaunchGoal({
        title: tmpl.title,
        category: tmpl.category,
        target_outcome: tmpl.target,
        baseline: tmpl.baseline,
        duration_weeks: tmpl.weeks,
        daily_time_minutes: tmpl.mins,
        pacing: tmpl.pacing,
        constraints: tmpl.constraints
      });
    } finally {
      setLaunchingGoal(false);
    }
  };

  const handleInstantGoalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = quickGoalText.trim();
    if (!cleaned || launchingGoal) return;

    setLaunchingGoal(true);
    try {
      const resolvedCategory =
        quickGoalCategory === 'auto' ? inferCategoryFromGoalText(cleaned) : quickGoalCategory;
      const isChefChallenge = resolvedCategory === 'culinary';

      await onQuickLaunchGoal({
        title: cleaned,
        category: resolvedCategory,
        target_outcome: isChefChallenge
          ? 'Master 100 internationally recognized restaurant dishes across global cuisines with daily technique & plating'
          : `Complete "${cleaned}" within a defined timeline using structured phases, daily discipline, and guided workflows`,
        baseline: 'Starting baseline captured on TasklerAI Studio',
        duration_weeks: isChefChallenge ? 15 : 12,
        daily_time_minutes: isChefChallenge ? 60 : 45,
        pacing: 'balanced',
        constraints: isChefChallenge ? '1 international restaurant dish daily' : 'Focused daily micro-steps'
      });
      setQuickGoalText('');
    } catch (err) {
      console.error('Failed to launch goal:', err);
    } finally {
      setLaunchingGoal(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingUser(true);
    setProfileError(null);
    try {
      await onUpdateUser({ name, email, avatar_url: avatarUrl });
      setIsEditingProfile(false);
    } catch (err: any) {
      setProfileError(err.message || 'Unable to update profile');
    } finally {
      setSavingUser(false);
    }
  };

  const addTaskDirect = async (titleText: string, mins: number, isKeystone: boolean) => {
    if (!user) {
      onOpenAuth('login');
      return;
    }
    if (!activeGoal) {
      onOpenNewGoal({ title: titleText });
      return;
    }
    setAddingTask(true);
    setTaskAddMessage(null);
    try {
      if (onAddTask) {
        await onAddTask(activeGoal.id, {
          title: titleText,
          time_estimate_mins: mins,
          is_keystone: isKeystone,
          category: 'action'
        });
      }
      setAddedOptionalMap((prev) => ({ ...prev, [titleText]: true }));
      setTaskAddMessage(`Added "${titleText}" to ${activeGoal.title}`);
      setTimeout(() => setTaskAddMessage(null), 3500);
    } catch (err: any) {
      console.error(err);
    } finally {
      setAddingTask(false);
    }
  };

  const handleQuickAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newTaskTitle.trim();
    if (!cleaned) return;
    await addTaskDirect(cleaned, newTaskDuration, newTaskIsKeystone);
    setNewTaskTitle('');
  };

  const scrollCarousel = (
    ref: React.RefObject<HTMLDivElement | null>,
    direction: 'prev' | 'next',
    setProgress: React.Dispatch<React.SetStateAction<number>>
  ) => {
    const el = ref.current;
    if (!el) return;
    const step = el.clientWidth * 0.75;
    const nextLeft = direction === 'next' ? el.scrollLeft + step : el.scrollLeft - step;
    el.scrollTo({ left: nextLeft, behavior: 'smooth' });
    setTimeout(() => {
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 0) {
        setProgress(100);
      } else {
        const pct = Math.min(100, Math.max(20, Math.round(((el.scrollLeft + el.clientWidth) / el.scrollWidth) * 100)));
        setProgress(pct);
      }
    }, 300);
  };

  const handleCarouselScroll = (
    ref: React.RefObject<HTMLDivElement | null>,
    setProgress: React.Dispatch<React.SetStateAction<number>>
  ) => {
    const el = ref.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    const pct = Math.min(100, Math.max(20, Math.round(((el.scrollLeft + el.clientWidth) / el.scrollWidth) * 100)));
    setProgress(pct);
  };

  const nextKeystoneTask =
    activeGoalDetails?.tasks.find((t) => t.is_keystone === 1 && t.status === 'pending') ||
    activeGoalDetails?.tasks.find((t) => t.status === 'pending');

  const pendingTasksList = activeGoalDetails?.tasks.filter((t) => t.status === 'pending') || [];
  const completedTasksCount = activeGoalDetails?.tasks.filter((t) => t.status === 'completed').length || 0;
  const progressPercent = activeGoal?.progress_percent || 0;

  // Compute WHOOP-style telemetry rings dynamically from real user data
  const focusScore = stats?.overall_completion ?? progressPercent ?? 74;
  const readinessScore = activeGoal ? Math.min(100, Math.max(45, 65 + (activeGoal.streak_days || 0) * 5)) : 85;
  const dailyStrainScore = activeGoal
    ? Math.min(21, Number((8.4 + (activeGoal.daily_time_minutes || 45) / 10 + (completedTasksCount % 5) * 0.6).toFixed(1)))
    : 14.2;
  const strainPercent = Math.round((dailyStrainScore / 21) * 100);

  const filteredTemplates = DESIRE_TEMPLATES.filter((t) => {
    if (templateFilter === 'all') return true;
    if (templateFilter === 'struggles') return Boolean(t.struggleGroup);
    if (templateFilter === 'skills') return t.category === 'skills' || t.category === 'career' || t.category === 'other';
    return t.category === templateFilter;
  });

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const currentHeroSlide = HERO_SLIDES[heroSlideIdx] || HERO_SLIDES[0];
  const showingActiveMissionSlide = heroSlideIdx === 3 && Boolean(activeGoal);

  const selectedFinish = BAND_FINISHES.find((f) => f.id === selectedFinishId) || BAND_FINISHES[0];
  const selectedAddons = BAND_ADDONS.filter((a) => selectedAddonIds.includes(a.id));

  const toggleBandAddon = (id: string) => {
    setSelectedAddonIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleAddConfiguredBandToCart = (openDrawerAfter = false) => {
    if (!onAddToCart) return;
    onAddToCart({
      id: `band-${selectedFinish.id}-${selectedSize}`,
      title: 'Taskler Band Pro (Gen 1)',
      subtitle: `${selectedFinish.name} · ${selectedSize}`,
      price: TASKLER_BAND_BASE_PRICE,
      quantity: 1,
      image: '/images/taskler-band.jpg'
    });
    selectedAddons.forEach((addon) => {
      onAddToCart({
        id: addon.id,
        title: addon.name,
        subtitle: addon.badge,
        price: addon.price,
        quantity: 1,
        image: '/images/taskler-band.jpg',
        isAddon: true
      });
    });
    setBandAddedFlash(true);
    setTimeout(() => setBandAddedFlash(false), 2600);
    if (openDrawerAfter && onOpenCart) {
      onOpenCart();
    }
  };

  return (
    <div className="w-full bg-transparent text-[#141414]">
      {/* Global Scroll-Progress Indicator Bar */}
      <div className="fixed top-0 left-0 right-0 h-[3px] bg-transparent z-[60] pointer-events-none">
        <div
          className="h-full bg-gradient-to-r from-[#141414] via-[#4A53FF] to-[#0093E9] transition-all duration-150"
          style={{ width: `${pageScrollPct}%` }}
        />
      </div>

      {/* ========================================================================
          SECTION 1: SEAMLESS TOTAL-THEME HERO WITH TASKLER.AI SYMBOL BACKGROUND
      ======================================================================== */}
      <section className="relative w-full -mt-[72px] pt-[72px] bg-transparent text-[#141414] overflow-hidden">
        {/* Full-Bleed Total-Theme Hero Background (TASKLER.AI Symbol) */}
        {!showingActiveMissionSlide && heroSlideIdx === 0 && (
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[620px] xl:h-[680px] z-0">
            <img
              src="/images/taskler-hero-symbol.jpg"
              alt="TASKLER.AI symbol — winged chevron and radiant star over frosted alabaster hero theme"
              className="hidden lg:block w-full h-full object-cover object-[72%_44%] [mask-image:linear-gradient(to_bottom,#000_74%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,#000_74%,transparent_100%)]"
            />
          </div>
        )}

        <div className="max-w-[1440px] mx-auto px-[6%] pt-10 pb-14 lg:pt-16 lg:pb-20 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center min-h-[460px] lg:min-h-[520px]">
            {/* Left Half: Clean Samsung-Scale H1 + Subheadline + Single Primary Pill CTA */}
            <div className="lg:col-span-6 max-w-[540px] animate-fadeIn">
              <div className="text-[12px] font-medium uppercase tracking-[0.14em] text-[#55555A] mb-2.5">
                <span>{showingActiveMissionSlide ? activeDomain.badge : currentHeroSlide.badge}</span>
                {user && <span className="text-[#55555A]"> · {user.name.split(' ')[0]}</span>}
              </div>

              <h1 className="whoop-hero-title">
                {showingActiveMissionSlide ? activeGoal!.title : currentHeroSlide.headline}
              </h1>

              <p className="samsung-lead mt-[14px]">
                {showingActiveMissionSlide ? activeGoal!.target_outcome : currentHeroSlide.subtitle}
              </p>

              <blockquote className="mt-3 text-[12.5px] italic text-[#55555A] leading-relaxed">
                {showingActiveMissionSlide
                  ? '“Small daily disciplines, executed on a clear timeline, produce extraordinary results.”'
                  : currentHeroSlide.quote}
              </blockquote>

              {/* Single Signature Primary Pill CTA */}
              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => scrollToSection('whoop-spotlight-carousel')}
                  className="samsung-pill-cta"
                >
                  Explore more
                </button>
              </div>
            </div>

            {/* Right Half: Clear Open Stage for Hero Symbol Background on Desktop / Masked Symbol on Mobile & Theme Slides */}
            <div className="lg:col-span-6 relative animate-fadeIn flex items-center justify-center">
              {!showingActiveMissionSlide && heroSlideIdx === 0 ? (
                <ScrollParallax speed={12} scaleRange={[0.98, 1.02]} className="w-full">
                  <div className="relative w-full aspect-[16/10] flex items-center justify-center lg:opacity-0">
                    <img
                      src="/images/taskler-hero-symbol.jpg"
                      alt="TASKLER.AI symbol — winged chevron and radiant star"
                      className="w-full h-full object-cover object-[76%_center] [mask-image:radial-gradient(ellipse_85%_85%_at_65%_50%,#000_60%,transparent_100%)] [-webkit-mask-image:radial-gradient(ellipse_85%_85%_at_65%_50%,#000_60%,transparent_100%)]"
                    />
                  </div>
                </ScrollParallax>
              ) : (
                <ScrollParallax speed={16} scaleRange={[0.98, 1.02]} className="w-full">
                  <div className="relative w-full aspect-[16/10] flex items-center justify-center">
                    <img
                      src={showingActiveMissionSlide ? activeDomain.image : currentHeroSlide.image}
                      alt={showingActiveMissionSlide ? activeDomain.imageAlt : currentHeroSlide.imageAlt}
                      className="w-full h-full object-contain sm:object-cover [mask-image:radial-gradient(ellipse_82%_82%_at_54%_50%,#000_62%,transparent_100%)] [-webkit-mask-image:radial-gradient(ellipse_82%_82%_at_54%_50%,#000_62%,transparent_100%)] drop-shadow-[0_18px_32px_rgba(20,20,20,0.08)] transition-transform duration-700"
                    />
                  </div>
                </ScrollParallax>
              )}
            </div>
          </div>

          {/* Subtle Secondary Links Row Beneath Hero Focal Area */}
          <div className="mt-8 pt-5 border-t border-[#E0E2E7]/70 flex flex-wrap items-center justify-between gap-4 text-[13px]">
            <div className="flex flex-wrap items-center gap-6">
              {[
                { idx: 0, label: 'Taskler Band' },
                { idx: 1, label: '100-Day Chef' },
                { idx: 2, label: 'World Struggles' },
                ...(activeGoal ? [{ idx: 3, label: 'Active Mission' }] : [])
              ].map((slide) => (
                <button
                  key={slide.idx}
                  type="button"
                  onClick={() => setHeroSlideIdx(slide.idx)}
                  className={`pb-0.5 border-b transition-all cursor-pointer ${
                    heroSlideIdx === slide.idx
                      ? 'border-[#141414] text-[#141414] font-semibold'
                      : 'border-transparent text-[#55555A] hover:text-[#141414] font-medium'
                  }`}
                >
                  {slide.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => scrollToSection('taskler-band-store')}
                className="inline-flex items-center gap-1.5 text-[#141414] hover:opacity-65 font-medium underline underline-offset-4 transition-opacity cursor-pointer"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Buy Band &amp; Add-Ons</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  showingActiveMissionSlide
                    ? onNavigateTab('today')
                    : activeGoal && heroSlideIdx === 0
                    ? onNavigateTab('roadmap')
                    : launchTemplateById(currentHeroSlide.templateId)
                }
                disabled={launchingGoal}
                className="text-[#141414] hover:opacity-65 font-medium underline underline-offset-4 transition-opacity cursor-pointer"
              >
                {showingActiveMissionSlide
                  ? `Execute Today (${pendingTasksList.length})`
                  : heroSlideIdx === 1
                  ? 'Start 100-Day Chef'
                  : 'Build Guided Roadmap'}
              </button>
            </div>
          </div>

          {/* Enterprise 3-Step Product Clarity Frame ("What TASKLER.AI Does") */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                step: '01 · DEFINE GOAL & DEADLINE',
                title: 'Enter Any Ambition',
                desc: 'Choose a timeline for cooking 100 chef recipes, beating procrastination, becoming debt-free, fitness, or career mastery.'
              },
              {
                step: '02 · GUIDED AI WORKFLOWS',
                title: 'Zero-Guesswork Daily Steps',
                desc: 'TASKLER.AI structures multi-phase milestones, 3–5 minute micro-steps, and TasklerAI Copilot guidance tailored to your schedule.'
              },
              {
                step: '03 · TRACK & ACHIEVE ON BAND',
                title: 'Finish With Discipline',
                desc: 'Monitor Focus, Recovery & Daily Strain rings on your dashboard and Taskler Band to hit 100% completion on time.'
              }
            ].map((pillar) => (
              <div
                key={pillar.step}
                className="rounded-2xl bg-white border border-[#E0E2E7] shadow-[0_8px_24px_-12px_rgba(20,20,20,0.08)] p-6 space-y-2 hover:border-[#141414]/40 transition-colors"
              >
                <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#4A4A4F]">
                  {pillar.step}
                </div>
                <div className="text-base font-bold text-[#141414]">{pillar.title}</div>
                <p className="text-xs text-[#4A4A4F] leading-relaxed">{pillar.desc}</p>
              </div>
            ))}
          </div>

          {/* Frosted White Telemetry Bar: Instant Goal & Timeline Architect */}
          <div className="mt-8 bg-white rounded-[20px] p-6 border border-[#E0E2E7] shadow-[0_14px_36px_-14px_rgba(20,20,20,0.08)]">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <img
                  src={liveInputVisual.image}
                  alt={liveInputVisual.imageAlt}
                  className="h-10 w-14 rounded-xl object-cover border border-[#E0E2E7] shrink-0"
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-[#141414]" />
                    <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#141414]">
                      TasklerAI Goal &amp; Timeline Architect
                    </span>
                  </div>
                  <div className="text-[11px] text-[#4A4A4F]">
                    Matched Theme: <strong className="text-[#141414]">{liveInputVisual.badge}</strong> · Finish your goal in a defined time
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                {[
                  { id: 'auto', label: 'Auto-Detect' },
                  { id: 'culinary', label: 'Chef / 100 Recipes' },
                  { id: 'fitness', label: 'Health / Sleep' },
                  { id: 'exam', label: 'Books / Exams' },
                  { id: 'finance', label: 'Debt / Trading' },
                  { id: 'skills', label: 'Language / Tech' }
                ].map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setQuickGoalCategory(cat.id as any)}
                    className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer border ${
                      quickGoalCategory === cat.id
                        ? 'bg-[#141414] text-white border-[#141414]'
                        : 'bg-[#F8F9FB] text-[#4A4A4F] hover:text-[#141414] border-[#E0E2E7]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleInstantGoalSubmit} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                required
                value={quickGoalText}
                onChange={(e) => setQuickGoalText(e.target.value)}
                placeholder="Enter your goal (e.g. Become a chef with 100 recipes, Beat procrastination, Become debt-free)..."
                className="flex-1 px-4 py-3 rounded-full bg-[#F8F9FB] border border-[#E0E2E7] focus:border-[#141414] text-[#141414] placeholder-[#4A4A4F]/70 text-sm focus:outline-none transition-all"
              />
              <button
                type="submit"
                disabled={launchingGoal || !quickGoalText.trim()}
                className="samsung-pill-cta disabled:opacity-45 shrink-0 inline-flex items-center justify-center gap-2"
              >
                {launchingGoal ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Building...</span>
                  </>
                ) : (
                  <>
                    <span>Build Roadmap</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* ========================================================================
          SECTION 2 (FROSTED RETAIL THEME):
          "The system proven to finish every goal" + 4-CARD PORTRAIT CAROUSEL WITH '+' MODALS
      ======================================================================== */}
      <section id="whoop-spotlight-carousel" className="w-full bg-transparent text-[#141414] py-16 lg:py-20">
        <div className="max-w-[1440px] mx-auto px-[6%] space-y-10">
          <ScrollReveal direction="up">
            <div className="max-w-3xl space-y-4">
              <h2 className="whoop-section-title text-[#141414] tracking-[-0.025em]">
                The system proven to finish every goal
              </h2>
              <p className="samsung-lead text-[#4A4A4F]">
                Taskler combines 24/7 daily workflow structure, strain &amp; readiness telemetry, and AI coaching so you complete your ambitions on schedule. Click <strong className="text-[#141414]">+</strong> on any track to inspect live metrics and member stories.
              </p>
            </div>
          </ScrollReveal>

          {/* 4-Card Portrait Feature Carousel */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {WHOOP_SPOTLIGHT_CARDS.map((card, idx) => (
              <ScrollReveal key={card.id} delayMs={idx * 70} direction="scale">
                <div
                  onClick={() => {
                    setSpotlightIndex(idx);
                    setSpotlightModalItem(card);
                  }}
                  className="relative rounded-[20px] overflow-hidden aspect-[3/4] bg-white border border-[#E0E2E7] shadow-[0_14px_36px_-14px_rgba(20,20,20,0.12)] group cursor-pointer"
                >
                  <img
                    src={card.image}
                    alt={card.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-black/15 to-black/65" />

                  <div className="absolute top-5 left-5 right-5">
                    <h3 className="text-xl font-semibold text-white leading-snug">{card.title}</h3>
                  </div>

                  {/* Circular White '+' Button bottom-right */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSpotlightIndex(idx);
                      setSpotlightModalItem(card);
                    }}
                    aria-label={`Inspect ${card.title}`}
                    className="absolute bottom-4 right-4 h-10 w-10 rounded-full bg-white hover:bg-[#141414] text-[#141414] hover:text-white border border-[#E0E2E7] flex items-center justify-center shadow-lg transition-all cursor-pointer"
                  >
                    <Plus className="h-5 w-5" />
                  </button>
                </div>
              </ScrollReveal>
            ))}
          </div>

          {/* 2-Dot Pagination Indicator */}
          <div className="flex items-center justify-center gap-2 pt-1">
            <span className="h-2 w-2 rounded-full bg-[#141414]" />
            <span className="h-2 w-2 rounded-full bg-[#D1D5DB]" />
          </div>
        </div>
      </section>

      {/* ========================================================================
          SECTION 2.5 (PAGE 3 OF WEBSITE):
          CINEMATIC 3D SCROLL-BASED TASKLER BAND WEARABLE EXPERIENCE
      ======================================================================== */}
      <Suspense
        fallback={
          <section
            id="taskler-band-store"
            className="w-full h-[70vh] bg-[#08090B] text-white flex items-center justify-center"
          >
            <div className="flex items-center gap-3 text-xs font-mono uppercase tracking-[0.2em] text-[#FFAD24]">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Loading 3D Taskler Band Experience...</span>
            </div>
          </section>
        }
      >
        <TasklerBandExperience
          selectedFinishId={selectedFinishId}
          onSelectFinish={setSelectedFinishId}
          selectedSize={selectedSize}
          onSelectSize={setSelectedSize}
          selectedAddonIds={selectedAddonIds}
          onToggleAddon={toggleBandAddon}
          onAddConfiguredBand={handleAddConfiguredBandToCart}
          bandAddedFlash={bandAddedFlash}
          onJoinMovement={() => (user ? onOpenNewGoal() : onOpenAuth('signup'))}
        />
      </Suspense>

      {/* ========================================================================
          SECTION 3 (FROSTED RETAIL TELEMETRY STUDIO):
          "What makes TasklerAI different makes it better" + LIVE 3-RING TELEMETRY & EXECUTION STUDIO
      ======================================================================== */}
      <section className="w-full bg-transparent text-[#141414] py-16 lg:py-20">
        <div className="max-w-[1440px] mx-auto px-[6%] space-y-10">
          <ScrollReveal direction="up">
            <h2 className="whoop-section-title text-[#141414] tracking-[-0.025em] max-w-4xl">
              What makes TasklerAI different makes it better
            </h2>
          </ScrollReveal>

          {/* Frosted White Telemetry & Daily Execution Cockpit */}
          <ScrollParallax speed={12} scaleRange={[0.99, 1.01]}>
          <ScrollReveal direction="up" delayMs={60}>
            <div className="whoop-app-card rounded-[24px] p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left 5 Cols: 3-Ring Telemetry Dial + Monitor Pills */}
              <div className="lg:col-span-5 space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#4A4A4F]">
                      Live Mission Telemetry
                    </div>
                    <div className="text-lg font-bold text-[#141414] mt-0.5">
                      {activeGoal ? activeGoal.title : 'Taskler Band Readiness'}
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#F8F9FB] border border-[#E0E2E7] text-[10px] font-mono text-[#4A4A4F]">
                    TODAY
                  </span>
                </div>

                {/* Signature 3 Rings: Focus (Charcoal #141414), Recovery/Streak (Green #16A34A), Strain (Blue #0077ED) */}
                <div className="whoop-app-subcard rounded-2xl p-5 flex items-center justify-around gap-3">
                  <WhoopRing
                    valueLabel={`${focusScore}%`}
                    subLabel="FOCUS"
                    percent={focusScore}
                    strokeColor="#141414"
                    size={94}
                  />
                  <WhoopRing
                    valueLabel={`${readinessScore}%`}
                    subLabel="RECOVERY"
                    percent={readinessScore}
                    strokeColor="#16A34A"
                    size={94}
                  />
                  <WhoopRing
                    valueLabel={`${dailyStrainScore}`}
                    subLabel="STRAIN"
                    percent={strainPercent}
                    strokeColor="#0077ED"
                    size={94}
                  />
                </div>

                {/* Health Monitor & Stress / Pace Pills */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="whoop-app-subcard rounded-2xl p-4 space-y-1.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#4A4A4F]">
                      GOAL MONITOR &gt;
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#16A34A]">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>ON SCHEDULE</span>
                    </div>
                    <div className="text-[11px] text-[#4A4A4F]">
                      {stats?.completed_tasks ?? completedTasksCount} Completed Tasks
                    </div>
                  </div>

                  <div className="whoop-app-subcard rounded-2xl p-4 space-y-1.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#4A4A4F]">
                      DAILY PACE &gt;
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#141414]">
                      <Activity className="h-4 w-4 text-[#0077ED]" />
                      <span>{dailyStrainScore} · OPTIMAL</span>
                    </div>
                    <div className="text-[11px] text-[#4A4A4F]">
                      {activeGoal ? `${activeGoal.duration_weeks}w Timeline` : 'Ready for Launch'}
                    </div>
                  </div>
                </div>

                {/* Focus Timer Module inside Frosted Frame */}
                <div className="whoop-app-subcard rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#141414]">
                      <Zap className="h-3.5 w-3.5 text-[#141414]" />
                      Focus Sprint Timer
                    </span>
                    <div className="flex items-center gap-1 bg-white border border-[#E0E2E7] rounded-full p-0.5 text-[10px] font-bold">
                      {[15, 25, 45].map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setTimerPreset(m)}
                          className={`px-2.5 py-0.5 rounded-full transition-all cursor-pointer ${
                            timerDuration === m ? 'bg-[#141414] text-white' : 'text-[#4A4A4F] hover:text-[#141414]'
                          }`}
                        >
                          {m}m
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="text-4xl font-extrabold text-[#141414] font-mono-telemetry tracking-tight">
                        {formatTimer(timerSeconds)}
                      </div>
                      <p className="text-[11px] text-[#4A4A4F] mt-0.5 truncate max-w-[180px]">
                        {nextKeystoneTask ? nextKeystoneTask.title : 'Deep deliberate sprint'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setTimerActive(!timerActive)}
                        className="px-4 py-2 rounded-full bg-[#141414] hover:bg-white text-white hover:text-[#141414] border-[1.5px] border-[#141414] text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        {timerActive ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                        <span>{timerActive ? 'Pause' : 'Start'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setTimerActive(false);
                          setTimerSeconds(timerDuration * 60);
                        }}
                        aria-label="Reset timer"
                        className="p-2 rounded-full border border-[#E0E2E7] bg-white text-[#4A4A4F] hover:text-[#141414] hover:border-[#141414] transition-colors cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right 7 Cols: Today's Priority Queue + Quick Injector + Optional Discipline Tasks */}
              <div className="lg:col-span-7 space-y-5">
                <div className="whoop-app-subcard rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-[#141414]" />
                      <h3 className="font-bold text-sm uppercase tracking-wider text-[#141414]">
                        Today&apos;s Guided Workflow
                      </h3>
                    </div>
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#141414] text-white font-bold font-mono">
                      {pendingTasksList.length} pending
                    </span>
                  </div>

                  {pendingTasksList.length > 0 ? (
                    <div className="space-y-2.5">
                      {pendingTasksList.slice(0, 3).map((task) => (
                        <div
                          key={task.id}
                          onClick={() => onNavigateTab('today')}
                          className="p-3.5 rounded-xl bg-white hover:bg-[#F4F5F7] border border-[#E0E2E7] transition-colors cursor-pointer flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-xs sm:text-sm font-bold text-[#141414] truncate">{task.title}</span>
                              {task.is_keystone === 1 && (
                                <span className="px-2 py-0.5 rounded-full bg-[#141414] text-white text-[9px] font-bold uppercase shrink-0">
                                  Keystone
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-[#4A4A4F] mt-1 flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              <span>{task.time_estimate_mins}m workflow</span>
                            </div>
                          </div>
                          <ChevronRight className="h-4 w-4 text-[#4A4A4F] shrink-0" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-6 text-center bg-white rounded-xl text-xs text-[#4A4A4F] space-y-1.5 border border-[#E0E2E7]">
                      <CheckCircle2 className="h-7 w-7 text-[#16A34A] mx-auto" />
                      <div className="font-semibold text-[#141414]">
                        {activeGoal ? 'All tasks completed!' : 'No active mission selected'}
                      </div>
                      <p className="text-[11px]">
                        {user ? 'Launch a mission below or add an optional discipline step.' : 'Sign in to sync your daily execution queue.'}
                      </p>
                    </div>
                  )}
                </div>

                {/* Quick Task Injector + Optional Daily Discipline Tasks */}
                <div className="whoop-app-subcard rounded-2xl p-5 space-y-4">
                  <form onSubmit={handleQuickAddTask} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#141414] shrink-0">
                      <PlusCircle className="h-4 w-4 text-[#141414]" />
                      <span>Inject Task:</span>
                    </div>
                    <input
                      type="text"
                      required
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      placeholder="Add a step (e.g. Cook Day 1 Béchamel, 25m phone-free sprint)..."
                      className="flex-1 px-3.5 py-2.5 rounded-full bg-white border border-[#E0E2E7] focus:border-[#141414] text-xs text-[#141414] placeholder-[#4A4A4F]/60 focus:outline-none"
                    />
                    <div className="flex items-center gap-2">
                      <select
                        value={newTaskDuration}
                        onChange={(e) => setNewTaskDuration(Number(e.target.value))}
                        className="px-3 py-2.5 rounded-full bg-white border border-[#E0E2E7] text-xs font-bold text-[#141414] focus:outline-none"
                      >
                        {[15, 30, 45, 60].map((m) => (
                          <option key={m} value={m} className="bg-white text-[#141414]">
                            {m}m
                          </option>
                        ))}
                      </select>
                      <label className="flex items-center gap-1 text-[11px] font-semibold text-[#141414] px-3 py-2.5 rounded-full bg-white border border-[#E0E2E7] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newTaskIsKeystone}
                          onChange={(e) => setNewTaskIsKeystone(e.target.checked)}
                          className="accent-[#141414]"
                        />
                        <span>Keystone</span>
                      </label>
                      <button
                        type="submit"
                        disabled={addingTask || !newTaskTitle.trim()}
                        className="px-5 py-2.5 rounded-full bg-white hover:bg-[#141414] disabled:opacity-45 text-[#141414] hover:text-white border-[1.5px] border-[#141414] text-xs font-semibold shrink-0 transition-all cursor-pointer"
                      >
                        {addingTask ? 'Adding...' : 'Add'}
                      </button>
                    </div>
                  </form>

                  <div className="pt-3 border-t border-[#E0E2E7]">
                    <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#4A4A4F] mb-2">
                      Optional Daily Discipline Tasks (1-Click Add to Today):
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {OPTIONAL_DISCIPLINE_TASKS.map((opt) => {
                        const isAdded = Boolean(addedOptionalMap[opt.title]);
                        return (
                          <button
                            key={opt.title}
                            type="button"
                            disabled={addingTask || isAdded}
                            onClick={() => addTaskDirect(opt.title, opt.mins, opt.isKeystone)}
                            className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                              isAdded
                                ? 'bg-[#141414] text-white border border-[#141414]'
                                : 'bg-white hover:bg-[#141414] hover:text-white text-[#141414] border border-[#E0E2E7]'
                            }`}
                          >
                            {isAdded ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                            <span>{opt.title}</span>
                            <span className="opacity-65">({opt.mins}m)</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {taskAddMessage && (
                    <div className="text-xs font-semibold text-[#16A34A] flex items-center gap-1.5">
                      <Check className="h-3.5 w-3.5" />
                      <span>{taskAddMessage}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </ScrollReveal>
          </ScrollParallax>

          {/* 2-Column Split below Feature Block */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center pt-6 border-t border-[#E0E2E7]">
            <div className="md:col-span-6">
              <h3 className="text-2xl sm:text-3xl font-bold text-[#141414] tracking-tight">
                No excuses. No guesswork. Just guided execution.
              </h3>
            </div>
            <div className="md:col-span-6 space-y-4">
              <p className="samsung-lead text-[#4A4A4F]">
                Fallen behind on a busy week? TasklerAI’s Pace Coach automatically re-balances upcoming deadlines without burnout—keeping your streak and keystone habits intact.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenAICoach}
                  className="samsung-pill-cta min-h-[44px]"
                >
                  Discover AI Pace Coach
                </button>
                <div className="flex items-center gap-1 bg-white px-2.5 py-1.5 rounded-full border border-[#E0E2E7]">
                  <Type className="h-3.5 w-3.5 text-[#4A4A4F] mr-1" />
                  {[
                    { id: 'apple-pro', label: 'Geometric' },
                    { id: 'innovative-grotesk', label: 'Grotesk' }
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => onChangeFontStyle(f.id as FontStyle)}
                      className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                        fontStyle === f.id ? 'bg-[#141414] text-white' : 'text-[#4A4A4F] hover:text-[#141414]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================
          SECTION 4 (FROSTED RETAIL SURFACE):
          "Your roadmap, your pace." + COLOURFUL WORLD-STRUGGLE & CHEF MISSIONS CAROUSEL
      ======================================================================== */}
      <section id="recommended-carousel" className="w-full bg-white/55 backdrop-blur-sm text-[#141414] py-16 lg:py-20 border-y border-[#E0E2E7]">
        <div className="max-w-[1440px] mx-auto px-[6%] space-y-8">
          <ScrollReveal direction="up">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <h2 className="whoop-section-title text-[#141414] tracking-[-0.025em]">
                  Your roadmap, your pace.
                </h2>
                <p className="samsung-lead text-[#4A4A4F]">
                  Choose from our <strong className="text-[#141414]">100-Day International Chef Challenge</strong> or high-impact <strong className="text-[#141414]">World-Struggle Workflows</strong>—every image and coaching step adapts to your exact goal.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: 'all', label: 'All Missions' },
                  { id: 'struggles', label: 'World Struggles' },
                  { id: 'culinary', label: 'Chef & Culinary' },
                  { id: 'fitness', label: 'Health & Sleep' },
                  { id: 'exam', label: 'Books & Studies' },
                  { id: 'finance', label: 'Debt & Trading' },
                  { id: 'skills', label: 'Languages & Tech' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setTemplateFilter(tab.id as any)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                      templateFilter === tab.id
                        ? 'bg-[#141414] text-white border-[#141414]'
                        : 'bg-white text-[#4A4A4F] hover:text-[#141414] border-[#E0E2E7]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </ScrollReveal>

          {/* Horizontal Peek Track */}
          <div
            ref={recommendedRef}
            onScroll={() => handleCarouselScroll(recommendedRef, setRecommendedProgress)}
            className="flex gap-5 overflow-x-auto no-scrollbar scroll-smooth pb-2"
          >
            {filteredTemplates.map((tmpl) => {
              const isAlreadyActive = goals.some((g) =>
                g.title.toLowerCase().includes(tmpl.title.toLowerCase().substring(0, 15))
              );
              return (
                <div
                  key={tmpl.id}
                  className="w-[78%] sm:w-[44%] lg:w-[24%] shrink-0 bg-white rounded-[20px] p-4 border border-[#E0E2E7] shadow-[0_10px_28px_-14px_rgba(20,20,20,0.08)] flex flex-col justify-between group"
                >
                  <div>
                    <div className="relative rounded-[14px] aspect-[4/3] overflow-hidden border border-[#E0E2E7]">
                      <img
                        src={tmpl.image}
                        alt={tmpl.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/92 backdrop-blur-sm border border-[#E0E2E7] text-[9px] font-bold uppercase tracking-wider text-[#141414]">
                        {tmpl.badge}
                      </span>
                    </div>

                    <div className="pt-4 space-y-1.5">
                      <h3 className="text-base font-bold text-[#141414] leading-snug line-clamp-2 min-h-[44px]">
                        {tmpl.title}
                      </h3>
                      <div className="text-xs font-bold text-[#141414]">
                        {tmpl.id === 'desire-chef-100'
                          ? '100 International Restaurant Recipes · 15 Weeks'
                          : `${tmpl.weeks} Weeks · ${tmpl.mins}m/day Workflow`}
                      </div>
                      <p className="text-xs text-[#4A4A4F] line-clamp-2 leading-relaxed">
                        {tmpl.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4">
                    {isAlreadyActive ? (
                      <button
                        type="button"
                        onClick={() => {
                          const matching = goals.find((g) =>
                            g.title.toLowerCase().includes(tmpl.title.toLowerCase().substring(0, 15))
                          );
                          if (matching) onSelectGoal(matching);
                          onNavigateTab('roadmap');
                        }}
                        className="w-full py-2.5 rounded-full bg-[#141414] hover:bg-white text-white hover:text-[#141414] border-[1.5px] border-[#141414] text-xs font-semibold transition-all cursor-pointer"
                      >
                        Active · Open Roadmap
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => launchTemplateById(tmpl.id)}
                        className="w-full py-2.5 rounded-full bg-white hover:bg-[#141414] text-[#141414] hover:text-white border-[1.5px] border-[#141414] text-xs font-semibold transition-all cursor-pointer"
                      >
                        Start Protocol
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-6 pt-1">
            <div className="flex-1 h-[2px] bg-[#E0E2E7] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#141414] transition-all duration-300"
                style={{ width: `${recommendedProgress}%` }}
              />
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => scrollCarousel(recommendedRef, 'prev', setRecommendedProgress)}
                aria-label="Previous missions"
                className="h-9 w-9 rounded-full border border-[#E0E2E7] bg-white hover:border-[#141414] flex items-center justify-center text-[#141414] transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel(recommendedRef, 'next', setRecommendedProgress)}
                aria-label="Next missions"
                className="h-9 w-9 rounded-full border border-[#E0E2E7] bg-white hover:border-[#141414] flex items-center justify-center text-[#141414] transition-colors cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================
          SECTION 5 (FROSTED ALABASTER RETAIL):
          "What to expect when you join" (3-Up Cards) + ACCOUNT & TASKLERAI COPILOT HUB
      ======================================================================== */}
      <section className="w-full bg-transparent text-[#141414] py-16 lg:py-20">
        <div className="max-w-[1440px] mx-auto px-[6%] space-y-14">
          <div className="space-y-8">
            <ScrollReveal direction="up">
              <h2 className="whoop-section-title text-[#141414] tracking-[-0.025em]">
                What to expect when you join
              </h2>
            </ScrollReveal>

            {/* 3-Column Frosted Cards with Colourful Media */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  title: 'Taskler Band Discipline',
                  body: 'Plan, Track, and Achieve every goal within a defined deadline. No distractions—just daily keystone clarity and habit fidelity.',
                  image: '/images/taskler-band.jpg',
                  action: () => onOpenNewGoal()
                },
                {
                  title: '100-Day Chef & World Workflows',
                  body: 'From 100 internationally recognized restaurant dishes to conquering phone addiction, debt, and stage fear with guided micro-steps.',
                  image: '/images/culinary.jpg',
                  action: () => launchTemplateById('desire-chef-100')
                },
                {
                  title: 'Personalized TasklerAI Copilot',
                  body: 'Receive 24/7 step-by-step guidance, recovery advice, and instant task injection synced directly to your active goal.',
                  image: '/images/tech.jpg',
                  action: onOpenHealthChat
                }
              ].map((card, idx) => (
                <ScrollReveal key={card.title} delayMs={idx * 70} direction="scale">
                  <div
                    onClick={card.action}
                    className="group cursor-pointer bg-white rounded-[20px] p-5 border border-[#E0E2E7] shadow-[0_10px_28px_-14px_rgba(20,20,20,0.08)] space-y-4 hover:border-[#141414]/40 transition-all"
                  >
                    <div className="rounded-[14px] overflow-hidden aspect-[4/3] bg-[#F8F9FB] border border-[#E0E2E7]">
                      <img
                        src={card.image}
                        alt={card.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <h3 className="text-xl font-bold text-[#141414] transition-colors">
                      {card.title}
                    </h3>
                    <p className="text-sm text-[#4A4A4F] leading-relaxed">{card.body}</p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>

          {/* Account Hub & Embedded Colourful TasklerAI Copilot Pod */}
          <ScrollReveal direction="up">
            <div id="account-hub" className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start pt-8 border-t border-[#E0E2E7]">
              {/* Left: Member Account Card */}
              <div className="lg:col-span-5 whoop-app-card rounded-[24px] p-7 space-y-5">
                {!user ? (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#141414] text-white text-[10px] font-bold uppercase tracking-wider">
                        <Shield className="h-3 w-3" />
                        Taskler Member ID
                      </span>
                      <span className="text-[11px] font-semibold text-[#4A4A4F]">Plan · Track · Achieve</span>
                    </div>

                    <div>
                      <h3 className="text-2xl font-bold text-[#141414] tracking-tight">
                        Sign in or create your account
                      </h3>
                      <p className="text-xs sm:text-sm text-[#4A4A4F] mt-1.5 leading-relaxed">
                        Save your defined-time roadmaps, 100-Day Chef Challenge progress, and TasklerAI Copilot guidance securely in SQLite.
                      </p>
                    </div>

                    <div className="space-y-2 text-xs text-[#141414] whoop-app-subcard rounded-2xl p-4">
                      <div className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-[#16A34A]" />
                        <span>Defined-time goal completion &amp; streak sync</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-[#16A34A]" />
                        <span>100-Recipe Chef &amp; World-Struggle Workflows</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-[#16A34A]" />
                        <span>1-click Demo Workspace available anytime</span>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                      <button
                        type="button"
                        onClick={() => onOpenAuth('login')}
                        className="flex-1 samsung-pill-cta flex items-center justify-center gap-2"
                      >
                        <LogIn className="h-4 w-4" />
                        <span>Sign In</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenAuth('signup')}
                        className="flex-1 py-[10px] px-6 rounded-full bg-[#141414] hover:bg-white text-white hover:text-[#141414] border-[1.5px] border-[#141414] text-[14px] font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
                      >
                        <UserPlus className="h-4 w-4" />
                        <span>Sign Up</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#141414] text-white text-[10px] font-bold uppercase tracking-wider">
                        <UserCheck className="h-3 w-3" />
                        Active Member
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setIsEditingProfile(!isEditingProfile)}
                          title="Edit profile"
                          className="p-1.5 rounded-full bg-[#F8F9FB] border border-[#E0E2E7] text-[#4A4A4F] hover:text-[#141414] transition-colors cursor-pointer"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={onSignOut}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-[#E0E2E7] hover:border-[#141414] text-[11px] font-bold text-[#141414] transition-colors cursor-pointer"
                        >
                          <LogOut className="h-3 w-3" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-3.5">
                      <img
                        src={
                          user.avatar_url ||
                          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
                        }
                        alt={user.name}
                        className="h-14 w-14 rounded-2xl object-cover border border-[#E0E2E7]"
                      />
                      <div className="min-w-0">
                        <h3 className="font-bold text-base text-[#141414] truncate">{user.name}</h3>
                        <p className="text-xs text-[#4A4A4F] truncate flex items-center gap-1">
                          <Mail className="h-3 w-3 shrink-0" />
                          <span className="truncate">{user.email}</span>
                        </p>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[#16A34A] mt-0.5">
                          Taskler Band Member · Synced
                        </div>
                      </div>
                    </div>

                    {isEditingProfile && (
                      <form
                        onSubmit={handleSaveProfile}
                        className="p-4 rounded-2xl bg-[#F8F9FB] border border-[#E0E2E7] space-y-3"
                      >
                        {profileError && (
                          <div className="text-xs text-rose-600 font-medium">{profileError}</div>
                        )}
                        <div>
                          <label className="text-[10px] font-bold uppercase text-[#4A4A4F] block mb-1">Name</label>
                          <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full px-3 py-1.5 rounded-xl bg-white border border-[#E0E2E7] text-xs text-[#141414] focus:outline-none focus:border-[#141414]"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold uppercase text-[#4A4A4F] block mb-1">Email</label>
                          <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-3 py-1.5 rounded-xl bg-white border border-[#E0E2E7] text-xs text-[#141414] focus:outline-none focus:border-[#141414]"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold uppercase text-[#4A4A4F] block mb-1">Avatar URL</label>
                          <input
                            type="url"
                            value={avatarUrl}
                            onChange={(e) => setAvatarUrl(e.target.value)}
                            className="w-full px-3 py-1.5 rounded-xl bg-white border border-[#E0E2E7] text-xs text-[#141414] focus:outline-none focus:border-[#141414]"
                          />
                        </div>
                        <div className="flex justify-end gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setIsEditingProfile(false)}
                            className="px-3 py-1 text-xs text-[#4A4A4F] hover:text-[#141414] cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={savingUser}
                            className="px-4 py-1.5 rounded-full bg-[#141414] text-white text-xs font-semibold cursor-pointer"
                          >
                            {savingUser ? 'Saving...' : 'Save'}
                          </button>
                        </div>
                      </form>
                    )}

                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="p-3.5 rounded-2xl whoop-app-subcard text-center">
                        <span className="text-[10px] font-bold uppercase text-[#4A4A4F] block">Goals</span>
                        <span className="text-xl font-extrabold text-[#141414] font-mono-telemetry mt-0.5 block">
                          {stats?.active_goals ?? goals.length}
                        </span>
                      </div>
                      <div className="p-3.5 rounded-2xl whoop-app-subcard text-center">
                        <span className="text-[10px] font-bold uppercase text-[#4A4A4F] block">Completed</span>
                        <span className="text-xl font-extrabold text-[#141414] font-mono-telemetry mt-0.5 block">
                          {stats?.completed_tasks ?? 0}
                        </span>
                      </div>
                      <div className="p-3.5 rounded-2xl whoop-app-subcard text-center">
                        <span className="text-[10px] font-bold uppercase text-[#4A4A4F] block">Adherence</span>
                        <span className="text-xl font-extrabold text-[#16A34A] font-mono-telemetry mt-0.5 block">
                          {stats?.overall_completion ?? 0}%
                        </span>
                      </div>
                      <div className="p-3.5 rounded-2xl whoop-app-subcard text-center">
                        <span className="text-[10px] font-bold uppercase text-[#4A4A4F] block">Streak</span>
                        <span className="text-xl font-extrabold text-[#141414] font-mono-telemetry mt-0.5 flex items-center justify-center gap-1">
                          <Flame className="h-4 w-4 fill-[#F59E0B] text-[#F59E0B]" />
                          {activeGoal?.streak_days || 0}d
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Right: Embedded Colourful TasklerAI Copilot Pod */}
              <div className="lg:col-span-7 text-black">
                <HomepageHealthChatbotPod
                  messages={healthChat.messages}
                  loadingHistory={healthChat.loadingHistory}
                  sending={healthChat.sending}
                  error={healthChat.error}
                  activeGoal={activeGoal}
                  onSendQuery={healthChat.onSendQuery}
                  onClearChat={healthChat.onClearChat}
                  onAddHealthHabit={onAddTask}
                />
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ========================================================================
          SECTION 6 (FROSTED RETAIL SURFACE):
          "Membership plan" with Crisp White Card & Pill Controls
      ======================================================================== */}
      <section className="w-full bg-white/55 backdrop-blur-sm text-[#141414] py-16 lg:py-20 border-y border-[#E0E2E7]">
        <div className="max-w-[1440px] mx-auto px-[6%] space-y-10">
          <ScrollReveal direction="up">
            <h2 className="whoop-section-title text-[#141414] tracking-[-0.025em]">
              Membership plan
            </h2>
          </ScrollReveal>

          <ScrollReveal direction="scale">
            <div className="relative bg-white rounded-[24px] border border-[#E0E2E7] shadow-[0_14px_36px_-14px_rgba(20,20,20,0.08)] p-7 sm:p-10">
              {/* Top-left overlapping pill badge */}
              <span className="absolute -top-3.5 left-6 px-3.5 py-1 rounded-full bg-[#141414] text-white text-[10px] font-bold uppercase tracking-wider">
                AVAILABLE NOW · STUDIO &amp; PRO AI
              </span>

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pt-2">
                <div className="space-y-2 max-w-xl">
                  <h3 className="text-3xl sm:text-4xl font-bold text-[#141414] tracking-tight">
                    Free Local Vault
                  </h3>
                  <div className="text-sm font-semibold text-[#141414]">
                    Taskler Studio Membership · Unlimited Roadmaps
                  </div>
                  <p className="text-xs sm:text-sm text-[#4A4A4F] leading-relaxed">
                    Includes the <strong className="text-[#141414]">100-Day International Chef Challenge</strong>, all <strong className="text-[#141414]">World-Struggle Workflows</strong>, Focus Timer, and local SQLite persistence. Optionally connect your Google Gemini 2.5 Flash API key in Settings.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => scrollToSection('taskler-band-store')}
                    className="px-6 py-[10px] min-h-[44px] rounded-full bg-[#141414] hover:bg-white text-white hover:text-[#141414] border-[1.5px] border-[#141414] text-[14px] font-semibold transition-all cursor-pointer inline-flex items-center justify-center gap-2"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    <span>Buy Band &amp; Add-Ons</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => (user ? onOpenNewGoal() : onOpenAuth('signup'))}
                    className="samsung-pill-cta min-h-[44px]"
                  >
                    {user ? 'Launch New Goal' : 'Create Free Account'}
                  </button>
                  <button
                    type="button"
                    onClick={onOpenSettings}
                    className="samsung-pill-cta min-h-[44px]"
                  >
                    Configure Gemini AI
                  </button>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ========================================================================
          SECTION 7 (FROSTED ALABASTER RETAIL):
          "Benefits of your membership" (3-Column Colourful Photo Cards)
      ======================================================================== */}
      <section className="w-full bg-transparent text-[#141414] py-16 lg:py-20">
        <div className="max-w-[1440px] mx-auto px-[6%] space-y-10">
          <ScrollReveal direction="up">
            <h2 className="whoop-section-title text-[#141414] tracking-[-0.025em]">
              Benefits of your membership
            </h2>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: 'Defined-time completion',
                body: 'Every goal is broken into phases, weekly milestones, and friction-free daily steps calibrated to your exact target deadline.',
                image: '/images/wellness.jpg'
              },
              {
                title: 'Continuous workflow updates',
                body: 'Enjoy evolving blueprints from 100 international restaurant recipes to anti-procrastination, wealth, and study protocols.',
                image: '/images/studies.jpg'
              },
              {
                title: '24/7 TasklerAI Support',
                body: 'Get real-time step-by-step guidance, pace rebalancing when busy, and domain-tuned coaching whenever you need momentum.',
                image: '/images/confidence-stage.jpg'
              }
            ].map((item, idx) => (
              <ScrollReveal key={item.title} delayMs={idx * 70} direction="scale">
                <div className="bg-white rounded-[20px] p-5 border border-[#E0E2E7] shadow-[0_10px_28px_-14px_rgba(20,20,20,0.08)] space-y-4 group">
                  <div className="rounded-[14px] overflow-hidden aspect-[4/3] bg-[#F8F9FB] border border-[#E0E2E7]">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <h3 className="text-xl font-bold text-[#141414]">{item.title}</h3>
                  <p className="text-sm text-[#4A4A4F] leading-relaxed">{item.body}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================
          SECTION 8: FROSTED WHITE 6-COLUMN RETAIL FOOTER
      ======================================================================== */}
      <footer className="w-full bg-white/85 backdrop-blur-md text-[#141414] pt-16 pb-12 border-t border-[#E0E2E7]">
        <div className="max-w-[1440px] mx-auto px-[6%] space-y-14">
          {/* 6-Column Directory */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-8 text-xs">
            <div className="space-y-3">
              <div className="text-[#4A4A4F] font-bold uppercase tracking-wider">Support</div>
              <ul className="space-y-2.5 text-[#141414]">
                <li>
                  <button type="button" onClick={() => onOpenAuth('login')} className="hover:opacity-65 transition-opacity cursor-pointer">
                    Member Login
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onOpenAuth('signup')} className="hover:opacity-65 transition-opacity cursor-pointer">
                    Create Account
                  </button>
                </li>
                <li>
                  <button type="button" onClick={onOpenHealthChat} className="hover:opacity-65 transition-opacity cursor-pointer">
                    TasklerAI Copilot
                  </button>
                </li>
                <li>
                  <button type="button" onClick={onOpenSettings} className="hover:opacity-65 transition-opacity cursor-pointer">
                    Gemini API Setup
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <div className="text-[#4A4A4F] font-bold uppercase tracking-wider">Chef 100</div>
              <ul className="space-y-2.5 text-[#141414]">
                <li>
                  <button type="button" onClick={() => launchTemplateById('desire-chef-100')} className="hover:opacity-65 transition-opacity cursor-pointer">
                    100-Day Chef Challenge
                  </button>
                </li>
                <li>Escoffier Mother Sauces</li>
                <li>Italian &amp; Japanese Craft</li>
                <li>Michelin Capstones</li>
              </ul>
            </div>

            <div className="space-y-3">
              <div className="text-[#4A4A4F] font-bold uppercase tracking-wider">World Struggles</div>
              <ul className="space-y-2.5 text-[#141414]">
                <li>
                  <button type="button" onClick={() => launchTemplateById('desire-detox')} className="hover:opacity-65 transition-opacity cursor-pointer">
                    Beat Procrastination
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => launchTemplateById('desire-debt-free')} className="hover:opacity-65 transition-opacity cursor-pointer">
                    Debt-Free Wealth
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => launchTemplateById('desire-language')} className="hover:opacity-65 transition-opacity cursor-pointer">
                    Language Fluency
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => launchTemplateById('desire-speaking')} className="hover:opacity-65 transition-opacity cursor-pointer">
                    Public Speaking
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <div className="text-[#4A4A4F] font-bold uppercase tracking-wider">Workflows</div>
              <ul className="space-y-2.5 text-[#141414]">
                <li>
                  <button type="button" onClick={() => onNavigateTab('home')} className="hover:opacity-65 transition-opacity cursor-pointer">
                    Studio Overview
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => (activeGoal ? onNavigateTab('today') : onOpenNewGoal())}
                    className="hover:opacity-65 transition-opacity cursor-pointer"
                  >
                    Today&apos;s Protocol
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => (activeGoal ? onNavigateTab('roadmap') : onOpenNewGoal())}
                    className="hover:opacity-65 transition-opacity cursor-pointer"
                  >
                    Visual Roadmap
                  </button>
                </li>
                <li>
                  <button type="button" onClick={onOpenAICoach} className="hover:opacity-65 transition-opacity cursor-pointer">
                    AI Pace Coach
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <div className="text-[#4A4A4F] font-bold uppercase tracking-wider">Domains</div>
              <ul className="space-y-2.5 text-[#141414]">
                <li>
                  <button type="button" onClick={() => launchTemplateById('desire-fitness')} className="hover:opacity-65 transition-opacity cursor-pointer">
                    Physique &amp; Energy
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => launchTemplateById('desire-exam')} className="hover:opacity-65 transition-opacity cursor-pointer">
                    Exams &amp; Books
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => launchTemplateById('desire-trading')} className="hover:opacity-65 transition-opacity cursor-pointer">
                    Trading &amp; Crypto
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => launchTemplateById('desire-skills')} className="hover:opacity-65 transition-opacity cursor-pointer">
                    AI Engineering
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <div className="text-[#4A4A4F] font-bold uppercase tracking-wider">Taskler Band</div>
              <ul className="space-y-2.5 text-[#141414]">
                <li>Plan · Track · Achieve</li>
                <li>Defined-Time Execution</li>
                <li>SQLite Local Vault</li>
              </ul>
            </div>
          </div>

          {/* Bottom Row: Wordmark + Mission Tagline Left | Quick Goal Input Right */}
          <div className="pt-8 border-t border-[#E0E2E7] flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="space-y-3 max-w-md">
              <div className="text-2xl font-bold tracking-[0.22em] uppercase text-[#141414]">
                TASKLER
              </div>
              <p className="text-sm text-[#4A4A4F] leading-relaxed">
                Our mission at TasklerAI is to help you complete every goal and task you set within a defined timeline through discipline, proper guidance, and structured workflows.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (footerEmail.trim()) {
                  onOpenAuth('signup');
                }
              }}
              className="w-full max-w-md space-y-2"
            >
              <div className="flex items-center border-b border-[#141414]/30 pb-2 gap-3">
                <input
                  type="email"
                  value={footerEmail}
                  onChange={(e) => setFooterEmail(e.target.value)}
                  placeholder="Enter your email to start"
                  className="flex-1 bg-transparent text-sm text-[#141414] placeholder-[#4A4A4F]/60 focus:outline-none"
                />
                <button
                  type="submit"
                  className="text-xs font-bold uppercase tracking-wider text-[#141414] hover:opacity-65 transition-opacity cursor-pointer"
                >
                  Submit
                </button>
              </div>
              <p className="text-[11px] text-[#4A4A4F]">
                Create a free Taskler Member account to persist your roadmaps and streaks locally.
              </p>
            </form>
          </div>

          <div className="pt-6 border-t border-[#E0E2E7] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#4A4A4F]">
            <span>© 2026 TASKLER Studio. Plan · Track · Achieve.</span>
            <span className="px-3.5 py-1 rounded-full bg-[#F8F9FB] border border-[#E0E2E7] text-[#141414] font-semibold">
              India / Global · English
            </span>
          </div>
        </div>
      </footer>

      {/* ========================================================================
          INTERACTIVE '+' SPOTLIGHT MODAL (2-COLUMN TELEMETRY + QUOTE)
      ======================================================================== */}
      {spotlightModalItem && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/45 backdrop-blur-sm p-4 animate-fadeIn"
          onClick={() => setSpotlightModalItem(null)}
        >
          <div
            className="relative w-full max-w-[920px] bg-white text-[#141414] border border-[#E0E2E7] rounded-[24px] overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSpotlightModalItem(null)}
              aria-label="Close modal"
              className="absolute top-4 right-4 z-20 h-9 w-9 rounded-full bg-white hover:bg-[#141414] text-[#141414] hover:text-white border border-[#E0E2E7] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Left Column: Frosted Light Telemetry Card */}
            <div className="md:col-span-5 bg-[#F8F9FB] text-[#141414] border-b md:border-b-0 md:border-r border-[#E0E2E7] p-6 flex flex-col justify-between space-y-5">
              <div className="rounded-2xl overflow-hidden aspect-[16/10] border border-[#E0E2E7]">
                <img
                  src={spotlightModalItem.image}
                  alt={spotlightModalItem.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="bg-white border border-[#E0E2E7] rounded-2xl p-4 flex items-center justify-around">
                <WhoopRing
                  valueLabel={`${spotlightModalItem.metrics.focus}%`}
                  subLabel="FOCUS"
                  percent={spotlightModalItem.metrics.focus}
                  strokeColor="#141414"
                  size={78}
                />
                <WhoopRing
                  valueLabel={`${spotlightModalItem.metrics.recovery}%`}
                  subLabel="RECOVERY"
                  percent={spotlightModalItem.metrics.recovery}
                  strokeColor="#16A34A"
                  size={78}
                />
                <WhoopRing
                  valueLabel={`${spotlightModalItem.metrics.strain}`}
                  subLabel="STRAIN"
                  percent={Math.round((spotlightModalItem.metrics.strain / 21) * 100)}
                  strokeColor="#0077ED"
                  size={78}
                />
              </div>

              <div className="bg-white border border-[#E0E2E7] rounded-2xl p-4 space-y-1">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#16A34A]">
                  TASKLERAI MONITOR · WITHIN RANGE
                </div>
                <div className="text-xs text-[#4A4A4F]">
                  Defined daily steps calibrated for consistent completion without burnout.
                </div>
              </div>
            </div>

            {/* Right Column: Feature Detail + Member Spotlight Quote + Launch CTA */}
            <div className="md:col-span-7 p-7 sm:p-9 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#4A4A4F]">
                  {spotlightModalItem.eyebrow}
                </div>
                <h3 className="text-2xl sm:text-3xl font-bold text-[#141414] leading-tight tracking-tight">
                  {spotlightModalItem.title}
                </h3>
                <p className="text-sm text-[#4A4A4F] leading-relaxed">
                  {spotlightModalItem.description}
                </p>

                {/* Member Spotlight Tinted Quote Card */}
                <div className="bg-[#F8F9FB] rounded-2xl p-5 space-y-2 border border-[#E0E2E7]">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#141414]">
                    Member Spotlight
                  </div>
                  <p className="text-sm font-medium text-[#141414] italic leading-relaxed">
                    {spotlightModalItem.quote}
                  </p>
                  <div className="text-xs font-semibold text-[#4A4A4F]">
                    — {spotlightModalItem.author}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const prev = (spotlightIndex - 1 + WHOOP_SPOTLIGHT_CARDS.length) % WHOOP_SPOTLIGHT_CARDS.length;
                      setSpotlightIndex(prev);
                      setSpotlightModalItem(WHOOP_SPOTLIGHT_CARDS[prev]);
                    }}
                    className="h-9 w-9 rounded-full border border-[#E0E2E7] hover:border-[#141414] flex items-center justify-center text-[#141414] cursor-pointer transition-colors"
                    aria-label="Previous spotlight"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = (spotlightIndex + 1) % WHOOP_SPOTLIGHT_CARDS.length;
                      setSpotlightIndex(next);
                      setSpotlightModalItem(WHOOP_SPOTLIGHT_CARDS[next]);
                    }}
                    className="h-9 w-9 rounded-full border border-[#E0E2E7] hover:border-[#141414] flex items-center justify-center text-[#141414] cursor-pointer transition-colors"
                    aria-label="Next spotlight"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const id = spotlightModalItem.templateId;
                    setSpotlightModalItem(null);
                    launchTemplateById(id);
                  }}
                  className="px-6 py-[10px] rounded-full bg-[#141414] hover:bg-white text-white hover:text-[#141414] border-[1.5px] border-[#141414] text-[14px] font-semibold inline-flex items-center gap-2 transition-all cursor-pointer"
                >
                  <span>Launch This Workflow</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Bottom-Center Sticky CTA + Back-to-Top */}
      {showBackToTop && (
        <>
          <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 hidden sm:block">
            <button
              type="button"
              onClick={() => (user ? onOpenNewGoal() : onOpenAuth('signup'))}
              className="samsung-pill-cta shadow-[0_12px_32px_rgba(20,20,20,0.14)]"
            >
              {user ? 'JOIN NEW MISSION' : 'JOIN TASKLER NOW'}
            </button>
          </div>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Back to top"
            className="fixed bottom-24 right-7 z-40 h-10 w-10 rounded-full bg-white hover:bg-[#141414] text-[#141414] hover:text-white border-[1.5px] border-[#141414] shadow-lg flex items-center justify-center transition-all cursor-pointer"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        </>
      )}
    </div>
  );
};
