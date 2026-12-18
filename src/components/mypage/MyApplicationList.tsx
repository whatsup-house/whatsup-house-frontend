'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useLocale, useTranslations } from 'next-intl'
import AppImage from '@/components/ui/AppImage'
import HScrollButtons from '@/components/ui/HScrollButtons'
import DiningStatusCard from './DiningStatusCard'
import { isDepositOnlyPending } from '@/lib/utils/diningStatus'
import { useMyApplicationsMe, useCancelApplication, useMyDiningApplications } from '@/lib/hooks/useApplications'
import { useRequireAuth } from '@/lib/hooks/useRequireAuth'
import { formatLocalizedNumericDate } from '@/lib/utils/date'
import { getApplicationDisplayStatus } from '@/lib/utils/applicationDisplay'
import type { ApplicationStatus } from '@/lib/api/types'

const STATUS_STYLE: Record<ApplicationStatus, string> = {
  PENDING: 'bg-tag-bg text-tag-text',
  PAYMENT_PENDING: 'bg-blue-50 text-blue-700',
  REJECTED: 'bg-red-50 text-red-700',
  CONFIRMED: 'bg-primary-light text-primary',
  CANCELLED: 'bg-tag-bg text-tag-text opacity-60',
  ATTENDED: 'bg-primary-light text-primary',
}

type FilterStatus = ApplicationStatus | null

const FILTER_TABS: { labelKey: string; value: FilterStatus }[] = [
  { labelKey: 'filters.all', value: null },
  { labelKey: 'filters.pending', value: 'PENDING' },
  { labelKey: 'filters.confirmed', value: 'CONFIRMED' },
  { labelKey: 'filters.attended', value: 'ATTENDED' },
  { labelKey: 'filters.cancelled', value: 'CANCELLED' },
]

export default function MyApplicationList() {
  const t = useTranslations('mypage.applications')
  const locale = useLocale()
  const router = useRouter()
  const { isLoggedIn } = useRequireAuth()
  const [filterStatus, setFilterStatus] = useState<FilterStatus>(null)
  const { data: applications, isLoading } = useMyApplicationsMe(filterStatus, isLoggedIn)
  const cancelMutation = useCancelApplication()
  // 우연한 식탁 신청의 매칭 상태는 /api/dining/me/applications 에만 있다. 해당 신청이 있을 때만 조회한다. (KAN-344)
  const hasRandomTable = applications?.some((item) => item.gathering.gatheringType === 'RANDOM_TABLE') ?? false
  const { data: diningApplications } = useMyDiningApplications(isLoggedIn && hasRandomTable)
  // 취소된 신청은 dining 목록에서 빠지므로 기존 카드로 보인다. (KAN-354)
  const diningById = new Map(diningApplications?.map((item) => [item.id, item]) ?? [])
  const [confirmingId, setConfirmingId] = useState<string | null>(null)
  const tabScrollRef = useRef<HTMLDivElement>(null)

  const handleCancelClick = (id: string) => {
    setConfirmingId(id)
  }

  const handleCancelConfirm = (id: string) => {
    cancelMutation.mutate(id, {
      onSuccess: () => setConfirmingId(null),
    })
  }

  return (
    <div>
      {/* 필터 탭 */}
      <div className="relative mb-4">
        <div ref={tabScrollRef} className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.labelKey}
              onClick={() => {
                setFilterStatus(tab.value)
                setConfirmingId(null)
              }}
              className={`shrink-0 text-sm font-medium px-4 py-1.5 rounded-full transition-colors cursor-pointer ${
                filterStatus === tab.value
                  ? 'bg-primary text-white'
                  : 'bg-tag-bg text-tag-text lg:hover:bg-tag-bg/80'
              }`}
            >
              {t(tab.labelKey)}
            </button>
          ))}
        </div>
        <HScrollButtons scrollRef={tabScrollRef} />
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12 lg:bg-card lg:rounded-card lg:border lg:border-tag-bg/60 lg:py-16">
          <p className="text-sm text-tag-text">{t('loading')}</p>
        </div>
      ) : !applications || applications.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 gap-2 lg:bg-card lg:rounded-card lg:border lg:border-tag-bg/60 lg:py-16">
          <p className="text-sm text-tag-text">
            {filterStatus ? t('emptyFiltered') : t('empty')}
          </p>
          {!filterStatus && (
            <button
              onClick={() => router.push('/gatherings')}
              className="text-sm text-primary font-medium underline cursor-pointer"
            >
              {t('browseGatherings')}
            </button>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-3 lg:gap-4">
          {applications.map((item) => {
            const dining = item.gathering.gatheringType === 'RANDOM_TABLE' ? diningById.get(item.id) : undefined
            if (dining) {
              return (
                <DiningStatusCard
                  key={item.id}
                  applicationId={dining.id}
                  gatheringId={dining.gathering.id}
                  title={dining.gathering.title}
                  status={dining.status}
                  matchStatus={dining.matchStatus}
                  table={dining.table}
                  assignedSession={dining.assignedSession}
                  candidateSessions={dining.candidateSessions}
                  candidateRegions={dining.candidateRegions}
                  resolutionId={dining.resolutionId}
                  depositOnly={isDepositOnlyPending(dining)}
                  deposit={dining.deposit}
                  ticketStatus={dining.ticketStatus}
                  paymentStatus={dining.paymentStatus}
                  unassignedReason={dining.unassignedReason}
                />
              )
            }
            const isConfirmed = item.status === 'CONFIRMED'
            const isRandomTablePaymentPending = item.status === 'PAYMENT_PENDING' && item.gathering.gatheringType === 'RANDOM_TABLE'
            const showsApplicationDetail = item.status === 'PENDING' || item.status === 'REJECTED' || item.status === 'CANCELLED'
            const clickable = isConfirmed || isRandomTablePaymentPending || showsApplicationDetail
            const canCancel = item.status === 'PENDING' || item.status === 'PAYMENT_PENDING'
            const cannotCancel = item.status === 'CONFIRMED' || item.status === 'ATTENDED'
            const displayStatus = getApplicationDisplayStatus(item.status, item.paymentStatus)
            const goDetail = () => {
              if (isRandomTablePaymentPending) {
                router.push(`/payments/random-table?applicationId=${encodeURIComponent(item.id)}`)
                return
              }
              if (showsApplicationDetail) {
                router.push(`/mypage/applications/${encodeURIComponent(item.id)}`)
                return
              }
              router.push(`/gatherings/${item.gathering.id}/apply/confirmed?applicationId=${encodeURIComponent(item.id)}`)
            }
            return (
            <div
              key={item.id}
              className={`bg-card rounded-card p-4 lg:p-5 lg:border lg:border-tag-bg/60 lg:shadow-sm ${
                clickable ? 'cursor-pointer transition-colors hover:bg-card/80' : ''
              }`}
              onClick={clickable ? goDetail : undefined}
              role={clickable ? 'button' : undefined}
              tabIndex={clickable ? 0 : undefined}
              onKeyDown={
                clickable
                  ? (e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        goDetail()
                      }
                    }
                  : undefined
              }
            >
              <div className="flex gap-3">
                <div className="relative w-14 h-14 rounded-[10px] overflow-hidden shrink-0 bg-tag-bg">
                  {item.gathering.thumbnailUrl ? (
                    <AppImage
                      src={item.gathering.thumbnailUrl}
                      alt={item.gathering.title}
                      className="object-cover"
                      sizes="56px"
                    />
                  ) : (
                    <div className="w-full h-full bg-tag-bg" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-bold text-foreground leading-snug line-clamp-2">
                      {item.gathering.title}
                    </p>
                    <div className="shrink-0 flex flex-col items-end gap-1">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${STATUS_STYLE[displayStatus]}`}>
                        {t(`status.${displayStatus}`)}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-tag-text mt-1">
                    {formatLocalizedNumericDate(item.gathering.eventDate, locale)}
                  </p>
                </div>
              </div>

              {(canCancel || cannotCancel) && (
                <div
                  className="mt-3 pt-3 border-t border-tag-bg/50"
                  onClick={(e) => e.stopPropagation()}
                >
                  {cannotCancel ? (
                    <span className="text-xs text-tag-text">취소불가</span>
                  ) : confirmingId === item.id ? (
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs text-tag-text">{t('cancelConfirmQuestion')}</p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setConfirmingId(null)}
                          className="text-xs text-tag-text px-3 py-1.5 rounded-full bg-tag-bg cursor-pointer"
                        >
                          {t('goBack')}
                        </button>
                        <button
                          onClick={() => handleCancelConfirm(item.id)}
                          disabled={cancelMutation.isPending}
                          className="text-xs text-primary font-medium px-3 py-1.5 rounded-full bg-primary-light disabled:opacity-50 cursor-pointer"
                        >
                          {cancelMutation.isPending ? t('cancelling') : t('confirmCancel')}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleCancelClick(item.id)}
                      className="text-xs text-tag-text underline hover:text-foreground transition-colors cursor-pointer"
                    >
                      {t('cancelApplication')}
                    </button>
                  )}
                </div>
              )}
            </div>
          )
          })}
        </div>
      )}
    </div>
  )
}
