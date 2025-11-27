'use client'

import { useState, type FormEvent } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Card, CardBody, CardHeader, Input, Button } from '@heroui/react'

export default function SignInForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') ?? '/dashboard'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSubmitting(true)
    setError(null)

    const result = await signIn('credentials', {
      email,
      password,
      redirect: false,
      callbackUrl,
    })

    setIsSubmitting(false)

    if (result?.error) {
      setError('Invalid email or password')
      return
    }

    router.push(callbackUrl)
    router.refresh()
  }

  return (
    <Card className="w-full bg-white border border-slate-200 shadow-xl shadow-slate-200/50">
      <CardBody className="p-8 gap-6">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <Input
            type="email"
            label="Email"
            labelPlacement="outside"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            isRequired
            variant="bordered"
            classNames={{
              inputWrapper: "bg-white border-slate-200 hover:border-slate-300 focus-within:!border-indigo-500",
              label: "text-slate-700 font-medium",
            }}
          />
          <Input
            type="password"
            label="Password"
            labelPlacement="outside"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            isRequired
            variant="bordered"
            classNames={{
              inputWrapper: "bg-white border-slate-200 hover:border-slate-300 focus-within:!border-indigo-500",
              label: "text-slate-700 font-medium",
            }}
          />

          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-100 text-sm text-red-600 flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {error}
            </div>
          )}

          <Button
            type="submit"
            color="primary"
            size="lg"
            isLoading={isSubmitting}
            className="w-full bg-indigo-600 hover:bg-indigo-700 font-semibold shadow-lg shadow-indigo-600/20"
          >
            {isSubmitting ? 'Signing in...' : 'Sign in'}
          </Button>
        </form>
      </CardBody>
    </Card>
  )
}
