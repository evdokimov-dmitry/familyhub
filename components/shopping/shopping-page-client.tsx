'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ShoppingCart } from 'lucide-react'
import { useRealtimeShopping } from '@/hooks/use-realtime-shopping'
import { useShoppingStore } from '@/lib/stores/shopping.store'
import { ShoppingItem } from './shopping-item'
import { AddShoppingItemForm } from './add-item-form'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { UserRole } from '@/types/database.types'

interface Props {
  familyId: string | null
  userId: string
  userRole: UserRole
}

const filters = [
  { value: 'all',    label: 'Все' },
  { value: 'active', label: 'Купить' },
  { value: 'bought', label: 'Куплено' },
] as const

export function ShoppingPageClient({ familyId, userId, userRole }: Props) {
  useRealtimeShopping(familyId)
  const { items, filter, setFilter, isLoading } = useShoppingStore()
  const [showBoughtHint, setShowBoughtHint] = useState(false)

  const filteredItems = items.filter(item => {
    if (filter === 'active') return !item.is_bought
    if (filter === 'bought') return item.is_bought
    return true
  })

  const activeCount = items.filter(i => !i.is_bought).length
  const boughtCount = items.filter(i => i.is_bought).length

  if (!familyId) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8 gap-3">
        <ShoppingCart className="w-12 h-12 text-muted-foreground/50" />
        <p className="text-muted-foreground">Сначала создайте или присоединитесь к семье</p>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Форма добавления */}
      <div className="sticky top-0 z-30 glass border-b border-border/50 p-4 space-y-3">
        <AddShoppingItemForm familyId={familyId} userId={userId} />

        {/* Фильтры */}
        <div className="flex gap-2">
          {filters.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              className={cn(
                'px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200',
                filter === value
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              )}
            >
              {label}
              {value === 'active' && activeCount > 0 && (
                <span className="ml-1.5 text-xs opacity-80">{activeCount}</span>
              )}
              {value === 'bought' && boughtCount > 0 && (
                <span className="ml-1.5 text-xs opacity-80">{boughtCount}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Список */}
      <div className="p-4 space-y-2">
        {isLoading ? (
          <div className="space-y-2">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-16 rounded-2xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
            <ShoppingCart className="w-12 h-12 text-muted-foreground/30" />
            <p className="text-muted-foreground text-sm">
              {filter === 'bought' ? 'Ещё ничего не куплено' : 'Список пуст — добавьте товары'}
            </p>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item) => (
              <ShoppingItem
                key={item.id}
                item={item}
                userId={userId}
                userRole={userRole}
              />
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  )
}
