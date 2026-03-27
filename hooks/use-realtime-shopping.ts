'use client'

import { useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useShoppingStore } from '@/lib/stores/shopping.store'
import type { ShoppingItem } from '@/types/database.types'

export function useRealtimeShopping(familyId: string | null) {
  const { setItems, addItem, updateItem, removeItem, setLoading } = useShoppingStore()

  useEffect(() => {
    if (!familyId) return
    const supabase = createClient()

    // Начальная загрузка
    const loadItems = async () => {
      setLoading(true)
      const { data } = await supabase
        .from('shopping_items')
        .select('*')
        .eq('family_id', familyId)
        .order('created_at', { ascending: false })
      setItems(data ?? [])
      setLoading(false)
    }
    loadItems()

    // Realtime-подписка
    const channel = supabase
      .channel(`shopping:${familyId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'shopping_items', filter: `family_id=eq.${familyId}` },
        (payload) => addItem(payload.new as ShoppingItem)
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'shopping_items', filter: `family_id=eq.${familyId}` },
        (payload) => updateItem(payload.new.id, payload.new as ShoppingItem)
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'shopping_items', filter: `family_id=eq.${familyId}` },
        (payload) => removeItem(payload.old.id)
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [familyId, setItems, addItem, updateItem, removeItem, setLoading])
}
