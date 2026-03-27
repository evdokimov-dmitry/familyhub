import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { AuthProvider } from '@/components/providers/auth-provider'
import { SWProvider } from '@/components/providers/sw-provider'
import { Sidebar } from '@/components/layout/sidebar'
import { BottomNav } from '@/components/layout/bottom-nav'
import { Header } from '@/components/layout/header'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  return (
    <SWProvider>
    <AuthProvider>
      <div className="flex h-full">
        {/* Десктопный сайдбар */}
        <Sidebar />

        {/* Основная область */}
        <div className="flex flex-col flex-1 min-w-0 h-full overflow-hidden">
          {/* Мобильный хедер */}
          <Header />

          {/* Контент страницы */}
          <main className="flex-1 overflow-y-auto">
            {/* Отступ снизу для Bottom Nav на мобильных */}
            <div className="pb-20 md:pb-0">
              {children}
            </div>
          </main>
        </div>
      </div>

      {/* Мобильная навигация */}
      <BottomNav />
    </AuthProvider>
    </SWProvider>
  )
}
