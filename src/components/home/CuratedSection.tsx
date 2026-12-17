'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Flame } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import AppImage from '@/components/ui/AppImage'
import { useCuratedGatherings } from '@/lib/hooks/useHome'
import { formatLocalizedShortDate } from '@/lib/utils/date'
import { getEffectiveStatus } from '@/lib/utils/gatheringStatus'

export default function CuratedSection() {
  const t = useTranslations('home.curated')
  const tCalendar = useTranslations('home.calendarSection')
  const locale = useLocale()
  const router = useRouter()
  const { data, isLoading } = useCuratedGatherings()
  const gatherings = data ?? []

  if (!isLoading && gatherings.length === 0) return null

  const items = gatherings.map((item, index) => {
    const effectiveStatus = getEffectiveStatus(item.status, item.eventDate)
    const scheduleText = effectiveStatus === 'OPEN'
      ? t('nearestOpen', { date: formatLocalizedShortDate(item.eventDate, locale) })
      : t('noOpen')

    return { item, index, scheduleText }
  })

  return (
    <section className="px-4 pt-5 pb-2 md:max-w-[1280px] md:mx-auto md:px-6 lg:px-8 md:pt-8 md:pb-4">
      <div className="flex items-center justify-between gap-4 mb-3 md:mb-4">
        <div className="flex items-center gap-2">
          <Flame size={14} className="text-primary fill-primary md:w-5 md:h-5 shrink-0" strokeWidth={0} />
          <h2 className="text-[15px] md:text-lg lg:text-xl font-bold text-foreground">{t('title')}</h2>
        </div>
        <Link
          href="/gatherings?view=card"
          className="hidden md:inline-flex shrink-0 items-center rounded-full border border-tag-bg bg-card px-4 py-1.5 text-xs font-semibold text-tag-text hover:border-primary hover:text-primary transition-colors"
        >
          {tCalendar('browseGatherings')}
        </Link>
      </div>

      {isLoading ? (
        <>
          <div className="flex flex-col gap-3 md:hidden">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3 bg-card rounded-2xl p-2.5 border border-tag-bg/40 animate-pulse">
                <div className="w-7 h-7 bg-tag-bg rounded flex-shrink-0" />
                <div className="w-12 h-12 bg-tag-bg rounded-xl flex-shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3 bg-tag-bg rounded w-3/4" />
                  <div className="h-2.5 bg-tag-bg rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>

          <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="flex flex-col rounded-card bg-card border border-tag-bg/60 overflow-hidden shadow-sm animate-pulse"
              >
                <div className="aspect-[4/3] w-full bg-tag-bg" />
                <div className="p-4 flex flex-col gap-2">
                  <div className="h-4 bg-tag-bg rounded w-3/4" />
                  <div className="h-3 bg-tag-bg rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="flex flex-col gap-3 md:hidden">
            {items.map(({ item, index, scheduleText }) => (
              <button
                key={item.id}
                type="button"
                aria-label={t('rankLabel', { rank: index + 1, title: item.title })}
                className="flex items-center gap-3 bg-card rounded-2xl p-2.5 border border-tag-bg/40 text-left w-full"
                onClick={() => router.push(`/gatherings/${item.id}`)}
              >
                <span
                  className={`w-7 text-center text-lg font-bold flex-shrink-0 ${
                    index === 0 ? 'text-primary' : 'text-tag-text'
                  }`}
                >
                  {index + 1}
                </span>
                <div className="relative w-12 h-12 flex-shrink-0 bg-tag-bg rounded-xl overflow-hidden">
                  {item.thumbnailUrl && (
                    <AppImage
                      src={item.thumbnailUrl}
                      alt={item.title}
                      className="object-cover"
                      sizes="48px"
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">{item.title}</p>
                  <p className="text-[11px] text-tag-text/70 mt-0.5 truncate">{scheduleText}</p>
                </div>
              </button>
            ))}
          </div>

          <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {items.map(({ item, index, scheduleText }) => {
              const isRandomTable = item.title.includes('우연한 식탁')

              return (
                <button
                  key={item.id}
                  type="button"
                  aria-label={t('rankLabel', { rank: index + 1, title: item.title })}
                  onClick={() => router.push(`/gatherings/${item.id}`)}
                  className="group flex flex-col rounded-card bg-card border border-tag-bg/60 overflow-hidden text-left shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  <div className="relative aspect-[4/3] w-full bg-tag-bg overflow-hidden">
                    {item.thumbnailUrl && (
                      <AppImage
                        src={item.thumbnailUrl}
                        alt={item.title}
                        className={`object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
                          isRandomTable ? 'object-[center_32%]' : ''
                        }`}
                        sizes="(min-width: 1280px) 290px, (min-width: 1024px) 23vw, 47vw"
                      />
                    )}
                    <span
                      className={`absolute top-3 left-3 rounded-full px-2.5 py-1 text-xs font-bold shadow-sm ${
                        index === 0 ? 'bg-primary text-white' : 'bg-foreground/80 text-white'
                      }`}
                    >
                      {index + 1}
                    </span>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between gap-1.5">
                    <h3 className="text-base font-bold text-foreground line-clamp-1">{item.title}</h3>
                    <p className="text-xs text-tag-text truncate">{scheduleText}</p>
                  </div>
                </button>
              )
            })}
          </div>
        </>
      )}
    </section>
  )
}
