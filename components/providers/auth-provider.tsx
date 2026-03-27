'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useUserStore } from '@/lib/stores/user.store'

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const { setProfile, setFamily, setLoading, reset } = useUserStore()

  useEffect(() => {
    const supabase = createClient()

    const loadUserData = async (userId: string) => {
      setLoading(true)
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

      if (profile) {
        setProfile(profile)
        if (profile.family_id) {
          const { data: family } = await supabase
            .from('families')
            .select('*')
            .eq('id', profile.family_id)
            .single()
          setFamily(family)
        }
      }
      setLoading(false)
    }

    // Получаем текущую сессию
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        loadUserData(user.id)
      } else {
        setLoading(false)
      }
    })

    // Слушаем изменения авторизации
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          await loadUserData(session.user.id)
          router.refresh()
        }
        if (event === 'SIGNED_OUT') {
          reset()
          router.push('/login')
        }
      }
    )

    return () => subscription.unsubscribe()
  }, [router, setProfile, setFamily, setLoading, reset])

  return <>{children}</>
}
