'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2, Plus, LogIn } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { Profile } from '@/types/database.types'

interface Props {
  profile: Profile | null
}

const createSchema = z.object({ name: z.string().min(2, 'Минимум 2 символа') })
const joinSchema = z.object({ code: z.string().length(8, 'Код состоит из 8 символов') })

export function FamilySetup({ profile }: Props) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)

  const createForm = useForm<z.infer<typeof createSchema>>({ resolver: zodResolver(createSchema) })
  const joinForm = useForm<z.infer<typeof joinSchema>>({ resolver: zodResolver(joinSchema) })

  const handleCreate = async (data: z.infer<typeof createSchema>) => {
    setError(null)
    const supabase = createClient()

    // Создаём семью
    const { data: family, error: familyErr } = await supabase
      .from('families')
      .insert({ name: data.name })
      .select()
      .single()

    if (familyErr || !family) {
      setError('Не удалось создать семью')
      return
    }

    // Привязываем профиль с ролью admin
    const { error: profileErr } = await supabase
      .from('profiles')
      .update({ family_id: family.id, role: 'admin' })
      .eq('id', profile?.id ?? '')

    if (profileErr) {
      setError('Не удалось обновить профиль')
      return
    }

    router.refresh()
  }

  const handleJoin = async (data: z.infer<typeof joinSchema>) => {
    setError(null)
    const supabase = createClient()

    const { data: family } = await supabase
      .from('families')
      .select('id')
      .eq('invite_code', data.code.toUpperCase())
      .single()

    if (!family) {
      setError('Семья с таким кодом не найдена')
      return
    }

    const { error } = await supabase
      .from('profiles')
      .update({ family_id: family.id, role: 'member' })
      .eq('id', profile?.id ?? '')

    if (error) {
      setError('Не удалось присоединиться к семье')
      return
    }

    router.refresh()
  }

  return (
    <div className="p-4 min-h-screen flex items-center justify-center">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center">
          <div className="text-5xl mb-3">🏠</div>
          <h2 className="text-xl font-bold">Добро пожаловать!</h2>
          <p className="text-sm text-muted-foreground mt-1">Создайте семью или присоединитесь к существующей</p>
        </div>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <Tabs defaultValue="create">
              <TabsList className="w-full mb-4">
                <TabsTrigger value="create" className="flex-1">Создать семью</TabsTrigger>
                <TabsTrigger value="join" className="flex-1">Войти по коду</TabsTrigger>
              </TabsList>

              <TabsContent value="create">
                <form onSubmit={createForm.handleSubmit(handleCreate)} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Название семьи</Label>
                    <Input placeholder="Семья Ивановых" {...createForm.register('name')} />
                    {createForm.formState.errors.name && (
                      <p className="text-xs text-destructive">{createForm.formState.errors.name.message}</p>
                    )}
                  </div>
                  <Button type="submit" className="w-full rounded-xl" disabled={createForm.formState.isSubmitting}>
                    {createForm.formState.isSubmitting
                      ? <Loader2 className="w-4 h-4 animate-spin" />
                      : <><Plus className="w-4 h-4 mr-2" />Создать</>
                    }
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="join">
                <form onSubmit={joinForm.handleSubmit(handleJoin)} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Код приглашения</Label>
                    <Input
                      placeholder="ABC12345"
                      maxLength={8}
                      className="font-mono uppercase tracking-widest text-center"
                      {...joinForm.register('code')}
                      onChange={(e) => {
                        e.target.value = e.target.value.toUpperCase()
                        joinForm.setValue('code', e.target.value)
                      }}
                    />
                    {joinForm.formState.errors.code && (
                      <p className="text-xs text-destructive">{joinForm.formState.errors.code.message}</p>
                    )}
                  </div>
                  <Button type="submit" className="w-full rounded-xl" disabled={joinForm.formState.isSubmitting}>
                    {joinForm.formState.isSubmitting
                      ? <Loader2 className="w-4 h-4 animate-spin" />
                      : <><LogIn className="w-4 h-4 mr-2" />Присоединиться</>
                    }
                  </Button>
                </form>
              </TabsContent>
            </Tabs>

            {error && (
              <p className="text-xs text-destructive text-center mt-3">{error}</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
