import { randomUUID } from 'expo-crypto'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AsyncStatus } from '@/types/Status'
import type { LoginInput, PublicUser, RegisterInput, User } from '@/types/User'
import { generateSalt, hashPassword } from '@/utils/hash'
import { normalizeEmail } from '@/utils/validators'
import { zustandStorage } from './storage'

type AuthState = {
  users: User[]
  currentUserId: string | null
  status: AsyncStatus
  error: string | null
}

type AuthActions = {
  register: (input: RegisterInput) => Promise<boolean>
  login: (input: LoginInput) => Promise<boolean>
  logout: () => void
  removeCurrentUser: () => void
  resetStatus: () => void
}

export type AuthStore = AuthState & AuthActions

// Message volontairement générique : on ne dit pas si c'est l'email
// ou le mot de passe qui est faux (évite de révéler quels comptes existent).
const INVALID_CREDENTIALS = 'Identifiants incorrects.'

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      users: [],
      currentUserId: null,
      status: 'idle',
      error: null,

      register: async (input) => {
        set({ status: 'loading', error: null })
        try {
          const email = normalizeEmail(input.email)
          if (get().users.some((user) => user.email === email)) {
            set({ status: 'error', error: 'Cet email est déjà utilisé.' })
            return false
          }
          const salt = generateSalt()
          const user: User = {
            id: randomUUID(),
            name: input.name.trim(),
            email,
            salt,
            passwordHash: await hashPassword(input.password, salt),
            createdAt: new Date().toISOString(),
          }
          // Inscription réussie = connexion directe.
          set((state) => ({ users: [...state.users, user], currentUserId: user.id, status: 'success' }))
          return true
        } catch {
          set({ status: 'error', error: "L'inscription a échoué. Réessayez." })
          return false
        }
      },

      login: async (input) => {
        set({ status: 'loading', error: null })
        try {
          const user = get().users.find((item) => item.email === normalizeEmail(input.email))
          // On recalcule le hash avec le sel du compte et on compare les empreintes.
          const hash = user ? await hashPassword(input.password, user.salt) : null
          if (!user || hash !== user.passwordHash) {
            set({ status: 'error', error: INVALID_CREDENTIALS })
            return false
          }
          set({ currentUserId: user.id, status: 'success' })
          return true
        } catch {
          set({ status: 'error', error: INVALID_CREDENTIALS })
          return false
        }
      },

      logout: () => set({ currentUserId: null, status: 'idle', error: null }),

      // Utilisé par useDeleteAccount (après avoir vidé les autres stores).
      removeCurrentUser: () =>
        set((state) => ({
          users: state.users.filter((user) => user.id !== state.currentUserId),
          currentUserId: null,
          status: 'idle',
          error: null,
        })),

      resetStatus: () => set({ status: 'idle', error: null }),
    }),
    {
      name: 'auth-store',
      storage: zustandStorage,
      // On ne persiste que les données durables : pas le status ni l'erreur.
      partialize: (state) => ({ users: state.users, currentUserId: state.currentUserId }),
    },
  ),
)

// ── Sélecteurs ───────────────────────────────────────────────────────────────

export const selectCurrentUserId = (state: AuthStore) => state.currentUserId

export function useCurrentUser(): PublicUser | null {
  const user = useAuthStore((state) => state.users.find((item) => item.id === state.currentUserId))
  if (!user) return null
  return { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt }
}

export function useIsLoggedIn(): boolean {
  return useAuthStore((state) => state.currentUserId !== null)
}

// Pour les actions des autres stores (hors composants React).
export function getCurrentUserId(): string | null {
  return useAuthStore.getState().currentUserId
}
