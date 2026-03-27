import type { Metadata } from 'next'
import { LoginForm } from '@/components/auth/login-form'

export const metadata: Metadata = { title: 'Вход' }

export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="w-full max-w-sm space-y-8">
        {/* Логотип */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-primary flex items-center justify-center text-2xl shadow-lg">
            🏠
          </div>
          <h1 className="text-2xl font-bold tracking-tight">FamilyHub</h1>
          <p className="text-muted-foreground text-sm">Войдите в ваше семейное пространство</p>
        </div>
        <LoginForm />
      </div>
    </main>
  )
}
