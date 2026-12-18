'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { User } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useRequireAuth } from '@/lib/hooks/useRequireAuth'
import { useMyProfile } from '@/lib/hooks/useAuth'
import { useChatRooms } from '@/lib/hooks/useChat'
import { useAuthStore } from '@/lib/store/authStore'
import { getAnimalEmoji } from '@/lib/utils/animalProfile'
import LanguageSwitcher from './LanguageSwitcher'
import NotificationBell from './NotificationBell'

interface NavItem {
  href: string
  labelKey: 'home' | 'gatherings' | 'feed' | 'reviews' | 'story' | 'chat'
  matchPrefix?: string
  requireLogin?: boolean
}

const NAV_ITEMS: NavItem[] = [
  { href: '/', labelKey: 'home' },
  { href: '/gatherings', labelKey: 'gatherings', matchPrefix: '/gatherings' },
  { href: '/feed', labelKey: 'feed', matchPrefix: '/feed' },
  { href: '/reviews', labelKey: 'reviews', matchPrefix: '/reviews' },
  { href: '/story/whatsup-house', labelKey: 'story', matchPrefix: '/story' },
  { href: '/chat', labelKey: 'chat', matchPrefix: '/chat', requireLogin: true },
]

function isValidImageSrc(url: string): boolean {
  return url.startsWith('/') || url.startsWith('http://') || url.startsWith('https://')
}

interface HeaderAvatarProps {
  avatarUrl?: string | null
  animalType?: string | null
  alt: string
}

/** 데스크탑 헤더 우측 프로필 링크용 아바타 (이미지 -> 동물 이모지 -> 기본 아이콘) */
function HeaderAvatar({ avatarUrl, animalType, alt }: HeaderAvatarProps) {
  const validAvatarUrl =
    typeof avatarUrl === 'string' && avatarUrl.trim().length > 0 && isValidImageSrc(avatarUrl)
      ? avatarUrl
      : null

  if (validAvatarUrl) {
    return (
      <Image
        src={validAvatarUrl}
        alt={alt}
        width={24}
        height={24}
        className="size-6 shrink-0 rounded-full object-cover"
      />
    )
  }

  if (animalType) {
    return (
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-tag-bg text-sm leading-none">
        {getAnimalEmoji(animalType)}
      </span>
    )
  }

  return (
    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-tag-bg text-tag-text">
      <User size={14} />
    </span>
  )
}

/** 데스크탑(lg 이상) 전용 상단 수평 GNB 헤더 */
export default function DesktopHeader() {
  const t = useTranslations('nav')
  const tCommon = useTranslations('common')
  const pathname = usePathname()
  const { isLoggedIn, isInitialized, requireAuth } = useRequireAuth()
  const isAdmin = useAuthStore((s) => s.isAdmin)
  const nickname = useAuthStore((s) => s.nickname)
  const { data: profile } = useMyProfile()
  const { data: rooms, isError } = useChatRooms()

  // 조회 실패 또는 비로그인이면 0으로 처리해 배지를 숨긴다.
  const unreadTotal = isLoggedIn && !isError ? (rooms ?? []).reduce((sum, room) => sum + room.unreadCount, 0) : 0
  const isMypageActive = pathname.startsWith('/mypage')
  const displayNickname = profile?.nickname ?? nickname ?? t('tabs.my')

  return (
    <header className="sticky top-0 z-40 hidden lg:block shrink-0 bg-card/90 backdrop-blur-md border-b border-tag-bg">
      <div className="max-w-[1280px] mx-auto flex h-16 items-center justify-between gap-2 xl:gap-6 px-4 xl:px-8">
        <Link href="/" className="flex items-center gap-2 xl:gap-2.5 shrink-0">
          <Image
            src="/assets/whatsup-logo.png"
            alt=""
            width={36}
            height={36}
            className="size-9 shrink-0 rounded-full object-cover"
          />
          <span className="font-brand-kr text-base xl:text-lg font-bold text-foreground whitespace-nowrap">
            {tCommon('brand')}
          </span>
        </Link>

        <nav className="flex items-center gap-0.5 xl:gap-2">
          {NAV_ITEMS.map((item) => {
            const isActive = item.matchPrefix
              ? pathname.startsWith(item.matchPrefix)
              : pathname === item.href

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                onClick={
                  item.requireLogin
                    ? (e) => {
                        if (!requireAuth(item.href)) {
                          e.preventDefault()
                        }
                      }
                    : undefined
                }
                className={`inline-flex items-center gap-1.5 rounded-full px-2 xl:px-3.5 py-1.5 text-[13px] xl:text-sm whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-primary-light/70 font-bold text-primary'
                    : 'font-medium text-tag-text hover:bg-tag-bg/60 hover:text-foreground'
                }`}
              >
                <span>{t(`tabs.${item.labelKey}`)}</span>
                {item.href === '/chat' && unreadTotal > 0 && (
                  <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold leading-none text-white">
                    {unreadTotal > 99 ? '99+' : unreadTotal}
                  </span>
                )}
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center gap-1.5 xl:gap-2 shrink-0">
          <LanguageSwitcher />
          <NotificationBell />

          {isLoggedIn ? (
            <div className="flex items-center gap-1.5 xl:gap-2 pl-0.5 xl:pl-1">
              {isAdmin && (
                <Link
                  href="/admin"
                  className="rounded-full bg-tag-bg px-2.5 xl:px-3 py-1.5 text-xs font-semibold text-tag-text hover:text-foreground whitespace-nowrap transition-colors"
                >
                  {t('admin')}
                </Link>
              )}
              <Link
                href="/mypage"
                aria-current={isMypageActive ? 'page' : undefined}
                className={`flex items-center gap-1.5 xl:gap-2 rounded-full border py-1 pl-1.5 pr-2.5 xl:pr-3 text-sm font-medium whitespace-nowrap transition-colors ${
                  isMypageActive
                    ? 'border-primary bg-primary-light text-primary'
                    : 'border-tag-bg bg-card text-foreground hover:bg-tag-bg/60'
                }`}
              >
                <HeaderAvatar
                  avatarUrl={profile?.avatarUrl}
                  animalType={profile?.animalType}
                  alt={t('profileAlt')}
                />
                <span className="max-w-[76px] xl:max-w-[120px] truncate">{displayNickname}</span>
              </Link>
            </div>
          ) : isInitialized ? (
            <div className="flex items-center gap-1 xl:gap-1.5 pl-0.5 xl:pl-1">
              <Link
                href="/login"
                aria-current={pathname === '/login' ? 'page' : undefined}
                className={`px-2.5 xl:px-3 py-2 text-sm font-semibold whitespace-nowrap transition-colors ${
                  pathname === '/login' ? 'text-primary' : 'text-tag-text hover:text-foreground'
                }`}
              >
                {tCommon('login')}
              </Link>
              <Link
                href="/register"
                aria-current={pathname === '/register' ? 'page' : undefined}
                className="rounded-button bg-primary px-3.5 xl:px-4 py-2 text-sm font-bold text-white hover:opacity-90 whitespace-nowrap transition-opacity"
              >
                {tCommon('register')}
              </Link>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  )
}
