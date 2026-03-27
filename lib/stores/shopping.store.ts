import { create } from 'zustand'
import type { ShoppingItem } from '@/types/database.types'

interface ShoppingState {
  items: ShoppingItem[]
  isLoading: boolean
  filter: 'all' | 'active' | 'bought'
  setItems: (items: ShoppingItem[]) => void
  addItem: (item: ShoppingItem) => void
  updateItem: (id: string, updates: Partial<ShoppingItem>) => void
  removeItem: (id: string) => void
  setFilter: (filter: 'all' | 'active' | 'bought') => void
  setLoading: (loading: boolean) => void
}

export const useShoppingStore = create<ShoppingState>((set) => ({
  items: [],
  isLoading: true,
  filter: 'all',
  setItems: (items) => set({ items }),
  addItem: (item) => set((state) => ({ items: [item, ...state.items] })),
  updateItem: (id, updates) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.id === id ? { ...item, ...updates } : item
      ),
    })),
  removeItem: (id) =>
    set((state) => ({ items: state.items.filter((item) => item.id !== id) })),
  setFilter: (filter) => set({ filter }),
  setLoading: (isLoading) => set({ isLoading }),
}))
