'use client'

import { Suspense, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { CheckCircle, Loader2, XCircle } from 'lucide-react'
import { toast } from 'sonner'
import { resetPassword } from '@/lib/api'
import { useTranslations } from '@/hooks/useTranslations'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

function ResetPasswordContent() {
  const t = useTranslations()
  const searchParams = useSearchParams()
  const token = searchParams.get('token')
  const [done, setDone] = useState(false)

  const schema = z.object({
    password: z.string().min(8, t['auth.passwordMin']),
    confirmPassword: z.string(),
  }).refine((value) => value.password === value.confirmPassword, {
    message: t['auth.passwordsDoNotMatch'],
    path: ['confirmPassword'],
  })

  type FormData = z.infer<typeof schema>

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  const mutation = useMutation({
    mutationFn: ({ password }: FormData) => resetPassword(token ?? '', password),
    onSuccess: () => setDone(true),
    onError: (err: unknown) => {
      const raw = (err as { response?: { data?: { error?: unknown } } })?.response?.data?.error
      const msg = typeof raw === 'string' && raw !== 'Invalid or expired reset link.'
        ? raw
        : t['auth.resetLinkInvalid']
      toast.error(msg)
    },
  })

  if (!token) {
    return (
      <div className="text-center">
        <XCircle className="h-10 w-10 text-red-500 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-slate-900 mb-1">{t['auth.resetLinkInvalid']}</h2>
        <Link href="/forgot-password">
          <Button variant="outline" className="w-full mt-6">{t['auth.requestNewLink']}</Button>
        </Link>
      </div>
    )
  }

  if (done) {
    return (
      <div className="text-center">
        <CheckCircle className="h-10 w-10 text-green-500 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-slate-900 mb-1">{t['auth.passwordResetSuccess']}</h2>
        <Link href="/login">
          <Button className="bg-indigo-600 hover:bg-indigo-700 text-white w-full mt-6">
            {t['auth.signIn']}
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div>
      <h2 className="text-xl font-semibold text-slate-900 mb-1">{t['auth.resetPasswordTitle']}</h2>
      <p className="text-sm text-slate-500 mb-6">{t['auth.resetPasswordSubtitle']}</p>

      <form onSubmit={handleSubmit((data) => mutation.mutate(data))} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="password">{t['auth.newPassword']}</Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            {...register('password')}
            className={errors.password ? 'border-red-300' : ''}
          />
          {errors.password && (
            <p className="text-xs text-red-500">{errors.password.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="confirmPassword">{t['auth.confirmPassword']}</Label>
          <Input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            {...register('confirmPassword')}
            className={errors.confirmPassword ? 'border-red-300' : ''}
          />
          {errors.confirmPassword && (
            <p className="text-xs text-red-500">{errors.confirmPassword.message}</p>
          )}
        </div>

        <Button
          type="submit"
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white"
          disabled={mutation.isPending}
        >
          {mutation.isPending ? t['auth.resettingPassword'] : t['auth.resetPassword']}
        </Button>
      </form>
    </div>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={
      <div className="text-center">
        <Loader2 className="h-10 w-10 text-indigo-500 mx-auto mb-4 animate-spin" />
      </div>
    }>
      <ResetPasswordContent />
    </Suspense>
  )
}
