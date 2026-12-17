'use client'

import { usePathname } from 'next/navigation'
import AppShell from '@/components/layout/AppShell'
import BottomNav from '@/components/layout/BottomNav'
import DesktopFooter from '@/components/layout/DesktopFooter'
import DesktopHeader from '@/components/layout/DesktopHeader'
import TopNav from '@/components/layout/TopNav'
import ToastHost from '@/components/ui/ToastHost'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  // /welcome은 TopNav, BottomNav가 없는 자체 풀스크린 랜딩이다.
  if (pathname === '/welcome') {
    return (
      <div className="min-h-screen flex flex-col bg-background text-foreground">
        {children}
        <ToastHost />
      </div>
    )
  }

  if (pathname === '/login' || pathname === '/register') {
    return (
      <AppShell>
        <TopNav />
        <main className="flex-1">{children}</main>
        <DesktopFooter />
        <BottomNav />
      </AppShell>
    )
  }

  return (
    <AppShell>
      <DesktopHeader />
      <div className="flex-1">{children}</div>
      <DesktopFooter />
    </AppShell>
  )
}
