import { test, expect, type Page } from '@playwright/test'
import {
  MOCK_GATHERING_ID,
  MOCK_OPEN_DATE,
  mockChatApis,
  mockFeedApis,
  mockGatheringApis,
  mockHomeApis,
  mockReviewApis,
  mockAdminProfile,
  setupAdminContext,
  setupGuestContext,
} from '../fixtures/mocks'

const LOCALES = ['ko', 'en', 'ja', 'zh', 'es'] as const

const PUBLIC_VIEWPORTS = [
  { name: 'desktop-1440', width: 1440, height: 900 },
  { name: 'desktop-1280', width: 1280, height: 800 },
  { name: 'tablet-768', width: 768, height: 1024 },
] as const

const PUBLIC_ROUTES = [
  { path: '/', label: 'home', readySelector: 'main' },
  { path: '/gatherings', label: 'gatherings-calendar', readySelector: 'main h2' },
  { path: '/gatherings?view=card', label: 'gatherings-card', readySelector: 'main h2' },
  { path: `/gatherings/${MOCK_GATHERING_ID}`, label: 'gathering-detail', readySelector: 'main h1' },
  { path: '/reviews', label: 'reviews', readySelector: 'main' },
  { path: '/feed', label: 'feed', readySelector: '[data-testid="feed"]' },
  { path: '/story/whatsup-house', label: 'story', readySelector: 'main h1' },
  { path: '/login', label: 'login', readySelector: 'main form' },
  { path: '/register', label: 'register', readySelector: 'main form' },
] as const

async function setupPublicPage(page: Page, locale = 'ko') {
  await page.context().addCookies([
    { name: 'NEXT_LOCALE', value: locale, domain: 'localhost', path: '/' },
    // 태블릿/모바일(< 1024px)에서 '/' 진입 시 /welcome 리다이렉트를 건너뛴다.
    { name: 'wh_seen_welcome', value: '1', domain: 'localhost', path: '/' },
  ])
  await setupGuestContext(page)
  await mockHomeApis(page)
  await mockGatheringApis(page)
  await mockReviewApis(page)
  await mockFeedApis(page)
}

async function assertNoHorizontalOverflow(page: Page) {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }))
  expect(metrics.scrollWidth, `overflow: scrollWidth=${metrics.scrollWidth}, innerWidth=${metrics.innerWidth}`).toBeLessThanOrEqual(
    metrics.innerWidth,
  )
}

async function assertDesktopHeaderLayout(page: Page) {
  const desktopHeader = page.locator('header:has(nav)')
  await expect(desktopHeader).toBeVisible()

  const headerMetrics = await desktopHeader.evaluate((header) => {
    const inner = header.firstElementChild as HTMLElement | null
    const headerRect = header.getBoundingClientRect()
    const items = Array.from(header.querySelectorAll<HTMLElement>('nav a, a[href="/login"], a[href="/register"], a[href="/admin"], a[href="/mypage"]'))
    const wrappedOrClipped = items
      .map((el) => {
        const rect = el.getBoundingClientRect()
        return {
          text: el.textContent?.trim() ?? '',
          height: rect.height,
          left: rect.left,
          right: rect.right,
          clipped: el.scrollWidth > el.clientWidth + 1,
        }
      })
      .filter((item) => item.height > 44 || item.right > window.innerWidth || item.left < 0 || item.clipped)

    return {
      innerScrollWidth: inner ? inner.scrollWidth : 0,
      innerClientWidth: inner ? inner.clientWidth : 0,
      headerRight: headerRect.right,
      innerWidth: window.innerWidth,
      wrappedOrClipped,
    }
  })

  expect(headerMetrics.innerScrollWidth).toBeLessThanOrEqual(headerMetrics.innerClientWidth + 1)
  expect(headerMetrics.headerRight).toBeLessThanOrEqual(headerMetrics.innerWidth)
  expect(headerMetrics.wrappedOrClipped).toEqual([])
}

test.describe('반응형 레이아웃 - 공개 경로 및 뷰포트 검증', () => {
  for (const vp of PUBLIC_VIEWPORTS) {
    test.describe(`${vp.name} (${vp.width}x${vp.height})`, () => {
      test.beforeEach(async ({ page }) => {
        await page.setViewportSize({ width: vp.width, height: vp.height })
        await setupPublicPage(page, 'ko')
      })

      for (const route of PUBLIC_ROUTES) {
        test(`${route.label} (${route.path}) 경로에서 가로 스크롤 없이 핵심 콘텐츠가 렌더링된다`, async ({ page }) => {
          await page.goto(route.path, { waitUntil: 'domcontentloaded' })
          await expect(page.locator(route.readySelector).first()).toBeVisible()

          if (route.path === '/') {
            if (vp.width >= 1024) {
              await expect(page.getByRole('heading', { name: '이번 달 게더링 일정' })).toBeVisible()
            } else {
              // 모바일/태블릿(< 1024px) 히어로 슬라이드 이미지 sizes가 태블릿 폭(100vw)을 수용하는지 검증
              const heroImgSizes = await page.locator('.lg\\:hidden img[sizes]').first().getAttribute('sizes')
              expect(heroImgSizes).toContain('1023px')
            }
            await expect(page.getByRole('heading', { name: '이번 주 가장 많이 본 게더링' })).toBeVisible()
            await expect(page.getByRole('heading', { name: '다녀온 사람들의 후기' })).toBeVisible()
          } else if (route.path === '/gatherings') {
            await expect(page.getByRole('status')).toHaveCount(0)
            const openDay = String(Number(MOCK_OPEN_DATE.slice(-2)))
            await page.locator('button').filter({ hasText: new RegExp(`^${openDay}$`) }).first().click()
            await expect(page.getByText('퇴근 게더링').first()).toBeVisible()
            if (vp.width >= 1024) {
              const cardImgSizes = await page.locator('main img[sizes]').first().getAttribute('sizes')
              expect(cardImgSizes).toContain('62vw')
            }
          } else if (route.path === '/gatherings?view=card') {
            await expect(page.getByText('퇴근 게더링').first()).toBeVisible()
          } else if (route.path === `/gatherings/${MOCK_GATHERING_ID}`) {
            await expect(page.getByRole('heading', { name: '퇴근 게더링' })).toBeVisible()
            await expect(page.getByRole('button', { name: '신청하기' })).toBeVisible()
          } else if (route.path === '/reviews') {
            await expect(page.getByText('퇴근하고 팜팜발리에서 처음 만난 분들인데')).toBeVisible()
          } else if (route.path === '/story/whatsup-house') {
            await expect(page.getByRole('link', { name: '게더링 둘러보기' })).toBeVisible()
          }

          await assertNoHorizontalOverflow(page)
        })
      }
    })
  }
})

test.describe('브레이크포인트 경계값 검증 (1024px 기준 전환)', () => {
  test.beforeEach(async ({ page }) => {
    await setupPublicPage(page, 'ko')
  })

  for (const vp of [
    { width: 1440, height: 900 },
    { width: 1024, height: 800 },
  ]) {
    test(`>= 1024px (${vp.width}x${vp.height})에서 DesktopHeader와 DesktopFooter가 노출되고 BottomNav는 숨겨진다`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height })

      await page.goto('/', { waitUntil: 'domcontentloaded' })
      await expect(page.locator('header:has(nav)')).toBeVisible()
      await expect(page.locator('main ~ nav')).toBeHidden()
      await expect(page.locator('footer')).toBeVisible()

      // 고정 높이 경로(/feed)에서는 DesktopFooter가 숨겨진다
      await page.goto('/feed', { waitUntil: 'domcontentloaded' })
      await expect(page.getByTestId('feed')).toBeVisible()
      await expect(page.locator('header:has(nav)')).toBeVisible()
      await expect(page.locator('main ~ nav')).toBeHidden()
      await expect(page.locator('footer')).toHaveCount(0)
    })
  }

  for (const vp of [
    { width: 1023, height: 800 },
    { width: 768, height: 1024 },
    { width: 390, height: 844 },
  ]) {
    test(`< 1024px (${vp.width}x${vp.height})에서 DesktopHeader/Footer가 숨겨지고 BottomNav가 노출된다`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height })

      await page.goto('/', { waitUntil: 'domcontentloaded' })
      await expect(page.locator('header:has(nav)')).toBeHidden()
      await expect(page.locator('footer')).toBeHidden()
      await expect(page.locator('main ~ nav')).toBeVisible()

      await page.goto('/gatherings', { waitUntil: 'domcontentloaded' })
      await expect(page.locator('header:has(nav)')).toBeHidden()
      await expect(page.locator('footer')).toBeHidden()
      await expect(page.locator('main ~ nav')).toBeVisible()
    })
  }
})

test.describe('5개 로케일 데스크탑 UI 검증 (ko, en, ja, zh, es)', () => {
  for (const vp of [
    { width: 1280, height: 800 },
    { width: 1024, height: 800 },
  ]) {
    for (const locale of LOCALES) {
      test(`${locale} 로케일 (${vp.width}x${vp.height})에서 홈, 게더링 목록, 게더링 상세가 오버플로우 없이 렌더링된다`, async ({ page }) => {
        await page.setViewportSize({ width: vp.width, height: vp.height })
        await setupPublicPage(page, locale)

        // 1. 홈 (/)
        await page.goto('/', { waitUntil: 'domcontentloaded' })
        await expect(page.locator('html')).toHaveAttribute('lang', locale)
        await assertDesktopHeaderLayout(page)
        await expect(page.locator('footer')).toBeVisible()
        const footerOverflow = await page.locator('footer').evaluate((el) => el.scrollWidth > el.clientWidth)
        expect(footerOverflow).toBe(false)
        await assertNoHorizontalOverflow(page)

        // 2. 게더링 목록 (/gatherings)
        await page.goto('/gatherings', { waitUntil: 'domcontentloaded' })
        await assertDesktopHeaderLayout(page)
        await expect(page.getByRole('status')).toHaveCount(0)
        const openDay = String(Number(MOCK_OPEN_DATE.slice(-2)))
        await page.locator('button').filter({ hasText: new RegExp(`^${openDay}$`) }).first().click()
        await expect(page.getByText('퇴근 게더링').first()).toBeVisible()
        await assertNoHorizontalOverflow(page)

        // 3. 게더링 상세 (/gatherings/${MOCK_GATHERING_ID})
        await page.goto(`/gatherings/${MOCK_GATHERING_ID}`, { waitUntil: 'domcontentloaded' })
        await assertDesktopHeaderLayout(page)
        const aside = page.locator('aside')
        await expect(aside).toBeVisible()
        await expect(aside.getByRole('heading', { name: '퇴근 게더링' })).toBeVisible()
        const asideOverflow = await aside.evaluate((el) => el.scrollWidth > el.clientWidth + 1)
        expect(asideOverflow).toBe(false)
        await assertNoHorizontalOverflow(page)
      })
    }
  }

  for (const locale of LOCALES) {
    test(`${locale} 로케일 (1024x800) 로그인 관리자 상태에서 GNB가 오버플로우 없이 표시된다`, async ({ page }) => {
      await page.setViewportSize({ width: 1024, height: 800 })
      await page.context().addCookies([
        { name: 'NEXT_LOCALE', value: locale, domain: 'localhost', path: '/' },
        { name: 'wh_seen_welcome', value: '1', domain: 'localhost', path: '/' },
      ])
      await setupAdminContext(page)
      // 긴 닉네임 + 미읽음 배지 조합에서도 1024px 경계 오버플로우가 없는지 검증
      await page.route('**/api/users/me', (route) =>
        route.fulfill({
          json: {
            success: true,
            message: 'OK',
            data: { ...mockAdminProfile, nickname: '매니저닉네임길게테스트' },
          },
        }),
      )
      await mockHomeApis(page)
      await mockGatheringApis(page)
      await mockChatApis(page)
      await page.route('**/api/dining/applications/me', (route) =>
        route.fulfill({ json: { success: true, message: 'OK', data: [] } }),
      )
      await page.route('**/api/notifications/unread-count', (route) =>
        route.fulfill({ json: { success: true, message: 'OK', data: { unreadCount: 3 } } }),
      )

      await page.goto('/', { waitUntil: 'domcontentloaded' })
      await expect(page.locator('html')).toHaveAttribute('lang', locale)
      await expect(page.locator('header:has(nav) a[href="/admin"]')).toBeVisible()
      await assertDesktopHeaderLayout(page)
      await assertNoHorizontalOverflow(page)
    })
  }
})
