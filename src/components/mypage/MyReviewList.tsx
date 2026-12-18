'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import ReviewCard from '@/components/gathering/ReviewCard'
import { useAuthStore } from '@/lib/store/authStore'
import { useMyReviews } from '@/lib/hooks/useReview'

type SortType = 'latest' | 'recommended'

export default function MyReviewList() {
  const t = useTranslations('mypage.reviews')
  const tReview = useTranslations('review')
  const { isLoggedIn } = useAuthStore()
  const [sort, setSort] = useState<SortType>('latest')
  const [page, setPage] = useState(0)
  const [toast, setToast] = useState<string | null>(null)
  const [deletedIds, setDeletedIds] = useState<Set<string>>(new Set())

  const apiSort = sort === 'recommended' ? 'LIKES' : 'LATEST'
  const { data, isLoading } = useMyReviews(apiSort, page, isLoggedIn)
  const reviews = (data?.content ?? []).filter((r) => !deletedIds.has(r.reviewId))
  const totalPages = data?.totalPages ?? 0

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2500)
  }

  if (isLoading) {
    return (
      <div className="px-4 py-5 lg:p-0">
        <p className="py-8 text-center text-sm text-tag-text lg:bg-card lg:rounded-card lg:border lg:border-tag-bg/60 lg:py-16">{t('loading')}</p>
      </div>
    )
  }

  if (reviews.length === 0) {
    return (
      <div className="px-4 py-5 lg:p-0">
        <p className="py-8 text-center text-sm text-tag-text lg:bg-card lg:rounded-card lg:border lg:border-tag-bg/60 lg:py-16">{t('empty')}</p>
      </div>
    )
  }

  return (
    <div className="relative px-4 py-5 lg:p-0">
      {/* 정렬 탭 */}
      <div className="flex gap-2 mb-4">
        {(['latest', 'recommended'] as const).map((s) => (
          <button
            key={s}
            onClick={() => { setSort(s); setPage(0) }}
            className={`px-3 py-1.5 text-sm font-medium rounded-full transition-colors cursor-pointer ${
              sort === s ? 'bg-primary text-white' : 'bg-tag-bg text-tag-text lg:hover:bg-tag-bg/80'
            }`}
          >
            {s === 'latest' ? tReview('sort.latest') : tReview('sort.likes')}
          </button>
        ))}
      </div>

      {/* 카드 목록 (게더링 제목 칩 포함) */}
      <div className="lg:grid lg:grid-cols-2 lg:gap-4 lg:items-stretch">
        {reviews.map((review) => (
          <ReviewCard
            key={review.reviewId}
            review={review}
            isLoggedIn={isLoggedIn}
            showGatheringTitle
            className="mb-3.5 lg:mb-0 lg:h-full"
            onToast={showToast}
            onDeleted={() => setDeletedIds((prev) => new Set([...prev, review.reviewId]))}
          />
        ))}
      </div>

      {/* 페이지네이션 */}
      {totalPages > 1 && page < totalPages - 1 && (
        <button
          onClick={() => setPage((p) => p + 1)}
          className="w-full py-3 text-sm font-medium text-tag-text border border-tag-bg rounded-card lg:mt-4 lg:bg-card lg:hover:bg-tag-bg/40 transition-colors cursor-pointer"
        >
          {t('more')}
        </button>
      )}

      {/* 비로그인 토스트 */}
      {toast && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-foreground/90 text-white text-sm px-4 py-2.5 rounded-full shadow-lg z-50 whitespace-nowrap pointer-events-none">
          {toast}
        </div>
      )}
    </div>
  )
}
