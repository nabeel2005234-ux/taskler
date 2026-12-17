import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  User,
  Target,
  X,
  ChevronRight,
  LogOut,
  Settings,
  Plus,
  Flame,
  Calendar,
  Layers,
  BarChart3,
  LayoutGrid,
  LogIn,
  UserPlus,
  Menu,
  ShoppingBag
} from 'lucide-react';
import type { Goal, UserProfile } from '../types';
import type { CreateGoalInput } from '../api';
import { SpacecraftLogo } from './SpacecraftLogo';

interface NavbarProps {
  user: UserProfile | null;
  goals: Goal[];
  activeGoal: Goal | null;
  onSelectGoal: (goal: Goal) => void;
  onOpenNewGoal: (prefill?: Partial<CreateGoalInput>) => void;
  onOpenSettings: () => void;
  onOpenAICoach: () => void;
  onOpenHealthChat: () => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onSignOut: () => Promise<void> | void;
  cartCount: number;
  onOpenCart: () => void;
  activeTab: 'home' | 'today' | 'roadmap' | 'analytics';
  onChangeTab: (tab: 'home' | 'today' | 'roadmap' | 'analytics') => void;
}

const MEGA_HIGHLIGHTS = [
  {
    title: '100 Recipes in 100 Days: Chef',
    subtitle: '15w · 100 World Dishes',
    image: '/images/culinary.jpg',
    category: 'culinary' as const,
    target: 'Master 100 internationally recognized restaurant dishes across global cuisines'
  },
  {
    title: 'Beat Procrastination & Detox',
    subtitle: '8w · 35m/day',
    image: '/images/focus-detox.jpg',
    category: 'other' as const,
    target: 'Cut phone screen time under 60m/day and execute 2 deep-work sprints daily'
  },
  {
    title: 'Debt-Free & Wealth Plan',
    subtitle: '12w · 25m/day',
    image: '/images/wealth-freedom.jpg',
    category: 'finance' as const,
    target: 'Eliminate high-interest debt and build a 6-month emergency reserve'
  },
  {
    title: 'Speak Fluently Without Fear',
    subtitle: '12w · 30m/day',
    image: '/images/language-global.jpg',
    category: 'skills' as const,
    target: 'Hold confident 20-minute conversations in 12 weeks'
  },
  {
    title: 'Physique & Sugar-Free',
    subtitle: '12w · 45m/day',
    image: '/images/fitness.jpg',
    category: 'fitness' as const,
    target: 'Build lean muscle mass, achieve 14% body fat, 8k daily steps'
  },
  {
    title: 'Trading & Crypto Charts',
    subtitle: '12w · 45m/day',
    image: '/images/trading.jpg',
    category: 'finance' as const,
    target: 'Execute 100 backtested setups with strict 1% risk discipline'
  }
];

const POPULAR_SEARCHES = [
  '100 Recipes in 100 Days Chef Challenge',
  'Break Procrastination & Phone Addiction',
  'Become Debt-Free & Save Money',
  'Speak Fluent English Without Fear'
];

export const Navbar: React.FC<NavbarProps> = ({
  user,
  goals,
  activeGoal,
  onSelectGoal,
  onOpenNewGoal,
  onOpenSettings,
  onOpenAICoach,
  onOpenHealthChat,
  onOpenAuth,
  onSignOut,
  cartCount,
  onOpenCart,
  activeTab,
  onChangeTab
}) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [accountOpen, setAccountOpen] = useState(false);
  const [goalsDrawerOpen, setGoalsDrawerOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [navTheme, setNavTheme] = useState<'transparent' | 'light-glass' | 'dark-glass'>('transparent');

  const accountRef = useRef<HTMLDivElement>(null);
  const goalsRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const updateNavAppearance = () => {
      const bandEl = document.getElementById('taskler-band-store');
      if (bandEl) {
        const rect = bandEl.getBoundingClientRect();
        if (rect.top <= 72 && rect.bottom > 72) {
          setNavTheme('dark-glass');
          return;
        }
      }
      setNavTheme(window.scrollY > 24 ? 'light-glass' : 'transparent');
    };
    updateNavAppearance();
    window.addEventListener('scroll', updateNavAppearance, { passive: true });
    return () => window.removeEventListener('scroll', updateNavAppearance);
  }, [activeTab]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
      if (goalsRef.current && !goalsRef.current.contains(e.target as Node)) {
        setGoalsDrawerOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  }, [searchOpen]);

  const filteredHighlights = searchQuery.trim()
    ? MEGA_HIGHLIGHTS.filter(
        (item) =>
          item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.category.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : MEGA_HIGHLIGHTS.slice(0, 4);

  const launchTemplate = (item: (typeof MEGA_HIGHLIGHTS)[number]) => {
    setSearchOpen(false);
    onOpenNewGoal({
      title: item.title,
      category: item.category,
      target_outcome: item.target,
      duration_weeks: 12,
      daily_time_minutes: 45,
      pacing: 'balanced'
    });
  };

  const isDarkNav = navTheme === 'dark-glass';
  const headerSurfaceClass =
    navTheme === 'dark-glass'
      ? 'bg-[#08090B]/88 backdrop-blur-xl text-white border-b border-white/10'
      : navTheme === 'light-glass'
      ? 'bg-white/75 backdrop-blur-xl text-[#141414] border-b border-[#E0E2E7]/70'
      : 'bg-transparent text-[#141414]';

  return (
    <>
      {/* Seamless Transparent Navbar -> Dark Glass / Frosted Glass on Scroll */}
      <header className={`sticky top-0 z-50 w-full transition-colors duration-300 ${headerSurfaceClass}`}>
        <div className="max-w-[1440px] mx-auto px-[6%] h-[72px] flex items-center justify-between gap-6">
          {/* Left: Bold Uppercase TASKLER Wordmark */}
          <button
            type="button"
            onClick={() => onChangeTab('home')}
            className="flex items-center gap-2.5 group cursor-pointer shrink-0"
          >
            <SpacecraftLogo size="sm" />
            <span className={`font-bold text-[19px] tracking-[0.18em] uppercase ${isDarkNav ? 'text-white' : 'text-[#141414]'}`}>
              TASKLER
            </span>
          </button>

          {/* Center: Clean 14px font-medium Single-Row Horizontal Links */}
          <nav className="hidden lg:flex items-center gap-8 text-[14px] font-medium tracking-[-0.01em]">
            <button
              type="button"
              onClick={() => onChangeTab('home')}
              className={`py-2 border-b-[1.5px] transition-opacity cursor-pointer ${
                activeTab === 'home'
                  ? isDarkNav
                    ? 'border-[#FFAD24] text-white font-semibold'
                    : 'border-[#141414] text-[#141414] font-semibold'
                  : isDarkNav
                  ? 'border-transparent text-white/85 hover:opacity-70'
                  : 'border-transparent text-[#141414] hover:opacity-65'
              }`}
            >
              Overview
            </button>

            <button
              type="button"
              onClick={() => {
                if (activeGoal) {
                  onChangeTab('today');
                } else {
                  onOpenNewGoal();
                }
              }}
              className={`py-2 border-b-[1.5px] transition-opacity cursor-pointer ${
                activeTab === 'today'
                  ? isDarkNav
                    ? 'border-[#FFAD24] text-white font-semibold'
                    : 'border-[#141414] text-[#141414] font-semibold'
                  : isDarkNav
                  ? 'border-transparent text-white/85 hover:opacity-70'
                  : 'border-transparent text-[#141414] hover:opacity-65'
              }`}
            >
              Today&apos;s Protocol
            </button>

            <button
              type="button"
              onClick={() => {
                if (activeGoal) {
                  onChangeTab('roadmap');
                } else {
                  onOpenNewGoal();
                }
              }}
              className={`py-2 border-b-[1.5px] transition-opacity cursor-pointer ${
                activeTab === 'roadmap'
                  ? isDarkNav
                    ? 'border-[#FFAD24] text-white font-semibold'
                    : 'border-[#141414] text-[#141414] font-semibold'
                  : isDarkNav
                  ? 'border-transparent text-white/85 hover:opacity-70'
                  : 'border-transparent text-[#141414] hover:opacity-65'
              }`}
            >
              Roadmaps
            </button>

            <button
              type="button"
              onClick={() => {
                if (activeGoal) {
                  onChangeTab('analytics');
                } else {
                  onOpenHealthChat();
                }
              }}
              className={`py-2 border-b-[1.5px] transition-opacity cursor-pointer ${
                activeTab === 'analytics'
                  ? isDarkNav
                    ? 'border-[#FFAD24] text-white font-semibold'
                    : 'border-[#141414] text-[#141414] font-semibold'
                  : isDarkNav
                  ? 'border-transparent text-white/85 hover:opacity-70'
                  : 'border-transparent text-[#141414] hover:opacity-65'
              }`}
            >
              Telemetry
            </button>

            <button
              type="button"
              onClick={() => {
                onChangeTab('home');
                setTimeout(() => {
                  document.getElementById('taskler-band-store')?.scrollIntoView({ behavior: 'smooth' });
                }, 60);
              }}
              className={`py-2 border-b-[1.5px] transition-opacity cursor-pointer ${
                isDarkNav
                  ? 'border-[#FFAD24] text-[#FFAD24] font-semibold'
                  : 'border-transparent text-[#141414] hover:opacity-65'
              }`}
            >
              Taskler Band
            </button>

            <button
              type="button"
              onClick={onOpenAICoach}
              className={`py-2 border-b-[1.5px] border-transparent transition-opacity cursor-pointer ${
                isDarkNav ? 'text-white/85 hover:opacity-70' : 'text-[#141414] hover:opacity-65'
              }`}
            >
              AI Coach
            </button>
          </nav>

          {/* Right: Utility Icons & Inline CTA */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {activeGoal && (
              <div
                title={`${activeGoal.streak_days} Day Streak`}
                className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F4F5F7] border border-[#E0E2E7] text-[#141414] text-[11px] font-bold font-mono"
              >
                <Flame className="h-3.5 w-3.5 fill-[#141414] text-[#141414]" />
                <span>{activeGoal.streak_days}d</span>
              </div>
            )}

            {/* Search Icon */}
            <button
              type="button"
              onClick={() => {
                setSearchOpen(!searchOpen);
                setAccountOpen(false);
                setGoalsDrawerOpen(false);
              }}
              aria-label="Search roadmaps and goals"
              className={`p-2 rounded-full transition-colors cursor-pointer ${
                isDarkNav ? 'hover:bg-white/10 text-white' : 'hover:bg-[#ECEEF2] text-[#141414]'
              }`}
            >
              <Search className="h-[18px] w-[18px]" />
            </button>

            {/* Active Missions Switcher */}
            <div className="relative" ref={goalsRef}>
              <button
                type="button"
                onClick={() => {
                  setGoalsDrawerOpen(!goalsDrawerOpen);
                  setAccountOpen(false);
                  setSearchOpen(false);
                }}
                aria-label="Active missions"
                className="relative p-2 rounded-full hover:bg-[#ECEEF2] text-[#141414] transition-colors cursor-pointer"
              >
                <Target className="h-[18px] w-[18px]" />
                {goals.length > 0 && (
                  <span className="absolute top-0.5 right-0.5 h-4 min-w-[16px] px-1 rounded-full bg-[#141414] text-white text-[9px] font-extrabold flex items-center justify-center">
                    {goals.length}
                  </span>
                )}
              </button>

              {goalsDrawerOpen && (
                <div className="absolute right-0 mt-2 w-[290px] bg-white text-[#141414] rounded-[16px] shadow-[0_16px_40px_rgba(20,20,20,0.12)] border border-[#E0E2E7] p-4 z-50">
                  <div className="flex items-center justify-between pb-2.5 border-b border-[#E0E2E7]">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#141414]">
                      Active Missions ({goals.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setGoalsDrawerOpen(false);
                        onOpenNewGoal();
                      }}
                      className="text-[11px] font-bold text-[#141414] hover:opacity-65 flex items-center gap-0.5 cursor-pointer"
                    >
                      <Plus className="h-3 w-3" />
                      New Goal
                    </button>
                  </div>

                  {goals.length > 0 ? (
                    <div className="py-2 space-y-1.5 max-h-60 overflow-y-auto">
                      {goals.map((g) => (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => {
                            onSelectGoal(g);
                            setGoalsDrawerOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                            activeGoal?.id === g.id
                              ? 'bg-[#141414] text-white font-bold'
                              : 'bg-[#F4F5F7] hover:bg-[#ECEEF2] text-[#141414]'
                          }`}
                        >
                          <span className="truncate">{g.title}</span>
                          <span className="text-[10px] font-mono shrink-0 px-1.5 py-0.5 rounded-full bg-white text-[#141414] border border-[#E0E2E7]">
                            {g.progress_percent}%
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="py-4 text-center text-xs text-[#4A4A4F]">
                      {user
                        ? 'No active missions yet. Create your first roadmap!'
                        : 'Sign in to view and sync your personal roadmaps.'}
                    </div>
                  )}

                  <div className="pt-2.5 border-t border-[#E0E2E7]">
                    <button
                      type="button"
                      onClick={() => {
                        setGoalsDrawerOpen(false);
                        if (activeGoal) {
                          onChangeTab('roadmap');
                        } else {
                          onOpenNewGoal();
                        }
                      }}
                      className="w-full py-2 rounded-full border-[1.5px] border-[#141414] bg-white hover:bg-[#141414] text-[#141414] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      {activeGoal ? 'Open Visual Roadmap' : 'Build First Roadmap'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Member Login / Manage Account Popover */}
            <div className="relative" ref={accountRef}>
              <button
                type="button"
                onClick={() => {
                  setAccountOpen(!accountOpen);
                  setGoalsDrawerOpen(false);
                  setSearchOpen(false);
                }}
                aria-label="Manage Taskler Account"
                className="flex items-center gap-2 p-1.5 sm:px-2.5 sm:py-1.5 rounded-full hover:bg-[#ECEEF2] text-[#141414] transition-colors cursor-pointer"
              >
                {user ? (
                  <>
                    <img
                      src={
                        user.avatar_url ||
                        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
                      }
                      alt={user.name}
                      className="h-6 w-6 rounded-full object-cover border border-[#E0E2E7]"
                    />
                    <span className="hidden md:inline text-xs font-semibold max-w-[100px] truncate">
                      {user.name.split(' ')[0]}
                    </span>
                  </>
                ) : (
                  <User className="h-[18px] w-[18px]" />
                )}
              </button>

              {accountOpen && (
                <div className="absolute right-0 mt-2 w-[264px] bg-white text-[#141414] rounded-[16px] shadow-[0_16px_40px_rgba(20,20,20,0.12)] border border-[#E0E2E7] p-4 z-50">
                  {!user ? (
                    <div className="space-y-3">
                      <button
                        type="button"
                        onClick={() => {
                          setAccountOpen(false);
                          onOpenAuth('login');
                        }}
                        className="w-full text-left group cursor-pointer"
                      >
                        <div className="text-sm font-bold text-[#141414] group-hover:opacity-70 transition-opacity flex items-center justify-between">
                          <span>Member Login / Sign Up</span>
                          <ChevronRight className="h-4 w-4" />
                        </div>
                        <p className="text-[11px] text-[#4A4A4F] mt-0.5">
                          Sync streaks, roadmaps &amp; TasklerAI workflows
                        </p>
                      </button>

                      <div className="border-t border-[#E0E2E7] pt-2.5 space-y-1">
                        <button
                          type="button"
                          onClick={() => {
                            setAccountOpen(false);
                            onOpenAuth('login');
                          }}
                          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-[#141414] hover:bg-[#F4F5F7] transition-colors cursor-pointer"
                        >
                          <LogIn className="h-3.5 w-3.5 text-[#141414]" />
                          <span>Sign In</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAccountOpen(false);
                            onOpenAuth('signup');
                          }}
                          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-[#141414] hover:bg-[#F4F5F7] transition-colors cursor-pointer"
                        >
                          <UserPlus className="h-3.5 w-3.5 text-[#141414]" />
                          <span>Create Account</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAccountOpen(false);
                            onOpenSettings();
                          }}
                          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-[#141414] hover:bg-[#F4F5F7] transition-colors cursor-pointer"
                        >
                          <Settings className="h-3.5 w-3.5" />
                          <span>AI &amp; Studio Settings</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 pb-3 border-b border-[#E0E2E7]">
                        <img
                          src={
                            user.avatar_url ||
                            'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
                          }
                          alt={user.name}
                          className="h-10 w-10 rounded-full object-cover border border-[#E0E2E7]"
                        />
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-[#141414] truncate">{user.name}</div>
                          <div className="text-[11px] text-[#4A4A4F] truncate">{user.email}</div>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <button
                          type="button"
                          onClick={() => {
                            setAccountOpen(false);
                            onChangeTab('home');
                          }}
                          className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-semibold text-[#141414] hover:bg-[#F4F5F7] transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <LayoutGrid className="h-3.5 w-3.5" />
                            Studio Overview
                          </span>
                          <ChevronRight className="h-3.5 w-3.5 text-[#4A4A4F]" />
                        </button>

                        {activeGoal && (
                          <button
                            type="button"
                            onClick={() => {
                              setAccountOpen(false);
                              onChangeTab('today');
                            }}
                            className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-semibold text-[#141414] hover:bg-[#F4F5F7] transition-colors cursor-pointer"
                          >
                            <span className="flex items-center gap-2">
                              <Calendar className="h-3.5 w-3.5" />
                              Today&apos;s Protocol
                            </span>
                            <ChevronRight className="h-3.5 w-3.5 text-[#4A4A4F]" />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            setAccountOpen(false);
                            onOpenSettings();
                          }}
                          className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-semibold text-[#141414] hover:bg-[#F4F5F7] transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <Settings className="h-3.5 w-3.5" />
                            Gemini API &amp; Settings
                          </span>
                          <ChevronRight className="h-3.5 w-3.5 text-[#4A4A4F]" />
                        </button>
                      </div>

                      <div className="pt-2 border-t border-[#E0E2E7]">
                        <button
                          type="button"
                          onClick={async () => {
                            setAccountOpen(false);
                            await onSignOut();
                          }}
                          className="w-full flex items-center justify-center gap-2 py-2 rounded-full border-[1.5px] border-[#141414] text-xs font-semibold text-[#141414] hover:bg-[#141414] hover:text-white transition-colors cursor-pointer"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Shopping Bag / Taskler Band Cart */}
            <button
              type="button"
              onClick={onOpenCart}
              aria-label="Open Taskler Band Shopping Bag"
              className="relative p-2 rounded-full hover:bg-[#ECEEF2] text-[#141414] transition-colors cursor-pointer"
            >
              <ShoppingBag className="h-[18px] w-[18px]" />
              {cartCount > 0 && (
                <span className="absolute top-0.5 right-0.5 h-4 min-w-[16px] px-1 rounded-full bg-[#141414] text-white text-[9px] font-extrabold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Inline Text CTA (Matches Nav Links) */}
            <button
              type="button"
              onClick={() => (user ? onOpenNewGoal() : onOpenAuth('login'))}
              className={`hidden sm:inline-flex items-center gap-1.5 px-1 py-1.5 text-[13px] sm:text-[14px] font-medium tracking-[-0.01em] hover:opacity-65 transition-opacity cursor-pointer ${
                isDarkNav ? 'text-white' : 'text-[#141414]'
              }`}
            >
              <span>{user ? 'NEW GOAL' : 'SIGN IN / JOIN'}</span>
            </button>

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-full hover:bg-[#ECEEF2] text-[#141414] cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#E0E2E7] bg-white px-[6%] py-4 space-y-2">
            {[
              { id: 'home', label: 'Overview', icon: LayoutGrid, show: true },
              { id: 'today', label: "Today's Protocol", icon: Calendar, show: Boolean(activeGoal) },
              { id: 'roadmap', label: 'Roadmaps', icon: Layers, show: Boolean(activeGoal) },
              { id: 'analytics', label: 'Telemetry', icon: BarChart3, show: Boolean(activeGoal) }
            ]
              .filter((t) => t.show)
              .map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      onChangeTab(tab.id as any);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[14px] font-medium ${
                      activeTab === tab.id ? 'bg-[#141414] text-white' : 'text-[#141414] hover:bg-[#F4F5F7]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}

            <div className="pt-2 border-t border-[#E0E2E7] flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenNewGoal();
                }}
                className="flex-1 py-2.5 rounded-full bg-[#141414] text-white text-xs font-semibold"
              >
                + Launch Goal
              </button>
              {!user && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAuth('login');
                  }}
                  className="flex-1 py-2.5 rounded-full border-[1.5px] border-[#141414] text-[#141414] text-xs font-semibold"
                >
                  Sign In
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Top Search Overlay Drawer */}
      {searchOpen && (
        <div className="fixed inset-0 z-[70] bg-black/35 backdrop-blur-[2px]">
          <div className="bg-white text-[#141414] border-b border-[#E0E2E7] shadow-[0_16px_48px_rgba(20,20,20,0.12)]">
            <div className="max-w-[1280px] mx-auto px-[6%] py-6">
              <div className="flex items-center gap-3 pb-4 border-b border-[#141414]">
                <Search className="h-5 w-5 text-[#141414] shrink-0" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && searchQuery.trim()) {
                      setSearchOpen(false);
                      onOpenNewGoal({ title: searchQuery.trim() });
                    } else if (e.key === 'Escape') {
                      setSearchOpen(false);
                    }
                  }}
                  placeholder="Search goal roadmaps, 100-day chef, or press Enter to launch a custom protocol..."
                  className="flex-1 text-lg sm:text-xl font-medium text-[#141414] placeholder-[#4A4A4F]/60 bg-transparent focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="p-2 rounded-full hover:bg-[#F4F5F7] text-[#141414] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pt-6">
                <div className="md:col-span-3 space-y-3">
                  <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#4A4A4F]">
                    Popular Missions
                  </div>
                  <ul className="space-y-2.5 text-sm font-medium text-[#141414]">
                    {POPULAR_SEARCHES.map((term) => (
                      <li key={term}>
                        <button
                          type="button"
                          onClick={() => {
                            setSearchOpen(false);
                            onOpenNewGoal({ title: term });
                          }}
                          className="hover:opacity-65 hover:underline text-left cursor-pointer"
                        >
                          {term}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="md:col-span-9">
                  <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#4A4A4F] mb-3">
                    Recommended Protocols
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {filteredHighlights.map((item) => (
                      <button
                        key={item.title}
                        type="button"
                        onClick={() => launchTemplate(item)}
                        className="group text-left cursor-pointer"
                      >
                        <div className="bg-[#F4F5F7] rounded-2xl p-2 aspect-[4/3] overflow-hidden mb-2 border border-[#E0E2E7]">
                          <img
                            src={item.image}
                            alt={item.title}
                            className="w-full h-full object-cover rounded-xl group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <div className="text-xs font-bold text-[#141414] line-clamp-1">{item.title}</div>
                        <div className="text-[11px] font-semibold text-[#4A4A4F] mt-0.5">{item.subtitle}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="h-full w-full" onClick={() => setSearchOpen(false)} />
        </div>
      )}
    </>
  );
};
