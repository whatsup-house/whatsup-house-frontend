'use client'

import { useState, useEffect, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { Pencil, LayoutDashboard, Ticket, Utensils, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useMyProfile, useLogout } from '@/lib/hooks/useAuth'
import { useRequireAuth } from '@/lib/hooks/useRequireAuth'
import { useMyTickets } from '@/lib/hooks/useTickets'
import { useLocalizedJobs } from '@/lib/hooks/useLocalizedJobs'
import Button from '@/components/ui/Button'
import WithdrawAccountDialog from '@/components/mypage/WithdrawAccountDialog'
import PasswordChangeDialog from '@/components/mypage/PasswordChangeDialog'
import MembershipRefundSection, { MembershipRefundStatus } from '@/components/mypage/MembershipRefundSection'
import { findActiveMembership } from '@/lib/utils/membership'

// characterUrl 미존재/이미지 로드 실패 시 사용할 로컬 기본 캐릭터 (KAN-285)
const FALLBACK_CHARACTER = '/assets/job/DEFAULT_SUIT.png'

function ProfileRow({ label, value }: { label: string; value: string | null | undefined }) {
  if (!value) return null
  return (
    <div className="flex justify-between py-3 border-b border-tag-bg/50 last:border-b-0">
      <span className="text-sm text-tag-text">{label}</span>
      <span className="text-sm text-foreground font-medium">{value}</span>
    </div>
  )
}

// 직업 기반 캐릭터 이미지. 로드 실패 시 기본 캐릭터(DEFAULT_SUIT)로 폴백한다. (KAN-285)
function ProfileCharacter({ url, alt }: { url: string | null; alt: string }) {
  const [src, setSrc] = useState(url || FALLBACK_CHARACTER)
  return (
    <div className="relative h-28 w-28 shrink-0">
      <Image
        src={src}
        alt={alt}
        fill
        sizes="112px"
        className="object-contain"
        onError={() => {
          if (src !== FALLBACK_CHARACTER) setSrc(FALLBACK_CHARACTER)
        }}
      />
    </div>
  )
}

export type MyPageTabKey = 'profile' | 'applications' | 'reviews'

interface MyProfileProps {
  activeTab?: MyPageTabKey
  tabBar?: ReactNode
  applicationsContent?: ReactNode
  reviewsContent?: ReactNode
}

export default function MyProfile({
  activeTab = 'profile',
  tabBar,
  applicationsContent,
  reviewsContent,
}: MyProfileProps) {
  const t = useTranslations('mypage.profile')
  const tCommon = useTranslations('common')
  const router = useRouter()
  const { isLoggedIn, isInitialized } = useRequireAuth()
  const { data: profile, isLoading } = useMyProfile()
  const { data: tickets } = useMyTickets()
  const membership = findActiveMembership(tickets?.passes)
  const refundingPass = tickets?.passes.find((pass) => pass.status === 'CANCELLED' && !!pass.refundStatus)
  const { data: jobGroups } = useLocalizedJobs()
  const logout = useLogout()
  const [showWithdraw, setShowWithdraw] = useState(false)
  const [showPasswordChange, setShowPasswordChange] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    if (isInitialized && !isLoggedIn) {
      router.replace('/login?returnUrl=/mypage')
    }
  }, [isInitialized, isLoggedIn, router])

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(null), 2500)
    return () => clearTimeout(timer)
  }, [notice])

  if (!isInitialized || !isLoggedIn || (activeTab === 'profile' && isLoading)) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-sm text-tag-text">{tCommon('loading')}</p>
      </div>
    )
  }

  if (activeTab === 'profile' && !profile) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-sm text-tag-text">{t('loadFailed')}</p>
      </div>
    )
  }

  // 직업은 코드로 저장되므로 카탈로그에서 라벨로 변환해 표시한다. (KAN-270)
  const jobLabel = (() => {
    if (!profile?.job) return null
    for (const group of jobGroups ?? []) {
      const found = group.jobs.find((job) => job.code === profile.job)
      if (found) return found.label
    }
    return profile.job
  })()

  const hasDetailRows = Boolean(
    profile && (
      profile.email
      || profile.phone
      || profile.gender
      || profile.age !== null
      || jobLabel
      || profile.mbti
      || profile.animalType
    ),
  )
  const hasInterests = Boolean(profile?.interests && profile.interests.length > 0)

  return (
    <>
    {showWithdraw && (
      <WithdrawAccountDialog onClose={() => setShowWithdraw(false)} />
    )}
    {showPasswordChange && (
      <PasswordChangeDialog
        onClose={() => setShowPasswordChange(false)}
        onSuccess={() => setNotice(t('passwordChanged'))}
      />
    )}
    <div className="min-h-screen lg:min-h-0 bg-background">
      <div className="flex flex-col lg:max-w-[1120px] lg:mx-auto lg:px-8 lg:py-8 lg:grid lg:grid-cols-[340px_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-8 lg:gap-y-5 lg:items-start">
        {tabBar && (
          <div className="order-1 sticky top-0 z-10 bg-background border-b border-tag-bg/50 lg:static lg:z-auto lg:col-start-2 lg:row-start-1 lg:bg-card lg:rounded-card lg:border lg:border-tag-bg/60 lg:shadow-sm lg:p-1.5">
            {tabBar}
          </div>
        )}

        <aside className="contents lg:block lg:col-start-1 lg:row-start-1 lg:row-span-2 lg:sticky lg:top-24 lg:space-y-4">
          <div className={`${activeTab === 'profile' ? 'flex' : 'hidden lg:flex'} order-2 px-6 pt-6 flex-col gap-4 lg:p-0`}>
            {isLoading ? (
              <div className="bg-card rounded-card p-6 lg:border lg:border-tag-bg/60 lg:shadow-sm flex items-center justify-center min-h-[240px]">
                <p className="text-sm text-tag-text">{tCommon('loading')}</p>
              </div>
            ) : !profile ? (
              <div className="bg-card rounded-card p-6 lg:border lg:border-tag-bg/60 lg:shadow-sm flex items-center justify-center min-h-[200px]">
                <p className="text-sm text-tag-text">{t('loadFailed')}</p>
              </div>
            ) : (
              <>
                {/* 프로필 요약 - 좌측 직업 캐릭터 / 우측 닉네임, 한줄소개, 마일리지 (KAN-285) */}
                <div className="bg-card rounded-card p-5 flex items-center gap-4 relative lg:p-6 lg:border lg:border-tag-bg/60 lg:shadow-sm lg:flex-col lg:items-center lg:text-center">
                  <button
                    onClick={() => router.push('/mypage/edit')}
                    className="absolute top-4 right-4 min-w-[36px] min-h-[36px] flex items-center justify-center text-tag-text lg:static lg:order-last lg:mt-2 lg:w-full lg:min-h-[42px] lg:rounded-button lg:border lg:border-tag-bg lg:bg-background/60 lg:hover:bg-tag-bg/70 lg:text-foreground lg:gap-1.5 lg:transition-colors lg:cursor-pointer"
                    aria-label={t('editProfile')}
                  >
                    <Pencil size={16} />
                    <span className="hidden lg:inline text-xs font-semibold">{t('editProfile')}</span>
                  </button>
                  <ProfileCharacter
                    key={profile.characterUrl ?? 'default'}
                    url={profile.characterUrl}
                    alt={profile.nickname}
                  />
                  <div className="flex-1 min-w-0 flex flex-col items-start gap-1.5 lg:w-full lg:items-center">
                    <h2 className="text-lg font-bold text-foreground truncate max-w-full pr-7 lg:pr-0 lg:text-xl">
                      {profile.nickname}
                    </h2>
                    {(profile.intro ?? profile.bio) && (
                      <p className="text-sm text-tag-text line-clamp-2 lg:line-clamp-3">{profile.intro ?? profile.bio}</p>
                    )}
                    <Link
                      href="/mypage/mileage"
                      className="bg-tag-bg rounded-full px-4 py-1.5 flex items-center gap-1 mt-1 lg:mt-2 lg:hover:bg-tag-bg/70 transition-colors"
                    >
                      <span className="text-sm font-semibold text-foreground">
                        {t('mileage', { mileage: (profile.mileage ?? 0).toLocaleString() })}
                      </span>
                      <span className="text-xs text-tag-text">›</span>
                    </Link>
                  </div>
                </div>

                {/* 우연한 식탁 이용권 잔여 (KAN-260) */}
                {tickets && (
                  <div className="bg-card rounded-card px-5 py-4 flex items-center justify-between lg:border lg:border-tag-bg/60 lg:shadow-sm">
                    <div className="flex items-center gap-2">
                      <Ticket size={18} className="text-primary shrink-0" />
                      <span className="text-sm font-medium text-foreground">{t('ticketPass')}</span>
                    </div>
                    <span className="text-sm font-bold text-primary">{t('ticketRemaining', { count: tickets.totalRemaining })}</span>
                  </div>
                )}

                {/* 보유 멤버십 + 환불 (KAN-410) */}
                {membership && <MembershipRefundSection pass={membership} />}
                {refundingPass && <MembershipRefundStatus pass={refundingPass} />}

                {/* 우연한 식탁 참가 이력 (KAN-356) */}
                <Link href="/dining/history" className="bg-card rounded-card px-5 py-4 flex items-center justify-between lg:border lg:border-tag-bg/60 lg:shadow-sm lg:hover:bg-card/80 transition-colors">
                  <span className="flex items-center gap-2">
                    <Utensils size={18} className="text-primary shrink-0" />
                    <span className="text-sm font-medium text-foreground">{t('diningHistory')}</span>
                  </span>
                  <ChevronRight size={16} className="text-tag-text" />
                </Link>
              </>
            )}
          </div>

          {profile && (
            <div className={`${activeTab === 'profile' ? 'flex' : 'hidden lg:flex'} order-4 px-6 pt-4 pb-6 flex-col gap-4 lg:p-5 lg:bg-card lg:rounded-card lg:border lg:border-tag-bg/60 lg:shadow-sm`}>
              {/* 관리자 전용 대시보드 이동 (KAN-228) */}
              {profile.admin && (
                <Button
                  variant="primary"
                  size="lg"
                  className="w-full cursor-pointer"
                  onClick={() => router.push('/admin')}
                >
                  <span className="inline-flex items-center gap-2">
                    <LayoutDashboard size={18} />
                    {t('adminDashboard')}
                  </span>
                </Button>
              )}

              {/* 로그아웃 */}
              <Button
                variant="outlined"
                size="lg"
                className="w-full cursor-pointer"
                onClick={() => logout.mutate()}
                isLoading={logout.isPending}
              >
                {t('logout')}
              </Button>

              <div className="flex min-h-[44px] items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => setShowPasswordChange(true)}
                  className="text-sm font-medium text-tag-text underline decoration-tag-text/40 underline-offset-4 hover:text-foreground transition-colors cursor-pointer"
                >
                  {t('changePassword')}
                </button>
                <span className="h-3 w-px bg-tag-bg" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => setShowWithdraw(true)}
                  className="text-sm font-medium text-tag-text underline decoration-tag-text/40 underline-offset-4 hover:text-foreground transition-colors cursor-pointer"
                >
                  {t('withdraw')}
                </button>
              </div>
            </div>
          )}
        </aside>

        <section className="order-3 lg:col-start-2 lg:row-start-2 lg:min-w-0">
          {activeTab === 'profile' && profile && (hasDetailRows || hasInterests) && (
            <div className="px-6 pt-4 flex flex-col gap-4 lg:p-0">
              {/* 상세 정보 */}
              {hasDetailRows && (
                <div className="bg-card rounded-card px-5 lg:px-6 lg:py-2 lg:border lg:border-tag-bg/60 lg:shadow-sm">
                  <ProfileRow label={t('email')} value={profile.email} />
                  <ProfileRow label={t('phone')} value={profile.phone} />
                  <ProfileRow
                    label={t('gender')}
                    value={profile.gender ? t(`genderLabels.${profile.gender}`) : null}
                  />
                  <ProfileRow
                    label={t('age')}
                    value={profile.age !== null ? t('ageValue', { age: profile.age }) : null}
                  />
                  <ProfileRow label={t('job')} value={jobLabel} />
                  <ProfileRow label={t('mbti')} value={profile.mbti} />
                  <ProfileRow label={t('animalType')} value={profile.animalType} />
                </div>
              )}

              {/* 관심사 */}
              {hasInterests && profile.interests && (
                <div className="bg-card rounded-card p-5 lg:p-6 lg:border lg:border-tag-bg/60 lg:shadow-sm">
                  <p className="text-sm text-tag-text mb-3">{t('interests')}</p>
                  <div className="flex flex-wrap gap-2">
                    {profile.interests.map((interest) => (
                      <span
                        key={interest}
                        className="bg-tag-bg text-tag-text text-xs px-3 py-1.5 rounded-full"
                      >
                        {interest}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'applications' && (
            <div className="px-4 py-5 lg:p-0">
              {applicationsContent}
            </div>
          )}

          {activeTab === 'reviews' && reviewsContent}
        </section>
      </div>
    </div>
    {notice && (
      <div className="fixed inset-x-0 bottom-8 z-[100] flex justify-center px-6 pointer-events-none">
        <div className="max-w-[430px] w-full rounded-input bg-foreground/90 text-white text-sm font-medium px-4 py-3 text-center shadow-lg">
          {notice}
        </div>
      </div>
    )}
    </>
  )
}
