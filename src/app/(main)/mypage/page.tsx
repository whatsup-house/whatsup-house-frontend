'use client'

import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import MyProfile, { type MyPageTabKey } from '@/components/mypage/MyProfile'
import MyApplicationList from '@/components/mypage/MyApplicationList'
import MyReviewList from '@/components/mypage/MyReviewList'

const TABS: { key: MyPageTabKey; labelKey: 'profile' | 'applications' | 'reviews' }[] = [
  { key: 'profile', labelKey: 'profile' },
  { key: 'applications', labelKey: 'applications' },
  { key: 'reviews', labelKey: 'reviews' },
]

function isTabKey(value: string | null): value is MyPageTabKey {
  return TABS.some((tab) => tab.key === value)
}

function MyPageContent() {
  const t = useTranslations('mypage.tabs')
  const router = useRouter()
  const searchParams = useSearchParams()
  // 쿼리파라미터(tab)로 진입 탭을 결정한다. 잘못된 값이면 프로필로 폴백. (KAN-259)
  const tabParam = searchParams.get('tab')
  const resolvedTab: MyPageTabKey = isTabKey(tabParam) ? tabParam : 'profile'
  const [activeTab, setActiveTab] = useState<MyPageTabKey>(resolvedTab)
  const [prevTabParam, setPrevTabParam] = useState(tabParam)

  // 클라이언트 네비게이션으로 URL의 tab 쿼리가 바뀔 때도 activeTab을 동기화한다.
  if (tabParam !== prevTabParam) {
    setPrevTabParam(tabParam)
    setActiveTab(resolvedTab)
  }

  const handleTabChange = (key: MyPageTabKey) => {
    setActiveTab(key)
    const nextUrl = key === 'profile' ? '/mypage' : `/mypage?tab=${key}`
    router.replace(nextUrl, { scroll: false })
  }

  const tabBar = (
    <div className="flex lg:gap-1.5">
      {TABS.map((tab) => (
        <button
          key={tab.key}
          onClick={() => handleTabChange(tab.key)}
          className={`flex-1 py-3 text-sm font-medium transition-colors lg:py-2.5 lg:rounded-input lg:border-b-0 lg:cursor-pointer ${
            activeTab === tab.key
              ? 'text-primary border-b-2 border-primary lg:bg-primary-light lg:font-bold'
              : 'text-tag-text lg:hover:bg-tag-bg/50 lg:hover:text-foreground'
          }`}
        >
          {t(tab.labelKey)}
        </button>
      ))}
    </div>
  )

  return (
    <MyProfile
      activeTab={activeTab}
      tabBar={tabBar}
      applicationsContent={<MyApplicationList />}
      reviewsContent={<MyReviewList />}
    />
  )
}

export default function MyPage() {
  return (
    <Suspense fallback={null}>
      <MyPageContent />
    </Suspense>
  )
}
