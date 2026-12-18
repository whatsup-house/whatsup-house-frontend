'use client'

import { use } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Calendar, ClipboardList, Clock } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { Button, Card, LoadingSpinner } from '@/components/ui'
import { useMyApplicationDetail } from '@/lib/hooks/useApplications'
import { useLocalizedJobs } from '@/lib/hooks/useLocalizedJobs'
import { formatLocalizedFullDate, formatTime } from '@/lib/utils/date'
import type { AnswerView, ApplicationStatus } from '@/lib/api/types'

const STATUS_TEXT: Partial<Record<ApplicationStatus, { label: string; title: string; description: string }>> = {
  PENDING: {
    label: '심사중',
    title: '신청 내용을 검토하고 있어요',
    description: '호스트가 제출한 신청서를 확인하고 있어요. 심사 결과는 안내를 통해 알려드릴게요.',
  },
  REJECTED: {
    label: '승인 거절',
    title: '아쉽지만 이번 신청은 승인되지 않았어요',
    description: '자세한 내용은 안내받은 메시지나 이메일을 확인해 주세요.',
  },
  CANCELLED: {
    label: '취소',
    title: '취소된 신청이에요',
    description: '이미 취소된 신청 내역입니다.',
  },
}

const GENDER_LABEL: Record<string, string> = {
  MALE: '남성',
  FEMALE: '여성',
}

function formatAnswerValue(
  answer: AnswerView,
  jobLabels: Record<string, string>,
) {
  const formatSingleValue = (value: string | number | null | undefined) => {
    if (value === null || value === undefined || value === '') return '미입력'
    const text = String(value)
    if (answer.questionKey === 'gender') return GENDER_LABEL[text] ?? text
    if (answer.questionKey === 'job' || answer.questionKey === 'job_category') return jobLabels[text] ?? text
    return text
  }

  if (Array.isArray(answer.value)) return answer.value.map((value) => formatSingleValue(value)).join(', ')
  const value = answer.value
  if (value === null || value === undefined || value === '') return '미입력'
  return formatSingleValue(value)
}

function MyApplicationDetailContent({ id }: { id: string }) {
  const router = useRouter()
  const locale = useLocale()
  const tCommon = useTranslations('common')
  const tApp = useTranslations('mypage.applications')
  const { data: jobGroups } = useLocalizedJobs()
  const { data: detail, isLoading, isError, refetch } = useMyApplicationDetail(id)

  if (isLoading) {
    return (
      <div className="flex min-h-screen lg:min-h-[calc(100vh-4rem)] items-center justify-center bg-background">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (isError || !detail) {
    return (
      <main className="min-h-screen lg:min-h-0 bg-background px-5 py-8 md:px-6 lg:py-8">
        <div className="md:max-w-[760px] md:mx-auto">
          <div className="hidden lg:flex items-center gap-2 mb-6">
            <Link
              href="/mypage?tab=applications"
              className="inline-flex h-10 w-10 -ml-2 items-center justify-center rounded-full text-foreground hover:bg-card transition-colors"
              aria-label={tCommon('back')}
            >
              <ArrowLeft size={20} />
            </Link>
            <span className="text-2xl font-bold text-foreground">{tApp('bookingNumber')}</span>
          </div>
          <Card className="p-5 md:p-6 md:border md:border-tag-bg/60">
            <p className="text-sm text-tag-text">신청 내역을 불러오지 못했어요.</p>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <Button variant="outlined" className="cursor-pointer" onClick={() => router.push('/mypage?tab=applications')}>
                목록으로
              </Button>
              <Button className="cursor-pointer" onClick={() => refetch()}>
                다시 시도
              </Button>
            </div>
          </Card>
        </div>
      </main>
    )
  }

  const status = STATUS_TEXT[detail.status] ?? {
    label: '신청 상세',
    title: '신청 내역을 확인해 주세요',
    description: '제출한 신청서 답변과 게더링 정보를 확인할 수 있어요.',
  }
  const eventDate = formatLocalizedFullDate(detail.gathering.eventDate, locale)
  const startTime = formatTime(detail.gathering.startTime)
  const jobLabels = Object.fromEntries(
    (jobGroups ?? []).flatMap((group) => group.jobs.map((job) => [job.code, job.label])),
  )

  return (
    <main className="min-h-screen lg:min-h-0 bg-background px-5 py-7 md:px-6 lg:py-8">
      <div className="md:max-w-[760px] md:mx-auto">
        <div className="hidden lg:flex items-center gap-2 mb-6">
          <Link
            href="/mypage?tab=applications"
            className="inline-flex h-10 w-10 -ml-2 items-center justify-center rounded-full text-foreground hover:bg-card transition-colors"
            aria-label={tCommon('back')}
          >
            <ArrowLeft size={20} />
          </Link>
          <span className="text-2xl font-bold text-foreground">{tApp('bookingNumber')}</span>
        </div>

        <section className="space-y-4">
          <Card className="border border-primary/20 bg-primary-light p-5 md:p-6">
            <p className="text-xs font-bold text-primary">{status.label}</p>
            <h1 className="mt-2 text-xl font-bold leading-snug text-foreground">{status.title}</h1>
            <p className="mt-2 text-sm leading-relaxed text-tag-text">{status.description}</p>
          </Card>

          <Card className="p-5 md:p-6 md:border md:border-tag-bg/60">
            <p className="text-xs text-tag-text">신청한 게더링</p>
            <h2 className="mt-2 text-lg font-bold text-foreground">{detail.gathering.title}</h2>

            <div className="mt-5 space-y-3 text-sm">
              {eventDate && (
                <div className="flex gap-3">
                  <Calendar size={17} className="mt-0.5 shrink-0 text-tag-text" />
                  <div>
                    <p className="text-xs text-tag-text">날짜</p>
                    <p className="font-medium text-foreground">{eventDate}</p>
                  </div>
                </div>
              )}
              {startTime && (
                <div className="flex gap-3">
                  <Clock size={17} className="mt-0.5 shrink-0 text-tag-text" />
                  <div>
                    <p className="text-xs text-tag-text">시작 시간</p>
                    <p className="font-medium text-foreground">{startTime}</p>
                  </div>
                </div>
              )}
            </div>
          </Card>

          <Card className="p-5 md:p-6 md:border md:border-tag-bg/60">
            <div className="mb-4 flex items-center gap-2">
              <ClipboardList size={18} className="text-primary" />
              <h2 className="font-bold text-foreground">내가 제출한 답변</h2>
            </div>

            {detail.answers.length === 0 ? (
              <p className="text-sm text-tag-text">제출된 답변이 없어요.</p>
            ) : (
              <div className="divide-y divide-tag-bg">
                {detail.answers.map((answer) => (
                  <div key={`${answer.questionKey}-${answer.label}`} className="py-3 first:pt-0 last:pb-0">
                    <p className="text-xs font-medium text-tag-text">{answer.label}</p>
                    <p className="mt-1 whitespace-pre-wrap break-words text-sm font-semibold leading-relaxed text-foreground">
                      {formatAnswerValue(answer, jobLabels)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </section>

        <Button className="mt-6 w-full cursor-pointer" variant="outlined" onClick={() => router.push('/mypage?tab=applications')}>
          신청 내역으로 돌아가기
        </Button>
      </div>
    </main>
  )
}

export default function MyApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  return <MyApplicationDetailContent id={decodeURIComponent(id)} />
}
