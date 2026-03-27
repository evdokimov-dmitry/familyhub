'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ShoppingCart, CheckSquare, Calendar, Wallet, LayoutDashboard, Settings, LogOut } from 'lucide-react'
import { cn, getInitials } from '@/lib/utils'
import { useUserStore } from '@/lib/stores/user.store'
import { createClient } from '@/lib/supabase/client'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'

const navItems = [
  { href: '/',          label: 'Главная',   icon: LayoutDashboard },
  { href: '/shopping',  label: 'Покупки',   icon: ShoppingCart },
  { href: '/tasks',     label: 'Задачи',    icon: CheckSquare },
  { href: '/calendar',  label: 'Календарь', icon: Calendar },
  { href: '/budget',    label: 'Бюджет',    icon: Wallet },
]

export function Sidebar() {
  const pathname = usePathname()
  const { profile, family } = useUserStore()

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
  }

  return (
    <aside className="hidden md:flex flex-col w-64 h-full bg-sidebar border-r border-sidebar-border">
      {/* Заголовок */}
      <div className="p-5 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-lg">
            🏠
          </div>
          <div>
            <p className="font-semibold text-sm leading-none">FamilyHub</p>
            {family && (
              <p className="text-xs text-muted-foreground mt-0.5 leading-none">{family.name}</p>
            )}
          </div>
        </div>
      </div>

      {/* Навигация */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                isActive
                  ? 'bg-sidebar-primary text-sidebar-primary-foreground shadow-sm'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
              )}
            >
              <Icon className="w-5 h-5 flex-shrink-0" strokeWidth={isActive ? 2.5 : 1.8} />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Профиль */}
      <div className="p-3 border-t border-sidebar-border space-y-1">
        <Link
          href="/settings"
          className={cn(
            'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
            pathname.startsWith('/settings')
              ? 'bg-sidebar-primary text-sidebar-primary-foreground'
              : 'text-sidebar-foreground hover:bg-sidebar-accent'
          )}
        >
          <Settings className="w-5 h-5 flex-shrink-0" strokeWidth={1.8} />
          Настройки
        </Link>

        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl">
          <Avatar className="w-7 h-7">
            <AvatarImage src={profile?.avatar_url ?? undefined} />
            <AvatarFallback className="text-xs bg-primary text-primary-foreground">
              {getInitials(profile?.full_name)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium truncate">{profile?.full_name ?? 'Пользователь'}</p>
            <p className="text-[10px] text-muted-foreground truncate">{profile?.email}</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="w-7 h-7 text-muted-foreground hover:text-destructive flex-shrink-0"
            onClick={handleLogout}
            title="Выйти"
          >
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </aside>
  )
}
