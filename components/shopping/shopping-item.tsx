'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Trash2, DollarSign } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { haptic } from '@/lib/haptics'
import { cn, formatCurrency } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import type { ShoppingItem as ShoppingItemType, UserRole } from '@/types/database.types'

interface Props {
  item: ShoppingItemType
  userId: string
  userRole: UserRole
}

export function ShoppingItem({ item, userId, userRole }: Props) {
  const [isDeleting, setIsDeleting] = useState(false)

  const canDelete = userRole === 'admin' || item.created_by === userId

  const toggleBought = async () => {
    const supabase = createClient()
    haptic(item.is_bought ? 'light' : 'success')
    await supabase
      .from('shopping_items')
      .update({
        is_bought: !item.is_bought,
        bought_at: !item.is_bought ? new Date().toISOString() : null,
      })
      .eq('id', item.id)
  }

  const handleDelete = async () => {
    setIsDeleting(true)
    haptic('medium')
    const supabase = createClient()
    await supabase.from('shopping_items').delete().eq('id', item.id)
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -40, transition: { duration: 0.2 } }}
      className={cn(
        'flex items-center gap-3 p-4 rounded-2xl bg-card border border-border/50 shadow-sm transition-opacity duration-300',
        item.is_bought && 'opacity-60',
        isDeleting && 'opacity-30'
      )}
    >
      {/* Чекбокс */}
      <button
        onClick={toggleBought}
        className={cn(
          'flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300',
          item.is_bought
            ? 'bg-green-500 border-green-500 text-white'
            : 'border-border hover:border-primary'
        )}
        aria-label={item.is_bought ? 'Отменить покупку' : 'Отметить купленным'}
      >
        {item.is_bought && (
          <motion.svg
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            viewBox="0 0 12 10"
            className="w-3 h-3"
          >
            <path d="M1 5l3.5 3.5L11 1" stroke="currentColor" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </motion.svg>
        )}
      </button>

      {/* Название */}
      <div className="flex-1 min-w-0">
        <p className={cn(
          'text-sm font-medium line-through-animate',
          item.is_bought && 'is-done text-muted-foreground'
        )}>
          {item.name}
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          {item.quantity && (
            <span className="text-xs text-muted-foreground">{item.quantity}</span>
          )}
          {item.category && (
            <span className="text-xs bg-muted px-2 py-0.5 rounded-full text-muted-foreground">{item.category}</span>
          )}
          {item.price && (
            <span className="text-xs text-green-600 dark:text-green-400 font-medium">
              {formatCurrency(item.price)}
            </span>
          )}
        </div>
      </div>

      {/* Удаление */}
      {canDelete && (
        <Button
          variant="ghost"
          size="icon"
          className="w-8 h-8 text-muted-foreground hover:text-destructive flex-shrink-0"
          onClick={handleDelete}
          disabled={isDeleting}
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      )}
    </motion.div>
  )
}
