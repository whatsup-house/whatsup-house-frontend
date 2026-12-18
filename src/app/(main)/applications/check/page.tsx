import { Suspense } from 'react'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import ApplicationCheckContent from '@/components/mypage/ApplicationCheckContent'

export default function ApplicationCheckPage() {
  return (
    <div className="min-h-screen lg:min-h-[calc(100vh-4rem)] bg-background">
      <Suspense fallback={<div className="flex min-h-[60vh] items-center justify-center py-20"><LoadingSpinner /></div>}>
        <ApplicationCheckContent />
      </Suspense>
    </div>
  )
}
