import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { STORIES, getStoryBySlug } from '@/lib/constants/stories'

interface StoryPageProps {
  params: Promise<{ slug: string }>
}

// 스토리별 정적 페이지를 빌드 타임에 프리렌더한다 (SEO/AEO). (KAN-254)
export function generateStaticParams() {
  return STORIES.map((story) => ({ slug: story.slug }))
}

export async function generateMetadata({ params }: StoryPageProps): Promise<Metadata> {
  const { slug } = await params
  const story = getStoryBySlug(slug)
  const tStoryRoot = await getTranslations('story')
  const tCommon = await getTranslations('common')
  if (!story) return { title: tStoryRoot('fallbackTitle') }
  const t = await getTranslations(`story.${story.messageKey}`)

  return {
    title: `${t('title')} | ${tCommon('brand')}`,
    description: t('description'),
    openGraph: {
      title: t('title'),
      description: t('description'),
      type: 'article',
      images: [{ url: story.heroImage }],
    },
  }
}

export default async function StoryPage({ params }: StoryPageProps) {
  const { slug } = await params
  const story = getStoryBySlug(slug)
  if (!story) notFound()
  const t = await getTranslations(`story.${story.messageKey}`)
  const tStory = await getTranslations('story')
  const tCommon = await getTranslations('common')
  const sections = t.raw('sections') as Array<{ heading: string; body: string }>

  // AEO용 구조화 데이터 (Article)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: t('title'),
    description: t('description'),
    image: story.heroImage,
    author: { '@type': 'Organization', name: tCommon('brand') },
    publisher: { '@type': 'Organization', name: tCommon('brand') },
  }

  return (
    <article className="bg-background flow-root">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* 히어로 */}
      <div className="md:max-w-[1040px] md:mx-auto md:mt-6 lg:mt-8 md:px-6 lg:px-8">
        <div className="relative aspect-[390/260] w-full overflow-hidden bg-tag-bg md:rounded-card md:aspect-[16/7] md:shadow-sm">
          <Image
            src={story.heroImage}
            alt={t('title')}
            fill
            priority
            sizes="(min-width: 1040px) 976px, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-5 pb-5 pt-12 md:px-8 md:pb-7 md:pt-16 lg:px-10 lg:pb-8">
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-white/85 md:text-xs">
              {t('tagline')}
            </p>
            <h1 className="text-2xl font-bold leading-tight text-white lg:text-4xl">{t('title')}</h1>
          </div>
        </div>
      </div>

      {/* 본문 */}
      <div className="px-5 py-6 md:max-w-[760px] md:mx-auto md:px-6 md:py-10 lg:bg-card lg:rounded-card lg:border lg:border-tag-bg/60 lg:p-10 lg:my-8 lg:shadow-sm">
        <p className="text-sm leading-relaxed text-tag-text md:text-base md:leading-7">{t('description')}</p>

        <div className="mt-6 flex flex-col gap-6 md:mt-8 md:gap-8">
          {sections.map((section) => (
            <section key={section.heading}>
              <div className="mb-2 flex items-center gap-2 md:mb-3 md:gap-2.5">
                <div className="h-5 w-1 rounded-full bg-primary md:h-6" />
                <h2 className="text-base font-bold text-foreground md:text-lg lg:text-xl">{section.heading}</h2>
              </div>
              <p className="whitespace-pre-line text-sm leading-relaxed text-tag-text md:text-[15px] md:leading-7">
                {section.body}
              </p>
            </section>
          ))}
        </div>

        <div className="mt-8 sm:mt-10 sm:flex sm:justify-center">
          <Link
            href="/gatherings"
            className="flex min-h-[52px] w-full items-center justify-center rounded-button bg-primary px-5 text-[15px] font-bold text-white transition-opacity hover:opacity-90 sm:w-auto sm:min-w-[260px] sm:mx-auto sm:px-8"
          >
            {tStory('cta')}
          </Link>
        </div>
      </div>
    </article>
  )
}
