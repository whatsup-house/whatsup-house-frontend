'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ChevronDown, ChevronUp, Loader2 } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useFeed } from '@/lib/hooks/useFeed'
import { shuffleNearby } from '@/lib/utils/shuffleNearby'
import FeedItem from './FeedItem'

// 모바일: 화면 높이 - TopNav(3.5rem) - BottomNav(4rem + safe-area) - 두 nav의 1px 보더. 데스크탑(lg 이상)은 GNB(4rem) 기준 뷰포트 높이를 쓴다.
const STAGE_CLS =
  'h-[calc(100dvh-7.5rem-2px-env(safe-area-inset-bottom))] lg:h-[calc(100dvh-4rem)] lg:bg-background lg:flex lg:items-center lg:justify-center lg:py-4 lg:gap-4'
const FRAME_CLS =
  'h-full w-full lg:max-w-[440px] lg:rounded-card lg:shadow-xl lg:border lg:border-tag-bg'
const ctaCls = 'rounded-full bg-white px-5 py-2.5 text-sm font-bold text-black'
const navBtnCls =
  'bg-card border border-tag-bg text-foreground hover:border-primary hover:text-primary shadow-sm h-11 w-11 rounded-full flex items-center justify-center transition-colors cursor-pointer disabled:pointer-events-none disabled:opacity-35'

function scrollFeedToIndex(root: HTMLDivElement | null, nextIndex: number, maxIndex: number) {
  if (!root) return
  const clamped = Math.max(0, Math.min(maxIndex, nextIndex))
  const target = root.querySelector<HTMLElement>(`[data-feed-index="${clamped}"]`)
  if (!target) return
  const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
  root.scrollTo({ top: target.offsetTop, behavior })
}

export default function FeedView() {
  const t = useTranslations('feed')
  const { data, isPending, isError, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = useFeed()
  const containerRef = useRef<HTMLDivElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [muted, setMuted] = useState(false)  // 소리 켠 채로 시작(막히면 FeedVideo가 음소거로 전환). 바꾼 상태는 다음 영상까지 유지
  const [speedLocked, setSpeedLocked] = useState(false)  // 2배속 고정도 다음 영상까지 유지
  const [jitter] = useState(() => new Map<string, number>())  // 들어올 때마다 순서가 조금씩 달라지게
  const items = data?.pages.flatMap((page) => shuffleNearby(page.items, jitter)) ?? []
  const maxIndex = hasNextPage ? items.length - 1 : items.length

  // 화면의 60% 이상 보이는 칸이 현재 칸
  useEffect(() => {
    const root = containerRef.current
    if (!root) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveIndex(Number((entry.target as HTMLElement).dataset.feedIndex))
        }
      },
      { root, threshold: 0.6 },
    )
    root.querySelectorAll('[data-feed-index]').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [items.length, hasNextPage])  // 빈 마지막 페이지여도 엔드 카드가 관찰되도록

  // 끝에서 두 번째 칸이 보이면 다음 페이지
  useEffect(() => {
    if (hasNextPage && !isFetchingNextPage && activeIndex >= items.length - 2) fetchNextPage()
  }, [activeIndex, items.length, hasNextPage, isFetchingNextPage, fetchNextPage])

  // 키보드 위/아래 화살표로 이전/다음 피드 항목 스냅 이동 (입력창 포커스 제외)
  useEffect(() => {
    if (isPending || isError || items.length === 0) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return
      const target = e.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        scrollFeedToIndex(containerRef.current, activeIndex - 1, maxIndex)
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        scrollFeedToIndex(containerRef.current, activeIndex + 1, maxIndex)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeIndex, maxIndex, isPending, isError, items.length])

  if (isPending || isError || items.length === 0) {
    return (
      <div className={STAGE_CLS}>
        <div className={`${FRAME_CLS} flex flex-col items-center justify-center gap-4 bg-black px-6 text-center text-white`}>
          {isPending ? (
            <Loader2 className="animate-spin" size={32} aria-label={t('loading')} />
          ) : isError ? (
            <>
              <p className="text-sm text-white/80">{t('error')}</p>
              <button type="button" onClick={() => refetch()} className={ctaCls}>{t('retry')}</button>
            </>
          ) : (
            <>
              <p className="text-sm text-white/80">{t('empty')}</p>
              <Link href="/gatherings" className={ctaCls}>{t('emptyAction')}</Link>
            </>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className={STAGE_CLS}>
      <div
        ref={containerRef}
        data-testid="feed"
        className={`${FRAME_CLS} relative snap-y snap-mandatory overflow-x-hidden overflow-y-scroll overscroll-contain bg-black [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}
      >
        {items.map((item, index) => (
          <div key={item.id} data-feed-index={index} className="h-full">
            <FeedItem
              kind={item.kind}
              media={item.media}
              caption={item.caption}
              postedAt={item.postedAt}
              gathering={item.gathering}
              instagramUrl={item.instagramUrl}
              reviewId={item.reviewId}
              isActive={index === activeIndex}
              muted={muted}
              onToggleMute={() => setMuted((m) => !m)}
              speedLocked={speedLocked}
              onToggleSpeedLock={() => setSpeedLocked((l) => !l)}
            />
          </div>
        ))}
        {hasNextPage ? (
          <div className="flex h-24 items-center justify-center text-white/70">
            <Loader2 className="animate-spin" size={24} aria-label={t('loading')} />
          </div>
        ) : (
          // 엔드 카드도 인덱스를 가져야 마지막 영상이 화면 밖에서 계속 재생되지 않는다 (로더는 제외)
          <div data-feed-index={items.length} data-testid="feed-end" className="flex h-full snap-start flex-col items-center justify-center gap-4 px-6 text-center text-white">
            <p className="text-base font-semibold">{t('endTitle')}</p>
            <Link href="/gatherings" className={ctaCls}>{t('nextGatherings')}</Link>
          </div>
        )}
      </div>

      <div className="hidden lg:flex lg:flex-col lg:gap-2">
        <button
          type="button"
          onClick={() => scrollFeedToIndex(containerRef.current, activeIndex - 1, maxIndex)}
          disabled={activeIndex <= 0}
          aria-label={t('prevPost')}
          className={navBtnCls}
        >
          <ChevronUp size={20} />
        </button>
        <button
          type="button"
          onClick={() => scrollFeedToIndex(containerRef.current, activeIndex + 1, maxIndex)}
          disabled={activeIndex >= maxIndex}
          aria-label={t('nextPost')}
          className={navBtnCls}
        >
          <ChevronDown size={20} />
        </button>
      </div>
    </div>
  )
}
