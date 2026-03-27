import { createClient } from '@/lib/supabase/server'
import { BudgetPageClient } from '@/components/budget/budget-page-client'

export const metadata = { title: 'Бюджет' }

export default async function BudgetPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('family_id, role')
    .eq('id', user.id)
    .single()

  if (!profile?.family_id) return <div className="p-8 text-center text-muted-foreground">Сначала создайте семью</div>

  // Расходы за текущий месяц из купленных товаров
  const now = new Date()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()

  const { data: purchases } = await supabase
    .from('shopping_items')
    .select('name, price, category, bought_at')
    .eq('family_id', profile.family_id)
    .eq('is_bought', true)
    .gte('bought_at', monthStart)
    .not('price', 'is', null)
    .order('bought_at', { ascending: false })

  return <BudgetPageClient purchases={purchases ?? []} />
}
