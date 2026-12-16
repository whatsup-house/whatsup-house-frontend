'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  AlarmClock,
  ArrowRightLeft,
  BadgeCheck,
  Banknote,
  Bell,
  CalendarClock,
  CheckCircle,
  CreditCard,
  Gift,
  Heart,
  Hourglass,
  MessageSquare,
  Shuffle,
  Sparkles,
  TriangleAlert,
  Undo2,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { useAuthStore } from '@/lib/store/authStore'
import {
  useNotifications,
  useUnreadCount,
  useMarkNotificationRead,
  useDeleteNotification,
} from '@/lib/hooks/useNotifications'
import { formatLocalizedShortDate } from '@/lib/utils/date'
import { DINING_RESOLUTION_ANCHOR } from '@/lib/utils/diningStatus'
import type { NotificationItem, NotificationLink, NotificationType } from '@/lib/api/types'

// 유형별 이동 대상 라우트. (KAN-262) 값이 함수라 BE link 추가 시 여기 누락되면 컴파일 에러. (KAN-359)
// linkId(KAN-346·349)가 있으면 대상 화면으로 바로 보내고, 없으면 목록형 폴백 경로로 보낸다.
const LINK_ROUTES: Record<NotificationLink, (linkId: string | null | undefined) => string> = {
  APPLICATIONS: () => '/mypage?tab=applications',
  MILEAGE: () => '/mypage/mileage',
  REVIEWS: () => '/mypage?tab=reviews',
  TICKET_PURCHASE: (linkId) => (linkId ? `/payments/random-table?applicationId=${linkId}` : '/payments/random-table'),
  DINING_TABLE: (linkId) => (linkId ? `/dining/tables/${linkId}` : '/mypage?tab=applications'),
  // 해결 선택은 linkId가 없다(BE: 내 신청의 resolutionId로 찾음) → 신청 상태 카드의 해결 영역으로 보낸다.
  DINING_RESOLUTION: () => `/mypage?tab=applications#${DINING_RESOLUTION_ANCHOR}`,
  DINING_FEEDBACK_REQUEST: (linkId) => (linkId ? `/dining/tables/${linkId}/feedback` : '/dining/history'),
  // 다음 모집 알림. linkId = 새 회차가 열린 모임 종류 ID
  DINING_HISTORY: (linkId) => (linkId ? `/gatherings/${linkId}` : '/dining/history'),
  ADMIN_PAYMENTS: () => '/admin/payments',
}

// link 값이 없거나 FE가 모르는 값이어도 유형만으로 이동할 곳이 정해진 알림 (KAN-417)
const TYPE_FALLBACK_ROUTES: Partial<Record<NotificationType, string>> = {
  ADMIN_DEPOSIT_MATCHED: '/admin/payments',
  ADMIN_DEPOSIT_EXCEPTION: '/admin/payments',
}

const TYPE_ICON: Record<NotificationType, LucideIcon> = {
  PARTICIPATION_CONFIRMED: CheckCircle,
  MILEAGE_EARNED: Gift,
  REVIEW_LIKE_MILESTONE: Heart,
  DINING_PAYMENT_PENDING: CreditCard,
  DINING_CONFIRMED: CheckCircle,
  DINING_ALTERNATIVE_OFFERED: CalendarClock,
  DINING_TRANSFERRED: ArrowRightLeft,
  DINING_REFUND_REQUESTED: Undo2,
  DINING_REFUND_COMPLETED: BadgeCheck,
  DINING_WAITING: Hourglass,
  DINING_REALLOCATING: Shuffle,
  DINING_REMINDER: AlarmClock,
  DINING_FEEDBACK_REQUEST: MessageSquare,
  DINING_NEXT_SESSIONS: Sparkles,
  ADMIN_DEPOSIT_MATCHED: Banknote,
  ADMIN_DEPOSIT_EXCEPTION: TriangleAlert,
}

interface NotificationBellProps {
  pollInterval?: number   // 미확인 개수를 주기적으로 다시 읽는 간격(ms). 관리자 헤더는 입금 알림 때문에 켠다
}

export default function NotificationBell({ pollInterval }: NotificationBellProps) {
  const t = useTranslations('notifications')
  const locale = useLocale()
  const router = useRouter()
  const { isLoggedIn } = useAuthStore()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const { data: unread } = useUnreadCount(pollInterval)
  const { data: notifications, isLoading } = useNotifications(open)
  const markRead = useMarkNotificationRead()
  const removeNotification = useDeleteNotification()

  const unreadCount = unread?.unreadCount ?? 0

  // 모달 열림 동안 ESC 키 닫기 + body 스크롤 잠금. (KAN-303)
  // 바깥 클릭은 백드롭 대신 document pointerdown으로 감지한다. 헤더의 backdrop-filter가 fixed 백드롭을 헤더 안에 가두기 때문. (KAN-367)
  useEffect(() => {
    if (!open) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    const handlePointerDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('pointerdown', handlePointerDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('pointerdown', handlePointerDown)
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  const handleSelect = (item: NotificationItem) => {
    if (!item.isRead) markRead.mutate(item.id)
    setOpen(false)
    // FE가 모르는 link 값(BE 선배포)이면 유형 폴백만 보고, 그것도 없으면 이동하지 않는다.
    const route = (item.link ? LINK_ROUTES[item.link]?.(item.linkId) : undefined) ?? TYPE_FALLBACK_ROUTES[item.type]
    if (route) router.push(route)
  }

  return (
    // 모바일(< lg)은 static으로 두어 스티키 헤더 폭 기준으로, lg 이상은 벨 래퍼 기준 우측 정렬 드롭다운으로 배치한다.
    <div ref={ref} className="lg:relative">
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="relative p-1 min-w-[36px] min-h-[36px] flex items-center justify-center text-foreground"
        aria-label={t('label')}
      >
        <Bell size={20} />
        {isLoggedIn && unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-primary text-white text-[10px] font-bold leading-none">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          {/* 모바일/태블릿(< lg): 헤더 좌우 16px 안쪽, 최대 390px, 높이 상한은 100dvh 기준.
              데스크탑(lg 이상): 벨 버튼 우측 정렬 380px 드롭다운, 뷰포트 높이(100dvh - 96px) 기준. */}
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t('label')}
            className="absolute inset-x-4 top-full z-[100] ml-auto flex h-[54vh] min-h-[min(320px,var(--popover-max))] max-h-[min(430px,var(--popover-max))] max-w-[390px] flex-col overflow-visible rounded-card border border-tag-bg bg-background shadow-lg [--popover-max:calc(100dvh-129px-env(safe-area-inset-bottom))] lg:inset-x-auto lg:right-0 lg:top-[calc(100%+10px)] lg:w-[380px] lg:h-[min(460px,calc(100dvh-96px))] lg:min-h-0 lg:max-h-[var(--popover-max)] lg:[--popover-max:calc(100dvh-96px)]"
            onClick={(e) => e.stopPropagation()}
          >
            <span
              className="absolute -top-2 right-4 lg:right-2.5 h-4 w-4 rotate-45 bg-background border-l border-t border-tag-bg"
            />
            <div className="relative z-10 flex h-full flex-col overflow-hidden rounded-card bg-background">
              <div className="flex items-center justify-between px-5 py-4 border-b border-tag-bg">
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-foreground">{t('label')}</h2>
                  {isLoggedIn && unreadCount > 0 && (
                    <span className="min-w-[20px] h-5 px-1.5 flex items-center justify-center rounded-full bg-primary text-white text-[11px] font-bold leading-none">
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => setOpen(false)}
                  aria-label={t('close')}
                  className="p-1 text-tag-text min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full hover:bg-tag-bg transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-3">
                {!isLoggedIn ? (
                  <EmptyMessage text={t('loginRequired')} />
                ) : isLoading ? (
                  <EmptyMessage text={t('loading')} />
                ) : !notifications || notifications.length === 0 ? (
                  <EmptyMessage text={t('empty')} />
                ) : (
                  <ul className="flex flex-col gap-2">
                    {notifications.map((item) => {
                      const Icon = TYPE_ICON[item.type] ?? Bell
                      return (
                        <li key={item.id}>
                          <div
                            role="button"
                            tabIndex={0}
                            onClick={() => handleSelect(item)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault()
                                handleSelect(item)
                              }
                            }}
                            className={`relative flex gap-3 rounded-card border p-4 cursor-pointer transition-colors ${
                              item.isRead ? 'bg-card border-tag-bg/50' : 'bg-primary-light border-primary/20'
                            }`}
                          >
                            <div className="w-9 h-9 rounded-full bg-tag-bg flex items-center justify-center shrink-0">
                              <Icon size={18} className="text-primary" />
                            </div>
                            <div className="flex-1 min-w-0 pr-6">
                              <p className="text-sm font-semibold text-foreground">{item.title}</p>
                              {item.content && (
                                <p className="text-sm text-tag-text mt-0.5 break-keep">{item.content}</p>
                              )}
                              <p className="text-xs text-tag-text mt-1.5">{formatLocalizedShortDate(item.createdAt, locale)}</p>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                removeNotification.mutate(item.id)
                              }}
                              aria-label={t('delete')}
                              className="absolute top-2 right-2 p-1 text-tag-text min-w-[32px] min-h-[32px] flex items-center justify-center"
                            >
                              <X size={16} />
                            </button>
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function EmptyMessage({ text }: { text: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-3 text-center px-6">
      <div className="w-14 h-14 rounded-full bg-tag-bg flex items-center justify-center">
        <Bell size={26} className="text-tag-text" />
      </div>
      <p className="text-sm text-tag-text break-keep">{text}</p>
    </div>
  )
}
