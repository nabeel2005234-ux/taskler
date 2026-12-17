import type { FullGoalDetails, Goal, HealthChatMessage, UserProfile, UserStats } from './types';

const API_BASE = '/api';
const AUTH_TOKEN_KEY = 'taskler_auth_token';

export function getAuthToken(): string | null {
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

export function setAuthToken(token: string | null): void {
  if (token) {
    localStorage.setItem(AUTH_TOKEN_KEY, token);
  } else {
    localStorage.removeItem(AUTH_TOKEN_KEY);
  }
}

async function apiFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const token = getAuthToken();
  const headers = new Headers(options.headers || {});
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  return fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });
}

export interface AuthResponse {
  success: boolean;
  token: string;
  expiresAt: string;
  user: UserProfile;
}

export async function fetchCurrentSession(): Promise<{ authenticated: boolean; user: UserProfile | null }> {
  const res = await apiFetch('/auth/me');
  if (!res.ok) return { authenticated: false, user: null };
  return res.json();
}

export async function signUpAccount(input: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthResponse> {
  const res = await apiFetch('/auth/signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Failed to create account');
  }
  setAuthToken(data.token);
  return data;
}

export async function signInAccount(input: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  const res = await apiFetch('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Invalid email or password');
  }
  setAuthToken(data.token);
  return data;
}

export async function signInDemoAccount(): Promise<AuthResponse> {
  const res = await apiFetch('/auth/demo', {
    method: 'POST'
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Failed to sign in with demo account');
  }
  setAuthToken(data.token);
  return data;
}

export async function signInWithGoogle(input: {
  name: string;
  email: string;
  avatar_url?: string;
}): Promise<AuthResponse> {
  const res = await apiFetch('/auth/google', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Failed to sign in with Google');
  }
  setAuthToken(data.token);
  return data;
}

export async function signOutAccount(): Promise<void> {
  try {
    await apiFetch('/auth/logout', { method: 'POST' });
  } finally {
    setAuthToken(null);
  }
}

export async function fetchUserAndStats(): Promise<{ authenticated: boolean; user: UserProfile | null; stats: UserStats }> {
  const res = await apiFetch('/user');
  if (!res.ok) throw new Error('Failed to fetch user');
  return res.json();
}

export async function updateUserProfile(data: { name?: string; email?: string; avatar_url?: string }): Promise<{ success: boolean; user: UserProfile }> {
  const res = await apiFetch('/user', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || 'Failed to update user profile');
  }
  return res.json();
}

export async function fetchGoals(): Promise<Goal[]> {
  const res = await apiFetch('/goals');
  if (!res.ok) throw new Error('Failed to fetch goals');
  return res.json();
}

export async function fetchGoalDetails(goalId: string): Promise<FullGoalDetails> {
  const res = await apiFetch(`/goals/${goalId}`);
  if (!res.ok) throw new Error('Failed to fetch goal details');
  return res.json();
}

export interface CreateGoalInput {
  title: string;
  category: string;
  target_outcome: string;
  baseline?: string;
  deadline_date?: string;
  duration_weeks: number;
  daily_time_minutes: number;
  pacing: string;
  constraints?: string;
}

export async function createGoal(input: CreateGoalInput): Promise<{ success: boolean; goal: Goal; strategy_summary: string }> {
  const res = await apiFetch('/goals', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input)
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || 'Failed to create goal');
  }
  return res.json();
}

export async function createCustomTask(
  goalId: string,
  task: { title: string; time_estimate_mins?: number; category?: string; is_keystone?: boolean; micro_steps?: string[] }
) {
  const res = await apiFetch(`/goals/${goalId}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(task)
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || 'Failed to add custom task');
  }
  return res.json();
}

export async function updateTaskStatus(taskId: string, status: 'pending' | 'completed' | 'skipped', notes?: string) {
  const res = await apiFetch(`/tasks/${taskId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status, notes })
  });
  if (!res.ok) throw new Error('Failed to update task');
  return res.json();
}

export async function deleteGoal(goalId: string): Promise<void> {
  const res = await apiFetch(`/goals/${goalId}`, {
    method: 'DELETE'
  });
  if (!res.ok) throw new Error('Failed to delete goal');
}

export async function rebalanceGoal(goalId: string, options: { reason: string; missedDays?: number; availableMinutesToday?: number }) {
  const res = await apiFetch(`/goals/${goalId}/rebalance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(options)
  });
  if (!res.ok) throw new Error('Failed to rebalance goal');
  return res.json();
}

export async function getSettings(): Promise<{ has_gemini_key: boolean; masked_key: string | null }> {
  const res = await apiFetch('/settings');
  if (!res.ok) throw new Error('Failed to fetch settings');
  return res.json();
}

export async function saveSettings(gemini_api_key: string): Promise<void> {
  const res = await apiFetch('/settings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ gemini_api_key })
  });
  if (!res.ok) throw new Error('Failed to save settings');
}

export async function fetchHealthChatHistory(): Promise<HealthChatMessage[]> {
  const res = await apiFetch('/health-chat');
  if (!res.ok) throw new Error('Failed to load health chat history');
  const data = await res.json();
  return data.messages || [];
}

export async function sendHealthChatQuery(
  message: string,
  activeGoalId?: string
): Promise<{ userMessage: HealthChatMessage; assistantMessage: HealthChatMessage }> {
  const res = await apiFetch('/health-chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, activeGoalId })
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || 'Failed to get health assistant response');
  }
  return res.json();
}

export async function clearHealthChatHistory(): Promise<void> {
  const res = await apiFetch('/health-chat', { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to clear health chat history');
}
