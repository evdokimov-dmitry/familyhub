'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Trash2, Clock, MessageCircle, ChevronDown } from 'lucide-react'
import { Comments } from '@/components/shared/comments'
import { createClient } from '@/lib/supabase/client'
import { haptic } from '@/lib/haptics'
import { cn, formatDate, getInitials } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import type { Task, UserRole } from '@/types/database.types'

interface FamilyMember { id: string; full_name: string | null; avatar_url: string | null }

interface Props {
  task: Task
  userId: string
  userRole: UserRole
  familyMembers: FamilyMember[]
}

const statusConfig = {
  todo:        { label: 'К выполнению', color: 'bg-muted text-muted-foreground' },
  in_progress: { label: 'В работе',     color: 'bg-blue-500/10 text-blue-500' },
  done:        { label: 'Готово',       color: 'bg-green-500/10 text-green-500' },
}

const priorityConfig = {
  low:    { label: 'Низкий',   dot: 'bg-muted-foreground' },
  medium: { label: 'Средний',  dot: 'bg-orange-400' },
  high:   { label: 'Высокий',  dot: 'bg-destructive' },
}

const nextStatus = { todo: 'in_progress', in_progress: 'done', done: 'todo' } as const

export function TaskCard({ task, userId, userRole, familyMembers }: Props) {
  const [isDeleting, setIsDeleting] = useState(false)
  const [showComments, setShowComments] = useState(false)
  const canDelete = userRole === 'admin' || task.created_by === userId
  const assignee = familyMembers.find(m => m.id === task.assigned_to)
  const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== 'done'

  const cycleStatus = async () => {
    const supabase = createClient()
    const next = nextStatus[task.status]
    haptic(next === 'done' ? 'success' : 'light')
    await supabase.from('tasks').update({ status: next }).eq('id', task.id)
  }

  const handleDelete = async () => {
    setIsDeleting(true)
    haptic('medium')
    const supabase = createClient()
    await supabase.from('tasks').delete().eq('id', task.id)
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -40, transition: { duration: 0.2 } }}
      className={cn(
        'bg-card rounded-2xl p-4 border border-border/50 shadow-sm space-y-3 transition-opacity',
        task.status === 'done' && 'opacity-60',
        isDeleting && 'opacity-30'
      )}
    >
      <div className="flex items-start gap-3">
        {/* Статус-кнопка */}
        <button
          onClick={cycleStatus}
          className={cn(
            'flex-shrink-0 mt-0.5 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all',
            task.status === 'done'
              ? 'bg-green-500 border-green-500 text-white'
              : task.status === 'in_progress'
              ? 'border-blue-500 bg-blue-500/10'
              : 'border-border hover:border-primary'
          )}
        >
          {task.status === 'done' && (
            <motion.svg initial={{ scale: 0 }} animate={{ scale: 1 }} viewBox="0 0 12 10" className="w-3 h-3">
              <path d="M1 5l3.5 3.5L11 1" stroke="currentColor" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </motion.svg>
          )}
          {task.status === 'in_progress' && (
            <span className="w-2 h-2 rounded-full bg-blue-500" />
          )}
        </button>

        <div className="flex-1 min-w-0">
          <p className={cn('font-medium text-sm', task.status === 'done' && 'line-through text-muted-foreground')}>
            {task.title}
          </p>
          {task.description && (
            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{task.description}</p>
          )}
        </div>

        {canDelete && (
          <Button
            variant="ghost"
            size="icon"
            className="w-8 h-8 text-muted-foreground hover:text-destructive flex-shrink-0"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        )}
      </div>

      {/* Метаданные */}
      <div className="flex flex-wrap items-center gap-2">
        <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', statusConfig[task.status].color)}>
          {statusConfig[task.status].label}
        </span>

        <div className="flex items-center gap-1">
          <span className={cn('w-1.5 h-1.5 rounded-full', priorityConfig[task.priority].dot)} />
          <span className="text-xs text-muted-foreground">{priorityConfig[task.priority].label}</span>
        </div>

        {task.due_date && (
          <div className={cn('flex items-center gap-1 text-xs', isOverdue ? 'text-destructive' : 'text-muted-foreground')}>
            <Clock className="w-3 h-3" />
            {formatDate(task.due_date, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
          </div>
        )}

        {assignee && (
          <div className="flex items-center gap-1 ml-auto">
            <Avatar className="w-5 h-5">
              <AvatarImage src={assignee.avatar_url ?? undefined} />
              <AvatarFallback className="text-[9px] bg-primary text-primary-foreground">
                {getInitials(assignee.full_name)}
              </AvatarFallback>
            </Avatar>
            <span className="text-xs text-muted-foreground">{assignee.full_name?.split(' ')[0]}</span>
          </div>
        )}

        <button
          onClick={() => setShowComments(v => !v)}
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground ml-auto transition-colors"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <ChevronDown className={cn('w-3 h-3 transition-transform', showComments && 'rotate-180')} />
        </button>
      </div>

      <AnimatePresence>
        {showComments && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-border/50 pt-3 mt-1"
          >
            <Comments entityId={task.id} entityType="task" userId={userId} userRole={userRole} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
