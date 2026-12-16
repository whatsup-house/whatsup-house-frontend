'use client'

import { usePathname } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useBackNavigation, useCanGoBack } from '@/lib/hooks/useBackNavigation'
import DesktopHeader from './DesktopHeader'
import LanguageSwitcher from './LanguageSwitcher'
import NotificationBell from './NotificationBell'

// 채팅방(/chat/[id])은 자체 헤더(뒤로·방 이름·멤버)를 쓴다.
const HIDDEN_PATTERNS: RegExp[] = [/^\/chat\/[^/]+$/]

const PAGE_TITLE_KEYS: Record<string, string> = {
  '/': 'home',
  '/gatherings': 'gatherings',
  '/feed': 'feed',
  '/reviews': 'reviews',
  '/social': 'social',
  '/chat': 'chat',
  '/mypage': 'mypage',
  '/mypage/mileage': 'mileage',
  '/mypage/edit': 'profileEdit',
  '/applications/check': 'applicationCheck',
  '/applications/result': 'applicationCheck',
  '/login': 'login',
  '/register': 'register',
  '/onboarding': 'onboarding',
}

const ROOT_PATHS = new Set(['/', '/feed', '/gatherings', '/mypage'])

function getTitleKey(pathname: string): string {
  if (PAGE_TITLE_KEYS[pathname]) return PAGE_TITLE_KEYS[pathname]
  if (pathname.endsWith('/apply/complete')) return 'applyComplete'
  if (pathname.endsWith('/apply')) return 'apply'
  if (pathname.startsWith('/gatherings/')) return 'gatherings'
  if (pathname.startsWith('/story/')) return 'story'
  return ''
}

function getFallbackPath(pathname: string): string {
  if (pathname === '/mypage/mileage' || pathname === '/mypage/edit') return '/mypage'
  if (pathname.startsWith('/gatherings/')) {
    const match = pathname.match(/^\/gatherings\/([^/]+)/)
    if (pathname.includes('/apply') && match) return `/gatherings/${match[1]}`
    return '/gatherings'
  }
  return '/'
}

export default function TopNav() {
  const t = useTranslations('nav')
  const tCommon = useTranslations('common')
  const pathname = usePathname()
  const hasHistory = useCanGoBack()
  const handleBack = useBackNavigation(getFallbackPath(pathname))

  const hideMobileHeader = HIDDEN_PATTERNS.some((pattern) => pattern.test(pathname))

  // 첫 진입 화면(루트 탭의 최초 진입)이 아니면 항상 뒤로가기를 노출한다.
  // - 브라우저에 앱 내 이전 기록이 있으면 루트 탭이어도 노출 (홈→게더링 이동 등)
  // - 루트 탭이 아닌 화면은 딥링크 첫 진입이어도 노출 (fallback 경로로 이동)
  // - 홈(/)은 이동 기록이 있어도 버튼만 숨긴다. 브라우저 뒤로가기는 그대로. (KAN-378)
  const canGoBack = pathname !== '/' && (hasHistory || !ROOT_PATHS.has(pathname))
  const titleKey = getTitleKey(pathname)
  const title = titleKey ? t(`titles.${titleKey}`) : ''

  return (
    <>
      <DesktopHeader />
      {!hideMobileHeader && (
        <header className="sticky top-0 z-30 lg:hidden bg-card/85 backdrop-blur-md border-b border-tag-bg">
          <div className="flex items-center justify-between h-14 px-4">
            <div className="flex items-center gap-1">
              {canGoBack && (
                <button
                  onClick={handleBack}
                  className="-ml-1 p-1 min-w-[36px] min-h-[36px] flex items-center justify-center text-foreground"
                  aria-label={tCommon('back')}
                >
                  <ArrowLeft size={20} />
                </button>
              )}
              <span className="text-base font-bold text-foreground">{title}</span>
            </div>
            <div className="flex items-center gap-1">
              <LanguageSwitcher />
              <NotificationBell />
            </div>
          </div>
        </header>
      )}
    </>
  )
}
