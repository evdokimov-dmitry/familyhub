'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { ShoppingCart, CheckSquare, Calendar, Wallet, Users, Plus } from 'lucide-react'
import { useTasksStore } from '@/lib/stores/tasks.store'
import { useShoppingStore } from '@/lib/stores/shopping.store'
import { useRealtimeTasks } from '@/hooks/use-realtime-tasks'
import { useRealtimeShopping } from '@/hooks/use-realtime-shopping'
import { ProgressRing } from '@/components/shared/progress-ring'
import { Confetti } from '@/components/shared/confetti'
import { FamilySetup } from '@/components/dashboard/family-setup'
import { Card, CardContent } from '@/components/ui/card'
import type { Profile } from '@/types/database.types'
import { formatDate } from '@/lib/utils'

interface Props {
  profile: (Profile & { families: { name: string; invite_code: string } | null }) | null
}

const quickLinks = [
  { href: '/shopping', label: 'Покупки',   icon: ShoppingCart, color: 'bg-blue-500/10 text-blue-500' },
  { href: '/tasks',    label: 'Задачи',    icon: CheckSquare,  color: 'bg-green-500/10 text-green-500' },
  { href: '/calendar', label: 'Календарь', icon: Calendar,     color: 'bg-orange-500/10 text-orange-500' },
  { href: '/budget',   label: 'Бюджет',    icon: Wallet,       color: 'bg-purple-500/10 text-purple-500' },
]

export function DashboardClient({ profile }: Props) {
  const familyId = profile?.family_id ?? null
  useRealtimeTasks(familyId)
  useRealtimeShopping(familyId)

  const { getTodayProgress } = useTasksStore()
  const { items } = useShoppingStore()
  const progress = getTodayProgress()
  const activeItems = items.filter(i => !i.is_bought).length

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Доброе утро' : hour < 18 ? 'Добрый день' : 'Добрый вечер'
  const name = profile?.full_name?.split(' ')[0] ?? 'Привет'

  if (!profile?.family_id) {
    return <FamilySetup profile={profile} />
  }

  return (
    <div className="p-4 space-y-5 max-w-2xl mx-auto">
      <Confetti trigger={progress.total > 0 && progress.percent === 100} />

      {/* Приветствие */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="pt-2"
      >
        <p className="text-muted-foreground text-sm">{formatDate(new Date(), { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <h2 className="text-2xl font-bold mt-0.5">{greeting}, {name}! 👋</h2>
      </motion.div>

      {/* Прогресс дня */}
      {progress.total > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="border-0 shadow-sm bg-card">
            <CardContent className="p-4 flex items-center gap-4">
              <ProgressRing percent={progress.percent} size={72} label="задач" />
              <div>
                <p className="font-semibold">Прогресс дня</p>
                <p className="text-sm text-muted-foreground">
                  {progress.done} из {progress.total} задач выполнено
                </p>
                {progress.percent === 100 && (
                  <p className="text-sm text-green-500 font-medium mt-1">Отличная работа! 🎉</p>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Быстрые ссылки */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="grid grid-cols-2 gap-3"
      >
        {quickLinks.map(({ href, label, icon: Icon, color }) => (
          <Link key={href} href={href}>
            <Card className="border-0 shadow-sm hover:shadow-md transition-shadow active:scale-95 duration-150 cursor-pointer">
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="font-medium text-sm">{label}</span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </motion.div>

      {/* Семья */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-pink-500/10 text-pink-500 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <p className="font-semibold text-sm">{profile?.families?.name ?? 'Моя семья'}</p>
                <p className="text-xs text-muted-foreground">
                  Код приглашения: <span className="font-mono font-medium">{profile?.families?.invite_code}</span>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Быстрые статы */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="grid grid-cols-2 gap-3"
      >
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-blue-500">{activeItems}</p>
            <p className="text-xs text-muted-foreground mt-0.5">товаров к покупке</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-green-500">{progress.done}</p>
            <p className="text-xs text-muted-foreground mt-0.5">задач сегодня выполнено</p>
          </CardContent>
        </Card>
      </motion.div>

      {/* FAB — быстрое добавление */}
      <Link
        href="/shopping"
        className="fixed bottom-24 right-4 md:bottom-6 w-14 h-14 bg-primary rounded-full shadow-lg flex items-center justify-center text-primary-foreground active:scale-95 transition-transform z-40"
      >
        <Plus className="w-6 h-6" />
      </Link>
    </div>
  )
}
