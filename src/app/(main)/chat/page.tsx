import { MessageCircle } from 'lucide-react'
import { getTranslations } from 'next-intl/server'

export default async function ChatPage() {
  const t = await getTranslations('chat.list')

  return (
    <div className="hidden lg:flex lg:h-full lg:flex-col lg:items-center lg:justify-center lg:gap-3 lg:px-8 lg:text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-tag-bg text-tag-text">
        <MessageCircle size={28} />
      </div>
      <p className="text-base font-semibold text-foreground">{t('desktopEmptyTitle')}</p>
      <p className="max-w-xs text-sm text-tag-text">{t('desktopEmptyDescription')}</p>
    </div>
  )
}
