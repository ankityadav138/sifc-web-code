import { create } from 'zustand';

interface AuthState {
  user: any;
  token: string | null;
  setAuth: (data: { token: string; user: any }) => void;
  loadAuth: () => void;
  logout: () => void;
}

const readStoredAuth = (): { token: string | null; user: any } => {
  if (typeof window === 'undefined') return { token: null, user: null };
  try {
    const token = localStorage.getItem('token');
    const userRaw = localStorage.getItem('user');
    if (token && userRaw) {
      return { token, user: JSON.parse(userRaw) };
    }
  } catch {
    /* ignore corrupt JSON */
  }
  return { token: null, user: null };
};

const initial = readStoredAuth();

const useAuthStore = create<AuthState>((set) => ({
  user: initial.user,
  token: initial.token,

  setAuth: (data) => {
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));

    set({
      token: data.token,
      user: data.user,
    });
  },

  loadAuth: () => {
    const { token, user } = readStoredAuth();
    set({ token, user });
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    set({
      token: null,
      user: null,
    });
  },
}));

export default useAuthStore;