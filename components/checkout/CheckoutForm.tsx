'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface CheckoutFormProps {
  tier: string
  tierInfo: {
    name: string
    price: string
    mode: 'subscription' | 'payment'
  }
}

export function CheckoutForm({ tier, tierInfo }: CheckoutFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [discountOpen, setDiscountOpen] = useState(false)
  const [agreed, setAgreed] = useState(false)

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    confirmEmail: '',
    password: '',
    confirmPassword: '',
    discountCode: '',
  })

  function update(field: string, value: string) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (form.email !== form.confirmEmail) {
      setError('Email addresses do not match.')
      return
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    if (!agreed) {
      setError('Please agree to the Privacy Policy to continue.')
      return
    }

    setLoading(true)

    try {
      const res = await fetch('/api/checkout/create-account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          password: form.password,
          tier,
          discountCode: form.discountCode || undefined,
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Account creation failed')

      // Redirect to Stripe payment page
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const Field = ({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) => (
    <div>
      <label className="block text-sm font-medium text-[#7B5E3A] mb-1">
        {label}{required && <span className="text-red-500 ml-1">*</span>}
      </label>
      {children}
    </div>
  )

  const inputClass = "w-full rounded-lg border border-[#7B5E3A]/20 bg-white px-4 py-2.5 text-sm text-[#3B2F1E] placeholder:text-[#7B5E3A]/40 focus:outline-none focus:ring-2 focus:ring-[#7B5E3A]/30"

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <h2 className="font-bold text-[#5A4228] text-lg mb-4">Account Information</h2>

      <div className="grid grid-cols-2 gap-4">
        <Field label="First Name" required>
          <input
            type="text"
            required
            className={inputClass}
            value={form.firstName}
            onChange={e => update('firstName', e.target.value)}
            placeholder="First name"
          />
        </Field>
        <Field label="Last Name" required>
          <input
            type="text"
            required
            className={inputClass}
            value={form.lastName}
            onChange={e => update('lastName', e.target.value)}
            placeholder="Last name"
          />
        </Field>
      </div>

      <Field label="Email Address" required>
        <input
          type="email"
          required
          className={inputClass}
          value={form.email}
          onChange={e => update('email', e.target.value)}
          placeholder="you@example.com"
        />
      </Field>

      <Field label="Confirm Email Address" required>
        <input
          type="email"
          required
          className={inputClass}
          value={form.confirmEmail}
          onChange={e => update('confirmEmail', e.target.value)}
          placeholder="Confirm your email"
        />
      </Field>

      <div className="relative">
        <Field label="Password" required>
          <input
            type={showPassword ? 'text' : 'password'}
            required
            minLength={8}
            className={`${inputClass} pr-16`}
            value={form.password}
            onChange={e => update('password', e.target.value)}
            placeholder="At least 8 characters"
          />
        </Field>
        <button
          type="button"
          onClick={() => setShowPassword(v => !v)}
          className="absolute right-3 top-8 text-xs text-[#7B5E3A]/60 hover:text-[#7B5E3A]"
        >
          {showPassword ? 'Hide' : 'Show'}
        </button>
      </div>

      <Field label="Confirm Password" required>
        <input
          type={showPassword ? 'text' : 'password'}
          required
          className={inputClass}
          value={form.confirmPassword}
          onChange={e => update('confirmPassword', e.target.value)}
          placeholder="Confirm your password"
        />
      </Field>

      {/* Discount code */}
      <div>
        <button
          type="button"
          onClick={() => setDiscountOpen(v => !v)}
          className="text-sm text-[#8B7340] hover:underline"
        >
          {discountOpen ? '▲ Hide discount code' : '▼ Do you have a discount code?'}
        </button>
        {discountOpen && (
          <input
            type="text"
            className={`${inputClass} mt-2`}
            value={form.discountCode}
            onChange={e => update('discountCode', e.target.value)}
            placeholder="Enter discount code"
          />
        )}
      </div>

      {/* Privacy policy */}
      <label className="flex items-start gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={agreed}
          onChange={e => setAgreed(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-[#7B5E3A]/30 text-[#7B5E3A] focus:ring-[#7B5E3A]"
        />
        <span className="text-sm text-[#7B5E3A]/80">
          I agree to the{' '}
          <a href="/privacy-policy" target="_blank" className="underline text-[#7B5E3A]">
            Privacy Policy
          </a>
          .
        </span>
      </label>

      <p className="text-xs text-[#7B5E3A]/60">
        Already have an account?{' '}
        <a href="/login" className="underline text-[#7B5E3A]">Log in here</a>
      </p>

      {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-4 py-2">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-[#7B5E3A] text-white font-semibold py-3 rounded-xl hover:bg-[#5A4228] transition-colors disabled:opacity-50"
      >
        {loading ? 'Creating account...' : 'Submit and Check Out »'}
      </button>
    </form>
  )
}
