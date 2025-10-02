import { redirect } from 'next/navigation'
import Link from 'next/link'
import { auth } from '@/lib/auth'
import SignInForm from './SignInForm'

export default async function SignInPage() {
  const session = await auth()

  if (session?.user) {
    if (session.user.role === 'ADMIN') {
      redirect('/admin')
    }
    redirect('/dashboard')
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <div className="w-full max-w-md space-y-6">
        <SignInForm />
        <p className="text-center text-xs text-slate-500">
          Need access? Contact your administrator or use the seeded accounts in <code>prisma/seed.ts</code>.
        </p>
        <p className="text-center text-xs text-slate-500">
          <Link href="/" className="text-blue-600 hover:underline">
            Back to home
          </Link>
        </p>
      </div>
    </main>
  )
}
