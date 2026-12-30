const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const PUBLIC_APP_URL = import.meta.env.VITE_PUBLIC_APP_URL || window.location.origin;

export function getPublicQRUrl(shortCode: string): string {
  return `${PUBLIC_APP_URL}/v/${shortCode}`;
}

export function getRawFileUrl(shortCode: string, download = false): string {
  return `${API_BASE}/public/files/${shortCode}/raw${download ? '?download=1' : ''}`;
}

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('qrcoder_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export interface User {
  id: string;
  name: string;
  email: string;
  created_at: string;
}

export interface QRFile {
  id: string;
  user_id: string;
  short_code: string;
  title: string;
  original_name: string;
  mime_type: string;
  file_size: number;
  file_ext: string;
  storage_key: string;
  qr_fg_color: string;
  qr_bg_color: string;
  is_active: boolean;
  scan_count: number;
  created_at: string;
  updated_at: string;
}

export interface AnalyticsResponse {
  summary: {
    totalFiles: number;
    activeQRCodes: number;
    totalScans: number;
    totalStorageBytes: number;
    dailyScans: number;
    weeklyScans: number;
    monthlyScans: number;
  };
  last7Days: { date: string; label: string; scans: number }[];
  topQRCodes: QRFile[];
  recentScans: {
    id: string;
    file_id: string;
    file_title: string;
    short_code: string;
    file_ext: string;
    scanned_at: string;
    device_type: string;
  }[];
}

async function handleResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Request failed');
  }
  return data as T;
}

export const api = {
  async register(name: string, email: string, password: string) {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    return handleResponse<{ user: User; token: string }>(res);
  },

  async login(email: string, password: string) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    return handleResponse<{ user: User; token: string }>(res);
  },

  async me() {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: getAuthHeaders(),
    });
    return handleResponse<{ user: User }>(res);
  },

  async uploadFile(formData: FormData) {
    const res = await fetch(`${API_BASE}/files/upload`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: formData,
    });
    return handleResponse<{ file: QRFile }>(res);
  },

  async listFiles() {
    const res = await fetch(`${API_BASE}/files`, {
      headers: getAuthHeaders(),
    });
    return handleResponse<{ files: QRFile[] }>(res);
  },

  async updateFile(
    id: string,
    updates: Partial<Pick<QRFile, 'title' | 'is_active' | 'qr_fg_color' | 'qr_bg_color'>>
  ) {
    const res = await fetch(`${API_BASE}/files/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(updates),
    });
    return handleResponse<{ file: QRFile }>(res);
  },

  async deleteFile(id: string) {
    const res = await fetch(`${API_BASE}/files/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return handleResponse<{ success: boolean }>(res);
  },

  async getAnalytics() {
    const res = await fetch(`${API_BASE}/analytics`, {
      headers: getAuthHeaders(),
    });
    return handleResponse<AnalyticsResponse>(res);
  },

  async getPublicFile(shortCode: string) {
    const res = await fetch(`${API_BASE}/public/files/${shortCode}`);
    return handleResponse<{ file: QRFile }>(res);
  },
};

export function formatBytes(bytes: number): string {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}
