'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { safeReturnUrl } from '@/lib/utils/url'
import { markWelcomeSeen } from '@/lib/utils/welcomeCookie'
import { isDesktopViewport } from '@/lib/utils/viewport'
import AuthOnlyRedirect from './AuthOnlyRedirect'

export default function WelcomePageClient() {
  const t = useTranslations('auth.welcome')
  const tCommon = useTranslations('common')
  const router = useRouter()
  const searchParams = useSearchParams()
  const returnUrl = searchParams.get('returnUrl')
  const redirectTo = safeReturnUrl(returnUrl)
  const desktopRedirectTo = redirectTo.startsWith('/welcome') ? '/' : redirectTo
  const loginHref = returnUrl ? `/login?returnUrl=${encodeURIComponent(returnUrl)}` : '/login'

  // 웰컴 랜딩은 모바일 전용. 데스크탑(lg 이상)에서 직접 진입하거나 뷰포트가 커지면 즉시 내보낸다.
  useEffect(() => {
    markWelcomeSeen()

    const mediaQuery = window.matchMedia('(min-width: 1024px)')
    const handleRedirectIfDesktop = () => {
      if (mediaQuery.matches || isDesktopViewport()) {
        router.replace(desktopRedirectTo)
      }
    }

    handleRedirectIfDesktop()
    mediaQuery.addEventListener('change', handleRedirectIfDesktop)
    return () => mediaQuery.removeEventListener('change', handleRedirectIfDesktop)
  }, [router, desktopRedirectTo])

  return (
    <main className="relative min-h-screen overflow-hidden bg-foreground text-white lg:hidden">
      <AuthOnlyRedirect redirectTo={desktopRedirectTo} />
      <Image
        src="/assets/host-1.jpg"
        alt={t('hostAlt')}
        fill
        priority
        sizes="(max-width: 1023px) 100vw, 390px"
        className="object-cover object-[60%_center]"
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[200px] bg-gradient-to-b from-black/45 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[60%] bg-gradient-to-b from-transparent via-black/70 to-black/90" />

      <section className="absolute inset-x-0 top-24 z-10 flex flex-col items-center px-6 text-center">
        <h1 className="font-brand-kr text-[38px] font-bold leading-tight text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.55)]">
          {t('brand')}
        </h1>
        <p className="font-brand-script text-[30px] leading-none text-white/90 drop-shadow-[0_1px_10px_rgba(0,0,0,0.55)]">
          What&apos;s up house
        </p>
      </section>

      <section className="absolute inset-x-0 bottom-0 z-10 flex flex-col gap-2.5 px-6 pb-9 md:mx-auto md:w-full md:max-w-[420px]">
        <Link
          href={loginHref}
          className="flex min-h-[52px] w-full items-center justify-center rounded-button bg-primary px-5 py-4 text-[15px] font-bold text-white shadow-[0_6px_20px_rgba(0,0,0,0.18)]"
        >
          {tCommon('login')}
        </Link>
        <Link
          href="/register"
          className="flex min-h-[52px] w-full items-center justify-center rounded-button bg-card px-5 py-4 text-[15px] font-bold text-foreground shadow-[0_6px_20px_rgba(0,0,0,0.18)]"
        >
          {tCommon('register')}
        </Link>
        <Link
          href="/"
          onClick={markWelcomeSeen}
          className="self-center px-2 py-3 text-[13px] font-medium text-white/80 underline decoration-white/40 underline-offset-4"
        >
          {t('guestStart')}
        </Link>
      </section>
    </main>
  )
}
