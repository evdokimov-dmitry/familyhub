'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, Plus, Calendar } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { EventForm } from './event-form'
import { cn, formatDate } from '@/lib/utils'
import type { Event } from '@/types/database.types'

interface Props {
  familyId: string | null
  userId: string
}

const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
const MONTHS = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь']

export function CalendarPageClient({ familyId, userId }: Props) {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [events, setEvents] = useState<Event[]>([])
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [showForm, setShowForm] = useState(false)

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  useEffect(() => {
    if (!familyId) return
    const supabase = createClient()
    const start = new Date(year, month, 1).toISOString()
    const end = new Date(year, month + 1, 0, 23, 59, 59).toISOString()

    supabase
      .from('events')
      .select('*')
      .eq('family_id', familyId)
      .gte('start_date', start)
      .lte('start_date', end)
      .then(({ data }) => setEvents(data ?? []))
  }, [familyId, year, month])

  const getDaysInMonth = () => {
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    // Пн=0...Вс=6
    const startPad = (firstDay.getDay() + 6) % 7
    const days: (Date | null)[] = Array(startPad).fill(null)
    for (let d = 1; d <= lastDay.getDate(); d++) {
      days.push(new Date(year, month, d))
    }
    return days
  }

  const getEventsForDate = (date: Date) =>
    events.filter(e => {
      const ed = new Date(e.start_date)
      return ed.getDate() === date.getDate() && ed.getMonth() === date.getMonth()
    })

  const today = new Date()
  const days = getDaysInMonth()
  const selectedEvents = selectedDate ? getEventsForDate(selectedDate) : []

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1))
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1))

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-4">
      {/* Навигация месяца */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="icon" onClick={prevMonth} className="rounded-xl">
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <h2 className="font-semibold text-lg">
          {MONTHS[month]} {year}
        </h2>
        <Button variant="ghost" size="icon" onClick={nextMonth} className="rounded-xl">
          <ChevronRight className="w-5 h-5" />
        </Button>
      </div>

      {/* Дни недели */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {WEEKDAYS.map(d => (
          <div key={d} className="text-center text-xs font-medium text-muted-foreground py-1">{d}</div>
        ))}
      </div>

      {/* Сетка дней */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((date, idx) => {
          if (!date) return <div key={idx} />
          const dayEvents = getEventsForDate(date)
          const isToday = date.toDateString() === today.toDateString()
          const isSelected = selectedDate?.toDateString() === date.toDateString()
          return (
            <button
              key={idx}
              onClick={() => setSelectedDate(isSelected ? null : date)}
              className={cn(
                'aspect-square flex flex-col items-center justify-center rounded-xl text-sm font-medium transition-all relative',
                isToday && !isSelected && 'bg-primary/10 text-primary font-bold',
                isSelected && 'bg-primary text-primary-foreground',
                !isToday && !isSelected && 'hover:bg-muted'
              )}
            >
              {date.getDate()}
              {dayEvents.length > 0 && (
                <div className="flex gap-0.5 absolute bottom-1">
                  {dayEvents.slice(0, 3).map((e, i) => (
                    <span key={i} className="w-1 h-1 rounded-full" style={{ backgroundColor: e.color }} />
                  ))}
                </div>
              )}
            </button>
          )
        })}
      </div>

      {/* События выбранного дня */}
      <AnimatePresence>
        {selectedDate && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-2"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm">
                {formatDate(selectedDate, { day: 'numeric', month: 'long', weekday: 'long' })}
              </h3>
              {familyId && (
                <Button variant="outline" size="sm" className="rounded-xl h-8 text-xs" onClick={() => setShowForm(true)}>
                  <Plus className="w-3.5 h-3.5 mr-1" />Добавить
                </Button>
              )}
            </div>
            {selectedEvents.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">Нет событий</p>
            ) : (
              selectedEvents.map(event => (
                <div key={event.id} className="flex items-center gap-3 p-3 bg-card rounded-xl border border-border/50 shadow-sm">
                  <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: event.color }} />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">{event.title}</p>
                    {event.description && <p className="text-xs text-muted-foreground truncate">{event.description}</p>}
                    {!event.is_all_day && (
                      <p className="text-xs text-muted-foreground">
                        {formatDate(event.start_date, { hour: '2-digit', minute: '2-digit' })}
                        {event.end_date && ` — ${formatDate(event.end_date, { hour: '2-digit', minute: '2-digit' })}`}
                      </p>
                    )}
                  </div>
                </div>
              ))
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* FAB */}
      {familyId && (
        <Button
          onClick={() => setShowForm(true)}
          className="fixed bottom-24 right-4 md:bottom-6 w-14 h-14 rounded-full shadow-lg z-40 p-0"
        >
          <Plus className="w-6 h-6" />
        </Button>
      )}

      {/* Форма */}
      <Sheet open={showForm} onOpenChange={setShowForm}>
        <SheetContent side="bottom" className="rounded-t-2xl max-h-[90vh] overflow-y-auto">
          <SheetHeader className="mb-4">
            <SheetTitle>Новое событие</SheetTitle>
          </SheetHeader>
          {familyId && (
            <EventForm
              familyId={familyId}
              userId={userId}
              defaultDate={selectedDate ?? undefined}
              onSuccess={() => {
                setShowForm(false)
                // Перезагрузим события
                setCurrentDate(new Date(year, month, 1))
              }}
            />
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
