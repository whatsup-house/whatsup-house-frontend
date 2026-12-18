'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import dayjs from 'dayjs'
import { CalendarDays, ChevronLeft, ChevronRight, Clock, Coffee, MapPin, Users } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import AppImage from '@/components/ui/AppImage'
import ApiErrorMessage from '@/components/ui/ApiErrorMessage'
import Badge from '@/components/ui/Badge'
import EmptyState from '@/components/ui/EmptyState'
import { useCalendarDots, useGatherings } from '@/lib/hooks/useGatherings'
import type { CalendarDot } from '@/lib/api/types'
import { formatLocalizedShortDate, formatTime } from '@/lib/utils/date'
import { sessionBadgeStatus, sessionDisplayStatus, toBadgeStatus } from '@/lib/utils/gatheringStatus'

// 달력 점 색상 규칙 (CalendarView.tsx와 동일 기준):
// 모집중(OPEN)이고 오늘 이후인 일정은 초록 점(bg-calendar-dot), 마감/완료/취소/지난 날짜는 회색 점(bg-gray-300).
function dotColorClass(dot: CalendarDot | undefined, today: string): string {
  if (!dot) return 'bg-transparent'
  if (dot.status !== 'OPEN' || dot.date < today) return 'bg-gray-300'
  return 'bg-calendar-dot'
}

// 초기 진입 및 월 이동 시 우측 프리뷰 패널이 빈 화면 대신 가장 적절한 일정을 보여주도록 기본 날짜를 결정한다.
function resolveDefaultDate(
  year: number,
  month: number,
  dots: CalendarDot[],
  today: string,
): string {
  const monthPrefix = `${year}-${String(month).padStart(2, '0')}`
  const todayMonthPrefix = today.slice(0, 7)
  const sortedNonCancelled = [...dots]
    .filter((dot) => dot.status !== 'CANCELLED')
    .sort((a, b) => a.date.localeCompare(b.date))

  if (monthPrefix === todayMonthPrefix) {
    const upcomingDot = sortedNonCancelled.find((dot) => dot.date >= today)
    return upcomingDot?.date ?? today
  }

  if (monthPrefix > todayMonthPrefix) {
    return sortedNonCancelled[0]?.date ?? `${monthPrefix}-01`
  }

  return sortedNonCancelled.at(-1)?.date ?? `${monthPrefix}-01`
}

function PreviewSkeleton() {
  return (
    <div className="flex-1 flex flex-col justify-between gap-4 animate-pulse">
      <div>
        <div className="aspect-video w-full rounded-card bg-tag-bg" />
        <div className="mt-4 h-6 w-2/3 rounded bg-tag-bg" />
        <div className="mt-2.5 flex gap-2">
          <div className="h-5 w-14 rounded-full bg-tag-bg" />
          <div className="h-5 w-16 rounded-full bg-tag-bg" />
        </div>
        <div className="mt-3 flex gap-4">
          <div className="h-4 w-20 rounded bg-tag-bg" />
          <div className="h-4 w-28 rounded bg-tag-bg" />
        </div>
      </div>
      <div className="pt-3 border-t border-tag-bg/60 flex items-center justify-between">
        <div className="h-6 w-20 rounded bg-tag-bg" />
        <div className="h-10 w-28 rounded-button bg-tag-bg" />
      </div>
    </div>
  )
}

export default function HomeCalendarSection() {
  const t = useTranslations('home.calendarSection')
  const tCalendar = useTranslations('gathering.calendar')
  const tCard = useTranslations('gathering.card')
  const locale = useLocale()

  const initialDate = useMemo(() => dayjs(), [])
  const today = initialDate.format('YYYY-MM-DD')
  const todayYear = initialDate.year()
  const todayMonth = initialDate.month() + 1

  const [currentYear, setCurrentYear] = useState(todayYear)
  const [currentMonth, setCurrentMonth] = useState(todayMonth)
  const [manualSelectedDate, setManualSelectedDate] = useState<string | null>(null)
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null)

  const { data: calendarDots = [], isLoading: isDotsLoading } = useCalendarDots(currentYear, currentMonth)

  const selectedDate = useMemo(
    () => manualSelectedDate ?? resolveDefaultDate(currentYear, currentMonth, calendarDots, today),
    [manualSelectedDate, currentYear, currentMonth, calendarDots, today],
  )

  const {
    data: sessions = [],
    isLoading: isGatheringsLoading,
    isError: isGatheringsError,
    refetch,
  } = useGatherings(selectedDate)

  const activeEntry = useMemo(() => {
    if (sessions.length === 0) return null
    if (selectedSessionId) {
      const matched = sessions.find((entry) => entry.session.id === selectedSessionId)
      if (matched) return matched
    }
    return sessions.find((entry) => sessionBadgeStatus(entry.session) === 'OPEN') ?? sessions[0]
  }, [sessions, selectedSessionId])

  const dayLabels = tCalendar.raw('dayLabels') as string[]
  const firstDay = dayjs(`${currentYear}-${String(currentMonth).padStart(2, '0')}-01`)
  const startDayOfWeek = firstDay.day()
  const daysInMonth = firstDay.daysInMonth()

  const cells: (number | null)[] = [
    ...Array(startDayOfWeek).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]
  while (cells.length % 7 !== 0) cells.push(null)

  const dotByDate = useMemo(() => {
    const map = new Map<string, CalendarDot>()
    for (const dot of calendarDots) {
      map.set(dot.date, dot)
    }
    return map
  }, [calendarDots])

  const handlePrevMonth = () => {
    const d = firstDay.subtract(1, 'month')
    setCurrentYear(d.year())
    setCurrentMonth(d.month() + 1)
    setManualSelectedDate(null)
    setSelectedSessionId(null)
  }

  const handleNextMonth = () => {
    const d = firstDay.add(1, 'month')
    setCurrentYear(d.year())
    setCurrentMonth(d.month() + 1)
    setManualSelectedDate(null)
    setSelectedSessionId(null)
  }

  const handleSelectDate = (dateStr: string) => {
    setManualSelectedDate(dateStr)
    setSelectedSessionId(null)
  }

  const handleGoToday = () => {
    setCurrentYear(todayYear)
    setCurrentMonth(todayMonth)
    setManualSelectedDate(today)
    setSelectedSessionId(null)
  }

  const isViewingToday = currentYear === todayYear && currentMonth === todayMonth && selectedDate === today
  const isPreviewLoading = isDotsLoading || isGatheringsLoading
  const formattedSelectedDate = formatLocalizedShortDate(selectedDate, locale)

  const activeGathering = activeEntry?.gathering
  const activeSession = activeEntry?.session
  const activeBadgeStatus = activeSession ? toBadgeStatus(sessionDisplayStatus(activeSession)) : null
  const activeTags = activeGathering?.tags?.filter(Boolean) ?? []
  const activePrice = activeSession
    ? (activeSession.price ?? activeGathering?.basePrice ?? 0)
    : 0
  const activeTime = activeSession ? formatTime(activeSession.startTime) : ''
  const activeLocation = activeGathering && activeSession
    ? (activeGathering.gatheringType === 'RANDOM_TABLE' ? tCard('diningRegions') : activeSession.location?.name)
    : null
  const thumbnailPosition = activeGathering?.gatheringType === 'RANDOM_TABLE' ? 'center 32%' : undefined

  return (
    <section className="hidden lg:block max-w-[1280px] mx-auto px-8 pt-8 pb-4">
      {/* 상단 섹션 헤더 */}
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <div className="w-1 h-6 rounded-full bg-primary shrink-0" />
            <h2 className="text-xl font-bold text-foreground">{t('title')}</h2>
          </div>
          <p className="mt-1 pl-3.5 text-sm text-tag-text">{t('subtitle')}</p>
        </div>

        <Link
          href="/gatherings"
          className="shrink-0 rounded-full bg-card border border-tag-bg px-4 py-2 text-xs font-semibold text-tag-text hover:border-primary hover:text-primary transition-colors"
        >
          {t('viewAll')}
        </Link>
      </div>

      {/* 본문 2컬럼 그리드 */}
      <div className="mt-5 grid grid-cols-12 gap-6 items-stretch">
        {/* 좌측 컬럼: 월간 캘린더 카드 */}
        <div className="col-span-6 bg-card rounded-card border border-tag-bg/60 p-6 shadow-sm flex flex-col justify-between">
          <div>
            {/* 월 헤더 */}
            <div className="flex items-center justify-between mb-5">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="w-10 h-10 rounded-full border border-tag-bg/70 flex items-center justify-center text-tag-text hover:border-primary hover:text-primary transition-colors"
                aria-label={tCalendar('previousMonth')}
              >
                <ChevronLeft size={18} />
              </button>
              <span className="text-base font-bold text-foreground">
                {tCalendar('monthTitle', { year: currentYear, month: currentMonth })}
              </span>
              <button
                type="button"
                onClick={handleNextMonth}
                className="w-10 h-10 rounded-full border border-tag-bg/70 flex items-center justify-center text-tag-text hover:border-primary hover:text-primary transition-colors"
                aria-label={tCalendar('nextMonth')}
              >
                <ChevronRight size={18} />
              </button>
            </div>

            {/* 요일 헤더 */}
            <div className="grid grid-cols-7 mb-2">
              {dayLabels.map((label, idx) => (
                <div
                  key={`${label}-${idx}`}
                  className={`text-center text-xs font-semibold py-1.5 ${idx === 0 ? 'text-primary' : 'text-tag-text'}`}
                >
                  {label}
                </div>
              ))}
            </div>

            {/* 날짜 그리드 */}
            <div className="grid grid-cols-7 gap-y-1">
              {cells.map((day, idx) => {
                if (!day) return <div key={`empty-${idx}`} className="min-h-[52px]" />

                const dateStr = `${currentYear}-${String(currentMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`
                const isSelected = dateStr === selectedDate
                const isToday = dateStr === today
                const dot = dotByDate.get(dateStr)
                const isSunday = idx % 7 === 0

                return (
                  <button
                    key={dateStr}
                    type="button"
                    onClick={() => handleSelectDate(dateStr)}
                    aria-pressed={isSelected}
                    aria-current={isToday ? 'date' : undefined}
                    aria-label={formatLocalizedShortDate(dateStr, locale)}
                    className="flex flex-col items-center justify-center py-1.5 gap-1 min-h-[52px] rounded-xl hover:bg-tag-bg/40 transition-colors"
                  >
                    <span
                      className={`w-9 h-9 flex items-center justify-center rounded-full text-sm transition-colors
                        ${isSelected ? 'bg-primary text-white font-semibold' : ''}
                        ${!isSelected && isToday ? 'ring-1 ring-primary/40 text-primary font-semibold' : ''}
                        ${!isSelected && !isToday && isSunday ? 'text-primary' : ''}
                        ${!isSelected && !isToday && !isSunday ? 'text-foreground' : ''}
                      `}
                    >
                      {day}
                    </span>
                    <span className={`w-1.5 h-1.5 rounded-full ${dotColorClass(dot, today)}`} />
                  </button>
                )
              })}
            </div>
          </div>

          {/* 캘린더 하단 범례 및 오늘 이동 */}
          <div className="mt-5 pt-4 border-t border-tag-bg/60 flex flex-wrap items-center justify-between gap-3 text-xs text-tag-text">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-calendar-dot" />
                <span>{t('legendOpen')}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-gray-300" />
                <span>{t('legendClosed')}</span>
              </span>
            </div>

            <button
              type="button"
              onClick={handleGoToday}
              disabled={isViewingToday}
              className="rounded-full border border-tag-bg px-3 py-1 text-xs font-semibold text-tag-text hover:border-primary hover:text-primary disabled:opacity-40 disabled:hover:border-tag-bg disabled:hover:text-tag-text transition-colors"
            >
              {t('todayButton')}
            </button>
          </div>
        </div>

        {/* 우측 컬럼: 선택 날짜 게더링 회차 프리뷰 패널 */}
        <div className="col-span-6 bg-card rounded-card border border-tag-bg/60 p-6 shadow-sm flex flex-col">
          {/* 선택 날짜 상단 바 */}
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-tag-bg/60">
            <div className="flex items-center gap-2 text-foreground min-w-0">
              <CalendarDays size={18} className="text-primary shrink-0" />
              <span className="text-base font-bold">
                {t('selectedDateTitle', { date: formattedSelectedDate })}
              </span>
            </div>

            {!isPreviewLoading && !isGatheringsError && (
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold shrink-0 ${
                  sessions.length > 0 ? 'bg-primary-light text-primary' : 'bg-tag-bg text-tag-text'
                }`}
              >
                {t('sessionCount', { count: sessions.length })}
              </span>
            )}
          </div>

          {/* 같은 날 회차가 2건 이상일 때 회차 전환 탭 */}
          {!isPreviewLoading && !isGatheringsError && sessions.length >= 2 && activeSession && (
            <div
              role="tablist"
              aria-label={t('sessionTabsLabel')}
              className="mt-4 flex flex-wrap gap-2"
            >
              {sessions.map((entry) => {
                const isActive = entry.session.id === activeSession.id
                const entryTime = formatTime(entry.session.startTime)
                const entryStatus = sessionBadgeStatus(entry.session)
                return (
                  <button
                    key={entry.session.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedSessionId(entry.session.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors max-w-[230px] ${
                      isActive
                        ? 'border-primary bg-primary-light text-primary font-semibold'
                        : 'border-tag-bg bg-background/60 text-tag-text hover:border-primary/50 hover:text-foreground'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        entryStatus === 'OPEN' ? 'bg-calendar-dot' : 'bg-gray-300'
                      }`}
                    />
                    {entryTime && <span className="shrink-0 tabular-nums">{entryTime}</span>}
                    <span className="truncate">{entry.gathering.title}</span>
                  </button>
                )
              })}
            </div>
          )}

          {/* 패널 본문 */}
          <div className="mt-4 flex-1 flex flex-col">
            {isPreviewLoading && <PreviewSkeleton />}

            {!isPreviewLoading && isGatheringsError && (
              <div className="flex-1 flex items-center justify-center">
                <ApiErrorMessage onRetry={refetch} />
              </div>
            )}

            {!isPreviewLoading && !isGatheringsError && sessions.length === 0 && (
              <div className="flex-1 flex flex-col items-center justify-center py-2">
                <EmptyState
                  icon={Coffee}
                  illustration="/NoGathering.png"
                  title={t('emptyTitle')}
                  description={t('emptyDescription')}
                />
                <p className="text-sm text-tag-text text-center">{t('emptyDescription')}</p>
                <Link
                  href="/gatherings?view=card"
                  className="mt-4 inline-flex items-center justify-center rounded-button border border-tag-bg bg-card px-5 py-2.5 text-sm font-semibold text-foreground hover:border-primary hover:text-primary transition-colors"
                >
                  {t('browseGatherings')}
                </Link>
              </div>
            )}

            {!isPreviewLoading && !isGatheringsError && activeGathering && activeSession && activeBadgeStatus && (
              <div className="flex-1 flex flex-col justify-between gap-4">
                <div>
                  {/* 16:9 썸네일 */}
                  <Link
                    href={`/gatherings/${activeGathering.id}?session=${activeSession.id}`}
                    className="group relative aspect-video w-full rounded-card overflow-hidden bg-tag-bg block"
                  >
                    {activeGathering.thumbnailUrl ? (
                      <AppImage
                        src={activeGathering.thumbnailUrl}
                        alt={activeGathering.title}
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        style={thumbnailPosition ? { objectPosition: thumbnailPosition } : undefined}
                        sizes="(min-width: 1280px) 560px, 45vw"
                      />
                    ) : (
                      <div className="w-full h-full bg-tag-bg" />
                    )}
                    {activeBadgeStatus !== 'OPEN' && (
                      <div className="absolute inset-0 bg-black/40" />
                    )}
                    <div className="absolute top-3 right-3">
                      <Badge variant={activeBadgeStatus} />
                    </div>
                  </Link>

                  {/* 게더링 상세 정보 */}
                  <div className="mt-4">
                    <h3 className="text-lg font-bold text-foreground leading-snug line-clamp-2">
                      {activeGathering.title}
                    </h3>

                    {activeTags.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {activeTags.map((tag) => (
                          <span
                            key={tag}
                            className="bg-tag-bg text-tag-text rounded-full px-2.5 py-0.5 text-xs"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-tag-text">
                      {activeTime && (
                        <span className="inline-flex items-center gap-1.5">
                          <Clock size={14} className="shrink-0" />
                          <span>{activeTime}</span>
                        </span>
                      )}
                      {activeLocation && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin size={14} className="shrink-0" />
                          <span>{activeLocation}</span>
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1.5">
                        <Users size={14} className="shrink-0" />
                        <span>{tCard('capacity', { count: activeSession.maxAttendees })}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* 하단 참가비 및 자세히 보기 링크 */}
                <div className="pt-3 border-t border-tag-bg/60 flex items-center justify-between gap-4">
                  <span className="text-lg font-bold text-foreground">
                    {tCard('price', { price: activePrice.toLocaleString(locale) })}
                  </span>
                  <Link
                    href={`/gatherings/${activeGathering.id}?session=${activeSession.id}`}
                    className="inline-flex items-center justify-center rounded-button bg-primary px-5 py-2.5 text-sm font-bold text-white hover:opacity-90 transition-opacity shrink-0"
                  >
                    {t('viewDetail')}
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
