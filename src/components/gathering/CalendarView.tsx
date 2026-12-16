'use client'

import dayjs from 'dayjs'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useTranslations } from 'next-intl'
import type { CalendarDot } from '@/lib/api/types'

// 달력 점 색상 분기 (KAN-164, KAN-306)
// 신청 가능한 모집중만 초록(calendar-dot). 마감(신청 마감 지남 포함)·취소·지난 날짜는 회색.
// 상태는 deriveCalendarDots 가 카드 배지와 같은 기준(sessionDisplayStatus)으로 정한다.
function dotColorClass(dot: CalendarDot | undefined, today: string, isSelected: boolean): string {
  if (!dot) return 'bg-transparent'
  if (isSelected) return 'bg-white'
  if (dot.status !== 'OPEN' || dot.date < today) return 'bg-gray-300'
  return 'bg-calendar-dot'
}

interface CalendarViewProps {
  year: number
  month: number
  selectedDate: string   // YYYY-MM-DD
  dots: CalendarDot[]     // 게더링이 있는 날짜 + 대표 상태
  onSelectDate: (date: string) => void
  onChangeMonth: (year: number, month: number) => void
}

export default function CalendarView({
  year, month, selectedDate, dots, onSelectDate, onChangeMonth,
}: CalendarViewProps) {
  const t = useTranslations('gathering.calendar')
  const dayLabels = t.raw('dayLabels') as string[]
  const firstDay = dayjs(`${year}-${String(month).padStart(2, '0')}-01`)
  const startDayOfWeek = firstDay.day()
  const daysInMonth = firstDay.daysInMonth()
  const today = dayjs().format('YYYY-MM-DD')

  const cells: (number | null)[] = [
    ...Array(startDayOfWeek).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]
  while (cells.length % 7 !== 0) cells.push(null)

  const handlePrev = () => {
    const d = firstDay.subtract(1, 'month')
    onChangeMonth(d.year(), d.month() + 1)
  }
  const handleNext = () => {
    const d = firstDay.add(1, 'month')
    onChangeMonth(d.year(), d.month() + 1)
  }

  return (
    <div className="bg-card rounded-card p-4 mx-4 lg:mx-0 lg:p-6 lg:border lg:border-tag-bg/60 lg:shadow-sm">
      {/* 월 헤더 */}
      <div className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={handlePrev}
          className="p-1 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full cursor-pointer transition-colors hover:bg-tag-bg/60"
          aria-label={t('previousMonth')}
        >
          <ChevronLeft size={20} className="text-tag-text" />
        </button>
        <span className="font-semibold text-foreground lg:text-lg">{t('monthTitle', { year, month })}</span>
        <button
          type="button"
          onClick={handleNext}
          className="p-1 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full cursor-pointer transition-colors hover:bg-tag-bg/60"
          aria-label={t('nextMonth')}
        >
          <ChevronRight size={20} className="text-tag-text" />
        </button>
      </div>

      {/* 요일 헤더 */}
      <div className="grid grid-cols-7 mb-1">
        {dayLabels.map((d, i) => (
          <div
            key={d}
            className={`text-center text-xs font-medium py-1 ${i === 0 ? 'text-primary' : 'text-tag-text'}`}
          >
            {d}
          </div>
        ))}
      </div>

      {/* 날짜 그리드 */}
      <div className="grid grid-cols-7">
        {cells.map((day, idx) => {
          if (!day) return <div key={`empty-${idx}`} className="h-10" />

          const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
          const isSelected = dateStr === selectedDate
          const isToday = dateStr === today
          const dot = dots.find((d) => d.date === dateStr)
          const isSunday = idx % 7 === 0

          return (
            <button
              key={dateStr}
              type="button"
              onClick={() => onSelectDate(dateStr)}
              className="flex flex-col items-center py-1 gap-0.5 min-h-[44px] justify-center cursor-pointer"
            >
              <span
                className={`w-8 h-8 flex items-center justify-center rounded-full text-sm transition-colors
                  ${isSelected ? 'bg-primary text-white font-semibold' : 'hover:bg-tag-bg/70'}
                  ${!isSelected && isToday ? 'text-primary font-semibold' : ''}
                  ${!isSelected && !isToday && isSunday ? 'text-primary' : ''}
                  ${!isSelected && !isToday && !isSunday ? 'text-foreground' : ''}
                `}
              >
                {day}
              </span>
              <span className={`w-1.5 h-1.5 rounded-full ${dotColorClass(dot, today, isSelected)}`} />
            </button>
          )
        })}
      </div>
    </div>
  )
}
