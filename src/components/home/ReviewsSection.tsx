'use client'

import { useRef } from 'react'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import AppImage from '@/components/ui/AppImage'
import HScrollButtons from '@/components/ui/HScrollButtons'
import ReviewImageFallback from '@/components/ui/ReviewImageFallback'
import { useHomeReviews } from '@/lib/hooks/useHome'

interface HomeReviewCardProps {
  reviewId: string
  nickname: string
  gatheringTitle: string
  reviewContent: string
  thumbnailImageUrl: string | null
}

function HomeReviewCard({
  reviewId,
  nickname,
  gatheringTitle,
  reviewContent,
  thumbnailImageUrl,
}: HomeReviewCardProps) {
  return (
    <Link
      href={`/reviews?highlight=${reviewId}`}
      className="flex-none w-[200px] lg:w-[272px] bg-card rounded-2xl border border-tag-bg/40 overflow-hidden snap-start active:opacity-70 lg:hover:border-primary/40 lg:hover:shadow-sm transition-all"
    >
      <div className="relative w-full aspect-square bg-tag-bg flex items-center justify-center overflow-hidden">
        {thumbnailImageUrl ? (
          <AppImage
            src={thumbnailImageUrl}
            alt=""
            className="object-cover"
            sizes="(min-width: 1024px) 272px, 200px"
          />
        ) : (
          <ReviewImageFallback />
        )}
      </div>
      <div className="p-3 lg:p-4">
        <div className="flex items-center gap-1.5 mb-1.5">
          <span className="text-[11px] lg:text-xs font-semibold text-tag-text truncate">{nickname}</span>
          {thumbnailImageUrl && (
            <span className="text-[9px] font-semibold text-primary bg-primary-light rounded px-1 py-0.5 shrink-0">
              📷
            </span>
          )}
        </div>
        <p className="text-[10px] lg:text-[11px] text-tag-text font-medium truncate mb-1">{gatheringTitle}</p>
        <p className="text-xs text-tag-text leading-relaxed line-clamp-2 lg:line-clamp-3">{reviewContent}</p>
      </div>
    </Link>
  )
}

function SkeletonCard() {
  return (
    <div className="flex-none w-[200px] lg:w-[272px] bg-card rounded-2xl border border-tag-bg/40 overflow-hidden snap-start animate-pulse">
      <div className="w-full aspect-square bg-tag-bg" />
      <div className="p-3 lg:p-4 space-y-2">
        <div className="h-3 bg-tag-bg rounded w-1/2" />
        <div className="h-2.5 bg-tag-bg rounded w-3/4" />
        <div className="h-2.5 bg-tag-bg rounded w-full" />
      </div>
    </div>
  )
}

export default function ReviewsSection() {
  const t = useTranslations('home.reviews')
  const { data, isLoading } = useHomeReviews()
  const reviews = data ?? []
  const scrollRef = useRef<HTMLDivElement>(null)

  if (!isLoading && reviews.length === 0) return null

  return (
    <section className="pt-2 pb-6 md:max-w-[1280px] md:mx-auto md:px-6 lg:px-8 lg:pt-8 lg:pb-6">
      <div className="flex items-center justify-between px-4 md:px-0 mb-3 lg:mb-4">
        <div className="flex items-center gap-2">
          <div className="w-1 h-[18px] lg:h-6 rounded-full bg-primary" />
          <h2 className="text-[15px] lg:text-xl font-bold text-foreground">{t('title')}</h2>
        </div>
        <Link
          href="/reviews"
          className="text-xs text-tag-text/70 min-h-[36px] flex items-center lg:min-h-0 lg:rounded-full lg:border lg:border-tag-bg lg:bg-card lg:px-4 lg:py-1.5 lg:text-xs lg:font-semibold lg:text-tag-text lg:hover:border-primary lg:hover:text-primary transition-colors"
        >
          {t('viewAll')}
        </Link>
      </div>

      <div className="relative">
        <div
          ref={scrollRef}
          className="flex gap-3 lg:gap-5 overflow-x-auto scrollbar-hide snap-x snap-mandatory scroll-pl-4 md:scroll-pl-0 px-4 md:px-0"
        >
          {isLoading
            ? Array.from({ length: 4 }, (_, i) => <SkeletonCard key={i} />)
            : reviews.map((review) => (
                <HomeReviewCard
                  key={review.reviewId}
                  reviewId={review.reviewId}
                  nickname={review.nickname}
                  gatheringTitle={review.gatheringTitle}
                  reviewContent={review.reviewContent}
                  thumbnailImageUrl={review.thumbnailImageUrl}
                />
              ))
          }
        </div>
        <HScrollButtons scrollRef={scrollRef} />
      </div>
    </section>
  )
}
