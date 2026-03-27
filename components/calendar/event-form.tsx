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
import { Checkbox } from '@/components/ui/checkbox'

interface Props {
  familyId: string
  userId: string
  defaultDate?: Date
  onSuccess: () => void
}

const schema = z.object({
  title:      z.string().min(1, 'Введите название'),
  description:z.string().optional(),
  start_date: z.string().min(1, 'Выберите дату'),
  end_date:   z.string().optional(),
  color:      z.string(),
  is_all_day: z.boolean(),
})

type FormData = z.infer<typeof schema>

const COLORS = ['#007AFF','#34C759','#FF3B30','#FF9500','#AF52DE','#FF2D55','#5AC8FA']

export function EventForm({ familyId, userId, defaultDate, onSuccess }: Props) {
  const defaultDateStr = defaultDate
    ? `${defaultDate.getFullYear()}-${String(defaultDate.getMonth()+1).padStart(2,'0')}-${String(defaultDate.getDate()).padStart(2,'0')}T09:00`
    : ''

  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      start_date: defaultDateStr,
      color: '#007AFF',
      is_all_day: false,
    },
  })

  const isAllDay = watch('is_all_day')
  const selectedColor = watch('color')

  const onSubmit = async (data: FormData) => {
    const supabase = createClient()
    haptic('light')
    await supabase.from('events').insert({
      family_id:  familyId,
      title:      data.title,
      description:data.description || null,
      start_date: new Date(data.start_date).toISOString(),
      end_date:   data.end_date ? new Date(data.end_date).toISOString() : null,
      color:      data.color,
      is_all_day: data.is_all_day,
      created_by: userId,
    })
    onSuccess()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pb-6">
      <div className="space-y-2">
        <Label>Название *</Label>
        <Input placeholder="День рождения, встреча..." {...register('title')} className="rounded-xl" />
        {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
      </div>

      <div className="space-y-2">
        <Label>Описание</Label>
        <Textarea rows={2} className="rounded-xl resize-none" {...register('description')} />
      </div>

      <div className="flex items-center gap-2">
        <Checkbox
          id="all_day"
          checked={isAllDay}
          onCheckedChange={(c) => setValue('is_all_day', c === true)}
        />
        <Label htmlFor="all_day" className="cursor-pointer">Весь день</Label>
      </div>

      {!isAllDay ? (
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label>Начало *</Label>
            <Input type="datetime-local" className="rounded-xl" {...register('start_date')} />
          </div>
          <div className="space-y-2">
            <Label>Конец</Label>
            <Input type="datetime-local" className="rounded-xl" {...register('end_date')} />
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <Label>Дата *</Label>
          <Input type="date" className="rounded-xl" {...register('start_date')} />
        </div>
      )}

      <div className="space-y-2">
        <Label>Цвет</Label>
        <div className="flex gap-2">
          {COLORS.map(color => (
            <button
              key={color}
              type="button"
              onClick={() => setValue('color', color)}
              className="w-8 h-8 rounded-full transition-transform hover:scale-110 flex items-center justify-center"
              style={{ backgroundColor: color }}
            >
              {selectedColor === color && (
                <svg viewBox="0 0 12 10" className="w-3 h-3">
                  <path d="M1 5l3.5 3.5L11 1" stroke="white" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </button>
          ))}
        </div>
      </div>

      <Button type="submit" className="w-full h-12 rounded-xl" disabled={isSubmitting}>
        {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Добавить событие'}
      </Button>
    </form>
  )
}
