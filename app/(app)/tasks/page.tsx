import { createClient } from '@/lib/supabase/server'
import { TasksPageClient } from '@/components/tasks/tasks-page-client'

export const metadata = { title: 'Задачи' }

export default async function TasksPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('family_id, role')
    .eq('id', user.id)
    .single()

  // Получаем участников семьи для назначения задач
  const { data: familyMembers } = profile?.family_id
    ? await supabase
        .from('profiles')
        .select('id, full_name, avatar_url')
        .eq('family_id', profile.family_id)
    : { data: [] }

  return (
    <TasksPageClient
      familyId={profile?.family_id ?? null}
      userId={user.id}
      userRole={profile?.role ?? 'member'}
      familyMembers={familyMembers ?? []}
    />
  )
}
