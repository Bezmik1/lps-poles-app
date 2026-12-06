import { fetchWithAuth } from '../../features/auth/api';
import type { PolePhoto } from '../../shared/types';

const API_URL = 'http://localhost:8000';

export const photoApi = {
  getAll: async (): Promise<PolePhoto[]> => {
    const res = await fetch(`${API_URL}/photos/`);
    if (!res.ok) throw new Error('Не удалось загрузить список фотографий');
    return res.json(); 
  },

  getById: async (id: string): Promise<PolePhoto> => {
    const res = await fetch(`${API_URL}/photos/${id}`);
    if (!res.ok) throw new Error('Фотография не найдена');
    return res.json();
  },

  create: async (data: any): Promise<PolePhoto> => {
    const res = await fetchWithAuth('/photos/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.detail || 'Ошибка при создании');
    }
    return res.json();
  },

  update: async (id: string, data: any): Promise<PolePhoto> => {
    const res = await fetchWithAuth(`/photos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.detail || 'Ошибка при обновлении');
    }
    return res.json();
  },

  delete: async (id: string): Promise<void> => {
    const res = await fetchWithAuth(`/photos/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.detail || 'Ошибка при удалении');
    }
  },
};