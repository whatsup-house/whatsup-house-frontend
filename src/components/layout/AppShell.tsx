import ToastHost from '@/components/ui/ToastHost'
import DialogHost from '@/components/ui/DialogHost'

interface AppShellProps {
  children: React.ReactNode
}

/**
 * 공용 앱 셸.
 * 문서 스크롤 기반 반응형 레이아웃을 구성하고 전역 토스트, 다이얼로그 호스트를 마운트한다.
 * (main), (auth) 그룹 레이아웃과 루트 에러 화면이 공통으로 사용한다. admin은 그룹 밖이라 셸이 적용되지 않는다.
 */
export default function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {children}
      <ToastHost />
      <DialogHost />
    </div>
  )
}
