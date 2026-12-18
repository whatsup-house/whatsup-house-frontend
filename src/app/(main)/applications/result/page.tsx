import { Suspense } from 'react'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import TokenApplicationResultRoute from '@/components/gathering/TokenApplicationResultRoute'

export default function ApplicationResultPage() {
  return (
    <div className="min-h-screen lg:min-h-[calc(100vh-4rem)] bg-background">
      <Suspense fallback={<div className="flex min-h-[60vh] items-center justify-center py-20"><LoadingSpinner /></div>}>
        <TokenApplicationResultRoute />
      </Suspense>
    </div>
  )
}
