import { createClient } from '@/lib/supabase/server'
import { ShoppingPageClient } from '@/components/shopping/shopping-page-client'

export const metadata = { title: 'Список покупок' }

export default async function ShoppingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('family_id, role')
    .eq('id', user.id)
    .single()

  return <ShoppingPageClient familyId={profile?.family_id ?? null} userId={user.id} userRole={profile?.role ?? 'member'} />
}
