import { Photo, Album, User, SystemCheckStatus, FilterOptions, UploadResponse } from '../types';

const TOKEN_KEY = 'pg_auth_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(endpoint, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let errMsg = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data.error) errMsg = data.error;
    } catch {
      // ignore
    }
    if (res.status === 401) {
      setStoredToken(null);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('auth:unauthorized'));
      }
    }
    throw new Error(errMsg);
  }

  return res.json();
}

export const api = {
  // SYSTEM & DIAGNOSTICS
  async getSystemCheck(): Promise<SystemCheckStatus> {
    return request<SystemCheckStatus>('/api/system/check');
  },

  async testDriveConfig(config: {
    clientId: string;
    clientSecret: string;
    refreshToken: string;
    folderId?: string;
  }) {
    return request<{ success: boolean; message: string; user?: any }>('/api/system/test-drive', {
      method: 'POST',
      body: JSON.stringify(config),
    });
  },

  async saveConfig(config: Record<string, string>) {
    return request<{ success: boolean; message: string }>('/api/system/save-config', {
      method: 'POST',
      body: JSON.stringify(config),
    });
  },

  // AUTH
  async login(email: string, password: string): Promise<{ token: string; user: User }> {
    const res = await request<{ token: string; user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setStoredToken(res.token);
    return res;
  },

  async getCurrentUser(): Promise<User> {
    return request<User>('/api/auth/me');
  },

  async changePassword(currentPassword: string, newPassword: string) {
    return request<{ success: boolean; message: string }>('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },

  // PHOTOS
  async getPhotos(filters: Partial<FilterOptions> = {}): Promise<Photo[]> {
    const params = new URLSearchParams();
    if (filters.isFavorite !== undefined) params.append('isFavorite', String(filters.isFavorite));
    if (filters.isHidden !== undefined) params.append('isHidden', String(filters.isHidden));
    if (filters.isDeleted !== undefined) params.append('isDeleted', String(filters.isDeleted));
    if (filters.albumId !== undefined) params.append('albumId', filters.albumId === null ? 'null' : filters.albumId);
    if (filters.searchQuery) params.append('search', filters.searchQuery);

    const queryString = params.toString();
    return request<Photo[]>(`/api/photos${queryString ? `?${queryString}` : ''}`);
  },

  async getPhotoById(id: string): Promise<Photo> {
    return request<Photo>(`/api/photos/${id}`);
  },

  async uploadPhotos(
    files: File[],
    albumId?: string | null,
    tags: string[] = [],
    onProgress?: (percent: number, stage?: 'uploading' | 'processing' | 'completed') => void
  ): Promise<UploadResponse> {
    const formData = new FormData();
    files.forEach((file) => formData.append('photos', file));
    if (albumId) formData.append('albumId', albumId);
    if (tags.length > 0) formData.append('tags', JSON.stringify(tags));

    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', '/api/photos/upload');

      const token = getStoredToken();
      if (token) {
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      }

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && onProgress) {
          if (event.loaded < event.total) {
            const percent = Math.min(88, Math.round((event.loaded / event.total) * 88));
            onProgress(percent, 'uploading');
          } else {
            onProgress(92, 'processing');
          }
        }
      };

      xhr.onload = () => {
        if (onProgress) onProgress(100, 'completed');
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const parsed = JSON.parse(xhr.responseText);
            if (Array.isArray(parsed)) {
              resolve({
                photos: parsed,
                driveUploadedCount: parsed.filter((p: any) => p.driveFileId).length,
                totalUploadedCount: parsed.length,
              });
            } else {
              resolve(parsed);
            }
          } catch {
            reject(new Error('Invalid upload response'));
          }
        } else {
          try {
            const errObj = JSON.parse(xhr.responseText);
            reject(new Error(errObj.error || 'Upload failed'));
          } catch {
            reject(new Error(`Upload failed with status ${xhr.status}`));
          }
        }
      };

      xhr.onerror = () => reject(new Error('Network error during upload'));
      xhr.send(formData);
    });
  },

  async syncLocalPhotosToDrive(): Promise<{
    success: boolean;
    syncedCount: number;
    totalAttempted: number;
    message: string;
    error?: string | null;
  }> {
    return request('/api/photos/sync-drive', { method: 'POST' });
  },

  async updatePhoto(id: string, updates: Partial<Photo>): Promise<Photo> {
    return request<Photo>(`/api/photos/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  },

  async toggleFavorite(id: string): Promise<Photo> {
    return request<Photo>(`/api/photos/${id}/favorite`, { method: 'POST' });
  },

  async toggleHide(id: string): Promise<Photo> {
    return request<Photo>(`/api/photos/${id}/hide`, { method: 'POST' });
  },

  async trashPhoto(id: string): Promise<Photo> {
    return request<Photo>(`/api/photos/${id}/trash`, { method: 'POST' });
  },

  async restorePhoto(id: string): Promise<Photo> {
    return request<Photo>(`/api/photos/${id}/restore`, { method: 'POST' });
  },

  async deletePhotoPermanently(id: string): Promise<{ success: boolean }> {
    return request<{ success: boolean }>(`/api/photos/${id}/permanent`, { method: 'DELETE' });
  },

  async bulkAction(photoIds: string[], action: string, targetAlbumId?: string) {
    return request<{ success: boolean; count: number }>('/api/photos/bulk-action', {
      method: 'POST',
      body: JSON.stringify({ photoIds, action, targetAlbumId }),
    });
  },

  // ALBUMS
  async getAlbums(): Promise<Album[]> {
    return request<Album[]>('/api/albums');
  },

  async createAlbum(title: string, description?: string, parentId?: string, isLocked?: boolean, pinCode?: string): Promise<Album> {
    return request<Album>('/api/albums', {
      method: 'POST',
      body: JSON.stringify({ title, description, parentId, isLocked, pinCode }),
    });
  },

  async updateAlbum(id: string, updates: Partial<Album>): Promise<Album> {
    return request<Album>(`/api/albums/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  },

  async deleteAlbum(id: string): Promise<{ success: boolean }> {
    return request<{ success: boolean }>(`/api/albums/${id}`, { method: 'DELETE' });
  },
};
