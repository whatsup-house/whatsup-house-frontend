'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useMyProfile } from '@/lib/hooks/useAuth'
import { useRequireAuth } from '@/lib/hooks/useRequireAuth'
import { useBackNavigation } from '@/lib/hooks/useBackNavigation'
import ProfileEditForm from '@/components/mypage/ProfileEditForm'

/** 프로필 수정 라우트(/mypage/edit). 공통 TopNav, BottomNav 안에서 폼을 렌더링한다. */
export default function ProfileEditPage() {
  const t = useTranslations('mypage.profile')
  const tEdit = useTranslations('mypage.profileEdit')
  const tCommon = useTranslations('common')
  const router = useRouter()
  const { isLoggedIn, isInitialized } = useRequireAuth()
  const { data: profile, isLoading } = useMyProfile()
  const goBack = useBackNavigation('/mypage')

  useEffect(() => {
    if (isInitialized && !isLoggedIn) {
      router.replace('/login?returnUrl=/mypage/edit')
    }
  }, [isInitialized, isLoggedIn, router])

  if (!isInitialized || !isLoggedIn || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-sm text-tag-text">{tCommon('loading')}</p>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-sm text-tag-text">{t('loadFailed')}</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen lg:min-h-0 bg-background">
      <div className="md:max-w-[760px] md:mx-auto md:px-6 lg:py-8">
        <div className="hidden lg:flex items-center gap-2 mb-6">
          <Link
            href="/mypage"
            className="inline-flex h-10 w-10 -ml-2 items-center justify-center rounded-full text-foreground hover:bg-card transition-colors"
            aria-label={tCommon('back')}
          >
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-2xl font-bold text-foreground">{tEdit('title')}</h1>
        </div>
        <ProfileEditForm profile={profile} onDone={goBack} />
      </div>
    </div>
  )
}
