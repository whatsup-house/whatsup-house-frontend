import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { useTranslations } from 'next-intl'

export default function HomeStoryBanner() {
  const t = useTranslations('home.storyBanner')

  return (
    <section className="px-4 pt-2 pb-6 md:max-w-[1280px] md:mx-auto md:px-6 lg:px-8 lg:pt-6 lg:pb-12">
      <Link
        href="/story/whatsup-house"
        className="group relative block w-full overflow-hidden rounded-card bg-foreground min-h-[200px] lg:min-h-[280px] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      >
        <Image
          src="/home/desktop-background.jpeg"
          alt=""
          fill
          sizes="(min-width: 1280px) 1216px, 100vw"
          className="object-cover object-center transition-transform duration-500 motion-reduce:transition-none group-hover:scale-[1.02]"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-r from-foreground/85 via-foreground/65 to-foreground/40"
        />
        <div className="relative z-10 flex min-h-[200px] lg:min-h-[280px] flex-col justify-center px-6 py-7 lg:px-12 lg:py-10 text-white">
          <p className="font-brand-script text-2xl lg:text-3xl text-white/90">
            {t('eyebrow')}
          </p>
          <h2 className="mt-1 font-brand-kr text-xl lg:text-3xl font-bold leading-snug">
            {t('title')}
          </h2>
          <p className="mt-2 max-w-xl text-xs lg:text-sm leading-relaxed text-white/85">
            {t('description')}
          </p>
          <span className="mt-5 inline-flex w-fit items-center gap-1.5 rounded-button bg-primary px-5 py-2.5 text-xs lg:text-sm font-bold text-white transition-opacity group-hover:opacity-95">
            <span>{t('cta')}</span>
            <ArrowRight size={15} aria-hidden />
          </span>
        </div>
      </Link>
    </section>
  )
}
