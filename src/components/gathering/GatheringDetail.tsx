'use client'

import { useEffect, useRef, useState } from 'react'
import { Share2, CreditCard, AlertTriangle, ChevronDown, ChevronLeft, ChevronRight, X, MapPin, CalendarDays } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { Card, Badge, Button } from '@/components/ui'
import AppImage from '@/components/ui/AppImage'
import GatheringReviewSection from './GatheringReviewSection'
import MapLinkButton from './MapLinkButton'
import TicketPassSection from './TicketPassSection'
import type { GatheringDetail as GatheringDetailType, GatheringSession } from '@/lib/api/types'
import { formatLocalizedShortDate, formatTimeRange } from '@/lib/utils/date'
import { displayDeadline, isSessionApplicable, toBadgeStatus } from '@/lib/utils/gatheringStatus'
import { getKakaoMapUrl, getNaverMapUrl } from '@/lib/utils/mapUrl'
import { useDiningRegions } from '@/lib/hooks/useApplications'

const SWIPE_THRESHOLD = 50

interface GatheringApplyButtonProps {
  canApply: boolean
  hasOtherApplicable: boolean
  hasUpcomingSessions: boolean
  onApply: () => void
  onShowOtherDates?: () => void
  size?: 'default' | 'lg'
  className?: string
}

export function GatheringApplyButton({
  canApply,
  hasOtherApplicable,
  hasUpcomingSessions,
  onApply,
  onShowOtherDates,
  size = 'default',
  className,
}: GatheringApplyButtonProps) {
  const t = useTranslations('gathering.detail')

  if (canApply) {
    return (
      <Button variant="primary" size={size} className={className} onClick={onApply}>
        {t('apply')}
      </Button>
    )
  }

  if (hasOtherApplicable) {
    return (
      <Button variant="outlined" size={size} className={className} onClick={onShowOtherDates}>
        {t('selectOtherDate')}
      </Button>
    )
  }

  return (
    <Button variant="secondary" size={size} className={className} disabled>
      {hasUpcomingSessions ? t('closed') : t('noSchedule')}
    </Button>
  )
}

interface GatheringDetailProps {
  gathering: GatheringDetailType
  // 보고 있는 회차 (지났거나 마감됐어도 보여준다, KAN-370). 예정 회차가 없으면 null
  session: GatheringSession | null
  price: number
  // 고를 수 있는 다른 회차가 있을 때만 준다 -> 카드에 '다른 날짜' 버튼 (KAN-386)
  onShowOtherDates?: () => void
  // 신청 가능 여부 및 액션 (모바일 하단 바와 데스크탑 우측 패널이 동일 분기를 공유한다)
  canApply: boolean
  hasOtherApplicable: boolean
  hasUpcomingSessions: boolean
  onApply: () => void
}

export default function GatheringDetail({
  gathering,
  session,
  price,
  onShowOtherDates,
  canApply,
  hasOtherApplicable,
  hasUpcomingSessions,
  onApply,
}: GatheringDetailProps) {
  const t = useTranslations('gathering.detail')
  const tCommon = useTranslations('common')
  const locale = useLocale()
  const { title, thumbnailUrl, imageUrls, description, howToRun, gatheringType, tags } = gathering
  const tagList = tags?.filter(Boolean) ?? []

  // 썸네일 + 상세 사진. imageUrls는 BE 배포 전엔 없을 수 있다. (KAN-372)
  const photos = [thumbnailUrl, ...(imageUrls ?? [])].filter((url): url is string => !!url)
  const [photoIndex, setPhotoIndex] = useState(0)
  // 재조회로 사진 수가 줄어도 범위를 벗어나지 않게
  const activeIndex = photoIndex < photos.length ? photoIndex : 0
  const activePhoto = photos[activeIndex]
  // 로드 실패한 사진은 그리지 않아 배경색이 보이게 한다
  const [brokenPhotos, setBrokenPhotos] = useState<string[]>([])
  const markBroken = (url: string) => setBrokenPhotos((prev) => (prev.includes(url) ? prev : [...prev, url]))
  // 전체 화면 뷰어는 슬라이더와 같은 photoIndex를 쓴다 → 누른 사진부터 열리고, 닫으면 마지막에 본 사진이 남는다
  const [isViewerOpen, setIsViewerOpen] = useState(false)
  const touchStartX = useRef(0)
  const [shareToast, setShareToast] = useState(false)

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
    } catch {
      const el = document.createElement('input')
      el.value = window.location.href
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
    }
    setShareToast(true)
    setTimeout(() => setShareToast(false), 2500)
  }

  const photoCount = photos.length
  const handlePrevPhoto = () => setPhotoIndex((i) => (i - 1 + photoCount) % photoCount)
  const handleNextPhoto = () => setPhotoIndex((i) => (i + 1) % photoCount)

  // 슬라이더·뷰어 공용 좌우 스와이프
  const swipeHandlers = {
    onTouchStart: (e: React.TouchEvent) => { touchStartX.current = e.touches[0].clientX },
    onTouchEnd: (e: React.TouchEvent) => {
      const diff = touchStartX.current - e.changedTouches[0].clientX
      if (photoCount < 2 || Math.abs(diff) < SWIPE_THRESHOLD) return
      if (diff > 0) handleNextPhoto()
      else handlePrevPhoto()
    },
  }

  // 뷰어 열린 동안: ESC 닫기, 좌우 방향키 넘김, body 스크롤 잠금(닫으면 복원)
  useEffect(() => {
    if (!isViewerOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsViewerOpen(false)
      else if (photoCount > 1 && e.key === 'ArrowLeft') setPhotoIndex((i) => (i - 1 + photoCount) % photoCount)
      else if (photoCount > 1 && e.key === 'ArrowRight') setPhotoIndex((i) => (i + 1) % photoCount)
    }
    document.addEventListener('keydown', handleKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [isViewerOpen, photoCount])

  const isRandomTable = gatheringType === 'RANDOM_TABLE'
  const { data: diningRegions } = useDiningRegions()
  const [isRegionsOpen, setIsRegionsOpen] = useState(false)
  const isFreeGathering = price === 0
  const isApplicable = !!session && isSessionApplicable(session)
  const deadline = isApplicable && session.applyDeadlineAt
    ? t('applyDeadline', {
      date: `${formatLocalizedShortDate(displayDeadline(session.applyDeadlineAt).format('YYYY-MM-DD'), locale)} ${displayDeadline(session.applyDeadlineAt).format('HH:mm')}`,
    })
    : null

  return (
    <>
    <div className="bg-card lg:bg-transparent lg:max-w-[1200px] lg:mx-auto lg:px-8 lg:py-8 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:grid-rows-[auto_1fr] lg:gap-x-8 lg:items-start">
      {/* 좌측 상단: 사진 갤러리 및 데스크탑 썸네일 스트립 */}
      <div className="lg:col-start-1 lg:row-start-1 min-w-0">
        {/* 이미지 슬라이더 */}
        <div
          className="relative w-full aspect-[390/260] bg-tag-bg overflow-hidden lg:rounded-card lg:border lg:border-tag-bg/60 lg:shadow-sm"
          {...swipeHandlers}
        >
          {activePhoto ? (
            <button
              type="button"
              onClick={() => setIsViewerOpen(true)}
              className="absolute inset-0 cursor-pointer"
              aria-label={t('photoLabel', { index: activeIndex + 1 })}
            >
              {!brokenPhotos.includes(activePhoto) && (
                <AppImage
                  key={activePhoto}
                  src={activePhoto}
                  alt={`${title} ${activeIndex + 1}`}
                  className="object-cover"
                  sizes="(min-width: 1200px) 730px, (min-width: 1024px) 60vw, 100vw"
                  onError={() => markBroken(activePhoto)}
                />
              )}
            </button>
          ) : (
            <div className="w-full h-full bg-gradient-to-b from-tag-bg to-background" />
          )}

          {/* 모바일 헤더 오버레이 (데스크탑은 우측 패널 상단에 공유 버튼 배치) */}
          <div className="absolute top-0 left-0 right-0 flex items-center justify-end px-4 py-3 pointer-events-none lg:hidden">
            <button
              type="button"
              onClick={handleShare}
              className="pointer-events-auto w-10 h-10 flex items-center justify-center rounded-full bg-black/30 backdrop-blur-sm min-h-[44px] min-w-[44px]"
              aria-label={t('share')}
            >
              <Share2 size={18} className="text-white" />
            </button>
          </div>

          {/* 슬라이더 화살표 (2장 이상) */}
          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrevPhoto}
                className="absolute left-2 lg:left-3 top-1/2 -translate-y-1/2 w-8 h-8 lg:w-10 lg:h-10 flex items-center justify-center rounded-full bg-black/30 hover:bg-black/50 backdrop-blur-sm transition-colors cursor-pointer"
                aria-label={t('previousPhoto')}
              >
                <ChevronLeft size={18} className="text-white" />
              </button>
              <button
                type="button"
                onClick={handleNextPhoto}
                className="absolute right-2 lg:right-3 top-1/2 -translate-y-1/2 w-8 h-8 lg:w-10 lg:h-10 flex items-center justify-center rounded-full bg-black/30 hover:bg-black/50 backdrop-blur-sm transition-colors cursor-pointer"
                aria-label={t('nextPhoto')}
              >
                <ChevronRight size={18} className="text-white" />
              </button>
            </>
          )}

          {/* 모바일 하단 영역: 뱃지 + 도트 인디케이터 (데스크탑은 썸네일 스트립 사용) */}
          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between pointer-events-none lg:hidden">
            <span className="bg-primary text-white text-xs font-medium px-3 py-1.5 rounded-full">
              {t('hostedBy')}
            </span>
            {photos.length > 1 && (
              <div className="pointer-events-auto flex items-center gap-1.5 mr-1">
                {photos.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setPhotoIndex(i)}
                    className={`w-1.5 h-1.5 rounded-full transition-all ${i === activeIndex ? 'bg-white' : 'bg-white/40'}`}
                    aria-label={t('photoLabel', { index: i + 1 })}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 데스크탑 썸네일 스트립 (2장 이상) */}
        {photos.length > 1 && (
          <div className="hidden lg:flex gap-2.5 mt-3 overflow-x-auto px-0.5 pt-0.5 pb-1">
            {photos.map((photo, i) => {
              const isActive = i === activeIndex
              return (
                <button
                  key={`${photo}-${i}`}
                  type="button"
                  onClick={() => setPhotoIndex(i)}
                  aria-label={t('photoLabel', { index: i + 1 })}
                  aria-pressed={isActive}
                  className={`relative w-24 h-16 shrink-0 rounded-lg overflow-hidden bg-tag-bg transition-all cursor-pointer ${
                    isActive ? 'ring-2 ring-primary' : 'opacity-65 hover:opacity-100'
                  }`}
                >
                  {!brokenPhotos.includes(photo) && (
                    <AppImage
                      src={photo}
                      alt={`${title} ${i + 1}`}
                      className="object-cover"
                      sizes="96px"
                      onError={() => markBroken(photo)}
                    />
                  )}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* 우측 스티키 신청 패널 (모바일에서는 사진 아래 본문 상단 영역으로 자연스럽게 배치) */}
      <aside className="px-4 pt-5 lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:sticky lg:top-24 lg:rounded-card lg:bg-card lg:p-6 lg:border lg:border-tag-bg/60 lg:shadow-sm lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto">
        {/* 데스크탑 상단 행: 호스트 배지 + 공유 버튼 */}
        <div className="hidden lg:flex items-center justify-between gap-2">
          <span className="bg-primary-light text-primary text-xs font-semibold px-3 py-1 rounded-full whitespace-nowrap">
            {t('hostedBy')}
          </span>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-tag-bg px-3 py-1.5 text-xs font-medium text-tag-text whitespace-nowrap hover:border-foreground/30 hover:text-foreground transition-colors cursor-pointer"
            aria-label={t('share')}
          >
            <Share2 size={14} />
            <span>{t('share')}</span>
          </button>
        </div>

        {/* 제목 (모바일과 데스크탑에서 단일 h1 유지) */}
        <h1 className="text-xl font-bold text-foreground leading-tight mb-5 lg:mb-0 lg:text-2xl lg:leading-snug lg:mt-3 break-keep">
          {title}
        </h1>

        {/* 데스크탑 해시태그 */}
        {tagList.length > 0 && (
          <div className="hidden lg:flex flex-wrap gap-1.5 mt-3">
            {tagList.map((tag, index) => (
              <span
                key={`${tag}-${index}`}
                className="rounded-full bg-tag-bg px-2.5 py-1 text-xs font-medium text-tag-text"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* 일정 요약 - 보고 있는 회차 1개 요약. 다른 회차는 달력 바텀시트에서 고른다 (KAN-386) */}
        <div className="mb-6 lg:mt-5 lg:mb-4">
          <div className="flex items-center gap-2 mb-3 lg:hidden">
            <div className="w-1 h-5 bg-primary rounded-full" />
            <h2 className="text-base font-bold text-foreground">{t('scheduleTitle')}</h2>
          </div>
          {session ? (
            <Card className="border border-tag-bg/50 overflow-hidden lg:shadow-none lg:bg-background/50">
              <div className="p-4">
                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                  <p className="text-sm font-semibold text-foreground">
                    {formatLocalizedShortDate(session.eventDate, locale)} {formatTimeRange(session.startTime, session.endTime)}
                  </p>
                  {isApplicable ? (
                    // 우연한 식탁은 테이블로 나눠 앉아 잔여석이 의미 없다
                    !isRandomTable && <span className="shrink-0 text-xs font-medium text-primary">
                      {t('remainingSeats', { count: session.maxAttendees - session.confirmedCount })}
                    </span>
                  ) : (
                    // 모집중이어도 신청 마감이 지났거나 정원이 찼으면 마감
                    <Badge variant={session.status === 'OPEN' ? 'CLOSED' : toBadgeStatus(session.status)} />
                  )}
                </div>
                {deadline && <p className="mt-1 text-xs text-tag-text">{deadline}</p>}
                {/* 우연한 식탁은 모든 회차가 서울 4개 지역에서 열린다 - 예전 회차에 남은 장소 대신 지역 안내 (KAN-433) */}
                {isRandomTable && (
                  <div className="mt-3">
                    <button
                      type="button"
                      aria-expanded={isRegionsOpen}
                      aria-controls="dining-region-list"
                      onClick={() => setIsRegionsOpen((open) => !open)}
                      className="flex w-full items-center gap-3 text-left cursor-pointer"
                    >
                      <MapPin size={18} className="text-tag-text shrink-0" />
                      <span className="flex-1 text-sm text-foreground">{t('diningRegions')}</span>
                      <ChevronDown size={16} className={`text-tag-text transition-transform duration-200 motion-reduce:transition-none ${isRegionsOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {/* 높이 0 -> 내용 높이로 펼친다 (grid-rows 0fr / 1fr) */}
                    <div
                      id="dining-region-list"
                      className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${isRegionsOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
                    >
                      <ul className="overflow-hidden pl-[30px] text-sm text-foreground" aria-hidden={!isRegionsOpen}>
                        {diningRegions?.map((region, index) => (
                          <li key={region} className={`list-disc ml-4 ${index === 0 ? 'pt-2' : 'pt-1'}`}>{region}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
                {session.location && !isRandomTable && (
                  <div className="mt-3 flex items-start gap-3">
                    <MapPin size={18} className="text-tag-text mt-0.5 shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-foreground">{session.location.name}</p>
                      {session.location.address && (
                        <p className="text-xs text-tag-text mt-0.5 break-keep">{session.location.address}</p>
                      )}
                      <div className="flex flex-wrap items-center gap-2 mt-2.5">
                        <MapLinkButton provider="naver" href={getNaverMapUrl(session.location, session.location.address)} />
                        <MapLinkButton provider="kakao" href={getKakaoMapUrl(session.location, session.location.address)} />
                      </div>
                    </div>
                  </div>
                )}
              </div>
              {onShowOtherDates && (
                <button
                  type="button"
                  onClick={onShowOtherDates}
                  className="flex w-full min-h-[44px] items-center justify-center gap-1.5 border-t border-tag-bg/50 text-sm font-medium text-tag-text active:bg-tag-bg lg:hover:bg-tag-bg/50 transition-colors cursor-pointer"
                >
                  <CalendarDays size={16} />
                  {t('otherDate')}
                  <ChevronRight size={16} />
                </button>
              )}
            </Card>
          ) : (
            <p className="rounded-card border border-dashed border-tag-bg py-6 text-center text-sm text-tag-text">
              {t('noSchedule')}
            </p>
          )}
        </div>

        {/* 참가비 / 우연한 식탁 이용권 안내 */}
        <Card className="p-4 mb-6 border border-tag-bg/50 lg:shadow-none lg:bg-background/50 lg:mb-5">
          <div className="flex flex-col gap-3.5">
            <div className="flex items-start gap-3">
              <CreditCard size={18} className="text-tag-text mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-tag-text mb-0.5">{isRandomTable && !isFreeGathering ? '필요 이용권' : t('priceLabel')}</p>
                <p className="text-lg font-bold text-foreground">
                  {isRandomTable && !isFreeGathering ? (
                    <>
                      1회 <span className="text-xs font-normal text-tag-text">({price.toLocaleString(locale)}원 상당)</span>
                    </>
                  ) : isFreeGathering ? (
                    '무료'
                  ) : (
                    <>
                      {t('price', { price: price.toLocaleString(locale) })} <span className="text-xs font-normal text-tag-text">{t('onsitePayment')}</span>
                    </>
                  )}
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* 우연한 식탁 이용권 선결제 (KAN-260) */}
        {/* 구매 화면의 '돌아가기'가 이 상세로 돌아오게 한다 (KAN-419) */}
        {isRandomTable && !isFreeGathering && (
          <TicketPassSection returnUrl={`/gatherings/${gathering.id}${session ? `?session=${session.id}` : ''}`} />
        )}

        {/* 데스크탑 메인 신청 CTA 버튼 */}
        <div className="hidden lg:block">
          <GatheringApplyButton
            canApply={canApply}
            hasOtherApplicable={hasOtherApplicable}
            hasUpcomingSessions={hasUpcomingSessions}
            onApply={onApply}
            onShowOtherDates={onShowOtherDates}
            size="lg"
            className="w-full cursor-pointer"
          />
        </div>
      </aside>

      {/* 좌측 하단: 상세 본문 카드 */}
      <div className="px-4 pb-4 lg:col-start-1 lg:row-start-2 lg:mt-6 lg:rounded-card lg:bg-card lg:p-8 lg:border lg:border-tag-bg/60 lg:shadow-sm min-w-0">
        {/* 게더링 설명 */}
        <div className="mb-6 lg:mb-8">
          <div className="flex items-center gap-2 mb-3 lg:mb-4">
            <div className="w-1 h-5 bg-primary rounded-full" />
            <h2 className="text-base lg:text-lg font-bold text-foreground">{t('descriptionTitle')}</h2>
          </div>
          <p className="text-sm lg:text-[15px] text-tag-text leading-relaxed lg:leading-7 whitespace-pre-line">{description}</p>
        </div>

        {/* 진행방식 */}
        {howToRun && howToRun.length > 0 && (
          <div className="mb-6 lg:mb-8">
            <div className="flex items-center gap-2 mb-3 lg:mb-4">
              <div className="w-1 h-5 bg-primary rounded-full" />
              <h2 className="text-base lg:text-lg font-bold text-foreground">{t('howToRunTitle')}</h2>
            </div>
            <div className="flex flex-col gap-4">
              {howToRun.map((step, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-primary-light text-primary text-sm font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {index + 1}
                  </div>
                  <p className="text-sm lg:text-[15px] text-tag-text leading-relaxed lg:leading-7 pt-1 lg:pt-0.5">{step}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 주의사항 */}
        <div className="mb-6 lg:mb-8">
          <Card className="p-4 lg:p-5 bg-[#FFF8F0] border border-[#FFE0B2] lg:shadow-none">
            <div className="flex items-start gap-2.5">
              <AlertTriangle size={18} className="text-[#E65100] mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-bold text-foreground mb-2">{t('cautionTitle')}</p>
                <ul className="text-sm text-tag-text space-y-1.5">
                  <li>{t('caution2')}</li>
                  <li>{t('caution3')}</li>
                </ul>
              </div>
            </div>
          </Card>
        </div>

        {/* 후기 섹션 */}
        <div className="mb-2 lg:mb-0">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-1 h-5 bg-primary rounded-full" />
              <h2 className="text-base lg:text-lg font-bold text-foreground">{t('reviewsTitle')}</h2>
            </div>
          </div>
          <GatheringReviewSection gatheringId={gathering.id} sessionIds={gathering.sessions.map((s) => s.id)} />
        </div>
      </div>
    </div>

    {/* 전체 화면 사진 뷰어 — 채팅 이미지 뷰어와 같은 모양 (KAN-372) */}
    {isViewerOpen && activePhoto && (
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/90"
        onClick={() => setIsViewerOpen(false)}
        {...swipeHandlers}
      >
        <div className="relative h-full w-full">
          {!brokenPhotos.includes(activePhoto) && (
            <AppImage key={activePhoto} src={activePhoto} alt={`${title} ${activeIndex + 1}`} className="object-contain" sizes="100vw" onError={() => markBroken(activePhoto)} />
          )}
        </div>
        <span className="absolute left-1/2 top-5 -translate-x-1/2 text-sm text-white tabular-nums">
          {activeIndex + 1} / {photoCount}
        </span>
        <button
          type="button"
          onClick={() => setIsViewerOpen(false)}
          className="absolute right-3 top-3 lg:right-6 lg:top-5 flex h-10 w-10 items-center justify-center text-white transition-transform duration-150 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          aria-label={tCommon('close')}
        >
          <X size={24} />
        </button>
        {photoCount > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); handlePrevPhoto() }}
              className="absolute left-2 lg:left-6 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-full bg-black/30 text-white"
              aria-label={t('previousPhoto')}
            >
              <ChevronLeft size={24} />
            </button>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); handleNextPhoto() }}
              className="absolute right-2 lg:right-6 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-full bg-black/30 text-white"
              aria-label={t('nextPhoto')}
            >
              <ChevronRight size={24} />
            </button>
          </>
        )}
      </div>
    )}

    {shareToast && (
      <div className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-foreground/90 text-white text-sm px-4 py-2.5 rounded-full shadow-lg z-50 whitespace-nowrap pointer-events-none">
        {t('linkCopied')}
      </div>
    )}
    </>
  )
}
