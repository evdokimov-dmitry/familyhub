'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Trash2, MessageCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { haptic } from '@/lib/haptics'
import { getInitials, formatDate } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { Comment, Profile } from '@/types/database.types'

interface CommentWithProfile extends Comment {
  profiles: Pick<Profile, 'id' | 'full_name' | 'avatar_url'> | null
}

interface Props {
  entityId: string
  entityType: 'task' | 'shopping_item' | 'event'
  userId: string
  userRole: 'admin' | 'member'
}

export function Comments({ entityId, entityType, userId, userRole }: Props) {
  const [comments, setComments] = useState<CommentWithProfile[]>([])
  const [text, setText] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const supabase = createClient()

    const load = async () => {
      setIsLoading(true)
      const { data } = await supabase
        .from('comments')
        .select('*, profiles(id, full_name, avatar_url)')
        .eq('entity_id', entityId)
        .eq('entity_type', entityType)
        .order('created_at', { ascending: true })
      setComments((data as CommentWithProfile[]) ?? [])
      setIsLoading(false)
    }
    load()

    // Realtime для комментариев
    const channel = supabase
      .channel(`comments:${entityId}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'comments',
        filter: `entity_id=eq.${entityId}`,
      }, () => load())
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [entityId, entityType])

  // Авто-скролл к новым сообщениям
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [comments])

  const handleSend = async () => {
    if (!text.trim()) return
    setIsSending(true)
    haptic('light')
    const supabase = createClient()
    await supabase.from('comments').insert({
      entity_id: entityId,
      entity_type: entityType,
      text: text.trim(),
      user_id: userId,
    })
    setText('')
    setIsSending(false)
  }

  const handleDelete = async (commentId: string) => {
    haptic('medium')
    const supabase = createClient()
    await supabase.from('comments').delete().eq('id', commentId)
    setComments(prev => prev.filter(c => c.id !== commentId))
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Заголовок */}
      <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
        <MessageCircle className="w-4 h-4" />
        Комментарии {comments.length > 0 && `(${comments.length})`}
      </div>

      {/* Список */}
      <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
        {isLoading ? (
          <div className="space-y-2">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="flex gap-2">
                <div className="w-7 h-7 rounded-full bg-muted animate-pulse flex-shrink-0" />
                <div className="flex-1 h-12 rounded-xl bg-muted animate-pulse" />
              </div>
            ))}
          </div>
        ) : comments.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-3">
            Нет комментариев — будьте первым!
          </p>
        ) : (
          <AnimatePresence initial={false}>
            {comments.map((comment) => {
              const isOwn = comment.user_id === userId
              const canDelete = isOwn || userRole === 'admin'
              return (
                <motion.div
                  key={comment.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="flex items-start gap-2 group"
                >
                  <Avatar className="w-7 h-7 flex-shrink-0 mt-0.5">
                    <AvatarImage src={comment.profiles?.avatar_url ?? undefined} />
                    <AvatarFallback className="text-[10px] bg-primary/10 text-primary">
                      {getInitials(comment.profiles?.full_name)}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span className="text-xs font-medium">
                        {comment.profiles?.full_name?.split(' ')[0] ?? 'Пользователь'}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        {formatDate(comment.created_at, { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-sm mt-0.5 leading-relaxed break-words">{comment.text}</p>
                  </div>

                  {canDelete && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="w-6 h-6 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive flex-shrink-0"
                      onClick={() => handleDelete(comment.id)}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  )}
                </motion.div>
              )
            })}
          </AnimatePresence>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Поле ввода */}
      <div className="flex gap-2">
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Написать комментарий..."
          className="rounded-xl bg-muted/50 border-0 focus-visible:ring-1 text-sm h-10"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              handleSend()
            }
          }}
        />
        <Button
          size="icon"
          className="h-10 w-10 rounded-xl flex-shrink-0"
          onClick={handleSend}
          disabled={!text.trim() || isSending}
        >
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </div>
  )
}
