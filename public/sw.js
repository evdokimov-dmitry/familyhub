// FamilyHub Service Worker
const CACHE_NAME = 'familyhub-v1'
const STATIC_ASSETS = [
  '/',
  '/shopping',
  '/tasks',
  '/calendar',
  '/budget',
]

// ── Install ──────────────────────────────────────────────
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  )
  self.skipWaiting()
})

// ── Activate ─────────────────────────────────────────────
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  )
  self.clients.claim()
})

// ── Fetch: Network first, cache fallback ─────────────────
self.addEventListener('fetch', (event) => {
  // Не кешируем API и Supabase запросы
  if (
    event.request.url.includes('/api/') ||
    event.request.url.includes('supabase.co') ||
    event.request.method !== 'GET'
  ) {
    return
  }

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // Кешируем успешные ответы на навигационные запросы
        if (response.ok && event.request.mode === 'navigate') {
          const clone = response.clone()
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone))
        }
        return response
      })
      .catch(() => {
        // Офлайн: возвращаем из кеша
        return caches.match(event.request).then((cached) => {
          if (cached) return cached
          // Для навигационных запросов возвращаем главную страницу
          if (event.request.mode === 'navigate') {
            return caches.match('/')
          }
        })
      })
  )
})

// ── Push Notifications ───────────────────────────────────
self.addEventListener('push', (event) => {
  if (!event.data) return

  let data
  try {
    data = event.data.json()
  } catch {
    data = { title: 'FamilyHub', body: event.data.text() }
  }

  const options = {
    body: data.body ?? '',
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-72.png',
    vibrate: [100, 50, 100],
    data: { url: data.url ?? '/' },
    actions: data.actions ?? [],
    requireInteraction: false,
    silent: false,
  }

  event.waitUntil(
    self.registration.showNotification(data.title ?? 'FamilyHub', options)
  )
})

// ── Notification Click ───────────────────────────────────
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = event.notification.data?.url ?? '/'

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      // Если вкладка уже открыта — фокусируем её
      for (const client of windowClients) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          client.navigate(url)
          return client.focus()
        }
      }
      // Иначе открываем новую
      if (clients.openWindow) return clients.openWindow(url)
    })
  )
})
