'use client'

import { useEffect, useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { ChevronRight, MessageCircle, MoreHorizontal } from 'lucide-react'
import dayjs from 'dayjs'
import { useTranslations } from 'next-intl'
import { ApiErrorMessage, EmptyState, LoadingSpinner } from '@/components/ui'
import { useChatRooms, useHideRoom, useLeaveRoom, useOpenInquiry } from '@/lib/hooks/useChat'
import { useLongPress } from '@/lib/hooks/useLongPress'
import { useRequireAuth } from '@/lib/hooks/useRequireAuth'
import { useToastStore } from '@/lib/store/toastStore'
import { resolveApiErrorMessage } from '@/lib/utils/apiError'
import { getMessagePreview } from '@/lib/utils/chatMessage'
import type { ChatRoomSummary } from '@/lib/api/types'
import ChatActionSheet from './ChatActionSheet'
import ChatAvatar from './ChatAvatar'
import ChatDialog from './ChatDialog'
import ChatPushBanner from './ChatPushBanner'

interface ChatRoomRowProps {
  name: string
  isInquiry: boolean
  isActive: boolean
  memberCount: number
  preview: string
  time: string
  unreadCount: number
  onOpen: () => void
  onLongPress: () => void
}

function ChatRoomRow({
  name,
  isInquiry,
  isActive,
  memberCount,
  preview,
  time,
  unreadCount,
  onOpen,
  onLongPress,
}: ChatRoomRowProps) {
  const t = useTranslations('chat.list')
  const longPress = useLongPress(onLongPress)
  const lastPointerTypeRef = useRef('')

  const handleContextMenu = (e: MouseEvent<HTMLDivElement>) => {
    if (lastPointerTypeRef.current === 'touch') {
      longPress.onContextMenu(e)
      return
    }
    e.preventDefault()
    onLongPress()
  }

  return (
    <li>
      <div
        onPointerDownCapture={(e) => {
          lastPointerTypeRef.current = e.pointerType
        }}
        onContextMenu={handleContextMenu}
        className={`group relative flex items-center transition-colors ${
          isActive ? 'bg-primary-light/60' : 'hover:bg-tag-bg/40'
        }`}
      >
        <button
          type="button"
          onClick={onOpen}
          onPointerDown={longPress.onPointerDown}
          onPointerMove={longPress.onPointerMove}
          onPointerUp={longPress.onPointerUp}
          onPointerLeave={longPress.onPointerLeave}
          onPointerCancel={longPress.onPointerCancel}
          onClickCapture={longPress.onClickCapture}
          aria-current={isActive ? 'page' : undefined}
          className="flex min-w-0 flex-1 cursor-pointer select-none items-center gap-3 px-4 py-3 text-left [-webkit-touch-callout:none] active:bg-tag-bg/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary lg:pr-2"
        >
          {isInquiry ? (
            <ChatAvatar name={name} avatarUrl={null} isHouse />
          ) : (
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-tag-bg text-sm font-bold text-tag-text">
              {memberCount}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-1.5">
              <span className="truncate text-[15px] font-semibold text-foreground">{name}</span>
              <span className="shrink-0 text-xs text-tag-text/70">{memberCount}</span>
            </div>
            <p className="mt-0.5 truncate text-[13px] text-tag-text">{preview}</p>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1 self-start pt-0.5">
            <span className="text-xs text-tag-text/70">{time}</span>
            {unreadCount > 0 && (
              <span className="min-w-[18px] rounded-full bg-primary px-1.5 text-center text-xs font-bold leading-[18px] text-white">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </div>
        </button>
        <button
          type="button"
          onClick={onLongPress}
          aria-label={t('roomActions', { name })}
          className="mr-2 hidden h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-tag-text opacity-0 transition-opacity hover:bg-tag-bg hover:text-foreground group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:inline-flex"
        >
          <MoreHorizontal size={16} />
        </button>
      </div>
    </li>
  )
}

export default function ChatRoomList() {
  const t = useTranslations('chat')
  const tCommon = useTranslations('common')
  const router = useRouter()
  const pathname = usePathname()
  const { isLoggedIn, isInitialized, requireAuth } = useRequireAuth()
  const showToast = useToastStore((s) => s.show)
  const { data: rooms, isLoading, isError, refetch } = useChatRooms()
  const openInquiry = useOpenInquiry()
  const hideRoom = useHideRoom()
  const leaveRoom = useLeaveRoom()
  const [sheetRoom, setSheetRoom] = useState<ChatRoomSummary | null>(null)
  const [leaveRoomId, setLeaveRoomId] = useState<string | null>(null)

  useEffect(() => {
    if (isInitialized && !isLoggedIn) requireAuth()
  }, [isInitialized, isLoggedIn, requireAuth])

  const showError = (error: unknown) => showToast(resolveApiErrorMessage(error, tCommon), 'error')

  const handleOpenInquiry = () =>
    openInquiry.mutate(undefined, {
      onSuccess: ({ roomId }) => router.push(`/chat/${roomId}`),
      onError: showError,
    })

  const handleHide = (roomId: string) =>
    hideRoom.mutate(roomId, {
      onSuccess: () => {
        showToast(t('list.hidden'))
        if (pathname === `/chat/${roomId}`) router.replace('/chat')
      },
      onError: showError,
    })

  const handleLeave = () => {
    if (!leaveRoomId) return
    const targetRoomId = leaveRoomId
    leaveRoom.mutate(targetRoomId, {
      onSuccess: () => {
        setLeaveRoomId(null)
        showToast(t('list.left'))
        if (pathname === `/chat/${targetRoomId}`) router.replace('/chat')
      },
      onError: showError,
    })
  }

  const formatTime = (iso: string) => {
    const date = dayjs(iso)
    return date.isSame(dayjs(), 'day') ? date.format('HH:mm') : date.format(t('list.dateFormat'))
  }

  let listBody
  if (!isInitialized || isLoading) {
    listBody = (
      <div className="flex justify-center py-12">
        <LoadingSpinner />
      </div>
    )
  } else if (isError) {
    listBody = <ApiErrorMessage message={t('list.loadError')} onRetry={() => refetch()} />
  } else if (!rooms || rooms.length === 0) {
    listBody = <EmptyState icon={MessageCircle} title={t('list.empty')} />
  } else {
    listBody = (
      <ul>
        {rooms.map((room) => (
          <ChatRoomRow
            key={room.id}
            name={room.name}
            isInquiry={room.type === 'INQUIRY'}
            isActive={pathname === `/chat/${room.id}`}
            memberCount={room.memberCount}
            preview={room.lastMessage ? getMessagePreview(room.lastMessage, t) : ''}
            time={room.lastMessage ? formatTime(room.lastMessage.createdAt) : ''}
            unreadCount={room.unreadCount}
            onOpen={() => router.push(`/chat/${room.id}`)}
            onLongPress={() => setSheetRoom(room)}
          />
        ))}
      </ul>
    )
  }

  return (
    <div className="min-h-full bg-card pb-4">
      <ChatPushBanner />
      <button
        type="button"
        onClick={handleOpenInquiry}
        disabled={openInquiry.isPending || !isLoggedIn}
        className="flex w-full cursor-pointer items-center gap-3 border-b border-tag-bg px-4 py-3 text-left transition-colors hover:bg-tag-bg/40 active:bg-tag-bg/50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <ChatAvatar name={tCommon('brand')} avatarUrl={null} isHouse />
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-semibold text-foreground">{t('list.inquiryCta')}</p>
          <p className="mt-0.5 truncate text-[13px] text-tag-text">{t('list.inquiryCtaDescription')}</p>
        </div>
        <ChevronRight size={18} className="shrink-0 text-tag-text" />
      </button>

      {listBody}

      {sheetRoom && (
        <ChatActionSheet
          actions={[
            sheetRoom.type === 'INQUIRY'
              ? { key: 'hide', label: t('list.hide'), onSelect: () => handleHide(sheetRoom.id) }
              : { key: 'leave', label: t('list.leave'), danger: true, onSelect: () => setLeaveRoomId(sheetRoom.id) },
          ]}
          onClose={() => setSheetRoom(null)}
        />
      )}

      {leaveRoomId && (
        <ChatDialog
          title={t('list.leaveConfirmTitle')}
          description={t('list.leaveConfirmDescription')}
          confirmLabel={t('list.leave')}
          isPending={leaveRoom.isPending}
          onConfirm={handleLeave}
          onClose={() => setLeaveRoomId(null)}
        />
      )}
    </div>
  )
}
