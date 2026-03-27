'use client'

import { useEffect, useRef } from 'react'
import confetti from 'canvas-confetti'

interface ConfettiProps {
  trigger: boolean
}

export function Confetti({ trigger }: ConfettiProps) {
  const firedRef = useRef(false)

  useEffect(() => {
    if (trigger && !firedRef.current) {
      firedRef.current = true
      const duration = 2500
      const end = Date.now() + duration

      const frame = () => {
        confetti({
          particleCount: 3,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ['#007AFF', '#34C759', '#FF9500', '#FF3B30', '#AF52DE'],
        })
        confetti({
          particleCount: 3,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ['#007AFF', '#34C759', '#FF9500', '#FF3B30', '#AF52DE'],
        })
        if (Date.now() < end) requestAnimationFrame(frame)
      }
      frame()
    }
    if (!trigger) firedRef.current = false
  }, [trigger])

  return null
}
