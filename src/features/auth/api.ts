import type { AuthResponse, LoginCredentials, RegisterCredentials, User } from './types';

const API_URL = 'http://localhost:8000';

export const tokenStorage = {
  getAccess: () => localStorage.getItem('access_token'),
  getRefresh: () => localStorage.getItem('refresh_token'),
  setTokens: (access: string, refresh: string) => {
    localStorage.setItem('access_token', access);
    localStorage.setItem('refresh_token', refresh);
  },
  clear: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  }
};

// Базовый запрос с автоматическим обновлением токена при 401
export async function fetchWithAuth(endpoint: string, options: RequestInit = {}) {
  let accessToken = tokenStorage.getAccess();
  
  const headers = new Headers(options.headers || {});
  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }

  let response = await fetch(`${API_URL}${endpoint}`, { ...options, headers });

  // Если токен истек (401), пробуем обновиться
  if (response.status === 401 && tokenStorage.getRefresh()) {
    const refreshToken = tokenStorage.getRefresh();
    const refreshRes = await fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });

    if (refreshRes.ok) {
      const data: AuthResponse = await refreshRes.json();
      tokenStorage.setTokens(data.access_token, data.refresh_token);
      
      // Повторяем исходный запрос с новым токеном
      headers.set('Authorization', `Bearer ${data.access_token}`);
      response = await fetch(`${API_URL}${endpoint}`, { ...options, headers });
    } else {
      tokenStorage.clear();
      window.location.href = '/login'; // Принудительный выход
    }
  }

  return response;
}

export const authApi = {
  login: async (creds: LoginCredentials): Promise<AuthResponse> => {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(creds),
    });
    if (!res.ok) throw new Error('Неверный email или пароль');
    return res.json();
  },

  register: async (creds: RegisterCredentials): Promise<AuthResponse> => {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(creds),
    });
    if (!res.ok) throw new Error('Ошибка регистрации');
    return res.json();
  },

  getMe: async (): Promise<User> => {
    const res = await fetchWithAuth('/auth/me');
    if (!res.ok) throw new Error('Не авторизован');
    return res.json();
  },

  logout: async (): Promise<void> => {
    const refreshToken = tokenStorage.getRefresh();
    if (refreshToken) {
      await fetch(`${API_URL}/auth/logout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: refreshToken }),
      }).catch(() => {}); // Игнорируем ошибки сети при выходе
    }
    tokenStorage.clear();
  }
};