import { createClient } from '@/lib/supabase/server'
import { CalendarPageClient } from '@/components/calendar/calendar-page-client'

export const metadata = { title: 'Календарь' }

export default async function CalendarPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('family_id')
    .eq('id', user.id)
    .single()

  return <CalendarPageClient familyId={profile?.family_id ?? null} userId={user.id} />
}
