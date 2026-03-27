'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, CheckSquare } from 'lucide-react'
import { useRealtimeTasks } from '@/hooks/use-realtime-tasks'
import { useTasksStore } from '@/lib/stores/tasks.store'
import { TaskCard } from './task-card'
import { TaskForm } from './task-form'
import { Confetti } from '@/components/shared/confetti'
import { ProgressRing } from '@/components/shared/progress-ring'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import type { UserRole } from '@/types/database.types'

interface FamilyMember { id: string; full_name: string | null; avatar_url: string | null }

interface Props {
  familyId: string | null
  userId: string
  userRole: UserRole
  familyMembers: FamilyMember[]
}

const statusFilters = [
  { value: 'all',         label: 'Все' },
  { value: 'todo',        label: 'К выполнению' },
  { value: 'in_progress', label: 'В работе' },
  { value: 'done',        label: 'Готово' },
] as const

export function TasksPageClient({ familyId, userId, userRole, familyMembers }: Props) {
  useRealtimeTasks(familyId)
  const { tasks, statusFilter, setStatusFilter, isLoading, getTodayProgress } = useTasksStore()
  const [showForm, setShowForm] = useState(false)
  const progress = getTodayProgress()

  const filteredTasks = tasks.filter(t => {
    if (statusFilter === 'all') return true
    return t.status === statusFilter
  })

  if (!familyId) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8 gap-3">
        <CheckSquare className="w-12 h-12 text-muted-foreground/30" />
        <p className="text-muted-foreground">Сначала создайте или присоединитесь к семье</p>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Confetti trigger={progress.total > 0 && progress.percent === 100} />

      {/* Прогресс дня */}
      {progress.total > 0 && (
        <div className="px-4 pt-4">
          <div className="bg-card rounded-2xl p-4 flex items-center gap-4 shadow-sm border border-border/50">
            <ProgressRing percent={progress.percent} size={64} />
            <div>
              <p className="font-semibold text-sm">Задачи на сегодня</p>
              <p className="text-xs text-muted-foreground">{progress.done} из {progress.total} выполнено</p>
            </div>
          </div>
        </div>
      )}

      {/* Фильтры + заголовок */}
      <div className="sticky top-0 z-30 glass border-b border-border/50 px-4 py-3 space-y-3">
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {statusFilters.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setStatusFilter(value)}
              className={cn(
                'px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all',
                statusFilter === value
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Список задач */}
      <div className="p-4 space-y-2">
        {isLoading ? (
          <div className="space-y-2">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-24 rounded-2xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
            <CheckSquare className="w-12 h-12 text-muted-foreground/30" />
            <p className="text-muted-foreground text-sm">Нет задач — отличный повод отдохнуть!</p>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {filteredTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                userId={userId}
                userRole={userRole}
                familyMembers={familyMembers}
              />
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* FAB */}
      <Button
        onClick={() => setShowForm(true)}
        className="fixed bottom-24 right-4 md:bottom-6 w-14 h-14 rounded-full shadow-lg z-40 p-0"
      >
        <Plus className="w-6 h-6" />
      </Button>

      {/* Форма создания */}
      <Sheet open={showForm} onOpenChange={setShowForm}>
        <SheetContent side="bottom" className="rounded-t-2xl max-h-[90vh] overflow-y-auto">
          <SheetHeader className="mb-4">
            <SheetTitle>Новая задача</SheetTitle>
          </SheetHeader>
          <TaskForm
            familyId={familyId}
            userId={userId}
            familyMembers={familyMembers}
            onSuccess={() => setShowForm(false)}
          />
        </SheetContent>
      </Sheet>
    </div>
  )
}
