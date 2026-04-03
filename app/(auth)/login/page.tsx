'use client'

import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { PublicHeader } from '@/components/layout/PublicHeader'

function LoginForm() {
  const router = useRouter()
  const params = useSearchParams()
  const redirect = params.get('redirect') ?? '/daily-muse'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [resetSent, setResetSent] = useState(false)
  const [forgotMode, setForgotMode] = useState(false)

  const supabase = createClient()

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    router.push(redirect)
    router.refresh()
  }

  async function handleForgotPassword(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/daily-muse`,
    })

    if (error) {
      setError(error.message)
    } else {
      setResetSent(true)
    }
    setLoading(false)
  }

  if (resetSent) {
    return (
      <div className="text-center">
        <div className="text-3xl mb-4">✉️</div>
        <h2 className="font-bold text-[#5A4228] mb-2">Check Your Email</h2>
        <p className="text-sm text-[#7B5E3A]/80">
          We sent a password reset link to {email}. It may take a few minutes.
        </p>
        <button
          onClick={() => { setForgotMode(false); setResetSent(false) }}
          className="mt-4 text-sm text-[#7B5E3A] underline"
        >
          Back to login
        </button>
      </div>
    )
  }

  return (
    <>
      <div className="mb-6 text-center">
        <div className="w-12 h-12 bg-[#7B5E3A] rounded-xl flex items-center justify-center mx-auto mb-3">
          <span className="text-white text-xl">✦</span>
        </div>
        <h1 className="text-xl font-bold text-[#5A4228]">
          {forgotMode ? 'Reset Your Password' : 'Welcome Back'}
        </h1>
        <p className="text-sm text-[#7B5E3A]/60 mt-1">The Daily Muse</p>
      </div>

      <form onSubmit={forgotMode ? handleForgotPassword : handleLogin} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-[#7B5E3A] mb-1">Email Address</label>
          <input
            type="email"
            required
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="w-full rounded-lg border border-[#7B5E3A]/20 bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B5E3A]/30"
            placeholder="you@example.com"
          />
        </div>

        {!forgotMode && (
          <div className="relative">
            <label className="block text-sm font-medium text-[#7B5E3A] mb-1">Password</label>
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full rounded-lg border border-[#7B5E3A]/20 bg-white px-4 py-2.5 pr-16 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B5E3A]/30"
              placeholder="Your password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(v => !v)}
              className="absolute right-3 top-8 text-xs text-[#7B5E3A]/60 hover:text-[#7B5E3A]"
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
        )}

        {error && (
          <p className="text-sm text-red-600 bg-red-50 rounded-lg px-4 py-2">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#7B5E3A] text-white font-semibold py-3 rounded-xl hover:bg-[#5A4228] transition-colors disabled:opacity-50"
        >
          {loading
            ? (forgotMode ? 'Sending...' : 'Signing in...')
            : (forgotMode ? 'Send Reset Link' : 'Sign In')
          }
        </button>
      </form>

      <div className="mt-5 text-center space-y-2">
        {!forgotMode ? (
          <button
            onClick={() => setForgotMode(true)}
            className="text-sm text-[#7B5E3A]/70 hover:text-[#7B5E3A] underline"
          >
            Forgot your password?
          </button>
        ) : (
          <button
            onClick={() => setForgotMode(false)}
            className="text-sm text-[#7B5E3A]/70 hover:text-[#7B5E3A] underline"
          >
            Back to login
          </button>
        )}
        <div className="text-sm text-[#7B5E3A]/60">
          Don't have an account?{' '}
          <Link href="/pricing" className="text-[#7B5E3A] underline font-medium">
            Create one
          </Link>
        </div>
      </div>
    </>
  )
}

export default function LoginPage() {
  return (
    <>
      <PublicHeader logoOnly />
      <main className="min-h-screen flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm bg-white rounded-2xl shadow-lg border border-[#7B5E3A]/10 p-8">
          <Suspense fallback={null}>
            <LoginForm />
          </Suspense>
        </div>
      </main>
    </>
  )
}
