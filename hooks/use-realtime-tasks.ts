'use client'

import { useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useTasksStore } from '@/lib/stores/tasks.store'
import type { Task } from '@/types/database.types'

export function useRealtimeTasks(familyId: string | null) {
  const { setTasks, addTask, updateTask, removeTask, setLoading } = useTasksStore()

  useEffect(() => {
    if (!familyId) return
    const supabase = createClient()

    const loadTasks = async () => {
      setLoading(true)
      const { data } = await supabase
        .from('tasks')
        .select('*')
        .eq('family_id', familyId)
        .order('created_at', { ascending: false })
      setTasks(data ?? [])
      setLoading(false)
    }
    loadTasks()

    const channel = supabase
      .channel(`tasks:${familyId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'tasks', filter: `family_id=eq.${familyId}` },
        (payload) => addTask(payload.new as Task)
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'tasks', filter: `family_id=eq.${familyId}` },
        (payload) => updateTask(payload.new.id, payload.new as Task)
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'tasks', filter: `family_id=eq.${familyId}` },
        (payload) => removeTask(payload.old.id)
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [familyId, setTasks, addTask, updateTask, removeTask, setLoading])
}
