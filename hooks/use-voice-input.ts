'use client'

import { useState, useRef, useCallback } from 'react'

interface UseVoiceInputOptions {
  onResult: (text: string) => void
  lang?: string
}

// Расширяем Window для Safari/Chrome Speech API
declare global {
  interface Window {
    webkitSpeechRecognition: new () => SpeechRecognition
    SpeechRecognition: new () => SpeechRecognition
  }
}

export function useVoiceInput({ onResult, lang = 'ru-RU' }: UseVoiceInputOptions) {
  const [isListening, setIsListening] = useState(false)
  const [isSupported] = useState(() =>
    typeof window !== 'undefined' &&
    ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)
  )
  const recognitionRef = useRef<SpeechRecognition | null>(null)

  const start = useCallback(() => {
    if (!isSupported || typeof window === 'undefined') return

    const SpeechRecognitionAPI = window.SpeechRecognition ?? window.webkitSpeechRecognition
    const recognition = new SpeechRecognitionAPI()
    recognitionRef.current = recognition

    recognition.lang = lang
    recognition.continuous = false
    recognition.interimResults = false

    recognition.onstart = () => setIsListening(true)
    recognition.onend = () => setIsListening(false)
    recognition.onerror = () => setIsListening(false)
    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const text = event.results[0][0].transcript
      onResult(text)
    }

    recognition.start()
  }, [isSupported, lang, onResult])

  const stop = useCallback(() => {
    recognitionRef.current?.stop()
    setIsListening(false)
  }, [])

  const toggle = useCallback(() => {
    isListening ? stop() : start()
  }, [isListening, start, stop])

  return { isListening, isSupported, toggle, start, stop }
}
