'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { notFound, useRouter } from 'next/navigation'
import { ArrowLeft, Calendar, CheckCircle2, Clock, Flag, MapPin, MessageCircle, Smile, Sparkles, Star, Users, Utensils } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import dayjs from 'dayjs'
import { ApiErrorMessage, Button, Card, LoadingSpinner } from '@/components/ui'
import ErrorView from '@/components/layout/ErrorView'
import DiningReportCard from './DiningReportCard'
import MapLinkButton from './MapLinkButton'
import { useDiningCheckIn, useDiningTableDetail } from '@/lib/hooks/useApplications'
import { useBackNavigation } from '@/lib/hooks/useBackNavigation'
import { useRequireAuth } from '@/lib/hooks/useRequireAuth'
import { useAuthStore } from '@/lib/store/authStore'
import { useToastStore } from '@/lib/store/toastStore'
import { getApiErrorCode, getApiErrorMessage, getApiErrorStatus } from '@/lib/utils/apiError'
import { formatLocalizedFullDate, formatTimeRange } from '@/lib/utils/date'
import { getSelectablePeers, isDiningFeedbackOpen } from '@/lib/utils/diningStatus'
import { getKakaoMapUrl, getNaverMapUrl } from '@/lib/utils/mapUrl'
import type { DiningAttendanceStatus } from '@/lib/api/types'

const ATTENDANCE_STYLE: Record<DiningAttendanceStatus, string> = {
  SCHEDULED: 'bg-primary-light text-primary',
  ATTENDED: 'bg-teal-100 text-teal-700',
  CANCELED_EARLY: 'bg-tag-bg text-tag-text',
  CANCELED_LATE: 'bg-tag-bg text-tag-text',
  NO_SHOW: 'bg-tag-bg text-tag-text',
}

// characterUrl 이 없거나 이미지 로드에 실패하면 기본 캐릭터 (MyProfile 과 같은 폴백, KAN-285)
const FALLBACK_CHARACTER = '/assets/job/DEFAULT_SUIT.png'

interface DiningTableViewProps {
  tableId: string
}

// 우연한 식탁 테이블 상세: 일정·식당·구성원 제한 소개·단체방·취소 정책·체크인 (KAN-355)
export default function DiningTableView({ tableId }: DiningTableViewProps) {
  const t = useTranslations('gathering.diningTable')
  const tCommon = useTranslations('common')
  const locale = useLocale()
  const router = useRouter()
  const handleBack = useBackNavigation('/mypage?tab=applications')
  const { isLoggedIn, isInitialized } = useRequireAuth()
  const myUserId = useAuthStore((s) => s.userId)
  const tableQuery = useDiningTableDetail(tableId, isLoggedIn)

  // 회원 전용. 비로그인은 로그인 후 이 화면으로 돌아오게 한다.
  useEffect(() => {
    if (isInitialized && !isLoggedIn) {
      router.replace(`/login?returnUrl=${encodeURIComponent(`/dining/tables/${tableId}`)}`)
    }
  }, [isInitialized, isLoggedIn, router, tableId])

  if (!isInitialized || !isLoggedIn || tableQuery.isPending) {
    return (
      <div className="flex justify-center items-center min-h-screen lg:min-h-[calc(100vh-4rem)] bg-background">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (tableQuery.isError) {
    const status = getApiErrorStatus(tableQuery.error)
    if (status === 404) notFound()
    if (status === 403) {
      return <ErrorView code="403" title={t('notMemberTitle')} description={t('notMemberDescription')} showBack />
    }
    return (
      <div className="min-h-screen lg:min-h-[calc(100vh-4rem)] bg-background px-4 pt-20 md:px-6 lg:px-8">
        <div className="lg:max-w-[1040px] lg:mx-auto">
          <ApiErrorMessage message={t('loadFailed')} onRetry={() => { tableQuery.refetch() }} />
        </div>
      </div>
    )
  }

  const { session, venue, chatRoomId, cancelPolicy, myAttendance } = tableQuery.data
  const members = tableQuery.data.members ?? []
  const strengths = (tableQuery.data.strengths ?? []).slice(0, 2)
  const eventDate = formatLocalizedFullDate(session?.eventDate, locale)
  const timeRange = formatTimeRange(session?.startTime, session?.endTime)
  const isFeedbackOpen = isDiningFeedbackOpen(tableQuery.data.status, session?.eventDate, session?.endTime)
  const gatherAt = tableQuery.data.gatherAt ? dayjs(tableQuery.data.gatherAt) : null
  // 단체방 게시 뒤에만 온다 (KAN-438). 없으면 단체방 안내 그대로
  const contents = tableQuery.data.contents ?? []
  const topics = contents.filter((content) => content.kind === 'TOPIC')
  const icebreakers = contents.filter((content) => content.kind === 'ICEBREAKER')

  return (
    <div className="min-h-screen lg:min-h-0 bg-background">
      <div className="px-5 py-7 lg:max-w-[1040px] lg:mx-auto lg:px-8 lg:py-8">
        <div className="hidden lg:flex items-center gap-2 mb-6">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex h-10 w-10 -ml-2 items-center justify-center rounded-full text-foreground hover:bg-card transition-colors cursor-pointer"
            aria-label={tCommon('back')}
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-2xl font-bold text-foreground">{t('label')}</h1>
        </div>

        <div className="flex flex-col gap-4 lg:grid lg:grid-cols-12 lg:gap-6 lg:items-start">
          {/* 좌측 고정 컬럼: 일정 요약, 식당 안내/지도, 당일 출석 체크인 */}
          <div className="contents lg:block lg:col-span-5 lg:sticky lg:top-24 lg:space-y-4">
            <Card className="order-1 border border-primary/20 bg-primary-light p-5 lg:p-6">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-primary">{t('label')}</p>
                {myAttendance?.status && (
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${ATTENDANCE_STYLE[myAttendance.status]}`}>
                    {t(`attendance.${myAttendance.status}`)}
                  </span>
                )}
              </div>
              <div className="mt-3 space-y-2 text-sm text-foreground">
                {eventDate && (
                  <p className="flex items-center gap-2 text-lg font-bold">
                    <Calendar size={18} className="shrink-0 text-primary" />
                    {eventDate}
                  </p>
                )}
                {timeRange && (
                  <p className="flex items-center gap-2 font-medium">
                    <Clock size={16} className="shrink-0 text-tag-text" />
                    {timeRange}
                  </p>
                )}
                {gatherAt?.isValid() && (
                  <p className="flex items-center gap-2 font-medium">
                    <Flag size={16} className="shrink-0 text-tag-text" />
                    <span className="text-tag-text">{t('gatherAt')}</span>
                    {gatherAt.format('HH:mm')}
                  </p>
                )}
                {session?.region && (
                  <p className="flex items-center gap-2 font-medium">
                    <MapPin size={16} className="shrink-0 text-tag-text" />
                    {session.region}
                  </p>
                )}
              </div>
            </Card>

            <Card className="order-4 p-5 lg:p-6 lg:border lg:border-tag-bg/60">
              <h2 className="mb-3 flex items-center gap-2 font-bold text-foreground">
                <Utensils size={18} className="text-primary" />
                {t('venueTitle')}
              </h2>
              {venue ? (
                <>
                  <p className="text-sm font-semibold text-foreground">{venue.name}</p>
                  {venue.address && <p className="mt-0.5 text-xs text-tag-text break-keep">{venue.address}</p>}
                  {venue.priceRange && <p className="mt-1 text-xs text-tag-text">{t('priceRange', { price: venue.priceRange })}</p>}
                  {venue.reservationName && (
                    <p className="mt-2 flex gap-2 text-sm">
                      <span className="text-tag-text">{t('reservationName')}</span>
                      <span className="font-semibold text-foreground">{venue.reservationName}</span>
                    </p>
                  )}
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {/* 운영자가 등록하는 지도 링크는 네이버(naver.me) 기준. 없으면 이름, 주소 검색으로 폴백 */}
                    <MapLinkButton provider="naver" href={getNaverMapUrl({ name: venue.name, naverMapUrl: venue.mapUrl }, venue.address)} />
                    <MapLinkButton provider="kakao" href={getKakaoMapUrl({ name: venue.name }, venue.address)} />
                  </div>
                </>
              ) : (
                <p className="text-sm text-tag-text">{t('venuePending')}</p>
              )}
            </Card>

            <div className="order-9">
              <CheckInCard
                tableId={tableId}
                eventDate={session?.eventDate ?? null}
                startTime={session?.startTime ?? null}
                attendanceStatus={myAttendance?.status ?? null}
              />
            </div>
          </div>

          {/* 우측 메인 컬럼: 테이블 장점, 피드백, 멤버, 대화 주제/단체방, 아이스브레이킹, 취소 정책, 신고 */}
          <div className="contents lg:block lg:col-span-7 lg:space-y-4">
            {/* 테이블 장점 (KAN-434). 점수, 선은 보여주지 않는다(MAT-12) */}
            {strengths.length > 0 && (
              <Card className="order-2 p-5 lg:p-6 lg:border lg:border-tag-bg/60">
                <h2 className="mb-2 flex items-center gap-2 font-bold text-foreground">
                  <Sparkles size={18} className="text-primary" />
                  {t('strengthsTitle')}
                </h2>
                <ul className="space-y-1">
                  {strengths.map((strength) => (
                    <li key={strength} className="text-sm leading-relaxed text-foreground break-keep">{strength}</li>
                  ))}
                </ul>
              </Card>
            )}

            {/* 행사 후 피드백 (KAN-356). 테이블 종료 또는 회차 종료 뒤 노출, 최종 판단은 BE */}
            {isFeedbackOpen && (
              <Card className="order-3 p-5 lg:p-6 lg:border lg:border-tag-bg/60">
                <h2 className="mb-2 flex items-center gap-2 font-bold text-foreground">
                  <Star size={18} className="text-primary" />
                  {t('feedbackTitle')}
                </h2>
                <Link
                  href={`/dining/tables/${encodeURIComponent(tableId)}/feedback`}
                  className="mt-4 flex min-h-[44px] w-full items-center justify-center rounded-button bg-primary px-4 text-sm font-bold text-white hover:opacity-90 transition-opacity"
                >
                  {t('feedbackButton')}
                </Link>
              </Card>
            )}

            <Card className="order-5 p-5 lg:p-6 lg:border lg:border-tag-bg/60">
              <h2 className="mb-3 flex items-center gap-2 font-bold text-foreground">
                <Users size={18} className="text-primary" />
                {t('membersTitle', { count: members.length })}
              </h2>
              <ul className="divide-y divide-tag-bg">
                {members.map((member, index) => (
                  <li key={`${member.nickname}-${index}`} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <MemberCharacter key={member.characterUrl ?? ''} url={member.characterUrl} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-foreground">{member.nickname}</span>
                        {member.mbti && (
                          <span className="rounded-full bg-primary-light px-2 py-0.5 text-[11px] font-bold text-primary">{member.mbti}</span>
                        )}
                      </div>
                      {member.interests && member.interests.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {member.interests.map((interest) => (
                            <span key={interest} className="rounded-full bg-tag-bg px-2.5 py-1 text-xs text-tag-text">{interest}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="order-6 p-5 lg:p-6 lg:border lg:border-tag-bg/60">
              <h2 className="mb-2 flex items-center gap-2 font-bold text-foreground">
                <MessageCircle size={18} className="text-primary" />
                {t('topicsTitle')}
              </h2>
              {topics.length > 0 && (
                <ol className="flex flex-col gap-2">
                  {topics.map((topic, index) => (
                    <li key={`${index}-${topic.body}`} className="flex items-start gap-2 text-sm leading-relaxed text-foreground break-keep">
                      <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                        {index + 1}
                      </span>
                      {topic.body}
                    </li>
                  ))}
                </ol>
              )}
              <Button
                className="mt-4 w-full cursor-pointer"
                variant={chatRoomId ? 'primary' : 'secondary'}
                disabled={!chatRoomId}
                onClick={() => { if (chatRoomId) router.push(`/chat/${chatRoomId}`) }}
              >
                {chatRoomId ? t('enterChat') : t('chatPreparing')}
              </Button>
            </Card>

            {icebreakers.length > 0 && (
              <Card className="order-7 p-5 lg:p-6 lg:border lg:border-tag-bg/60">
                <h2 className="mb-2 flex items-center gap-2 font-bold text-foreground">
                  <Smile size={18} className="text-primary" />
                  {t('icebreakerTitle')}
                </h2>
                <ul className="space-y-2">
                  {icebreakers.map((icebreaker, index) => (
                    <li key={`${index}-${icebreaker.body}`} className="whitespace-pre-line text-sm leading-relaxed text-foreground break-keep">
                      {icebreaker.body}
                    </li>
                  ))}
                </ul>
              </Card>
            )}

            {cancelPolicy && (
              <Card className="order-8 p-5 lg:p-6 lg:border lg:border-tag-bg/60">
                <h2 className="mb-2 font-bold text-foreground">{t('cancelPolicyTitle')}</h2>
                <p className="whitespace-pre-line text-sm leading-relaxed text-tag-text">{cancelPolicy}</p>
              </Card>
            )}

            <div className="order-10">
              <DiningReportCard tableId={tableId} {...getSelectablePeers(members, myUserId)} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

interface MemberCharacterProps {
  url: string | null | undefined
}

// 직업 캐릭터. 닉네임이 바로 옆에 있어 장식 이미지로 둔다(alt 비움)
function MemberCharacter({ url }: MemberCharacterProps) {
  const [src, setSrc] = useState(url || FALLBACK_CHARACTER)
  return (
    <div className="relative h-12 w-10 shrink-0">
      <Image
        src={src}
        alt=""
        fill
        sizes="40px"
        className="object-contain"
        onError={() => {
          if (src !== FALLBACK_CHARACTER) setSrc(FALLBACK_CHARACTER)
        }}
      />
    </div>
  )
}

interface CheckInCardProps {
  tableId: string
  eventDate: string | null
  startTime: string | null
  attendanceStatus: DiningAttendanceStatus | null
}

const CHECK_IN_WINDOW_HOURS = 2

// 회차 시작 ±2시간(BE와 같은 기준). 최종 판정은 서버가 한다.
// ponytail: 브라우저 시간대를 KST로 가정 — 해외 시간대 사용자가 생기면 회차 시각에 오프셋을 받아 계산
function getCheckInWindow(eventDate: string | null, startTime: string | null) {
  if (!eventDate || !startTime) return null
  const start = dayjs(`${eventDate}T${startTime}`)
  if (!start.isValid()) return null
  return {
    from: start.subtract(CHECK_IN_WINDOW_HOURS, 'hour'),
    to: start.add(CHECK_IN_WINDOW_HOURS, 'hour'),
  }
}

function CheckInCard({ tableId, eventDate, startTime, attendanceStatus }: CheckInCardProps) {
  const t = useTranslations('gathering.diningTable')
  const showToast = useToastStore((state) => state.show)
  const checkIn = useDiningCheckIn(tableId)
  const [now, setNow] = useState(() => Date.now())
  const [isClosedByServer, setIsClosedByServer] = useState(false)

  // 화면을 켜 둔 채 체크인 창이 열리거나 닫혀도 버튼이 따라가게 한다
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  const checkInWindow = getCheckInWindow(eventDate, startTime)
  const isInWindow = !isClosedByServer && !!checkInWindow
    && now >= checkInWindow.from.valueOf() && now <= checkInWindow.to.valueOf()
  // 취소·노쇼는 체크인 대상이 아니다 (상단 배지로 상태를 보여준다)
  const isEligible = attendanceStatus === null || attendanceStatus === 'SCHEDULED'

  const handleCheckIn = () => {
    checkIn.mutate(undefined, {
      onSuccess: () => showToast(t('checkInSuccess')),
      onError: (error) => {
        if (getApiErrorCode(error) === 'CHECKIN_WINDOW_CLOSED') {
          setIsClosedByServer(true)
          showToast(t('checkInWindowClosed'), 'error')
          return
        }
        showToast(getApiErrorMessage(error, t('checkInFailed')), 'error')
      },
    })
  }

  return (
    <Card className="p-5 lg:p-6 lg:border lg:border-tag-bg/60">
      <h2 className="mb-3 font-bold text-foreground">{t('checkInTitle')}</h2>
      {attendanceStatus === 'ATTENDED' ? (
        <Button className="w-full gap-2" variant="secondary" disabled>
          <CheckCircle2 size={18} />
          {t('checkedIn')}
        </Button>
      ) : (
        <>
          <Button
            className="w-full cursor-pointer"
            disabled={!isEligible || !isInWindow}
            isLoading={checkIn.isPending}
            onClick={handleCheckIn}
          >
            {t('checkIn')}
          </Button>
          {isEligible && !isInWindow && checkInWindow && (
            <p className="mt-2 text-sm">
              <span className="text-tag-text">{t('checkInTitle')}</span>{' '}
              <span className="font-semibold text-foreground">{checkInWindow.from.format('HH:mm')}~{checkInWindow.to.format('HH:mm')}</span>
            </p>
          )}
        </>
      )}
    </Card>
  )
}
