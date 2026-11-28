import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import * as adminApi from '@/services/api/admin';
import * as authApi from '@/services/api/auth';
import { queryClient } from '@/services/queryClient';
import { setLogoutHandler, setTokens as syncTokens, setTokensRefreshedHandler } from '@/services/tokenStore';
import { User } from '@/types';

interface Session {
  user: User;
  accessToken: string;
  refreshToken: string;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  /** Sessão do admin guardada enquanto ele "acessa como" outro usuário. */
  adminSession: Session | null;
  isHydrated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: User) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  clearError: () => void;
  impersonate: (userId: string) => Promise<User>;
  stopImpersonation: () => User | null;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      adminSession: null,
      isHydrated: false,
      isLoading: false,
      error: null,
      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const result = await authApi.login(email, password);
          syncTokens(result.accessToken, result.refreshToken);
          set({
            user: result.user,
            accessToken: result.accessToken,
            refreshToken: result.refreshToken,
            isLoading: false,
          });
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Não foi possível entrar.';
          set({ isLoading: false, error: message });
          throw err;
        }
      },
      logout: async () => {
        // Sair da sessão "acessar como" devolve o admin ao painel, sem deslogá-lo.
        if (get().adminSession) {
          get().stopImpersonation();
          return;
        }
        await authApi.logout();
        syncTokens(null, null);
        queryClient.clear();
        set({ user: null, accessToken: null, refreshToken: null });
      },
      impersonate: async (userId: string) => {
        const { user, accessToken, refreshToken, adminSession } = get();
        if (!user || user.role !== 'admin' || !accessToken || !refreshToken || adminSession) {
          throw new Error('Só o admin pode acessar como outro usuário.');
        }
        const result = await adminApi.impersonate(userId);
        syncTokens(result.accessToken, result.refreshToken);
        queryClient.clear();
        set({
          adminSession: { user, accessToken, refreshToken },
          user: result.user,
          accessToken: result.accessToken,
          refreshToken: result.refreshToken,
        });
        return result.user;
      },
      stopImpersonation: () => {
        const { adminSession } = get();
        if (!adminSession) return null;
        syncTokens(adminSession.accessToken, adminSession.refreshToken);
        queryClient.clear();
        set({ ...adminSession, adminSession: null });
        return adminSession.user;
      },
      setUser: (user: User) => set({ user }),
      setTokens: (accessToken: string, refreshToken: string) => {
        syncTokens(accessToken, refreshToken);
        set({ accessToken, refreshToken });
      },
      clearError: () => set({ error: null }),
    }),
    {
      name: 'pelea-hub-auth-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        adminSession: state.adminSession,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) syncTokens(state.accessToken, state.refreshToken);
        useAuthStore.setState({ isHydrated: true });
      },
    }
  )
);

setLogoutHandler(() => {
  // A sessão "acessar como" expirou ou foi recusada: volta para o admin em vez de deslogar.
  if (useAuthStore.getState().adminSession) {
    useAuthStore.getState().stopImpersonation();
    return;
  }
  useAuthStore.setState({ user: null, accessToken: null, refreshToken: null });
});

setTokensRefreshedHandler((accessToken, refreshToken) => {
  useAuthStore.setState({ accessToken, refreshToken });
});
