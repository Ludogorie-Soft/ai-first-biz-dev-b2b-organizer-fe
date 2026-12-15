'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import Link from 'next/link'
import { Mail } from 'lucide-react'
import { toast } from 'sonner'
import { forgotPassword } from '@/lib/api'
import { useTranslations } from '@/hooks/useTranslations'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const schema = z.object({
  email: z.string().email(),
})

type FormData = z.infer<typeof schema>

export default function ForgotPasswordPage() {
  const t = useTranslations()
  const [sent, setSent] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  const mutation = useMutation({
    mutationFn: ({ email }: FormData) => forgotPassword(email),
    onSuccess: () => setSent(true),
    onError: (err: unknown) => {
      const raw = (err as { response?: { data?: { error?: unknown } } })?.response?.data?.error
      const msg = typeof raw === 'string'
        ? raw
        : Array.isArray(raw)
        ? (raw[0]?.message ?? t['common.error'])
        : t['common.error']
      toast.error(msg)
    },
  })

  if (sent) {
    return (
      <div className="text-center">
        <Mail className="h-10 w-10 text-indigo-500 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-slate-900 mb-1">{t['auth.checkInbox']}</h2>
        <p className="text-sm text-slate-500 mb-2">{t['auth.resetEmailSent']}</p>
        <p className="text-sm text-slate-400">{t['auth.resetLinkExpires']}</p>
        <p className="text-sm text-slate-500 text-center mt-8">
          <Link href="/login" className="text-indigo-600 hover:underline font-medium">
            {t['auth.backToLogin']}
          </Link>
        </p>
      </div>
    )
  }

  return (
    <div>
      <h2 className="text-xl font-semibold text-slate-900 mb-1">{t['auth.forgotPasswordTitle']}</h2>
      <p className="text-sm text-slate-500 mb-6">{t['auth.forgotPasswordSubtitle']}</p>

      <form onSubmit={handleSubmit((data) => mutation.mutate(data))} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">{t['auth.email']}</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            {...register('email')}
            className={errors.email ? 'border-red-300' : ''}
          />
          {errors.email && (
            <p className="text-xs text-red-500">{errors.email.message}</p>
          )}
        </div>

        <Button
          type="submit"
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white"
          disabled={mutation.isPending}
        >
          {mutation.isPending ? t['auth.sendingResetLink'] : t['auth.sendResetLink']}
        </Button>
      </form>

      <p className="text-sm text-slate-500 text-center mt-6">
        <Link href="/login" className="text-indigo-600 hover:underline font-medium">
          {t['auth.backToLogin']}
        </Link>
      </p>
    </div>
  )
}
