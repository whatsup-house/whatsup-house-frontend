'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Button, MbtiSelector } from '@/components/ui'
import JobSelect from '@/components/auth/JobSelect'
import { useRegisterAndLogin } from '@/lib/hooks/useAuth'
import { useBackNavigation } from '@/lib/hooks/useBackNavigation'
import { useToastStore } from '@/lib/store/toastStore'
import { getApiErrorCode, resolveApiErrorMessage } from '@/lib/utils/apiError'
import type { Gender } from '@/lib/api/types'
import { REGISTER_EMAIL_ERROR_KEY, REGISTER_SESSION_KEY } from '../register/page'

interface Step1Data {
  email: string
  password: string
  name: string
  nickname: string
  gender: Gender
  age: number
  birthDate: string
  phone?: string
}

export default function OnboardingPage() {
  const t = useTranslations('auth.onboarding')
  const tCommon = useTranslations('common')
  const router = useRouter()
  const handleBack = useBackNavigation('/register')
  const showToast = useToastStore((s) => s.show)
  // SSR/CSR 렌더 결과 불일치(Hydration Error)를 막는다: 마운트 전에는 항상 null을 렌더하고,
  // 마운트 후에만 sessionStorage를 읽어 파생한다. (KAN-219)
  const [mounted, setMounted] = useState(false)
  const [bio, setBio] = useState('')
  const [instagramId, setInstagramId] = useState('')
  const [job, setJob] = useState('')
  const [mbti, setMbti] = useState<(string | null)[]>([null, null, null, null])
  const [formError, setFormError] = useState<string | null>(null)

  const registerAndLogin = useRegisterAndLogin()

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 클라이언트 마운트 신호용 1회성 플래그
    setMounted(true)
  }, [])

  const step1Data = useMemo<Step1Data | null>(() => {
    if (!mounted) return null
    const raw = sessionStorage.getItem(REGISTER_SESSION_KEY)
    if (!raw) return null
    try {
      return JSON.parse(raw) as Step1Data
    } catch {
      return null
    }
  }, [mounted])

  useEffect(() => {
    if (mounted && !step1Data) {
      router.replace('/register')
    }
  }, [mounted, step1Data, router])

  const mbtiString = mbti.every((v) => v !== null) ? mbti.join('') : undefined

  const handleMbtiSelect = (colIndex: number, value: string) => {
    setMbti((prev) => {
      const next = [...prev]
      next[colIndex] = prev[colIndex] === value ? null : value
      return next
    })
  }

  const handleSubmit = () => {
    if (!step1Data) return
    setFormError(null)

    const normalizedInstagramId = instagramId.trim().replace(/^@+/, '')

    registerAndLogin.mutate(
      {
        ...step1Data,
        intro: bio || undefined,
        instagramId: normalizedInstagramId || undefined,
        job: job || undefined,
        mbti: mbtiString,
      },
      {
        onSuccess: () => {
          sessionStorage.removeItem(REGISTER_SESSION_KEY)
          // 가입 완료 후 홈으로 이동하더라도 전역 안내를 유지한다. (KAN-227)
          showToast(t('welcomeToast'), 'welcome')
        },
        onError: (error) => {
          const code = getApiErrorCode(error)
          if (code === 'EMAIL_ALREADY_EXISTS' || code === 'EMAIL_NOT_VERIFIED') {
            sessionStorage.setItem(
              REGISTER_EMAIL_ERROR_KEY,
              code === 'EMAIL_ALREADY_EXISTS'
                ? tCommon('errors.EMAIL_ALREADY_EXISTS')
                : tCommon('errors.EMAIL_NOT_VERIFIED')
            )
            router.push('/register')
            return
          }
          setFormError(resolveApiErrorMessage(error, tCommon))
        },
      }
    )
  }

  // 마운트 전(또는 세션 데이터 없음)에는 렌더하지 않아 Hydration 불일치를 피한다. (KAN-219)
  if (!mounted || !step1Data) return null

  return (
    <div className="min-h-screen lg:min-h-0 bg-background">
      <header className="sticky top-0 z-30 lg:hidden bg-card/85 backdrop-blur-md border-b border-tag-bg/50">
        <div className="flex items-center px-4 py-3">
          <button
            onClick={handleBack}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center"
            aria-label={tCommon('back')}
          >
            <ArrowLeft size={20} className="text-foreground" />
          </button>
          <h1 className="flex-1 text-center text-base font-bold text-foreground pr-11">
            {tCommon('register')}
          </h1>
        </div>
      </header>

      <div className="md:flex md:flex-col md:px-6">
        <div className="md:my-10 md:mx-auto md:w-full md:max-w-[520px] md:rounded-card md:border md:border-tag-bg/60 md:bg-card md:p-8 md:shadow-sm lg:my-12 lg:p-10">
          <div className="hidden lg:flex items-center mb-3">
            <button
              type="button"
              onClick={handleBack}
              className="min-w-[44px] min-h-[44px] -ml-2 flex items-center justify-center rounded-full hover:bg-tag-bg/60 transition-colors cursor-pointer"
              aria-label={tCommon('back')}
            >
              <ArrowLeft size={20} className="text-foreground" />
            </button>
            <h1 className="flex-1 text-center text-xl font-bold text-foreground pr-9">
              {tCommon('register')}
            </h1>
          </div>

          <div className="flex justify-center gap-2 pt-6 pb-2 md:pt-0 md:pb-4">
            <div className="w-2.5 h-2.5 rounded-full bg-primary opacity-30" />
            <div className="w-2.5 h-2.5 rounded-full bg-primary" />
          </div>

          <div className="px-6 pt-4 pb-10 md:p-0 flex flex-col gap-6">
            <p className="text-center text-sm text-tag-text">{t('intro')}</p>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-foreground">
                {t('bioLabel')} <span className="text-tag-text font-normal">{t('optional')}</span>
              </label>
              <input
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder={t('bioPlaceholder')}
                maxLength={500}
                className="w-full px-4 py-3 rounded-input border border-tag-bg md:border-tag-text/20 bg-card md:bg-background/60 text-foreground placeholder:text-tag-text focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-foreground">
                {t('instagramLabel')} <span className="text-tag-text font-normal">{t('optional')}</span>
              </label>
              <input
                value={instagramId}
                onChange={(e) => setInstagramId(e.target.value)}
                placeholder={t('instagramPlaceholder')}
                maxLength={100}
                className="w-full px-4 py-3 rounded-input border border-tag-bg md:border-tag-text/20 bg-card md:bg-background/60 text-foreground placeholder:text-tag-text focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-foreground block mb-2">{t('jobLabel')}</label>
              <JobSelect
                value={job}
                onChange={setJob}
                triggerClassName="md:bg-background/60 md:border-tag-text/20"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-foreground block mb-2">{t('mbtiLabel')}</label>
              <MbtiSelector
                value={mbti}
                onSelect={handleMbtiSelect}
                resultText={mbtiString ? t('mbtiResult', { mbti: mbtiString }) : undefined}
              />
            </div>

            {formError && (
              <p className="text-sm text-primary text-center">{formError}</p>
            )}

            <div className="flex gap-3 mt-2">
              <Button
                type="button"
                variant="outlined"
                size="lg"
                className="flex-1 cursor-pointer"
                onClick={handleBack}
              >
                {tCommon('previous')}
              </Button>
              <Button
                variant="primary"
                size="lg"
                className="flex-1 cursor-pointer"
                onClick={handleSubmit}
                isLoading={registerAndLogin.isPending}
              >
                {tCommon('start')}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
