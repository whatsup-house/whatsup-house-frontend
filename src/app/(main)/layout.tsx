import BottomNav from '@/components/layout/BottomNav'
import DesktopFloatingActions from '@/components/layout/DesktopFloatingActions'
import DesktopFooter from '@/components/layout/DesktopFooter'
import HomeAuthRedirect from '@/components/auth/HomeAuthRedirect'
import TopNav from '@/components/layout/TopNav'
import AppShell from '@/components/layout/AppShell'

export default function MainLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <AppShell>
      <HomeAuthRedirect />
      <TopNav />
      <main className="flex-1">{children}</main>
      <DesktopFooter />
      <DesktopFloatingActions />
      <BottomNav />
    </AppShell>
  )
}
