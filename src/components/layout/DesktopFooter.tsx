'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { ExternalLink, MessageCircle } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useOpenInquiry } from '@/lib/hooks/useChat'
import { useAuthStore } from '@/lib/store/authStore'
import { useToastStore } from '@/lib/store/toastStore'
import { resolveApiErrorMessage } from '@/lib/utils/apiError'

const INSTAGRAM_URL = 'https://www.instagram.com/whatsup.house/'

interface FooterLinkItem {
  href: string
  labelKey: 'schedule' | 'browse' | 'reviews' | 'feed' | 'story' | 'guestLookup'
}

interface FooterLinkGroup {
  titleKey: 'explore' | 'info'
  items: FooterLinkItem[]
}

const FOOTER_LINK_GROUPS: FooterLinkGroup[] = [
  {
    titleKey: 'explore',
    items: [
      { href: '/gatherings', labelKey: 'schedule' },
      { href: '/gatherings?view=card', labelKey: 'browse' },
      { href: '/reviews', labelKey: 'reviews' },
      { href: '/feed', labelKey: 'feed' },
    ],
  },
  {
    titleKey: 'info',
    items: [
      { href: '/story/whatsup-house', labelKey: 'story' },
      { href: '/guest', labelKey: 'guestLookup' },
    ],
  },
]

/** 고정 높이 뷰포트 화면(/feed, /chat, /chat/[id])에서는 데스크탑 푸터와 플로팅 유틸을 숨긴다. */
export function isDesktopUtilityHiddenPath(pathname: string): boolean {
  return pathname === '/feed' || pathname === '/chat' || pathname.startsWith('/chat/')
}

/** 데스크탑 푸터 및 우하단 플로팅 버튼 공용 1:1 채팅 문의 진입 훅 */
export function useDesktopInquiryAction() {
  const router = useRouter()
  const tCommon = useTranslations('common')
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn)
  const showToast = useToastStore((s) => s.show)
  const openInquiry = useOpenInquiry()

  const handleInquiry = () => {
    if (!isLoggedIn) {
      router.push('/login?returnUrl=/chat')
      return
    }
    if (openInquiry.isPending) return
    openInquiry.mutate(undefined, {
      onSuccess: ({ roomId }) => router.push(`/chat/${roomId}`),
      onError: (error) => showToast(resolveApiErrorMessage(error, tCommon), 'error'),
    })
  }

  return {
    handleInquiry,
    isPending: openInquiry.isPending,
  }
}

/** 데스크탑(lg 이상) 전용 공통 2컬럼 푸터 */
export default function DesktopFooter() {
  const t = useTranslations('footer')
  const tCommon = useTranslations('common')
  const pathname = usePathname()
  const { handleInquiry, isPending } = useDesktopInquiryAction()

  if (isDesktopUtilityHiddenPath(pathname)) {
    return null
  }

  return (
    <footer className="hidden lg:block bg-card border-t border-tag-bg text-tag-text">
      <div className="max-w-[1280px] mx-auto px-8 py-12">
        <div className="grid grid-cols-12 gap-10">
          <div className="col-span-6">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <Image
                src="/assets/whatsup-logo.png"
                alt=""
                width={32}
                height={32}
                className="size-8 shrink-0 rounded-full object-cover"
              />
              <span className="font-brand-kr text-lg font-bold text-foreground">
                {tCommon('brand')}
              </span>
              <span className="font-brand-script text-xl text-primary">
                What&apos;s up house
              </span>
            </Link>

            <p className="mt-3 max-w-md whitespace-pre-line text-sm leading-relaxed text-tag-text">
              {t('description')}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleInquiry}
                disabled={isPending}
                className="inline-flex items-center gap-1.5 rounded-button border border-primary px-4 py-2 text-sm font-semibold text-primary hover:bg-primary-light transition-colors disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
              >
                <MessageCircle size={15} />
                <span>{t('inquiryButton')}</span>
              </button>

              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-button bg-tag-bg px-4 py-2 text-sm font-medium text-tag-text hover:text-foreground transition-colors"
              >
                <span>{t('instagramButton')}</span>
                <ExternalLink size={14} />
              </a>
            </div>
          </div>

          <div className="col-span-6 grid grid-cols-2 gap-8">
            {FOOTER_LINK_GROUPS.map((group) => (
              <div key={group.titleKey}>
                <h2 className="mb-3 text-sm font-bold text-foreground">
                  {t(`groups.${group.titleKey}`)}
                </h2>
                <ul className="space-y-2.5 text-sm">
                  {group.items.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className="text-tag-text hover:text-primary transition-colors"
                      >
                        {t(`links.${item.labelKey}`)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-tag-bg/60 pt-6 mt-10 flex items-center justify-between gap-4 text-xs text-tag-text/80">
          <p>{t('copyright')}</p>
          <p>{t('tagline')}</p>
        </div>
      </div>
    </footer>
  )
}
