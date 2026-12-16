'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { ArrowUp, MessageCircle } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { isDesktopUtilityHiddenPath, useDesktopInquiryAction } from './DesktopFooter'

const SCROLL_TOP_THRESHOLD = 280

/** 데스크탑(lg 이상) 전용 우하단 빠른 문의 및 맨 위로 이동 플로팅 유틸 */
export default function DesktopFloatingActions() {
  const t = useTranslations('footer.floating')
  const pathname = usePathname()
  const isHidden = isDesktopUtilityHiddenPath(pathname)
  const { handleInquiry, isPending } = useDesktopInquiryAction()
  const [showScrollTop, setShowScrollTop] = useState(false)

  useEffect(() => {
    const updateScrollVisibility = () => {
      setShowScrollTop(!isHidden && window.scrollY > SCROLL_TOP_THRESHOLD)
    }

    updateScrollVisibility()
    if (isHidden) return

    window.addEventListener('scroll', updateScrollVisibility, { passive: true })
    return () => window.removeEventListener('scroll', updateScrollVisibility)
  }, [isHidden])

  if (isHidden) {
    return null
  }

  const handleScrollTop = () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    })
  }

  return (
    <div className="fixed bottom-8 right-8 z-30 hidden lg:flex flex-col items-end gap-2.5">
      {showScrollTop && (
        <button
          type="button"
          onClick={handleScrollTop}
          aria-label={t('scrollTop')}
          title={t('scrollTop')}
          className="h-11 w-11 rounded-full bg-card border border-tag-bg text-tag-text hover:text-foreground shadow-lg flex items-center justify-center transition-colors cursor-pointer"
        >
          <ArrowUp size={18} />
        </button>
      )}

      <button
        type="button"
        onClick={handleInquiry}
        disabled={isPending}
        className="bg-card border border-tag-bg text-foreground hover:border-primary hover:text-primary shadow-lg rounded-full px-4 h-11 flex items-center gap-2 text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
      >
        <MessageCircle size={18} />
        <span>{t('inquiry')}</span>
      </button>
    </div>
  )
}
