'use client'

import { useRef, useState } from 'react'
import { Camera, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { haptic } from '@/lib/haptics'
import { getInitials } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import type { Profile } from '@/types/database.types'

interface Props {
  profile: Profile
  onUpdate: (url: string) => void
}

export function AvatarUpload({ profile, onUpdate }: Props) {
  const [isUploading, setIsUploading] = useState(false)
  const [preview, setPreview] = useState<string | null>(profile.avatar_url)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Валидация
    if (file.size > 5 * 1024 * 1024) {
      alert('Максимальный размер файла — 5MB')
      return
    }

    // Локальный превью
    const objectUrl = URL.createObjectURL(file)
    setPreview(objectUrl)
    setIsUploading(true)
    haptic('light')

    try {
      const supabase = createClient()
      const ext = file.name.split('.').pop()
      const path = `${profile.id}/avatar.${ext}`

      // Загрузка в Storage
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(path, file, { upsert: true })

      if (uploadError) throw uploadError

      // Получаем публичный URL
      const { data } = supabase.storage.from('avatars').getPublicUrl(path)
      const publicUrl = `${data.publicUrl}?t=${Date.now()}` // cache-bust

      // Обновляем профиль
      await supabase
        .from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('id', profile.id)

      setPreview(publicUrl)
      onUpdate(publicUrl)
      haptic('success')
    } catch (err) {
      console.error('Avatar upload failed:', err)
      setPreview(profile.avatar_url)
    } finally {
      setIsUploading(false)
      URL.revokeObjectURL(objectUrl)
    }
  }

  return (
    <div className="relative w-fit mx-auto">
      <button
        onClick={() => inputRef.current?.click()}
        disabled={isUploading}
        className="relative block"
        aria-label="Загрузить фото"
      >
        <Avatar className="w-20 h-20">
          <AvatarImage src={preview ?? undefined} />
          <AvatarFallback className="text-2xl bg-primary text-primary-foreground">
            {getInitials(profile.full_name)}
          </AvatarFallback>
        </Avatar>

        {/* Оверлей камеры */}
        <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
          {isUploading
            ? <Loader2 className="w-6 h-6 text-white animate-spin" />
            : <Camera className="w-6 h-6 text-white" />
          }
        </div>

        {/* Бейдж камеры */}
        <div className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-primary border-2 border-background flex items-center justify-center">
          {isUploading
            ? <Loader2 className="w-3 h-3 text-primary-foreground animate-spin" />
            : <Camera className="w-3 h-3 text-primary-foreground" />
          }
        </div>
      </button>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  )
}
