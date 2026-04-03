import { Resend } from 'resend'

// Lazy singleton — avoids build-time failure when env vars are not set
let _resend: Resend | null = null
export function getResend(): Resend {
  if (!_resend) _resend = new Resend(process.env.RESEND_API_KEY!)
  return _resend
}

// Named export for backwards compat — use getResend() in new code
export const resend = new Proxy({} as Resend, {
  get(_target, prop) {
    return (getResend() as any)[prop]
  },
})

export const FROM_EMAIL = process.env.RESEND_FROM_EMAIL ?? 'Daily Muse <daily@dailymuse.co>'
