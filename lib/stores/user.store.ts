import { create } from 'zustand'
import type { Profile, Family } from '@/types/database.types'

interface UserState {
  profile: Profile | null
  family: Family | null
  isLoading: boolean
  setProfile: (profile: Profile | null) => void
  setFamily: (family: Family | null) => void
  setLoading: (loading: boolean) => void
  reset: () => void
}

export const useUserStore = create<UserState>((set) => ({
  profile: null,
  family: null,
  isLoading: true,
  setProfile: (profile) => set({ profile }),
  setFamily: (family) => set({ family }),
  setLoading: (isLoading) => set({ isLoading }),
  reset: () => set({ profile: null, family: null, isLoading: false }),
}))
