'use client'

import { usePathname } from 'next/navigation'
import ChatRoomList from '@/components/chat/ChatRoomList'
import ChatSocketConnector from '@/components/chat/ChatSocketConnector'

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isRootChat = pathname === '/chat'

  return (
    <>
      <ChatSocketConnector />
      <div className="lg:max-w-[1200px] lg:w-full lg:mx-auto lg:h-[calc(100dvh-4rem-1px)] lg:px-8 lg:py-5">
        <div className="lg:h-full lg:bg-card lg:rounded-card lg:border lg:border-tag-bg lg:shadow-sm lg:overflow-hidden lg:flex">
          <aside
            className={`${
              isRootChat ? 'flex flex-col' : 'hidden lg:flex lg:flex-col'
            } lg:w-[340px] lg:shrink-0 lg:border-r lg:border-tag-bg lg:overflow-y-auto`}
          >
            <ChatRoomList />
          </aside>
          <div className={`${isRootChat ? 'hidden lg:block' : 'block'} flex-1 min-w-0 lg:h-full`}>
            {children}
          </div>
        </div>
      </div>
    </>
  )
}
