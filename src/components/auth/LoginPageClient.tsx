'use client'

import { useMemo, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { AlertCircle, Eye, EyeOff } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useDemoLogin, useLogin } from '@/lib/hooks/useAuth'
import { getApiErrorStatus } from '@/lib/utils/apiError'
import { safeReturnUrl } from '@/lib/utils/url'
import AuthOnlyRedirect from './AuthOnlyRedirect'

type LoginFormValues = { email: string; password: string }

export default function LoginPageClient() {
  const t = useTranslations('auth.login')
  const tCommon = useTranslations('common')
  const [showPassword, setShowPassword] = useState(false)
  const searchParams = useSearchParams()
  const rawReturnUrl = searchParams.get('returnUrl')
  const returnUrl = safeReturnUrl(rawReturnUrl)
  const isWithdrawn = searchParams.get('withdrawn') === '1'
  const loginMutation = useLogin(returnUrl)
  const demoMutation = useDemoLogin()

  const loginSchema = useMemo(
    () =>
      z.object({
        email: z.string().email(t('validation.email')),
        password: z.string().min(1, t('validation.password')),
      }),
    [t]
  )

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = (data: LoginFormValues) => {
    loginMutation.mutate(data)
  }

  const hasLoginError = loginMutation.isError

  return (
    <div className="bg-background md:flex md:flex-col md:px-6">
      <AuthOnlyRedirect redirectTo={returnUrl} />

      <div className="flex min-h-[calc(100vh-120px)] flex-col px-7 pb-4 pt-9 md:my-10 md:mx-auto md:min-h-0 md:w-full md:max-w-[480px] md:rounded-card md:border md:border-tag-bg/60 md:bg-card md:p-8 md:shadow-sm lg:my-12 lg:p-10">
        <section className="mb-9 flex flex-col items-center text-center md:mb-7">
          <Image
            src="/assets/whatsup-logo.png"
            alt={tCommon('brand')}
            width={168}
            height={168}
            priority
            className="object-contain"
          />
          <p className="mt-1.5 text-[13px] leading-relaxed text-tag-text">
            {t('tagline')}
          </p>
        </section>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col">
          {isWithdrawn && (
            <div className="mb-4 rounded-card bg-card px-4 py-3 text-center text-xs font-medium text-tag-text md:border md:border-tag-bg/60 md:bg-background">
              {t('withdrawnNotice')}
            </div>
          )}

          <div className="flex flex-col gap-2.5">
            <label className="flex flex-col gap-1.5">
              <span className="ml-1 text-xs font-medium text-tag-text">{t('emailLabel')}</span>
              <input
                type="email"
                placeholder={t('emailPlaceholder')}
                autoComplete="username"
                aria-invalid={errors.email || hasLoginError ? true : undefined}
                className={`w-full rounded-[10px] border bg-card px-4 py-3.5 text-sm text-foreground outline-none transition-colors placeholder:text-tag-text/70 focus:border-primary focus:ring-2 focus:ring-primary/30 md:bg-background/60 ${
                  errors.email || hasLoginError ? 'border-primary' : 'border-tag-bg md:border-tag-text/20'
                }`}
                {...register('email')}
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="ml-1 text-xs font-medium text-tag-text">{t('passwordLabel')}</span>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder={t('passwordPlaceholder')}
                  autoComplete="current-password"
                  aria-invalid={errors.password || hasLoginError ? true : undefined}
                  className={`w-full rounded-[10px] border bg-card py-3.5 pl-4 pr-12 text-sm text-foreground outline-none transition-colors placeholder:text-tag-text/70 focus:border-primary focus:ring-2 focus:ring-primary/30 md:bg-background/60 ${
                    errors.password || hasLoginError ? 'border-primary' : 'border-tag-bg md:border-tag-text/20'
                  }`}
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? t('hidePassword') : t('showPassword')}
                  className="absolute right-1 top-1/2 flex min-h-[44px] min-w-[44px] -translate-y-1/2 cursor-pointer items-center justify-center text-tag-text"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </label>
          </div>

          {(errors.email || errors.password) && !hasLoginError && (
            <p role="alert" className="mt-2 text-xs text-primary">
              {errors.email?.message ?? errors.password?.message}
            </p>
          )}

          {hasLoginError && (
            <div role="alert" className="mt-2 flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5 text-[12.5px] font-medium text-primary">
                <AlertCircle size={13} />
                <span>{t('credentialError')}</span>
              </div>
            </div>
          )}

          <div className="mt-2 flex justify-end gap-3 text-xs font-medium text-tag-text">
            <Link href="/find-email" className="underline decoration-tag-text/40 underline-offset-4 hover:text-foreground">
              {t('findEmail')}
            </Link>
            <Link href="/password-reset" className="underline decoration-tag-text/40 underline-offset-4 hover:text-foreground">
              {t('findPassword')}
            </Link>
          </div>

          <button
            type="submit"
            disabled={loginMutation.isPending}
            className="mt-5 flex min-h-[52px] w-full cursor-pointer items-center justify-center rounded-button bg-primary px-5 py-4 text-[15px] font-bold text-white shadow-[0_4px_14px_rgba(200,57,43,0.25)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loginMutation.isPending ? t('submitting') : t('submit')}
          </button>
        </form>

        <button
          type="button"
          onClick={() => demoMutation.mutate()}
          disabled={demoMutation.isPending}
          className="mt-3 flex min-h-[52px] w-full cursor-pointer items-center justify-center rounded-button border border-primary px-5 py-4 text-[15px] font-bold text-primary transition-colors hover:bg-primary-light disabled:cursor-not-allowed disabled:opacity-60"
        >
          {demoMutation.isPending ? t('demoStarting') : t('demoStart')}
        </button>
        {demoMutation.isError && (
          <p role="alert" className="mt-2 text-center text-[12.5px] font-medium text-primary">
            {getApiErrorStatus(demoMutation.error) === 429 ? t('demoRateLimited') : t('demoError')}
          </p>
        )}

        <Link
          href="/register"
          className="block w-full px-0 pb-3 pt-5 text-center text-[13px] font-medium text-tag-text"
        >
          {t('noAccount')}{' '}
          <span className="font-bold text-primary underline underline-offset-4">{tCommon('register')}</span>
        </Link>

        <Link
          href="/guest"
          className="block w-full pb-5 text-center text-[13px] font-bold text-primary underline underline-offset-4 md:pb-0"
        >
          비회원 이용내역 조회
        </Link>
      </div>
    </div>
  )
}
