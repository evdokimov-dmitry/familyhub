import { create } from 'zustand'
import type { Task, TaskStatus } from '@/types/database.types'

interface TasksState {
  tasks: Task[]
  isLoading: boolean
  statusFilter: TaskStatus | 'all'
  setTasks: (tasks: Task[]) => void
  addTask: (task: Task) => void
  updateTask: (id: string, updates: Partial<Task>) => void
  removeTask: (id: string) => void
  setStatusFilter: (filter: TaskStatus | 'all') => void
  setLoading: (loading: boolean) => void
  getTodayProgress: () => { total: number; done: number; percent: number }
}

export const useTasksStore = create<TasksState>((set, get) => ({
  tasks: [],
  isLoading: true,
  statusFilter: 'all',
  setTasks: (tasks) => set({ tasks }),
  addTask: (task) => set((state) => ({ tasks: [task, ...state.tasks] })),
  updateTask: (id, updates) =>
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    })),
  removeTask: (id) =>
    set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) })),
  setStatusFilter: (statusFilter) => set({ statusFilter }),
  setLoading: (isLoading) => set({ isLoading }),
  getTodayProgress: () => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const todayTasks = get().tasks.filter((t) => {
      if (!t.due_date) return false
      const due = new Date(t.due_date)
      return due >= today && due < tomorrow
    })

    const done = todayTasks.filter((t) => t.status === 'done').length
    const total = todayTasks.length
    return { total, done, percent: total > 0 ? Math.round((done / total) * 100) : 0 }
  },
}))
