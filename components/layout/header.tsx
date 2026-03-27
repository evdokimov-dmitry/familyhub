'use client'

import { usePathname } from 'next/navigation'
import { LogOut } from 'lucide-react'
import { useUserStore } from '@/lib/stores/user.store'
import { createClient } from '@/lib/supabase/client'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { getInitials } from '@/lib/utils'

const titles: Record<string, string> = {
  '/': 'Главная',
  '/shopping': 'Список покупок',
  '/tasks': 'Задачи',
  '/calendar': 'Календарь',
  '/budget': 'Бюджет',
  '/settings': 'Настройки',
}

export function Header() {
  const pathname = usePathname()
  const { profile } = useUserStore()
  const title = titles[pathname] ?? 'FamilyHub'

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
  }

  return (
    <header className="sticky top-0 z-40 glass border-b border-border/50 safe-top md:hidden">
      <div className="flex items-center justify-between px-4 h-14">
        <h1 className="text-lg font-semibold">{title}</h1>
        <div className="flex items-center gap-2">
          <Avatar className="w-8 h-8">
            <AvatarImage src={profile?.avatar_url ?? undefined} />
            <AvatarFallback className="text-xs bg-primary text-primary-foreground">
              {getInitials(profile?.full_name)}
            </AvatarFallback>
          </Avatar>
          <Button
            variant="ghost"
            size="icon"
            className="w-9 h-9 text-muted-foreground"
            onClick={handleLogout}
          >
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </header>
  )
}
