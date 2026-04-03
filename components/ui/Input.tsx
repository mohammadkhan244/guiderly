import { InputHTMLAttributes, TextareaHTMLAttributes, forwardRef } from 'react'

const inputBase = `
  w-full rounded-lg border border-[#7B5E3A]/20 bg-white/70 px-4 py-2.5
  text-[#3B2F1E] placeholder:text-[#7B5E3A]/40
  focus:outline-none focus:ring-2 focus:ring-[#7B5E3A]/30 focus:border-[#7B5E3A]/40
  transition-colors disabled:opacity-50
`

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className = '', ...props }, ref) => (
    <input ref={ref} className={`${inputBase} ${className}`} {...props} />
  )
)
Input.displayName = 'Input'

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className = '', ...props }, ref) => (
    <textarea ref={ref} className={`${inputBase} resize-y min-h-32 leading-relaxed ${className}`} {...props} />
  )
)
Textarea.displayName = 'Textarea'

interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean
}

export function Label({ required, children, className = '', ...props }: LabelProps) {
  return (
    <label className={`block text-sm font-medium text-[#7B5E3A] mb-1 ${className}`} {...props}>
      {children}
      {required && <span className="text-red-500 ml-1">*</span>}
    </label>
  )
}

export function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return <p className="text-sm text-red-600 mt-1">{message}</p>
}
