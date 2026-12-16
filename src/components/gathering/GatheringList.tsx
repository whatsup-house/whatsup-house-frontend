import { Coffee } from 'lucide-react'
import dayjs from 'dayjs'
import { useTranslations } from 'next-intl'
import GatheringCard from './GatheringCard'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import ApiErrorMessage from '@/components/ui/ApiErrorMessage'
import EmptyState from '@/components/ui/EmptyState'
import type { GatheringSessionEntry } from '@/lib/api/types'

interface GatheringListProps {
  date: string
  gatherings: GatheringSessionEntry[] | undefined
  isLoading: boolean
  isError: boolean
  onRetry: () => void
}

export default function GatheringList({ date, gatherings, isLoading, isError, onRetry }: GatheringListProps) {
  const t = useTranslations('gathering.list')
  const d = dayjs(date)

  return (
    <div className="px-4 lg:px-0">
      <h2 className="text-base lg:text-lg font-semibold text-foreground mb-3 lg:mb-4">
        {t('dateTitle', { month: d.month() + 1, day: d.date() })}
      </h2>

      {isLoading && (
        <div className="flex justify-center py-10">
          <LoadingSpinner />
        </div>
      )}

      {isError && <ApiErrorMessage onRetry={onRetry} />}

      {!isLoading && !isError && gatherings?.length === 0 && (
        <div className="border border-dashed border-tag-bg rounded-card">
          <EmptyState
            icon={Coffee}
            illustration="/NoGathering.png"
            title={t('emptyTitle')}
            description={t('emptyDescription')}
          />
        </div>
      )}

      {!isLoading && !isError && gatherings && gatherings.length > 0 && (
        <div className="flex flex-col gap-4 md:grid md:grid-cols-2 md:gap-4 lg:flex lg:flex-col xl:grid xl:grid-cols-2 xl:gap-5">
          {gatherings.map(({ gathering, session }) => (
            <GatheringCard key={session.id} gathering={gathering} session={session} />
          ))}
        </div>
      )}
    </div>
  )
}
