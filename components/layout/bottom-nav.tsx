'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ShoppingCart, CheckSquare, Calendar, Wallet, LayoutDashboard } from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/',          label: 'Главная',  icon: LayoutDashboard },
  { href: '/shopping',  label: 'Покупки',  icon: ShoppingCart },
  { href: '/tasks',     label: 'Задачи',   icon: CheckSquare },
  { href: '/calendar',  label: 'Календарь',icon: Calendar },
  { href: '/budget',    label: 'Бюджет',   icon: Wallet },
]

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 safe-bottom md:hidden">
      {/* Матовое стекло */}
      <div className="glass border-t border-border/50">
        <div className="flex items-center justify-around px-2 pb-1 pt-1">
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href)
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  'flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-all duration-200 min-w-[52px]',
                  isActive
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <Icon
                  className={cn('w-6 h-6 transition-transform duration-200', isActive && 'scale-110')}
                  strokeWidth={isActive ? 2.5 : 1.8}
                />
                <span className={cn('text-[10px] font-medium leading-none', isActive && 'font-semibold')}>
                  {label}
                </span>
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
