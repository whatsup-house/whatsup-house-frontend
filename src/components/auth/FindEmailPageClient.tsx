'use client'

import Link from 'next/link'
import { useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { AlertCircle, ChevronLeft } from 'lucide-react'
import { useTranslations } from 'next-intl'
import AuthOnlyRedirect from './AuthOnlyRedirect'
import { useFindEmail } from '@/lib/hooks/useAuth'
import { useBackNavigation } from '@/lib/hooks/useBackNavigation'
import { resolveApiErrorMessage } from '@/lib/utils/apiError'

type FindEmailFormValues = { name: string; phone: string }

export default function FindEmailPageClient() {
  const t = useTranslations('auth.findEmail')
  const tCommon = useTranslations('common')
  const handleBack = useBackNavigation('/login')
  const findEmailMutation = useFindEmail()
  const findEmailSchema = useMemo(
    () =>
      z.object({
        name: z.string().min(1, t('validation.nameRequired')).max(50, t('validation.nameMax')),
        phone: z.string().regex(/^\d{11}$/, t('validation.phone')),
      }),
    [t]
  )

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FindEmailFormValues>({
    resolver: zodResolver(findEmailSchema),
    defaultValues: {
      name: '',
      phone: '',
    },
  })

  const onSubmit = (data: FindEmailFormValues) => {
    findEmailMutation.mutate(data)
  }

  const errorMessage = findEmailMutation.isError
    ? resolveApiErrorMessage(findEmailMutation.error, tCommon)
    : null

  return (
    <main className="min-h-screen lg:min-h-0 bg-background">
      <AuthOnlyRedirect />
      <header className="sticky top-0 z-30 lg:hidden border-b border-tag-bg/60 bg-card/85 backdrop-blur-md">
        <div className="flex h-14 items-center justify-between px-1">
          <button
            type="button"
            onClick={handleBack}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center text-foreground"
            aria-label={tCommon('back')}
          >
            <ChevronLeft size={22} />
          </button>
          <h1 className="text-base font-bold text-foreground">{t('title')}</h1>
          <div className="h-11 w-11" />
        </div>
      </header>

      <div className="md:flex md:flex-col md:px-6">
        <div className="px-7 pb-8 pt-8 md:my-10 md:mx-auto md:w-full md:max-w-[480px] md:rounded-card md:border md:border-tag-bg/60 md:bg-card md:p-8 md:shadow-sm lg:my-12 lg:p-10">
          <div className="hidden lg:flex items-center justify-between mb-6">
            <button
              type="button"
              onClick={handleBack}
              className="flex min-h-[44px] min-w-[44px] -ml-2 items-center justify-center rounded-full text-foreground hover:bg-tag-bg/60 transition-colors cursor-pointer"
              aria-label={tCommon('back')}
            >
              <ChevronLeft size={22} />
            </button>
            <h1 className="text-xl font-bold text-foreground">{t('title')}</h1>
            <div className="h-11 w-11" />
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="ml-1 text-xs font-medium text-tag-text">{t('nameLabel')}</span>
              <input
                type="text"
                placeholder={t('namePlaceholder')}
                autoComplete="name"
                className={`w-full rounded-[10px] border bg-card md:bg-background/60 px-4 py-3.5 text-sm text-foreground outline-none transition-colors placeholder:text-tag-text/70 focus:border-primary focus:ring-2 focus:ring-primary-light ${
                  errors.name ? 'border-primary' : 'border-tag-bg md:border-tag-text/20'
                }`}
                {...register('name')}
              />
              {errors.name && <span className="text-xs text-primary">{errors.name.message}</span>}
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="ml-1 text-xs font-medium text-tag-text">{t('phoneLabel')}</span>
              <input
                type="tel"
                inputMode="numeric"
                placeholder="01012345678"
                autoComplete="tel"
                className={`w-full rounded-[10px] border bg-card md:bg-background/60 px-4 py-3.5 text-sm text-foreground outline-none transition-colors placeholder:text-tag-text/70 focus:border-primary focus:ring-2 focus:ring-primary-light ${
                  errors.phone ? 'border-primary' : 'border-tag-bg md:border-tag-text/20'
                }`}
                {...register('phone')}
              />
              {errors.phone && <span className="text-xs text-primary">{errors.phone.message}</span>}
            </label>

            {errorMessage && (
              <div className="flex items-center gap-1.5 text-[12.5px] font-medium text-primary">
                <AlertCircle size={13} />
                <span>{errorMessage}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={findEmailMutation.isPending}
              className="mt-1 flex min-h-[52px] w-full cursor-pointer items-center justify-center rounded-button bg-primary px-5 py-4 text-[15px] font-bold text-white shadow-[0_4px_14px_rgba(200,57,43,0.25)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {findEmailMutation.isPending ? t('submitting') : t('submit')}
            </button>
          </form>

          {findEmailMutation.data && (
            <section className="mt-6 rounded-card bg-card md:border md:border-tag-bg md:bg-background/60 p-5 text-center">
              <p className="text-sm text-tag-text">{t('resultLabel')}</p>
              <p className="mt-2 text-lg font-bold text-foreground">
                {findEmailMutation.data.maskedEmail}
              </p>
              <div className="mt-5 grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  className="flex min-h-[44px] items-center justify-center rounded-button bg-primary px-4 text-sm font-bold text-white transition-opacity hover:opacity-90"
                >
                  {tCommon('login')}
                </Link>
                <Link
                  href="/password-reset"
                  className="flex min-h-[44px] items-center justify-center rounded-button border border-primary px-4 text-sm font-bold text-primary transition-colors hover:bg-primary-light"
                >
                  {t('resetPassword')}
                </Link>
              </div>
            </section>
          )}
        </div>
      </div>
    </main>
  )
}
