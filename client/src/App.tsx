import { useState, useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Loader2 } from 'lucide-react';
import {
  fetchGoals,
  fetchGoalDetails,
  createGoal,
  updateTaskStatus,
  deleteGoal,
  fetchUserAndStats,
  updateUserProfile,
  createCustomTask,
  fetchHealthChatHistory,
  sendHealthChatQuery,
  clearHealthChatHistory,
  signOutAccount
} from './api';
import type { CreateGoalInput } from './api';
import type { FontStyle, FullGoalDetails, Goal, HealthChatMessage, UserProfile, UserStats } from './types';
import { Navbar } from './components/Navbar';
import { HomePage } from './components/HomePage';
import { GoalWizardModal } from './components/GoalWizardModal';
import { TodayFocusView } from './components/TodayFocusView';
import { RoadmapTreeView } from './components/RoadmapTreeView';
import { AICoachModal } from './components/AICoachModal';
import { SettingsModal } from './components/SettingsModal';
import { GoalAnalyticsView } from './components/GoalAnalyticsView';
import { HealthChatbot } from './components/HealthChatbot';
import { AuthModal } from './components/AuthModal';
import { BandCartDrawer } from './components/BandCartDrawer';
import type { CartItem } from './bandCatalog';

export function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [activeGoal, setActiveGoal] = useState<Goal | null>(null);
  const [goalDetails, setGoalDetails] = useState<FullGoalDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'home' | 'today' | 'roadmap' | 'analytics'>('home');

  // Auth Modal
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [pendingGoalInput, setPendingGoalInput] = useState<CreateGoalInput | null>(null);
  const [pendingWizardPrefill, setPendingWizardPrefill] = useState<Partial<CreateGoalInput> | null>(null);

  // Modals
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [wizardPrefill, setWizardPrefill] = useState<Partial<CreateGoalInput> | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAICoachOpen, setIsAICoachOpen] = useState(false);
  const [isHealthChatOpen, setIsHealthChatOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('taskler_band_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('taskler_band_cart', JSON.stringify(cartItems));
    } catch {
      // ignore storage errors
    }
  }, [cartItems]);

  const handleAddToCart = (newItem: CartItem) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.id === newItem.id);
      if (existing) {
        return prev.map((i) => (i.id === newItem.id ? { ...i, quantity: i.quantity + newItem.quantity } : i));
      }
      return [...prev, newItem];
    });
  };

  const handleUpdateCartQty = (id: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const handleRemoveCartItem = (id: string) => {
    setCartItems((prev) => prev.filter((i) => i.id !== id));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);

  // Shared Health Chatbot State (synchronized between Homepage Pod & Floating Drawer)
  const [healthMessages, setHealthMessages] = useState<HealthChatMessage[]>([]);
  const [loadingHealthChat, setLoadingHealthChat] = useState(false);
  const [sendingHealthQuery, setSendingHealthQuery] = useState(false);
  const [healthChatError, setHealthChatError] = useState<string | null>(null);

  // Typography Style
  const [fontStyle, setFontStyle] = useState<FontStyle>(() => {
    const saved = localStorage.getItem('taskler_font_style') as FontStyle | null;
    return saved === 'innovative-grotesk' ? 'innovative-grotesk' : 'apple-pro';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-font-style', fontStyle);
    localStorage.setItem('taskler_font_style', fontStyle);
  }, [fontStyle]);

  useEffect(() => {
    loadInitialData();
    loadHealthChat();
  }, []);

  // Lenis smooth scroll synchronized cleanly with GSAP ScrollTrigger
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      touchMultiplier: 1.25,
    });

    (window as Window & { __tasklerLenis?: Lenis }).__tasklerLenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      delete (window as Window & { __tasklerLenis?: Lenis }).__tasklerLenis;
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    const t = setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => clearTimeout(t);
  }, [activeTab]);

  const loadHealthChat = async () => {
    try {
      setLoadingHealthChat(true);
      const history = await fetchHealthChatHistory();
      setHealthMessages(history);
    } catch (err) {
      console.error('Failed to load health chat history:', err);
    } finally {
      setLoadingHealthChat(false);
    }
  };

  const loadInitialData = async () => {
    try {
      setLoading(true);
      const [userData, goalsData] = await Promise.all([
        fetchUserAndStats().catch(() => null),
        fetchGoals().catch(() => [])
      ]);

      if (userData && userData.authenticated && userData.user) {
        setUser(userData.user);
        setStats(userData.stats);
      } else {
        setUser(null);
        setStats(null);
      }

      setGoals(goalsData);

      if (goalsData.length > 0) {
        const initial = goalsData[0];
        setActiveGoal(initial);
        await loadGoalDetails(initial.id);
      } else {
        setActiveGoal(null);
        setGoalDetails(null);
      }
    } catch (err) {
      console.error('Error loading initial data:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadGoals = async (selectGoalId?: string) => {
    try {
      const data = await fetchGoals();
      setGoals(data);

      if (data.length > 0) {
        const toSelect = selectGoalId
          ? data.find((g) => g.id === selectGoalId) || data[0]
          : activeGoal
          ? data.find((g) => g.id === activeGoal.id) || data[0]
          : data[0];

        setActiveGoal(toSelect);
        await loadGoalDetails(toSelect.id);
      } else {
        setActiveGoal(null);
        setGoalDetails(null);
      }

      const userRes = await fetchUserAndStats().catch(() => null);
      if (userRes && userRes.authenticated && userRes.user) {
        setUser(userRes.user);
        setStats(userRes.stats);
      }
    } catch (err) {
      console.error('Error loading goals:', err);
    }
  };

  const loadGoalDetails = async (goalId: string) => {
    try {
      const details = await fetchGoalDetails(goalId);
      setGoalDetails(details);
    } catch (err) {
      console.error('Error fetching goal details:', err);
    }
  };

  const handleOpenAuth = (mode: 'login' | 'signup' = 'login') => {
    setAuthMode(mode);
    setIsAuthOpen(true);
  };

  const handleAuthSuccess = async (authenticatedUser: UserProfile) => {
    setUser(authenticatedUser);
    await Promise.all([loadInitialData(), loadHealthChat()]);

    if (pendingGoalInput) {
      const toCreate = pendingGoalInput;
      setPendingGoalInput(null);
      await handleCreateGoal(toCreate, true);
    } else if (pendingWizardPrefill !== null) {
      const prefill = pendingWizardPrefill;
      setPendingWizardPrefill(null);
      setWizardPrefill(prefill);
      setIsWizardOpen(true);
    }
  };

  const handleSignOut = async () => {
    await signOutAccount();
    setUser(null);
    setStats(null);
    setGoals([]);
    setActiveGoal(null);
    setGoalDetails(null);
    setHealthMessages([]);
    setActiveTab('home');
  };

  const handleSelectGoal = async (goal: Goal) => {
    setActiveGoal(goal);
    await loadGoalDetails(goal.id);
  };

  const handleOpenNewGoal = (prefill?: Partial<CreateGoalInput>) => {
    if (!user) {
      setPendingWizardPrefill(prefill || {});
      handleOpenAuth('login');
      return;
    }
    setWizardPrefill(prefill || null);
    setIsWizardOpen(true);
  };

  const handleCreateGoal = async (input: CreateGoalInput, bypassAuthCheck = false) => {
    if (!user && !bypassAuthCheck) {
      setPendingGoalInput(input);
      handleOpenAuth('login');
      return;
    }
    const res = await createGoal(input);
    if (res.goal) {
      await loadGoals(res.goal.id);
      setActiveTab('roadmap');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleUpdateTask = async (
    taskId: string,
    status: 'pending' | 'completed' | 'skipped',
    notes?: string
  ) => {
    if (!goalDetails) return;

    const updatedTasks = goalDetails.tasks.map((t) =>
      t.id === taskId ? { ...t, status, completed_at: status === 'completed' ? new Date().toISOString() : undefined } : t
    );
    const completedCount = updatedTasks.filter((t) => t.status === 'completed').length;
    const progressPercent = Math.round((completedCount / updatedTasks.length) * 100);

    setGoalDetails({
      ...goalDetails,
      tasks: updatedTasks,
      progress_percent: progressPercent
    });

    if (activeGoal) {
      setActiveGoal({
        ...activeGoal,
        progress_percent: progressPercent
      });
    }

    try {
      await updateTaskStatus(taskId, status, notes);
      if (activeGoal) {
        const fresh = await fetchGoalDetails(activeGoal.id);
        setGoalDetails(fresh);
      }
      const userRes = await fetchUserAndStats().catch(() => null);
      if (userRes && userRes.authenticated) {
        setStats(userRes.stats);
      }
    } catch (err) {
      console.error('Failed to sync task status:', err);
    }
  };

  const handleDeleteGoal = async (goalId: string) => {
    await deleteGoal(goalId);
    await loadGoals();
    setActiveTab('home');
  };

  const handleUpdateUser = async (data: { name?: string; email?: string; avatar_url?: string }) => {
    const res = await updateUserProfile(data);
    if (res.user) {
      setUser(res.user);
    }
  };

  const handleAddTask = async (
    goalId: string,
    taskData: { title: string; time_estimate_mins?: number; is_keystone?: boolean; category?: string }
  ) => {
    if (!user) {
      handleOpenAuth('login');
      return;
    }
    try {
      await createCustomTask(goalId, taskData);
      await loadGoalDetails(goalId);
      const userRes = await fetchUserAndStats().catch(() => null);
      if (userRes && userRes.authenticated) {
        setStats(userRes.stats);
      }
    } catch (err) {
      console.error('Failed to add custom task:', err);
    }
  };

  const handleSendHealthQuery = async (message: string) => {
    const queryText = message.trim();
    if (!queryText || sendingHealthQuery) return;

    setHealthChatError(null);
    const tempId = `temp_${Date.now()}`;
    const optimisticMsg: HealthChatMessage = {
      id: tempId,
      role: 'user',
      content: queryText,
      category: 'Customer Query',
      urgency: 'routine',
      follow_up_questions: [],
      recommended_habit: null,
      created_at: new Date().toISOString()
    };

    setHealthMessages((prev) => [...prev, optimisticMsg]);
    setSendingHealthQuery(true);

    try {
      const res = await sendHealthChatQuery(queryText, activeGoal?.id);
      setHealthMessages((prev) => [
        ...prev.filter((m) => m.id !== tempId),
        res.userMessage,
        res.assistantMessage
      ]);
    } catch (err: any) {
      setHealthChatError(err.message || 'Unable to process your query right now.');
    } finally {
      setSendingHealthQuery(false);
    }
  };

  const handleClearHealthChat = async () => {
    if (!user) {
      setHealthMessages([]);
      setHealthChatError(null);
      return;
    }
    try {
      await clearHealthChatHistory();
      setHealthMessages([]);
      setHealthChatError(null);
    } catch (err) {
      console.error('Failed to clear health chat:', err);
    }
  };

  return (
    <div className="min-h-screen bg-transparent text-[#141414] flex flex-col selection:bg-[#141414] selection:text-white">
      {/* Samsung UX26-Style Two-Tier Header + Mega-Menu + Search Drawer + Account Popover */}
      <Navbar
        user={user}
        goals={goals}
        activeGoal={activeGoal}
        onSelectGoal={handleSelectGoal}
        onOpenNewGoal={handleOpenNewGoal}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenAICoach={() => {
          if (!user) {
            handleOpenAuth('login');
          } else {
            setIsAICoachOpen(true);
          }
        }}
        onOpenHealthChat={() => setIsHealthChatOpen(true)}
        onOpenAuth={handleOpenAuth}
        onSignOut={handleSignOut}
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        activeTab={activeTab}
        onChangeTab={setActiveTab}
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full">
        {loading ? (
          <div className="h-[65vh] flex flex-col items-center justify-center space-y-4">
            <Loader2 className="h-8 w-8 text-black animate-spin" />
            <p className="text-xs text-[#555555] font-bold uppercase tracking-[0.2em]">
              Loading Taskler Studio...
            </p>
          </div>
        ) : (
          <>
            {activeTab === 'home' && (
              <HomePage
                user={user}
                stats={stats}
                goals={goals}
                activeGoal={activeGoal}
                activeGoalDetails={goalDetails}
                onSelectGoal={handleSelectGoal}
                onOpenNewGoal={handleOpenNewGoal}
                onQuickLaunchGoal={(input) => handleCreateGoal(input)}
                onNavigateTab={(tab) => {
                  setActiveTab(tab);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onUpdateUser={handleUpdateUser}
                onOpenAuth={handleOpenAuth}
                onSignOut={handleSignOut}
                onOpenSettings={() => setIsSettingsOpen(true)}
                onOpenAICoach={() => {
                  if (!user) {
                    handleOpenAuth('login');
                  } else {
                    setIsAICoachOpen(true);
                  }
                }}
                onOpenHealthChat={() => setIsHealthChatOpen(true)}
                onAddTask={handleAddTask}
                onAddToCart={handleAddToCart}
                onOpenCart={() => setIsCartOpen(true)}
                fontStyle={fontStyle}
                onChangeFontStyle={setFontStyle}
                healthChat={{
                  messages: healthMessages,
                  loadingHistory: loadingHealthChat,
                  sending: sendingHealthQuery,
                  error: healthChatError,
                  onSendQuery: handleSendHealthQuery,
                  onClearChat: handleClearHealthChat
                }}
              />
            )}

            {activeTab !== 'home' && (
              <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8">
                {activeTab === 'today' && goalDetails && (
                  <TodayFocusView
                    goal={goalDetails}
                    onUpdateTask={handleUpdateTask}
                    onOpenAICoach={() => setIsAICoachOpen(true)}
                  />
                )}

                {activeTab === 'roadmap' && goalDetails && (
                  <RoadmapTreeView
                    goal={goalDetails}
                    onUpdateTask={handleUpdateTask}
                    onBackHome={() => {
                      setActiveTab('home');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onStartToday={() => {
                      setActiveTab('today');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  />
                )}

                {activeTab === 'analytics' && goalDetails && (
                  <GoalAnalyticsView
                    goal={goalDetails}
                    onDeleteGoal={handleDeleteGoal}
                  />
                )}
              </div>
            )}
          </>
        )}
      </main>

      {/* Modals */}
      <AuthModal
        isOpen={isAuthOpen}
        initialMode={authMode}
        onClose={() => {
          setIsAuthOpen(false);
          setPendingGoalInput(null);
          setPendingWizardPrefill(null);
        }}
        onAuthSuccess={handleAuthSuccess}
      />

      <GoalWizardModal
        isOpen={isWizardOpen}
        onClose={() => {
          setIsWizardOpen(false);
          setWizardPrefill(null);
        }}
        onSubmit={(input) => handleCreateGoal(input)}
        initialData={wizardPrefill}
      />

      {goalDetails && (
        <AICoachModal
          isOpen={isAICoachOpen}
          onClose={() => setIsAICoachOpen(false)}
          goal={goalDetails}
          onSuccess={() => {
            if (activeGoal) loadGoalDetails(activeGoal.id);
          }}
        />
      )}

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />

      <BandCartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onAddItem={handleAddToCart}
        onClearCart={handleClearCart}
      />

      {/* Deployed 24/7 AI Assistant */}
      <HealthChatbot
        isOpen={isHealthChatOpen}
        onToggleOpen={setIsHealthChatOpen}
        messages={healthMessages}
        loadingHistory={loadingHealthChat}
        sending={sendingHealthQuery}
        error={healthChatError}
        activeGoal={activeGoal}
        onSendQuery={handleSendHealthQuery}
        onClearChat={handleClearHealthChat}
        onAddHealthHabit={handleAddTask}
      />
    </div>
  );
}

export default App;
