'use client'

import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Wallet, TrendingDown } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Progress } from '@/components/ui/progress'

interface Purchase {
  name: string
  price: number | null
  category: string | null
  bought_at: string | null
}

interface Props {
  purchases: Purchase[]
}

const CATEGORY_COLORS: Record<string, string> = {
  'Продукты':    '#007AFF',
  'Гигиена':     '#34C759',
  'Бытовая химия': '#FF9500',
  'Другое':      '#AF52DE',
}

export function BudgetPageClient({ purchases }: Props) {
  const total = useMemo(
    () => purchases.reduce((sum, p) => sum + (p.price ?? 0), 0),
    [purchases]
  )

  const byCategory = useMemo(() => {
    const map: Record<string, number> = {}
    purchases.forEach(p => {
      const cat = p.category ?? 'Другое'
      map[cat] = (map[cat] ?? 0) + (p.price ?? 0)
    })
    return Object.entries(map).sort((a, b) => b[1] - a[1])
  }, [purchases])

  const monthName = new Date().toLocaleString('ru-RU', { month: 'long', year: 'numeric' })

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-4">
      {/* Итог */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="border-0 shadow-sm bg-primary text-primary-foreground">
          <CardContent className="p-5">
            <div className="flex items-center gap-3 mb-1">
              <Wallet className="w-5 h-5 opacity-80" />
              <span className="text-sm opacity-80 capitalize">{monthName}</span>
            </div>
            <p className="text-3xl font-bold">{formatCurrency(total)}</p>
            <p className="text-sm opacity-70 mt-0.5">Потрачено на покупки</p>
          </CardContent>
        </Card>
      </motion.div>

      {/* По категориям */}
      {byCategory.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-3 pt-4 px-4">
              <CardTitle className="text-sm font-semibold">По категориям</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-3">
              {byCategory.map(([cat, amount]) => (
                <div key={cat} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{cat}</span>
                    <span className="text-muted-foreground">{formatCurrency(amount)}</span>
                  </div>
                  <Progress
                    value={total > 0 ? (amount / total) * 100 : 0}
                    className="h-2"
                    style={{ '--progress-color': CATEGORY_COLORS[cat] ?? '#6366f1' } as React.CSSProperties}
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Список покупок */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3 pt-4 px-4">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <TrendingDown className="w-4 h-4 text-muted-foreground" />
              Расходы
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 space-y-1">
            {purchases.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">Нет расходов за месяц</p>
            ) : (
              purchases.map((p, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                  <div>
                    <p className="text-sm font-medium">{p.name}</p>
                    {p.bought_at && (
                      <p className="text-xs text-muted-foreground">
                        {formatDate(p.bought_at, { day: 'numeric', month: 'short' })}
                      </p>
                    )}
                  </div>
                  <span className="text-sm font-semibold">{formatCurrency(p.price ?? 0)}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
