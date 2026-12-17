'use client'

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, ChevronLeft, ChevronRight, Flame, Pause, Play } from 'lucide-react'
import { useTranslations } from 'next-intl'
import AppImage from '@/components/ui/AppImage'
import CarouselArrows from '@/components/ui/CarouselArrows'
import { useHeroCarousel } from '@/lib/hooks/useHome'
import { useWheelStep } from '@/lib/hooks/useWheelStep'
import { findStoryByTitle } from '@/lib/constants/stories'
import type { HeroCarouselSlide } from '@/lib/api/types'

const AUTO_INTERVAL = 5000
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'
const MAX_DESKTOP_STAGE_CARDS = 3

function hideBrokenImage(e: React.SyntheticEvent<HTMLImageElement>) {
  e.currentTarget.style.display = 'none'
}

function subscribeReducedMotion(onChange: () => void) {
  const mq = window.matchMedia(REDUCED_MOTION_QUERY)
  mq.addEventListener('change', onChange)
  return () => mq.removeEventListener('change', onChange)
}

function CarouselSkeleton() {
  return (
    <>
      <div className="lg:hidden w-full aspect-[9/16] bg-tag-bg animate-pulse" />
      <div className="hidden lg:block max-w-[1280px] mx-auto px-8 pt-8 pb-4">
        <div className="bg-card rounded-card border border-tag-bg/70 shadow-sm p-8 xl:p-10 grid grid-cols-12 gap-8 xl:gap-10 items-center animate-pulse">
          <div className="col-span-5 flex flex-col justify-between gap-6 min-h-[420px] xl:min-h-[468px]">
            <div>
              <div className="flex flex-wrap gap-1.5">
                <div className="h-6 w-16 rounded-full bg-tag-bg" />
                <div className="h-6 w-20 rounded-full bg-tag-bg" />
                <div className="h-6 w-24 rounded-full bg-tag-bg" />
              </div>
              <div className="mt-3 h-4 w-44 rounded bg-tag-bg" />
              <div className="mt-1.5 h-4 w-36 rounded bg-tag-bg" />
            </div>

            <div>
              <div className="h-6 w-16 rounded-full bg-tag-bg" />
              <div className="mt-3 h-8 w-4/5 rounded bg-tag-bg" />
              <div className="mt-2 h-8 w-3/5 rounded bg-tag-bg" />
              <div className="mt-3 h-4 w-28 rounded bg-tag-bg" />
              <div className="mt-5 h-11 w-36 rounded-button bg-tag-bg" />
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <div className="h-7 w-20 rounded-full bg-tag-bg" />
              <div className="flex items-center gap-1.5">
                <div className="h-1.5 w-5 rounded-full bg-tag-bg" />
                <div className="h-1.5 w-1.5 rounded-full bg-tag-bg" />
                <div className="h-1.5 w-1.5 rounded-full bg-tag-bg" />
              </div>
              <div className="flex items-center gap-1.5">
                <div className="h-8 w-8 rounded-full bg-tag-bg" />
                <div className="h-8 w-8 rounded-full bg-tag-bg" />
              </div>
            </div>
          </div>

          <div className="col-span-7 flex items-center justify-end">
            <div className="w-[240px] xl:w-[264px] aspect-[9/16] rounded-card bg-tag-bg shrink-0" />
            <div className="w-[185px] xl:w-[205px] aspect-[9/16] rounded-card bg-tag-bg/70 shrink-0 -ml-14 xl:-ml-6" />
            <div className="w-[185px] xl:w-[205px] aspect-[9/16] rounded-card bg-tag-bg/50 shrink-0 -ml-14 xl:-ml-6" />
          </div>
        </div>
      </div>
    </>
  )
}

interface HeroInteractionHandlers {
  onPointerEnter: (e: React.PointerEvent<HTMLDivElement>) => void
  onPointerLeave: (e: React.PointerEvent<HTMLDivElement>) => void
  onFocus: () => void
  onBlur: (e: React.FocusEvent<HTMLDivElement>) => void
}

interface MobileHeroCarouselProps {
  slides: HeroCarouselSlide[]
  activeIdx: number
  userPaused: boolean
  onTogglePause: () => void
  onStep: (dir: 1 | -1) => void
  onSlideClick: (slide: HeroCarouselSlide) => void
  interactionHandlers: HeroInteractionHandlers
}

function MobileHeroCarousel({
  slides,
  activeIdx,
  userPaused,
  onTogglePause,
  onStep,
  onSlideClick,
  interactionHandlers,
}: MobileHeroCarouselProps) {
  const t = useTranslations('home.hero')
  const touchStartX = useRef(0)
  const containerRef = useRef<HTMLDivElement>(null)
  const total = slides.length

  useWheelStep(containerRef, onStep)

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    const diff = touchStartX.current - e.changedTouches[0].clientX
    if (Math.abs(diff) > 50) {
      onStep(diff > 0 ? 1 : -1)
    }
  }

  return (
    <div
      ref={containerRef}
      className="lg:hidden relative w-full aspect-[9/16] overflow-hidden"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      {...interactionHandlers}
    >
      {/* 카운터 + 일시정지 토글 */}
      <button
        type="button"
        aria-label={userPaused ? t('play') : t('pause')}
        aria-pressed={userPaused}
        onClick={onTogglePause}
        className="absolute top-2 right-2 z-10 flex min-h-[44px] items-center p-1.5 focus-visible:outline-none"
      >
        <span className="flex items-center gap-1.5 bg-black/45 backdrop-blur-sm text-white rounded-full px-3 py-1 text-xs font-semibold tabular-nums ring-primary [button:focus-visible_&]:ring-2">
          {userPaused ? <Play size={12} aria-hidden /> : <Pause size={12} aria-hidden />}
          {activeIdx + 1} / {total}
        </span>
      </button>

      {/* 슬라이드 컨테이너 */}
      <div
        className="flex transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none w-full h-full"
        style={{ transform: `translateX(-${activeIdx * 100}%)` }}
      >
        {slides.map((slide, i) => (
          <button
            type="button"
            key={slide.id ?? i}
            aria-label={slide.title}
            tabIndex={i === activeIdx ? 0 : -1}
            aria-hidden={i !== activeIdx}
            className="flex-none w-full h-full relative overflow-hidden cursor-pointer bg-tag-bg text-left focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-primary"
            onClick={() => onSlideClick(slide)}
          >
            <AppImage
              src={slide.imageUrl}
              alt={slide.title}
              className="object-cover"
              sizes="(max-width: 1023px) 100vw, 390px"
              onError={hideBrokenImage}
            />
            <div
              className="absolute inset-x-0 bottom-0 px-5 pb-5 pt-10 text-white"
              style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.7), transparent)' }}
            >
              {slide.type === 'CALENDAR' && (
                <>
                  <p className="text-xs font-semibold opacity-85 mb-1">
                    {t('calendarEyebrow')}
                  </p>
                  <p className="text-lg font-bold">{slide.title}</p>
                  <p className="text-xs opacity-85 mt-1">{t('calendarCta')}</p>
                </>
              )}
              {slide.type === 'GATHERING' && (
                <>
                  {/* 완료/마감/취소된 게더링 슬라이드엔 모집중 뱃지를 표시하지 않는다. (KAN-211) */}
                  {slide.gatheringStatus === 'OPEN' && (
                    <span className="inline-flex items-center gap-1 bg-primary text-white rounded-full px-2.5 py-0.5 text-[10px] font-bold mb-1.5">
                      <Flame size={12} />
                      {t('openBadge')}
                    </span>
                  )}
                  <p className="text-xl font-bold mb-1">{slide.title}</p>
                  {slide.dateLabel && <p className="text-xs opacity-90">{slide.dateLabel}</p>}
                </>
              )}
              {slide.type === 'STORY' && (
                <>
                  {slide.content && (
                    <p className="text-xs font-semibold opacity-85 mb-1">
                      {slide.content}
                    </p>
                  )}
                  <p className="text-lg font-bold">{slide.title}</p>
                </>
              )}
            </div>
          </button>
        ))}
      </div>

      {/* 좌우 이동 버튼 (데스크탑 전용) */}
      <CarouselArrows
        canPrev={activeIdx > 0}
        canNext={activeIdx < total - 1}
        onPrev={() => onStep(-1)}
        onNext={() => onStep(1)}
        prevLabel={t('previous')}
        nextLabel={t('next')}
      />

      {/* 인디케이터 */}
      <div className="absolute bottom-2 inset-x-0 flex justify-center gap-1.5 z-10">
        {slides.map((_, i) => (
          <div
            key={i}
            style={{
              width: i === activeIdx ? 18 : 6,
              height: 6,
              borderRadius: 9999,
              background: i === activeIdx ? 'var(--color-primary)' : 'rgba(255,255,255,0.6)',
              transition: 'width 0.25s, background-color 0.25s',
              boxShadow: '0 1px 2px rgba(0,0,0,0.2)',
            }}
          />
        ))}
      </div>
    </div>
  )
}

interface DesktopHeroShowcaseProps {
  slides: HeroCarouselSlide[]
  activeIdx: number
  userPaused: boolean
  onTogglePause: () => void
  onStep: (dir: 1 | -1) => void
  onSelectSlide: (idx: number) => void
  onSlideClick: (slide: HeroCarouselSlide) => void
  interactionHandlers: HeroInteractionHandlers
}

function DesktopHeroShowcase({
  slides,
  activeIdx,
  userPaused,
  onTogglePause,
  onStep,
  onSelectSlide,
  onSlideClick,
  interactionHandlers,
}: DesktopHeroShowcaseProps) {
  const t = useTranslations('home.hero')
  const tBrand = useTranslations('desktopBrand')
  const stageRef = useRef<HTMLDivElement>(null)
  const total = slides.length
  const activeSlide = slides[activeIdx]

  useWheelStep(stageRef, onStep)

  const rawKeywords = tBrand.raw('keywords')
  const brandKeywords = Array.isArray(rawKeywords) ? (rawKeywords as string[]) : []

  const stageCount = Math.min(total, MAX_DESKTOP_STAGE_CARDS)
  const stageIndices = Array.from({ length: stageCount }, (_, offset) => (activeIdx + offset) % total)
  const stageLayoutClass =
    stageCount === 1
      ? 'justify-center'
      : stageCount === 2
        ? 'justify-center xl:justify-end gap-4 xl:gap-5'
        : 'justify-end'

  return (
    <div className="hidden lg:block max-w-[1280px] mx-auto px-8 pt-8 pb-4">
      <div
        ref={stageRef}
        className="bg-card rounded-card border border-tag-bg/70 shadow-sm p-8 xl:p-10 grid grid-cols-12 gap-8 xl:gap-10 items-center"
        {...interactionHandlers}
      >
        {/* 좌측: 브랜드 무드 태그 + 활성 슬라이드 카피 + 슬라이드 컨트롤 */}
        <div className="col-span-5 flex flex-col justify-between gap-6 min-h-[420px] xl:min-h-[468px]">
          <div>
            <div className="flex flex-wrap gap-1.5">
              {brandKeywords.map((keyword) => (
                <span
                  key={keyword}
                  className="rounded-full bg-tag-bg px-3 py-1 text-xs font-semibold text-tag-text"
                >
                  {keyword}
                </span>
              ))}
            </div>
            <p className="mt-3 text-sm font-medium leading-relaxed text-tag-text">
              {tBrand('headlineLine1')}
              <br />
              {tBrand('headlineLine2')}
            </p>
          </div>

          <div>
            {activeSlide.type === 'GATHERING' && activeSlide.gatheringStatus === 'OPEN' && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-bold text-white">
                <Flame size={13} aria-hidden />
                {t('openBadge')}
              </span>
            )}
            {activeSlide.type === 'CALENDAR' && (
              <p className="text-xs font-semibold text-primary">
                {t('calendarEyebrow')}
              </p>
            )}
            {activeSlide.type === 'STORY' && activeSlide.content && (
              <p className="text-xs font-semibold text-primary">
                {activeSlide.content}
              </p>
            )}

            <h2 className="text-2xl xl:text-3xl font-bold text-foreground leading-snug mt-2 break-keep">
              {activeSlide.title}
            </h2>

            {activeSlide.type === 'GATHERING' && activeSlide.dateLabel && (
              <p className="text-sm text-tag-text mt-2">
                {activeSlide.dateLabel}
              </p>
            )}

            <button
              type="button"
              onClick={() => onSlideClick(activeSlide)}
              className="mt-5 inline-flex w-fit items-center gap-2 rounded-button bg-primary px-6 py-3 text-sm font-bold text-white hover:opacity-90 transition-opacity cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <span>{activeSlide.type === 'CALENDAR' ? t('viewAllSchedule') : t('viewDetail')}</span>
              <ArrowRight size={16} aria-hidden />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-tag-bg/60">
            <button
              type="button"
              aria-label={userPaused ? t('play') : t('pause')}
              aria-pressed={userPaused}
              onClick={onTogglePause}
              className="inline-flex items-center gap-1.5 rounded-full bg-tag-bg px-3 py-1.5 text-xs font-semibold tabular-nums text-tag-text hover:text-foreground transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {userPaused ? <Play size={12} aria-hidden /> : <Pause size={12} aria-hidden />}
              <span>{activeIdx + 1} / {total}</span>
            </button>

            <div className="flex items-center gap-1.5">
              {slides.map((slide, i) => (
                <button
                  key={slide.id ?? i}
                  type="button"
                  aria-label={t('goToSlide', { number: i + 1 })}
                  aria-current={i === activeIdx ? 'true' : undefined}
                  onClick={() => onSelectSlide(i)}
                  className={`h-1.5 rounded-full transition-all duration-300 motion-reduce:transition-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                    i === activeIdx
                      ? 'w-5 bg-primary'
                      : 'w-1.5 bg-tag-bg hover:bg-tag-text/40'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label={t('previous')}
                disabled={activeIdx === 0}
                onClick={() => onStep(-1)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-tag-bg bg-card text-foreground hover:bg-tag-bg transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <ChevronLeft size={16} aria-hidden />
              </button>
              <button
                type="button"
                aria-label={t('next')}
                disabled={activeIdx >= total - 1}
                onClick={() => onStep(1)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-tag-bg bg-card text-foreground hover:bg-tag-bg transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <ChevronRight size={16} aria-hidden />
              </button>
            </div>
          </div>
        </div>

        {/* 우측: 9:16 세로 포스터 멀티 스테이지 */}
        <div className={`col-span-7 flex items-center ${stageLayoutClass}`}>
          {stageIndices.map((slideIdx, offset) => {
            const slide = slides[slideIdx]
            const isActive = offset === 0
            const zIndexClass = offset === 0 ? 'z-30' : offset === 1 ? 'z-20' : 'z-10'
            const overlapClass = stageCount === 3 && offset > 0 ? '-ml-14 xl:-ml-6' : ''

            return (
              <button
                key={slide.id ?? slideIdx}
                type="button"
                aria-label={isActive ? slide.title : `${slide.title} (${t('goToSlide', { number: slideIdx + 1 })})`}
                aria-current={isActive ? 'true' : undefined}
                onClick={() => {
                  if (isActive) {
                    onSlideClick(slide)
                  } else {
                    onSelectSlide(slideIdx)
                  }
                }}
                className={`relative aspect-[9/16] shrink-0 overflow-hidden rounded-card border border-tag-bg bg-tag-bg shadow-md text-left cursor-pointer focus-visible:z-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${zIndexClass} ${overlapClass} ${
                  isActive
                    ? 'w-[240px] xl:w-[264px] ring-2 ring-primary/30'
                    : 'w-[185px] xl:w-[205px] opacity-80 hover:opacity-100 hover:-translate-y-1 transition-all'
                }`}
              >
                <AppImage
                  src={slide.imageUrl}
                  alt={slide.title}
                  className="object-cover"
                  sizes="(min-width: 1280px) 270px, 240px"
                  priority={slideIdx === 0}
                  onError={hideBrokenImage}
                />
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default function HeroCarousel() {
  const { data: slides, isLoading } = useHeroCarousel()
  const [idx, setIdx] = useState(0)
  // 사용자가 일시정지했거나 hover/focus 중이면 자동 넘김을 멈춘다 (WCAG 2.2.2)
  const [userPaused, setUserPaused] = useState(false)
  const [interacting, setInteracting] = useState(false)
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false,
  )
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const router = useRouter()

  const total = slides?.length ?? 0
  const activeIdx = total > 0 ? Math.min(idx, total - 1) : 0

  const paused = userPaused || interacting || reducedMotion

  const resetTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current)
    if (total === 0 || paused) return
    timerRef.current = setInterval(() => {
      setIdx(prev => (prev + 1) % total)
    }, AUTO_INTERVAL)
  }, [total, paused])

  useEffect(() => {
    resetTimer()
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [resetTimer])

  const step = useCallback((dir: 1 | -1) => {
    setIdx(prev => Math.max(0, Math.min(total - 1, prev + dir)))
    resetTimer()
  }, [total, resetTimer])

  const selectSlide = useCallback((targetIdx: number) => {
    if (total === 0) return
    setIdx(Math.max(0, Math.min(total - 1, targetIdx)))
    resetTimer()
  }, [total, resetTimer])

  const togglePause = useCallback(() => {
    setUserPaused((p) => !p)
  }, [])

  const handleSlideClick = useCallback((slide: HeroCarouselSlide) => {
    if (slide.type === 'CALENDAR') {
      router.push('/gatherings')
    } else if (slide.type === 'GATHERING' && slide.gatheringId) {
      router.push(`/gatherings/${slide.gatheringId}`)
    } else if (slide.type === 'STORY') {
      // STORY 슬라이드는 제목 기준으로 정적 소개 페이지에 매핑한다 (BE 링크 필드 없음). (KAN-254)
      const story = findStoryByTitle(slide.title)
      if (story) router.push(`/story/${story.slug}`)
    }
  }, [router])

  const interactionHandlers: HeroInteractionHandlers = {
    onPointerEnter: (e) => { if (e.pointerType === 'mouse') setInteracting(true) },
    onPointerLeave: (e) => { if (e.pointerType === 'mouse') setInteracting(false) },
    onFocus: () => setInteracting(true),
    onBlur: (e) => {
      if (!e.currentTarget.contains(e.relatedTarget)) setInteracting(false)
    },
  }

  if (isLoading) return <CarouselSkeleton />
  if (!slides || slides.length === 0) return <CarouselSkeleton />

  return (
    <>
      <MobileHeroCarousel
        slides={slides}
        activeIdx={activeIdx}
        userPaused={userPaused}
        onTogglePause={togglePause}
        onStep={step}
        onSlideClick={handleSlideClick}
        interactionHandlers={interactionHandlers}
      />
      <DesktopHeroShowcase
        slides={slides}
        activeIdx={activeIdx}
        userPaused={userPaused}
        onTogglePause={togglePause}
        onStep={step}
        onSelectSlide={selectSlide}
        onSlideClick={handleSlideClick}
        interactionHandlers={interactionHandlers}
      />
    </>
  )
}
