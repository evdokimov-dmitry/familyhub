'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2, Copy, Check, LogOut, Crown, User, Bell, BellOff } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { haptic } from '@/lib/haptics'
import { getInitials } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { AvatarUpload } from './avatar-upload'
import { usePushNotifications } from '@/hooks/use-push-notifications'
import type { Profile } from '@/types/database.types'

interface Props {
  profile: (Profile & { families: { name: string; invite_code: string } | null }) | null
  familyMembers: Pick<Profile, 'id' | 'full_name' | 'avatar_url' | 'role' | 'email'>[]
}

const nameSchema = z.object({ full_name: z.string().min(2, 'Минимум 2 символа') })

export function SettingsClient({ profile, familyMembers }: Props) {
  const router = useRouter()
  const [copied, setCopied] = useState(false)
  const [saved, setSaved] = useState(false)
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url ?? null)
  const { status: pushStatus, subscribe, unsubscribe } = usePushNotifications(profile?.id ?? null)

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(nameSchema),
    defaultValues: { full_name: profile?.full_name ?? '' },
  })

  const copyInviteCode = async () => {
    const code = profile?.families?.invite_code
    if (!code) return
    haptic('light')
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const saveProfile = async (data: { full_name: string }) => {
    const supabase = createClient()
    haptic('light')
    await supabase.from('profiles').update({ full_name: data.full_name }).eq('id', profile?.id ?? '')
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
    router.refresh()
  }

  const handleLogout = async () => {
    haptic('medium')
    const supabase = createClient()
    await supabase.auth.signOut()
  }

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-4 pb-8">
      {/* Профиль */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3 pt-4 px-4">
          <CardTitle className="text-sm font-semibold">Мой профиль</CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4 space-y-4">
          {profile && (
            <AvatarUpload profile={{ ...profile, avatar_url: avatarUrl }} onUpdate={setAvatarUrl} />
          )}
          <div className="flex items-center gap-4">
            <div>
              <p className="font-semibold">{profile?.full_name ?? 'Пользователь'}</p>
              <p className="text-sm text-muted-foreground">{profile?.email}</p>
              <span className="inline-flex items-center gap-1 text-xs bg-muted px-2 py-0.5 rounded-full mt-1">
                {profile?.role === 'admin' ? <Crown className="w-3 h-3 text-yellow-500" /> : <User className="w-3 h-3" />}
                {profile?.role === 'admin' ? 'Администратор' : 'Участник'}
              </span>
            </div>
          </div>

          <Separator />

          <form onSubmit={handleSubmit(saveProfile)} className="space-y-3">
            <div className="space-y-2">
              <Label>Имя</Label>
              <Input {...register('full_name')} className="rounded-xl" />
              {errors.full_name && <p className="text-xs text-destructive">{errors.full_name.message}</p>}
            </div>
            <Button type="submit" variant="outline" className="w-full rounded-xl" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" />
                : saved ? <><Check className="w-4 h-4 mr-1 text-green-500" />Сохранено</>
                : 'Сохранить имя'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Семья */}
      {profile?.families && (
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3 pt-4 px-4">
            <CardTitle className="text-sm font-semibold">Семья: {profile.families.name}</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 space-y-4">
            {/* Код приглашения */}
            <div className="space-y-2">
              <Label>Код приглашения</Label>
              <div className="flex items-center gap-2">
                <code className="flex-1 bg-muted rounded-xl px-4 py-3 text-center font-mono text-lg tracking-widest font-bold">
                  {profile.families.invite_code}
                </code>
                <Button variant="outline" size="icon" className="h-12 w-12 rounded-xl" onClick={copyInviteCode}>
                  {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground text-center">Поделитесь кодом с членами семьи</p>
            </div>

            <Separator />

            {/* Участники */}
            <div className="space-y-2">
              <p className="text-sm font-medium">Участники ({familyMembers.length})</p>
              {familyMembers.map(member => (
                <div key={member.id} className="flex items-center gap-3 py-2">
                  <Avatar className="w-9 h-9">
                    <AvatarImage src={member.avatar_url ?? undefined} />
                    <AvatarFallback className="text-sm bg-primary/10 text-primary">
                      {getInitials(member.full_name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{member.full_name ?? 'Участник'}</p>
                    <p className="text-xs text-muted-foreground truncate">{member.email}</p>
                  </div>
                  {member.role === 'admin' && (
                    <Crown className="w-4 h-4 text-yellow-500 flex-shrink-0" />
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Выход */}
      {/* Push-уведомления */}
      {pushStatus !== 'unsupported' && (
        <Card className="border-0 shadow-sm">
          <CardContent className="px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center">
                <Bell className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-medium">Уведомления</p>
                <p className="text-xs text-muted-foreground">
                  {pushStatus === 'granted' ? 'Включены' : pushStatus === 'denied' ? 'Заблокированы в браузере' : 'Выключены'}
                </p>
              </div>
            </div>
            {pushStatus === 'granted' ? (
              <Button variant="outline" size="sm" className="rounded-xl" onClick={unsubscribe}>
                <BellOff className="w-4 h-4 mr-1" />Выкл
              </Button>
            ) : pushStatus !== 'denied' ? (
              <Button size="sm" className="rounded-xl" onClick={subscribe}>
                <Bell className="w-4 h-4 mr-1" />Вкл
              </Button>
            ) : null}
          </CardContent>
        </Card>
      )}

      <Button
        variant="destructive"
        className="w-full rounded-xl h-12"
        onClick={handleLogout}
      >
        <LogOut className="w-4 h-4 mr-2" />
        Выйти из аккаунта
      </Button>
    </div>
  )
}
