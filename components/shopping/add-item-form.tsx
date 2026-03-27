'use client'

import { useState, useRef, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2, Mic, MicOff, Plus } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useVoiceInput } from '@/hooks/use-voice-input'
import { haptic } from '@/lib/haptics'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import type { ShoppingHistory } from '@/types/database.types'

interface Props {
  familyId: string
  userId: string
}

const schema = z.object({ name: z.string().min(1, 'Введите название') })

export function AddShoppingItemForm({ familyId, userId }: Props) {
  const [suggestions, setSuggestions] = useState<ShoppingHistory[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const { register, handleSubmit, reset, setValue, watch, formState: { isSubmitting } } = useForm<{ name: string }>({
    resolver: zodResolver(schema),
  })

  const nameValue = watch('name') ?? ''

  // Авто-предложения из истории
  useEffect(() => {
    if (nameValue.length < 2) {
      setSuggestions([])
      return
    }
    const supabase = createClient()
    supabase
      .from('shopping_history')
      .select('*')
      .eq('family_id', familyId)
      .ilike('name', `%${nameValue}%`)
      .order('count', { ascending: false })
      .limit(5)
      .then(({ data }) => setSuggestions(data ?? []))
  }, [nameValue, familyId])

  const { isListening, isSupported, toggle } = useVoiceInput({
    onResult: (text) => {
      setValue('name', text)
      inputRef.current?.focus()
    },
  })

  const onSubmit = async (data: { name: string }) => {
    const supabase = createClient()
    haptic('light')
    await supabase.from('shopping_items').insert({
      family_id: familyId,
      name: data.name.trim(),
      created_by: userId,
    })
    reset()
    setSuggestions([])
    setShowSuggestions(false)
  }

  const applySuggestion = (name: string) => {
    setValue('name', name)
    setSuggestions([])
    setShowSuggestions(false)
    inputRef.current?.focus()
  }

  return (
    <div className="relative">
      <form onSubmit={handleSubmit(onSubmit)} className="flex gap-2">
        <div className="relative flex-1">
          <Input
            {...register('name')}
            ref={(el) => {
              register('name').ref(el)
              ;(inputRef as React.MutableRefObject<HTMLInputElement | null>).current = el
            }}
            placeholder="Добавить товар..."
            className="h-12 rounded-xl pr-12 bg-muted/50 border-0 focus-visible:ring-1"
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
            autoComplete="off"
          />
          {/* Голосовой ввод */}
          {isSupported && (
            <button
              type="button"
              onClick={toggle}
              className={cn(
                'absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors',
                isListening && 'text-destructive animate-pulse'
              )}
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>
          )}
        </div>

        <Button
          type="submit"
          size="icon"
          className="h-12 w-12 rounded-xl flex-shrink-0"
          disabled={isSubmitting}
        >
          {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
        </Button>
      </form>

      {/* Предложения */}
      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-12 mt-1 bg-popover border border-border rounded-xl shadow-lg z-50 overflow-hidden">
          {suggestions.map((s) => (
            <button
              key={s.id}
              type="button"
              className="w-full text-left px-4 py-3 text-sm hover:bg-muted transition-colors flex items-center justify-between"
              onMouseDown={() => applySuggestion(s.name)}
            >
              <span>{s.name}</span>
              <span className="text-xs text-muted-foreground">{s.count}×</span>
            </button>
          ))}
        </div>
      )}

      {/* Индикатор голоса */}
      {isListening && (
        <div className="flex items-center gap-2 mt-2 text-xs text-destructive">
          <span className="w-2 h-2 rounded-full bg-destructive animate-pulse" />
          Говорите...
        </div>
      )}
    </div>
  )
}
