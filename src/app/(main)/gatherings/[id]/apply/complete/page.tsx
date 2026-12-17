'use client'

import { Suspense, use } from 'react'
import { LoadingSpinner } from '@/components/ui'
import ApplicationResultRoute from '@/components/gathering/ApplicationResultRoute'

function ApplyCompleteContent({ id }: { id: string }) {
  return <ApplicationResultRoute gatheringId={id} fallbackMode="completed" />
}

export default function ApplyCompletePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  return (
    <div className="min-h-screen lg:min-h-0 bg-background">
      <Suspense
        fallback={
          <div className="flex justify-center items-center min-h-screen lg:min-h-[calc(100vh-4rem)] bg-background md:max-w-[560px] md:mx-auto md:px-6 md:py-12">
            <LoadingSpinner size="lg" />
          </div>
        }
      >
        <ApplyCompleteContent id={id} />
      </Suspense>
    </div>
  )
}
