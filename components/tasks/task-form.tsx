'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { haptic } from '@/lib/haptics'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface FamilyMember { id: string; full_name: string | null; avatar_url: string | null }

interface Props {
  familyId: string
  userId: string
  familyMembers: FamilyMember[]
  onSuccess: () => void
}

const schema = z.object({
  title:       z.string().min(1, 'Введите название'),
  description: z.string().optional(),
  due_date:    z.string().optional(),
  priority:    z.enum(['low', 'medium', 'high']),
  assigned_to: z.string().optional(),
})

type FormData = z.infer<typeof schema>

export function TaskForm({ familyId, userId, familyMembers, onSuccess }: Props) {
  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { priority: 'medium' },
  })

  const onSubmit = async (data: FormData) => {
    const supabase = createClient()
    haptic('light')
    const { error } = await supabase.from('tasks').insert({
      family_id:   familyId,
      title:       data.title,
      description: data.description || null,
      due_date:    data.due_date ? new Date(data.due_date).toISOString() : null,
      priority:    data.priority,
      assigned_to: data.assigned_to || null,
      created_by:  userId,
      status:      'todo' as const,
    })
    if (!error) onSuccess()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pb-6">
      <div className="space-y-2">
        <Label>Название *</Label>
        <Input placeholder="Что нужно сделать?" {...register('title')} className="rounded-xl" />
        {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
      </div>

      <div className="space-y-2">
        <Label>Описание</Label>
        <Textarea
          placeholder="Подробности..."
          rows={3}
          className="rounded-xl resize-none"
          {...register('description')}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label>Дедлайн</Label>
          <Input type="datetime-local" className="rounded-xl" {...register('due_date')} />
        </div>

        <div className="space-y-2">
          <Label>Приоритет</Label>
          <Select defaultValue="medium" onValueChange={(v) => { if (typeof v === 'string') setValue('priority', v as FormData['priority']) }}>
            <SelectTrigger className="rounded-xl">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Низкий</SelectItem>
              <SelectItem value="medium">Средний</SelectItem>
              <SelectItem value="high">Высокий</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Исполнитель</Label>
        <Select onValueChange={(v) => setValue('assigned_to', typeof v === 'string' ? v : undefined)}>
          <SelectTrigger className="rounded-xl">
            <SelectValue placeholder="Выбрать участника" />
          </SelectTrigger>
          <SelectContent>
            {familyMembers.map((m) => (
              <SelectItem key={m.id} value={m.id}>
                {m.full_name ?? 'Участник'}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Button type="submit" className="w-full h-12 rounded-xl" disabled={isSubmitting}>
        {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Создать задачу'}
      </Button>
    </form>
  )
}
