import type { Goal } from './types';

export interface DomainVisualConfig {
  key:
    | 'culinary'
    | 'focus'
    | 'wealth'
    | 'language'
    | 'confidence'
    | 'fitness'
    | 'wellness'
    | 'studies'
    | 'trading'
    | 'tech';
  image: string;
  imageAlt: string;
  badge: string;
  accentGradient: string;
  assistantTitle: string;
  assistantSubtitle: string;
  placeholder: string;
  quickPrompts: Array<{ label: string; prompt: string }>;
}

export function getGoalDomainVisuals(goal?: Pick<Goal, 'title' | 'category'> | null): DomainVisualConfig {
  const title = (goal?.title || '').toLowerCase();
  const category = (goal?.category || '').toLowerCase();

  if (
    category === 'culinary' ||
    /chef|cook|culinary|recipe|recipes|gastronomy|michelin|cuisine|pastry|bake|risotto|kitchen/i.test(title)
  ) {
    return {
      key: 'culinary',
      image: '/images/culinary.jpg',
      imageAlt: 'Michelin-style saffron risotto with seared scallops, micro-herbs, and copper cookware',
      badge: 'CULINARY & CHEF MASTERY',
      accentGradient: 'from-amber-500/75 via-orange-600/45 to-transparent',
      assistantTitle: 'TasklerAI Copilot · Executive Chef Mentor',
      assistantSubtitle: 'Guided workflows for 100 restaurant recipes, Escoffier sauces & timed plating',
      placeholder: 'Ask about today’s recipe, mise en place, sauces, or plating workflow...',
      quickPrompts: [
        { label: 'Escoffier Sauces', prompt: 'Break down the 5 Escoffier mother sauces and key derivatives for restaurant cooking' },
        { label: 'Mise en Place', prompt: 'How do Michelin line cooks organize mise en place for fast dinner service?' },
        { label: 'Pasta Emulsion', prompt: 'How do I achieve silky Cacio e Pepe and Carbonara emulsions without clumping?' },
        { label: 'Knife & Prep Safety', prompt: 'Essential chef knife grip and burn/fatigue prevention during 100 days of cooking' }
      ]
    };
  }

  if (/procrastinat|phone|detox|dopamine|distraction|scroll|focus|overthink|6\s*am|morning routine/i.test(title)) {
    return {
      key: 'focus',
      image: '/images/focus-detox.jpg',
      imageAlt: 'Sunlit architectural desk with golden sand hourglass, blood oranges, and vibrant prism light',
      badge: 'DEEP FOCUS & ANTI-PROCRASTINATION',
      accentGradient: 'from-teal-700/75 via-amber-600/40 to-transparent',
      assistantTitle: 'TasklerAI Copilot · Discipline & Focus Architect',
      assistantSubtitle: 'Guided time-boxed workflows to beat procrastination & finish goals on schedule',
      placeholder: 'Ask how to stop procrastinating, block phone distractions, or structure today’s sprint...',
      quickPrompts: [
        { label: '5-Min Friction Reset', prompt: 'Give me a step-by-step 5-minute workflow to start a task I am procrastinating on' },
        { label: 'Phone Addiction Plan', prompt: 'Design a practical 7-day phone detox and morning focus routine' },
        { label: 'Time-Boxed Day', prompt: 'Organize my remaining hours today into disciplined 45-minute execution blocks' },
        { label: 'Beat Overthinking', prompt: 'How do I stop overthinking and stick to my roadmap deadline?' }
      ]
    };
  }

  if (/debt|budget|saving|emergency|expense|money|financial freedom/i.test(title)) {
    return {
      key: 'wealth',
      image: '/images/wealth-freedom.jpg',
      imageAlt: 'Sunlit modern desk with emerald ceramic planter, gold compass, and leather portfolio',
      badge: 'DEBT-FREE & WEALTH DISCIPLINE',
      accentGradient: 'from-emerald-800/75 via-teal-700/45 to-transparent',
      assistantTitle: 'TasklerAI Copilot · Financial Discipline Guide',
      assistantSubtitle: 'Structured workflows for debt elimination, budgeting & consistent savings targets',
      placeholder: 'Ask about debt snowball plans, expense leaks, or automated savings workflows...',
      quickPrompts: [
        { label: 'Debt Snowball Plan', prompt: 'Compare Debt Snowball vs Debt Avalanche and give me a step-by-step workflow' },
        { label: 'Cut Expense Leaks', prompt: 'How do I audit and eliminate silent monthly spending leaks this week?' },
        { label: 'Emergency Cushion', prompt: 'Design a milestone plan to build a 3-to-6 month emergency reserve on schedule' },
        { label: 'Payday Workflow', prompt: 'Create a 10-minute payday automation routine so saving happens automatically' }
      ]
    };
  }

  if (/language|speak|english|spanish|french|japanese|german|fluency/i.test(title)) {
    return {
      key: 'language',
      image: '/images/language-global.jpg',
      imageAlt: 'Sunlit Mediterranean terrace with watercolor travel journal and vibrant bougainvillea',
      badge: 'GLOBAL LANGUAGE FLUENCY',
      accentGradient: 'from-sky-700/75 via-rose-500/40 to-transparent',
      assistantTitle: 'TasklerAI Copilot · Fluency & Speaking Coach',
      assistantSubtitle: 'Daily listening, shadowing & real-world speaking workflows on a clear timeline',
      placeholder: 'Ask for shadowing drills, daily speaking prompts, or fluency workflows...',
      quickPrompts: [
        { label: '15-Min Shadowing', prompt: 'Guide me through a 15-minute native audio shadowing workflow for fast fluency' },
        { label: 'Speak Without Fear', prompt: 'How do I stop translating in my head and speak confidently out loud?' },
        { label: 'Daily Voice Drills', prompt: 'Give me 5 real-world solo speaking prompts I can practice today' },
        { label: '90-Day Fluency Plan', prompt: 'Structure a disciplined 90-day timeline from beginner to conversational comfort' }
      ]
    };
  }

  if (/public speaking|confidence|stage|anxiety|communication|presentation|leadership/i.test(title)) {
    return {
      key: 'confidence',
      image: '/images/confidence-stage.jpg',
      imageAlt: 'Sunlit conservatory stage with sapphire and coral architectural glass panels',
      badge: 'CONFIDENCE & STAGE MASTERY',
      accentGradient: 'from-indigo-800/75 via-amber-600/40 to-transparent',
      assistantTitle: 'TasklerAI Copilot · Speaking & Confidence Mentor',
      assistantSubtitle: 'Step-by-step vocal drills, exposure reps & presentation discipline workflows',
      placeholder: 'Ask for vocal warm-ups, presentation frameworks, or anxiety reset techniques...',
      quickPrompts: [
        { label: 'Calm Nerves Fast', prompt: 'Give me a 3-minute physiological reset right before speaking in public' },
        { label: 'Story Structure', prompt: 'Teach me a clear 60-second storytelling framework for meetings and stages' },
        { label: 'Exposure Ladder', prompt: 'Build a gradual 4-week confidence exposure workflow to beat social anxiety' },
        { label: 'Vocal Presence', prompt: 'Daily 10-minute breathing and pacing drills for stronger vocal authority' }
      ]
    };
  }

  if (/sleep|circadian|hrv|recover|meditat|mindful|calm|rest/i.test(title)) {
    return {
      key: 'wellness',
      image: '/images/wellness.jpg',
      imageAlt: 'Sunlit tranquil sunrise sanctuary with soft peach and lavender tones',
      badge: 'RECOVERY & SLEEP SCIENCE',
      accentGradient: 'from-violet-800/70 via-amber-600/40 to-transparent',
      assistantTitle: 'TasklerAI Copilot · Sleep & Recovery Coach',
      assistantSubtitle: 'Calibrated circadian workflows, HRV recovery & evening wind-down discipline',
      placeholder: 'Ask about deep sleep, circadian anchors, HRV recovery, or evening wind-down...',
      quickPrompts: [
        { label: 'Deep Sleep Protocol', prompt: 'How can I improve deep sleep and overnight muscular recovery?' },
        { label: 'Morning Sunlight', prompt: 'Design a 10-minute morning circadian anchor routine' },
        { label: 'Stress Reset', prompt: 'Quick nervous system reset when feeling wired before bed' },
        { label: 'Caffeine Cutoff', prompt: 'How should I time caffeine and meals for maximum REM sleep?' }
      ]
    };
  }

  if (
    category === 'fitness' ||
    /weight|kg|fat|muscle|muscular|gym|workout|health|marathon|fitness|stamina|sugar|burnout/i.test(title)
  ) {
    return {
      key: 'fitness',
      image: '/images/fitness.jpg',
      imageAlt: 'Sunlit boutique athletic studio with warm amber dawn light and matte kettlebells',
      badge: 'PHYSIQUE & HEALTH CARE',
      accentGradient: 'from-emerald-800/75 via-amber-600/40 to-transparent',
      assistantTitle: 'TasklerAI Copilot · Health & Muscular Coach',
      assistantSubtitle: 'Guided workouts, high-protein nutrition, sleep & symptom recovery workflows',
      placeholder: 'Ask about workouts, protein, recovery, sleep, or health symptoms...',
      quickPrompts: [
        { label: 'Hypertrophy & Fat Loss', prompt: 'Design a clean high-protein diet and hypertrophy workout split for fat loss' },
        { label: 'Headache & Fatigue', prompt: 'I have a headache and feel fatigued — what helps?' },
        { label: 'Deep Sleep Recovery', prompt: 'How can I improve deep sleep and overnight muscular recovery?' },
        { label: 'Joint & Back Care', prompt: 'Lower back & knee stiffness after training — what should I do?' }
      ]
    };
  }

  if (
    category === 'exam' ||
    /exam|study|studies|book|books|discipline|upsc|sat|cfa|neet|jee|revision|school|college|degree|read/i.test(title)
  ) {
    return {
      key: 'studies',
      image: '/images/studies.jpg',
      imageAlt: 'Sunlit travertine study desk with colourful clothbound books and amber glass prism',
      badge: 'BOOKS & STUDY DISCIPLINE',
      accentGradient: 'from-emerald-800/75 via-blue-700/45 to-transparent',
      assistantTitle: 'TasklerAI Copilot · Study & Exam Tutor',
      assistantSubtitle: 'Disciplined active recall, books & exam workflows built to hit your target date',
      placeholder: 'Ask any study concept, revision schedule, book breakdown, or focus question...',
      quickPrompts: [
        { label: 'Active Recall Plan', prompt: 'Build a 90-minute active recall and Feynman study session for tough books' },
        { label: 'Error Journal System', prompt: 'How do I organize a mock exam error journal to raise accuracy fast?' },
        { label: 'Beat Procrastination', prompt: 'How do I stay disciplined when studying feels overwhelming?' },
        { label: 'Eye & Focus Health', prompt: 'How do I prevent eye strain and afternoon fatigue during long study days?' }
      ]
    };
  }

  if (
    category === 'finance' ||
    /trad|crypto|bitcoin|btc|eth|chart|indicator|rsi|macd|stock|forex|wealth|portfolio|invest/i.test(title)
  ) {
    return {
      key: 'trading',
      image: '/images/trading.jpg',
      imageAlt: 'Luminous glass workstation displaying sapphire and emerald market charts against sunrise sky',
      badge: 'TRADING CHARTS & CRYPTO',
      accentGradient: 'from-blue-900/75 via-emerald-700/45 to-transparent',
      assistantTitle: 'TasklerAI Copilot · Trading & Crypto Strategist',
      assistantSubtitle: 'Disciplined candlestick structure, RSI/MACD/EMA & 1% risk workflows',
      placeholder: 'Ask about RSI/MACD indicators, chart levels, crypto risk sizing, or strategy...',
      quickPrompts: [
        { label: 'RSI + EMA Confluence', prompt: 'Explain how to combine RSI divergence, 50/200 EMA, and Support & Resistance' },
        { label: '1% Risk Sizing', prompt: 'Explain the 1% position sizing formula with stop-loss invalidation step by step' },
        { label: 'Crypto Discipline', prompt: 'How should I structure a weekly crypto chart review and trading journal?' },
        { label: 'Trading Stress Reset', prompt: 'Quick mental reset techniques to avoid FOMO and screen fatigue' }
      ]
    };
  }

  return {
    key: 'tech',
    image: '/images/tech.jpg',
    imageAlt: 'Sunlit minimalist design studio workspace with coral-blue light sculpture and marble desk',
    badge: 'TASKLER STUDIO · GOAL WORKFLOWS',
    accentGradient: 'from-indigo-900/75 via-sky-700/40 to-transparent',
    assistantTitle: 'TasklerAI Copilot · Mission Execution Guide',
    assistantSubtitle: 'Helping you finish every goal on time with discipline, clarity & workflows',
    placeholder: 'Ask TasklerAI how to finish your goal on time, build a workflow, or solve today’s step...',
    quickPrompts: [
      { label: 'Next Priority Step', prompt: 'What should I prioritize next on my active goal?' },
      { label: 'Beat Procrastination', prompt: 'Give me a guided 30-minute execution workflow to defeat procrastination today' },
      { label: 'Deep Focus Protocol', prompt: 'Design a distraction-free 60-minute execution block for today' },
      { label: 'Health & Energy Reset', prompt: 'How do I eliminate afternoon fatigue and improve deep sleep?' }
    ]
  };
}
