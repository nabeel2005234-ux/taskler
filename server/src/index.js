import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import { generateGoalRoadmap, rebalanceGoalRoadmap } from './aiService.js';
import {
  attachAuth,
  createSession,
  deleteSession,
  hashPassword,
  requireAuth,
  sanitizeUser,
  verifyPassword
} from './auth.js';
import { get, initDatabase, query, run, transaction } from './db.js';
import { answerHealthQuery } from './healthBotService.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use(attachAuth);

// Initialize Database on startup
await initDatabase();

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// ================= AUTHENTICATION ENDPOINTS =================

// Sign Up (Register new account)
app.post('/api/auth/signup', (req, res) => {
  try {
    const { name, email, password, avatar_url } = req.body;
    const cleanName = (name || '').trim();
    const cleanEmail = (email || '').trim().toLowerCase();

    if (!cleanName || cleanName.length < 2) {
      return res.status(400).json({ error: 'Full name is required (at least 2 characters).' });
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const existing = get('SELECT id FROM users WHERE LOWER(email) = ?', [cleanEmail]);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
    }

    const userId = `user_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const passwordHash = hashPassword(password);
    const defaultAvatar =
      avatar_url?.trim() ||
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80';

    run(
      `INSERT INTO users (id, name, email, password_hash, avatar_url, role) VALUES (?, ?, ?, ?, ?, 'member')`,
      [userId, cleanName, cleanEmail, passwordHash, defaultAvatar]
    );

    const createdUser = get('SELECT * FROM users WHERE id = ?', [userId]);
    const { token, expiresAt } = createSession(userId);

    res.status(201).json({
      success: true,
      token,
      expiresAt,
      user: sanitizeUser(createdUser)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Sign In (Login with email & password)
app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;
    const cleanEmail = (email || '').trim().toLowerCase();

    if (!cleanEmail || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const userRow = get('SELECT * FROM users WHERE LOWER(email) = ?', [cleanEmail]);
    if (!userRow || !verifyPassword(password, userRow.password_hash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const { token, expiresAt } = createSession(userRow.id);
    res.json({
      success: true,
      token,
      expiresAt,
      user: sanitizeUser(userRow)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 1-Click Demo Sign In (Alex Hunter workspace)
app.post('/api/auth/demo', (_req, res) => {
  try {
    const demoUser = get('SELECT * FROM users WHERE id = ?', ['user_default']) || get('SELECT * FROM users LIMIT 1');
    if (!demoUser) {
      return res.status(404).json({ error: 'Demo account not found.' });
    }
    const { token, expiresAt } = createSession(demoUser.id);
    res.json({
      success: true,
      token,
      expiresAt,
      user: sanitizeUser(demoUser)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Continue with Google (Local Google Account Session Flow)
app.post('/api/auth/google', (req, res) => {
  try {
    const { name, email, avatar_url } = req.body;
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanName = (name || '').trim() || cleanEmail.split('@')[0] || 'Google User';

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ error: 'Please select or enter a valid Google email address.' });
    }

    let userRow = get('SELECT * FROM users WHERE LOWER(email) = ?', [cleanEmail]);
    if (!userRow) {
      const userId = `user_g_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
      const defaultAvatar =
        avatar_url?.trim() ||
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80';
      run(
        `INSERT INTO users (id, name, email, password_hash, avatar_url, role, auth_provider) VALUES (?, ?, ?, NULL, ?, 'member', 'google')`,
        [userId, cleanName, cleanEmail, defaultAvatar]
      );
      userRow = get('SELECT * FROM users WHERE id = ?', [userId]);
    } else {
      run(
        `UPDATE users SET name = COALESCE(?, name), auth_provider = 'google' WHERE id = ?`,
        [cleanName, userRow.id]
      );
      userRow = get('SELECT * FROM users WHERE id = ?', [userRow.id]);
    }

    const { token, expiresAt } = createSession(userRow.id);
    res.json({
      success: true,
      token,
      expiresAt,
      user: sanitizeUser(userRow)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Sign Out
app.post('/api/auth/logout', (req, res) => {
  try {
    if (req.authToken) {
      deleteSession(req.authToken);
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Current Authenticated Session
app.get('/api/auth/me', (req, res) => {
  res.json({
    authenticated: Boolean(req.authUser),
    user: req.authUser || null
  });
});

// User Profile & Summary Stats
app.get('/api/user', (req, res) => {
  try {
    if (!req.authUser) {
      return res.json({
        authenticated: false,
        user: null,
        stats: {
          active_goals: 0,
          completed_tasks: 0,
          total_tasks: 0,
          overall_completion: 0
        }
      });
    }

    const userId = req.authUser.id;
    const goalsCount = get('SELECT COUNT(*) as count FROM goals WHERE user_id = ? AND status = "active"', [userId])?.count || 0;
    const completedTasksCount = get(
      `SELECT COUNT(*) as count FROM daily_tasks dt
       JOIN goals g ON g.id = dt.goal_id
       WHERE g.user_id = ? AND dt.status = "completed"`,
      [userId]
    )?.count || 0;
    const totalTasksCount = get(
      `SELECT COUNT(*) as count FROM daily_tasks dt
       JOIN goals g ON g.id = dt.goal_id
       WHERE g.user_id = ?`,
      [userId]
    )?.count || 0;

    res.json({
      authenticated: true,
      user: req.authUser,
      stats: {
        active_goals: goalsCount,
        completed_tasks: completedTasksCount,
        total_tasks: totalTasksCount,
        overall_completion: totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update User Profile / Credentials
app.put('/api/user', requireAuth, (req, res) => {
  try {
    const { name, email, avatar_url } = req.body;
    const userId = req.authUser.id;

    if (email) {
      const conflict = get('SELECT id FROM users WHERE LOWER(email) = ? AND id != ?', [email.trim().toLowerCase(), userId]);
      if (conflict) {
        return res.status(409).json({ error: 'That email address is already in use.' });
      }
    }

    run(`
      UPDATE users 
      SET name = COALESCE(?, name), email = COALESCE(?, email), avatar_url = COALESCE(?, avatar_url)
      WHERE id = ?
    `, [name?.trim() || null, email?.trim().toLowerCase() || null, avatar_url?.trim() || null, userId]);

    const updated = get('SELECT * FROM users WHERE id = ?', [userId]);
    res.json({ success: true, user: sanitizeUser(updated) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// List all goals for authenticated user
app.get('/api/goals', (req, res) => {
  try {
    if (!req.authUser) {
      return res.json([]);
    }
    const goals = query(`
      SELECT g.*, 
        (SELECT COUNT(*) FROM daily_tasks dt WHERE dt.goal_id = g.id) as total_tasks,
        (SELECT COUNT(*) FROM daily_tasks dt WHERE dt.goal_id = g.id AND dt.status = 'completed') as completed_tasks
      FROM goals g 
      WHERE g.user_id = ?
      ORDER BY g.created_at DESC
    `, [req.authUser.id]);

    const enriched = goals.map(g => ({
      ...g,
      progress_percent: g.total_tasks > 0 ? Math.round((g.completed_tasks / g.total_tasks) * 100) : 0
    }));

    res.json(enriched);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single goal with full deep roadmap (phases, weeks, tasks)
app.get('/api/goals/:id', requireAuth, (req, res) => {
  try {
    const goalId = req.params.id;
    const goal = get('SELECT * FROM goals WHERE id = ? AND user_id = ?', [goalId, req.authUser.id]);
    if (!goal) return res.status(404).json({ error: 'Goal not found' });

    const phases = query('SELECT * FROM phases WHERE goal_id = ? ORDER BY order_index ASC', [goalId]);
    const weeks = query('SELECT * FROM weeks WHERE goal_id = ? ORDER BY order_index ASC', [goalId]);
    const tasks = query('SELECT * FROM daily_tasks WHERE goal_id = ? ORDER BY order_index ASC', [goalId]);

    // Parse micro_steps JSON string to array
    const tasksWithParsedSteps = tasks.map(t => {
      let parsed = [];
      try {
        parsed = typeof t.micro_steps === 'string' ? JSON.parse(t.micro_steps) : t.micro_steps;
      } catch (e) {
        parsed = t.micro_steps ? [t.micro_steps] : [];
      }
      return { ...t, micro_steps: parsed };
    });

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    res.json({
      ...goal,
      progress_percent: progressPercent,
      total_tasks: totalTasks,
      completed_tasks: completedTasks,
      phases,
      weeks,
      tasks: tasksWithParsedSteps
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create new goal and trigger AI Deep Roadmap generation
app.post('/api/goals', requireAuth, async (req, res) => {
  try {
    const {
      title,
      category = 'other',
      description = '',
      target_outcome,
      baseline = '',
      deadline_date = null,
      duration_weeks = 8,
      daily_time_minutes = 45,
      pacing = 'balanced',
      constraints = ''
    } = req.body;

    if (!title || !target_outcome) {
      return res.status(400).json({ error: 'Goal title and target outcome are required' });
    }

    const goalId = 'goal_' + Date.now();
    const userId = req.authUser.id;

    // Call AI Engine to create comprehensive multi-tiered roadmap
    const aiPlan = await generateGoalRoadmap({
      title,
      category,
      target_outcome,
      baseline,
      duration_weeks,
      daily_time_minutes,
      pacing,
      constraints
    });

    // Save in SQLite transaction
    transaction(() => {
      run(`
        INSERT INTO goals (
          id, user_id, title, category, description, target_outcome, baseline,
          deadline_date, duration_weeks, daily_time_minutes, pacing, constraints,
          status, progress_percent, streak_days
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', 0, 0)
      `, [
        goalId, userId, title, category, description || aiPlan.strategy_summary,
        target_outcome, baseline, deadline_date, duration_weeks,
        daily_time_minutes, pacing, constraints
      ]);

      // Phase mapping: phase_number -> phaseId
      const phaseIdMap = {};
      aiPlan.phases.forEach((p, idx) => {
        const phaseId = `phase_${goalId}_${p.phase_number}`;
        phaseIdMap[p.phase_number] = phaseId;
        run(`
          INSERT INTO phases (id, goal_id, phase_number, title, focus, duration_weeks, rationale, order_index)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `, [phaseId, goalId, p.phase_number, p.title, p.focus, p.duration_weeks, p.rationale || '', idx + 1]);
      });

      // Week mapping: week_number -> weekId
      const weekIdMap = {};
      aiPlan.weeks.forEach((w, idx) => {
        const weekId = `week_${goalId}_${w.week_number}`;
        weekIdMap[w.week_number] = weekId;
        const phaseId = phaseIdMap[w.phase_number] || Object.values(phaseIdMap)[0];

        run(`
          INSERT INTO weeks (id, phase_id, goal_id, week_number, title, target_milestone, advice, order_index, is_current)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [weekId, phaseId, goalId, w.week_number, w.title, w.target_milestone, w.advice || '', idx + 1, idx === 0 ? 1 : 0]);
      });

      // Insert daily tasks
      aiPlan.daily_tasks.forEach((t, idx) => {
        const taskId = `task_${goalId}_${idx + 1}`;
        const weekId = weekIdMap[t.week_number] || Object.values(weekIdMap)[0];
        const microStepsStr = typeof t.micro_steps === 'string' ? t.micro_steps : JSON.stringify(t.micro_steps || []);

        run(`
          INSERT INTO daily_tasks (
            id, week_id, goal_id, day_number, day_of_week, title, micro_steps,
            rationale, time_estimate_mins, category, is_keystone, status, order_index
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)
        `, [
          taskId, weekId, goalId, t.day_number || (idx + 1), t.day_of_week || 'Day ' + (idx + 1),
          t.title, microStepsStr, t.rationale || '', t.time_estimate_mins || daily_time_minutes,
          t.category || 'action', t.is_keystone ? 1 : 0, idx + 1
        ]);
      });
    });

    const createdGoal = get('SELECT * FROM goals WHERE id = ?', [goalId]);
    res.status(201).json({
      success: true,
      goal: createdGoal,
      strategy_summary: aiPlan.strategy_summary
    });
  } catch (err) {
    console.error('Error creating goal:', err);
    res.status(500).json({ error: err.message });
  }
});

// Add a custom task to a goal
app.post('/api/goals/:id/tasks', requireAuth, (req, res) => {
  try {
    const goalId = req.params.id;
    const { title, time_estimate_mins = 30, category = 'action', is_keystone = 0, micro_steps = [] } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Task title is required' });
    }

    const goal = get('SELECT * FROM goals WHERE id = ? AND user_id = ?', [goalId, req.authUser.id]);
    if (!goal) return res.status(404).json({ error: 'Goal not found' });

    // Find current active week or first week
    let week = get('SELECT * FROM weeks WHERE goal_id = ? AND is_current = 1 LIMIT 1', [goalId]);
    if (!week) {
      week = get('SELECT * FROM weeks WHERE goal_id = ? ORDER BY order_index ASC LIMIT 1', [goalId]);
    }
    const weekId = week ? week.id : 'week_' + goalId + '_1';

    const lastTask = get('SELECT MAX(order_index) as max_order, MAX(day_number) as max_day FROM daily_tasks WHERE goal_id = ?', [goalId]);
    const nextOrder = (lastTask?.max_order || 0) + 1;
    const nextDay = (lastTask?.max_day || 0) + 1;
    const taskId = `task_${goalId}_${Date.now()}`;
    const microStepsJson = JSON.stringify(micro_steps.length > 0 ? micro_steps : [`Execute ${title.trim()}`]);

    run(`
      INSERT INTO daily_tasks (
        id, week_id, goal_id, day_number, day_of_week, title, micro_steps,
        rationale, time_estimate_mins, category, is_keystone, status, order_index
      ) VALUES (?, ?, ?, ?, 'Today', ?, ?, 'Custom user-added micro-action', ?, ?, ?, 'pending', ?)
    `, [
      taskId, weekId, goalId, nextDay, title.trim(), microStepsJson,
      time_estimate_mins, category, is_keystone ? 1 : 0, nextOrder
    ]);

    const created = get('SELECT * FROM daily_tasks WHERE id = ?', [taskId]);
    let parsedSteps = [];
    try {
      parsedSteps = JSON.parse(created.micro_steps);
    } catch (e) {
      parsedSteps = [created.micro_steps];
    }

    res.status(201).json({
      success: true,
      task: { ...created, micro_steps: parsedSteps }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update task status (complete, pending, skipped) and update goal progress
app.patch('/api/tasks/:id', requireAuth, (req, res) => {
  try {
    const taskId = req.params.id;
    const { status, notes } = req.body;

    const task = get(
      `SELECT dt.* FROM daily_tasks dt
       JOIN goals g ON g.id = dt.goal_id
       WHERE dt.id = ? AND g.user_id = ?`,
      [taskId, req.authUser.id]
    );
    if (!task) return res.status(404).json({ error: 'Task not found' });

    const newStatus = status || task.status;
    const completedAt = newStatus === 'completed' ? new Date().toISOString() : null;

    run(`
      UPDATE daily_tasks 
      SET status = ?, notes = COALESCE(?, notes), completed_at = ?
      WHERE id = ?
    `, [newStatus, notes, completedAt, taskId]);

    // Recalculate goal progress
    const goalId = task.goal_id;
    const total = get('SELECT COUNT(*) as count FROM daily_tasks WHERE goal_id = ?', [goalId])?.count || 1;
    const completed = get('SELECT COUNT(*) as count FROM daily_tasks WHERE goal_id = ? AND status = "completed"', [goalId])?.count || 0;
    const progressPercent = Math.round((completed / total) * 100);

    // Update streak if completing task today
    if (newStatus === 'completed') {
      run(`
        UPDATE goals 
        SET progress_percent = ?, streak_days = streak_days + 1, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `, [progressPercent, goalId]);
    } else {
      run(`
        UPDATE goals 
        SET progress_percent = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `, [progressPercent, goalId]);
    }

    const updatedTask = get('SELECT * FROM daily_tasks WHERE id = ?', [taskId]);
    let parsedSteps = [];
    try {
      parsedSteps = typeof updatedTask.micro_steps === 'string' ? JSON.parse(updatedTask.micro_steps) : updatedTask.micro_steps;
    } catch (e) {
      parsedSteps = [updatedTask.micro_steps];
    }

    res.json({
      success: true,
      task: { ...updatedTask, micro_steps: parsedSteps },
      goal_progress: progressPercent
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete goal
app.delete('/api/goals/:id', requireAuth, (req, res) => {
  try {
    const goalId = req.params.id;
    const existingGoal = get('SELECT id FROM goals WHERE id = ? AND user_id = ?', [goalId, req.authUser.id]);
    if (!existingGoal) return res.status(404).json({ error: 'Goal not found' });
    transaction(() => {
      run('DELETE FROM daily_tasks WHERE goal_id = ?', [goalId]);
      run('DELETE FROM weeks WHERE goal_id = ?', [goalId]);
      run('DELETE FROM phases WHERE goal_id = ?', [goalId]);
      run('DELETE FROM goals WHERE id = ? AND user_id = ?', [goalId, req.authUser.id]);
    });
    res.json({ success: true, message: 'Goal and all associated roadmap items deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// AI Rebalance Roadmap
app.post('/api/goals/:id/rebalance', requireAuth, async (req, res) => {
  try {
    const goalId = req.params.id;
    const existingGoal = get('SELECT id FROM goals WHERE id = ? AND user_id = ?', [goalId, req.authUser.id]);
    if (!existingGoal) return res.status(404).json({ error: 'Goal not found' });
    const { reason, missedDays, availableMinutesToday } = req.body;

    const result = await rebalanceGoalRoadmap(goalId, {
      reason,
      missedDays,
      availableMinutesToday
    });

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Settings (Get & Save Gemini API key)
app.get('/api/settings', (req, res) => {
  try {
    const apiKey = get('SELECT value FROM settings WHERE key = "gemini_api_key"')?.value || '';
    res.json({
      has_gemini_key: Boolean(apiKey || process.env.GEMINI_API_KEY),
      masked_key: apiKey ? `${apiKey.substring(0, 6)}...${apiKey.substring(apiKey.length - 4)}` : null
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/settings', (req, res) => {
  try {
    const { gemini_api_key } = req.body;
    if (gemini_api_key !== undefined) {
      run(`
        INSERT INTO settings (key, value, updated_at) 
        VALUES ('gemini_api_key', ?, CURRENT_TIMESTAMP)
        ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP
      `, [gemini_api_key.trim()]);
    }
    res.json({ success: true, message: 'Settings saved successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Helper to parse saved health chat rows
function parseHealthChatRow(row) {
  let followUps = [];
  let habit = null;
  try {
    followUps = row.follow_up_questions ? JSON.parse(row.follow_up_questions) : [];
  } catch {
    followUps = [];
  }
  try {
    habit = row.recommended_habit ? JSON.parse(row.recommended_habit) : null;
  } catch {
    habit = null;
  }
  return {
    id: row.id,
    role: row.role,
    content: row.content,
    category: row.category || 'General Health',
    urgency: row.urgency || 'routine',
    follow_up_questions: followUps,
    recommended_habit: habit,
    created_at: row.created_at
  };
}

// Get Health Chatbot message history
app.get('/api/health-chat', (req, res) => {
  try {
    if (!req.authUser) {
      return res.json({ messages: [] });
    }
    const rows = query(
      'SELECT * FROM health_chat_messages WHERE user_id = ? ORDER BY created_at ASC, rowid ASC',
      [req.authUser.id]
    );
    res.json({ messages: rows.map(parseHealthChatRow) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Send a health query to the Health Chatbot
app.post('/api/health-chat', async (req, res) => {
  try {
    const { message, activeGoalId } = req.body;
    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'Health query message is required' });
    }

    const cleanMessage = message.trim();
    const userMsgId = `hmsg_u_${Date.now()}`;
    const userId = req.authUser?.id || null;

    // Gather conversation history and user/goal context
    const recentRows = userId
      ? query('SELECT role, content FROM health_chat_messages WHERE user_id = ? ORDER BY rowid DESC LIMIT 10', [userId]).reverse()
      : [];
    const activeGoal = userId
      ? (activeGoalId
          ? get('SELECT id, title, category, target_outcome FROM goals WHERE id = ? AND user_id = ?', [activeGoalId, userId])
          : get('SELECT id, title, category, target_outcome FROM goals WHERE user_id = ? AND status = "active" ORDER BY updated_at DESC LIMIT 1', [userId]))
      : null;

    const nextTask = activeGoal
      ? get('SELECT title FROM daily_tasks WHERE goal_id = ? AND status = "pending" ORDER BY order_index ASC LIMIT 1', [activeGoal.id])
      : null;

    const botResult = await answerHealthQuery(cleanMessage, recentRows, {
      userName: req.authUser?.name || '',
      activeGoalTitle: activeGoal?.title || '',
      activeGoalCategory: activeGoal?.category || '',
      activeGoalOutcome: activeGoal?.target_outcome || '',
      nextTaskTitle: nextTask?.title || ''
    });

    const botMsgId = `hmsg_a_${Date.now() + 1}`;

    if (userId) {
      run(
        `INSERT INTO health_chat_messages (id, user_id, role, content, category, urgency, follow_up_questions, recommended_habit)
         VALUES (?, ?, 'user', ?, 'Customer Query', 'routine', '[]', NULL)`,
        [userMsgId, userId, cleanMessage]
      );

      run(
        `INSERT INTO health_chat_messages (id, user_id, role, content, category, urgency, follow_up_questions, recommended_habit)
         VALUES (?, ?, 'assistant', ?, ?, ?, ?, ?)`,
        [
          botMsgId,
          userId,
          botResult.reply,
          botResult.category,
          botResult.urgency,
          JSON.stringify(botResult.follow_up_questions || []),
          botResult.recommended_habit ? JSON.stringify(botResult.recommended_habit) : null
        ]
      );

      const savedUser = parseHealthChatRow(get('SELECT * FROM health_chat_messages WHERE id = ?', [userMsgId]));
      const savedAssistant = parseHealthChatRow(get('SELECT * FROM health_chat_messages WHERE id = ?', [botMsgId]));

      return res.json({
        success: true,
        userMessage: savedUser,
        assistantMessage: savedAssistant
      });
    }

    // Ephemeral guest response when not signed in
    return res.json({
      success: true,
      userMessage: {
        id: userMsgId,
        role: 'user',
        content: cleanMessage,
        category: 'Customer Query',
        urgency: 'routine',
        follow_up_questions: [],
        recommended_habit: null,
        created_at: new Date().toISOString()
      },
      assistantMessage: {
        id: botMsgId,
        role: 'assistant',
        content: botResult.reply,
        category: botResult.category,
        urgency: botResult.urgency,
        follow_up_questions: botResult.follow_up_questions || [],
        recommended_habit: botResult.recommended_habit || null,
        created_at: new Date().toISOString()
      }
    });
  } catch (err) {
    console.error('Error in health chat:', err);
    res.status(500).json({ error: err.message });
  }
});

// Clear Health Chatbot conversation
app.delete('/api/health-chat', requireAuth, (req, res) => {
  try {
    run('DELETE FROM health_chat_messages WHERE user_id = ?', [req.authUser.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Taskler API Server is running on http://localhost:${PORT}`);
  });
}

export default app;
