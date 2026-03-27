import type { Metadata } from 'next'
import { RegisterForm } from '@/components/auth/register-form'

export const metadata: Metadata = { title: 'Регистрация' }

export default function RegisterPage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="w-full max-w-sm space-y-8">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-primary flex items-center justify-center text-2xl shadow-lg">
            🏠
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Создать аккаунт</h1>
          <p className="text-muted-foreground text-sm">Начните управлять семейными делами</p>
        </div>
        <RegisterForm />
      </div>
    </main>
  )
}
