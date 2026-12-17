'use client'

import { useRef } from 'react'
import type { MouseEvent, PointerEvent } from 'react'
import { MoreHorizontal, RotateCw, X } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useLongPress } from '@/lib/hooks/useLongPress'
import { decodeHtmlEntities } from '@/lib/utils/decodeHtmlEntities'
import type { ChatLinkPreview, ChatReaction } from '@/lib/api/types'
import ChatAvatar from './ChatAvatar'

interface ChatMessageBubbleProps {
  isMine: boolean
  // 상대 메시지 연속 묶음의 첫 번째만 아바타·닉네임을 보여준다
  showProfile: boolean
  senderName: string
  isHouseSender: boolean
  // 봇(와썹 AI)이 남긴 자동응답 — 발신자명 옆에 라벨, 아바타는 와썹하우스 로고
  isAiGenerated: boolean
  type: 'TEXT' | 'IMAGE'
  content: string | null
  isDeleted: boolean
  isEdited: boolean
  // 같은 사람이 같은 분에 연달아 보낸 경우 마지막 메시지에만 시간을 붙인다
  time: string | null
  unreadCount: number
  linkPreview: ChatLinkPreview | null
  reactions: ChatReaction[]
  status: 'sent' | 'sending' | 'failed'
  onLongPress: (() => void) | null
  onToggleReaction: (emoji: string) => void
  onOpenImage: (url: string) => void
  onRetry: () => void
  onDiscard: () => void
}

const isHttpUrl = (url: string) => /^https?:\/\//i.test(url)

export default function ChatMessageBubble({
  isMine,
  showProfile,
  senderName,
  isHouseSender,
  isAiGenerated,
  type,
  content,
  isDeleted,
  isEdited,
  time,
  unreadCount,
  linkPreview,
  reactions,
  status,
  onLongPress,
  onToggleReaction,
  onOpenImage,
  onRetry,
  onDiscard,
}: ChatMessageBubbleProps) {
  const t = useTranslations('chat.message')
  const longPress = useLongPress(() => onLongPress?.())
  const lastPointerTypeRef = useRef('')

  const longPressHandlers = onLongPress
    ? {
        ...longPress,
        onPointerDown: (e: PointerEvent<HTMLDivElement>) => {
          lastPointerTypeRef.current = e.pointerType
          longPress.onPointerDown(e)
        },
        onContextMenu: (e: MouseEvent<HTMLDivElement>) => {
          if (lastPointerTypeRef.current === 'touch') {
            longPress.onContextMenu(e)
            return
          }
          e.preventDefault()
          onLongPress()
        },
      }
    : undefined

  const hasMeta = status === 'failed' || unreadCount > 0 || (isEdited && !isDeleted) || !!time

  const bubbleTone = isDeleted
    ? 'bg-tag-bg text-foreground/40'
    : isMine
      ? 'bg-tag-text text-background'
      : 'bg-background text-tag-text'

  let body
  if (isDeleted) {
    body = <p className="px-3 py-2 text-[14px]">{t('deleted')}</p>
  } else if (type === 'IMAGE' && content) {
    body = (
      <button type="button" onClick={() => onOpenImage(content)} className="block">
        {/* eslint-disable-next-line @next/next/no-img-element -- 서명 URL·로컬 blob 미리보기라 next/image 최적화를 거치지 않는다 */}
        <img src={content} alt={t('imageAlt')} className="block h-60 w-60 max-w-full object-cover" />
      </button>
    )
  } else {
    body = <p className="whitespace-pre-wrap break-words px-3 py-2 text-[15px] leading-5">
        {isAiGenerated && content ? decodeHtmlEntities(content) : content}
      </p>
  }

  return (
    <div className={`group flex gap-2 px-3 ${isMine ? 'justify-end' : 'justify-start'} ${showProfile ? 'mt-3' : 'mt-1'}`}>
      {!isMine &&
        (showProfile ? (
          <ChatAvatar name={senderName} avatarUrl={null} isHouse={isHouseSender || isAiGenerated} size="sm" />
        ) : (
          <div className="w-9 shrink-0" />
        ))}
      <div className={`flex min-w-0 max-w-[78%] flex-col ${isMine ? 'items-end' : 'items-start'}`}>
        {!isMine && showProfile && (
          <span className="mb-1 flex items-center gap-1 text-xs text-tag-text">
            {senderName}
            {isAiGenerated && (
              <span className="rounded-full bg-primary-light px-1.5 py-px text-[10px] font-medium text-primary">{t('aiLabel')}</span>
            )}
          </span>
        )}
        <div className={`flex max-w-full items-end gap-1 ${isMine ? 'flex-row-reverse' : ''}`}>
          <div
            {...longPressHandlers}
            className={`min-w-0 select-none overflow-hidden rounded-[12px] [-webkit-touch-callout:none] ${bubbleTone} ${
              status === 'sending' ? 'opacity-50' : ''
            }`}
          >
            {body}
          </div>
          {hasMeta && (
            <div className={`flex shrink-0 flex-col text-xs leading-tight ${isMine ? 'items-end' : 'items-start'}`}>
              {status === 'failed' ? (
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={onRetry}
                    className="relative flex h-6 w-6 items-center justify-center rounded-full after:absolute after:-inset-2.5 after:content-[''] bg-tag-bg text-primary"
                    aria-label={t('retry')}
                  >
                    <RotateCw size={12} />
                  </button>
                  <button
                    type="button"
                    onClick={onDiscard}
                    className="relative flex h-6 w-6 items-center justify-center rounded-full after:absolute after:-inset-2.5 after:content-[''] bg-tag-bg text-tag-text"
                    aria-label={t('discard')}
                  >
                    <X size={12} />
                  </button>
                </div>
              ) : (
                <>
                  {unreadCount > 0 && (
                    <span className="font-bold text-primary" aria-label={t('unread', { count: unreadCount })}>
                      {unreadCount}
                    </span>
                  )}
                  {isEdited && !isDeleted && <span className="text-tag-text/70">{t('edited')}</span>}
                  {time && <span className="text-tag-text/70">{time}</span>}
                </>
              )}
            </div>
          )}
          {onLongPress && (
            <button
              type="button"
              onClick={onLongPress}
              aria-label={t('moreActions')}
              className="hidden h-7 w-7 shrink-0 cursor-pointer items-center justify-center self-center rounded-full text-tag-text opacity-0 transition-opacity hover:bg-tag-bg hover:text-foreground group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:inline-flex"
            >
              <MoreHorizontal size={16} />
            </button>
          )}
        </div>
        {status === 'failed' && <span className="mt-0.5 text-xs text-primary">{t('failed')}</span>}
        {linkPreview && !isDeleted && isHttpUrl(linkPreview.url) && (
          <a
            href={linkPreview.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 block w-60 max-w-full overflow-hidden rounded-[12px] border border-tag-bg bg-card"
          >
            {linkPreview.image && isHttpUrl(linkPreview.image) && (
              // eslint-disable-next-line @next/next/no-img-element -- 외부 OG 이미지
              <img src={linkPreview.image} alt="" className="block h-32 w-full object-cover" />
            )}
            <div className="px-3 py-2">
              <p className="line-clamp-1 text-sm font-semibold text-foreground">{linkPreview.title ?? linkPreview.url}</p>
              {linkPreview.description && (
                <p className="mt-0.5 line-clamp-2 text-xs text-tag-text">{linkPreview.description}</p>
              )}
            </div>
          </a>
        )}
        {reactions.length > 0 && !isDeleted && (
          <div className={`mt-1 flex flex-wrap gap-1 ${isMine ? 'justify-end' : ''}`}>
            {reactions.map((reaction) => (
              <button
                key={reaction.emoji}
                type="button"
                onClick={() => onToggleReaction(reaction.emoji)}
                aria-pressed={reaction.mine}
                className={`flex items-center gap-0.5 rounded-full border bg-card px-2 py-0.5 text-xs ${
                  reaction.mine ? 'border-primary text-primary' : 'border-tag-bg text-tag-text'
                }`}
              >
                <span>{reaction.emoji}</span>
                <span>{reaction.count}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
