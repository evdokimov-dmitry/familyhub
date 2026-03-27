import { createClient } from '@/lib/supabase/server'
import { SettingsClient } from '@/components/settings/settings-client'

export const metadata = { title: 'Настройки' }

export default async function SettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('*, families(*)')
    .eq('id', user.id)
    .single()

  const { data: familyMembers } = profile?.family_id
    ? await supabase
        .from('profiles')
        .select('id, full_name, avatar_url, role, email')
        .eq('family_id', profile.family_id)
    : { data: [] }

  return <SettingsClient profile={profile} familyMembers={familyMembers ?? []} />
}
