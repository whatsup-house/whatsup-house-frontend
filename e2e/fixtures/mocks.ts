import type { Page } from '@playwright/test'
import dayjs from 'dayjs'
import type {
  AdminHeroCarouselSlide,
  AdminHomeReview,
  ChatMessage,
  ChatRoomDetail,
  ChatRoomSummary,
  FeedItem,
  FeedMedia,
  FeedResponse,
  GatheringForm,
} from '@/lib/api/types'

// ─── Admin Mock 데이터 (E2E 인터셉트용) ────────────────────────────────────────

export const MOCK_HERO_CAROUSEL_SLIDES: AdminHeroCarouselSlide[] = [
  { id: '1', type: 'CALENDAR',  imageUrl: '/home/home-1.png', title: '5월 게더링 일정',         content: null,           dateLabel: null,       gatheringId: null,                                     sortOrder: 1, isActive: true },
  { id: '2', type: 'GATHERING', imageUrl: '/home/home-2.png', title: '퇴근 게더링',             content: null,           dateLabel: '5월 14일 목', gatheringId: 'c2000000-0000-0000-0000-000000000001', sortOrder: 2, isActive: true },
  { id: '3', type: 'GATHERING', imageUrl: '/home/home-4.png', title: '대학생 게더링',           content: null,           dateLabel: '5월 17일 토', gatheringId: 'c2000000-0000-0000-0000-000000000002', sortOrder: 3, isActive: true },
  { id: '4', type: 'GATHERING', imageUrl: '/home/home-3.png', title: '경찰과 도둑',             content: null,           dateLabel: '5월 25일 일', gatheringId: 'c2000000-0000-0000-0000-000000000004', sortOrder: 4, isActive: true },
  { id: '5', type: 'GATHERING', imageUrl: '/home/home-6.png', title: '썬데이 러닝 클럽 (SRC)', content: null,           dateLabel: '5월 18일 일', gatheringId: 'c2000000-0000-0000-0000-000000000003', sortOrder: 5, isActive: true },
  { id: '6', type: 'STORY',     imageUrl: '/home/home-5.png', title: '우리 젊다',               content: 'Whatsup house', dateLabel: null,      gatheringId: null,                                     sortOrder: 6, isActive: true },
]

export const MOCK_ADMIN_HOME_REVIEWS: AdminHomeReview[] = [
  { reviewId: 'r1', nickname: '예림',   reviewContent: '퇴근하고 팜팜발리에서 처음 만난 분들인데 이렇게 편안할 줄 몰랐어요.', likeCount: 5, gatheringTitle: '퇴근 게더링',            imageUrl: '/review/review1.JPG', homeFeatured: true, homeDisplayOrder: 1, createdAt: '2026-05-10T10:00:00' },
  { reviewId: 'r2', nickname: '지은이', reviewContent: '혼자 가기 망설였는데 다들 너무 자연스럽게 받아줘서 금방 친해졌어요.', likeCount: 5, gatheringTitle: '퇴근 게더링',            imageUrl: '/review/review2.JPG', homeFeatured: true, homeDisplayOrder: 2, createdAt: '2026-05-10T10:00:00' },
  { reviewId: 'r3', nickname: '수아',   reviewContent: '학교도 전공도 다른 사람들이랑 이렇게 이야기가 잘 통할 줄 몰랐어요.', likeCount: 5, gatheringTitle: '대학생 게더링',          imageUrl: '/review/review3.JPG', homeFeatured: true, homeDisplayOrder: 3, createdAt: '2026-05-10T10:00:00' },
  { reviewId: 'r4', nickname: '민준정', reviewContent: '서울대입구역 근처에서 이런 모임이 있는 줄 몰랐어요.',                  likeCount: 4, gatheringTitle: '대학생 게더링',          imageUrl: '/review/review4.JPG', homeFeatured: true, homeDisplayOrder: 4, createdAt: '2026-05-10T10:00:00' },
  { reviewId: 'r5', nickname: '나연강', reviewContent: '혼자 달리기는 힘들었는데 함께 뛰니까 너무 즐거웠어요.',                likeCount: 5, gatheringTitle: '썬데이 러닝 클럽 (SRC)', imageUrl: '/review/review5.JPG', homeFeatured: true, homeDisplayOrder: 5, createdAt: '2026-05-10T10:00:00' },
  { reviewId: 'r6', nickname: '도현임', reviewContent: '페이스 맞춰주는 분위기가 너무 좋았어요.',                              likeCount: 5, gatheringTitle: '썬데이 러닝 클럽 (SRC)', imageUrl: '/review/review6.JPG', homeFeatured: true, homeDisplayOrder: 6, createdAt: '2026-05-10T10:00:00' },
]

// ─── E2E 전용 Mock Data ────────────────────────────────────────────────────────
// DB 시드 및 프론트엔드 컴포넌트 내부 mock과 동일한 ID/데이터를 사용한다.

// DB seed의 gatherings 테이블 UUID
export const MOCK_GATHERING_ID = 'c2000000-0000-0000-0000-000000000001'
export const MOCK_CLOSED_GATHERING_ID = 'c2000000-0000-0000-0000-000000000002'
export const MOCK_OPEN_SESSION_ID = 's2000000-0000-0000-0000-000000000001'
export const MOCK_CLOSED_SESSION_ID = 's2000000-0000-0000-0000-000000000002'
// 달력 현재 월에 점(dot)이 찍히고 다가오는 회차로 인식되도록 오늘 기준 날짜를 사용한다.
export const MOCK_OPEN_DATE = dayjs().date() < dayjs().daysInMonth()
  ? dayjs().add(1, 'day').format('YYYY-MM-DD')
  : dayjs().format('YYYY-MM-DD')
export const MOCK_CLOSED_DATE = dayjs().add(10, 'day').format('YYYY-MM-DD')
export const MOCK_CONFIRMED_DATE = dayjs().add(14, 'day').format('YYYY-MM-DD')

export const mockOpenSession = {
  id: MOCK_OPEN_SESSION_ID,
  eventDate: MOCK_OPEN_DATE,
  startTime: '19:30:00',
  endTime: '21:30:00',
  location: {
    id: 'a2000000-0000-0000-0000-000000000001',
    name: '팜팜발리',
    address: '서울 마포구 와우산로 21길 20',
    naverMapUrl: null,
    kakaoMapUrl: null,
  },
  maxAttendees: 16,
  price: 20000,
  applyDeadlineAt: null,
  status: 'OPEN' as const,
  confirmedCount: 5,
}

export const mockClosedSession = {
  id: MOCK_CLOSED_SESSION_ID,
  eventDate: MOCK_CLOSED_DATE,
  startTime: '15:00:00',
  endTime: '17:30:00',
  location: {
    id: 'a2000000-0000-0000-0000-000000000002',
    name: '서울대입구역',
    address: '서울 관악구 봉천로 559',
    naverMapUrl: null,
    kakaoMapUrl: null,
  },
  maxAttendees: 20,
  price: 15000,
  applyDeadlineAt: null,
  status: 'CLOSED' as const,
  confirmedCount: 20,
}

export const mockGathering = {
  id: MOCK_GATHERING_ID,
  title: '퇴근 게더링',
  description: '퇴근 후 가볍게. 팜팜발리에서 하루의 피로를 풀고 새로운 사람들과 솔직한 이야기를 나눠요. 음료와 간단한 안주가 포함됩니다.',
  eventDate: MOCK_OPEN_DATE,
  startTime: '19:30:00',
  endTime: '21:30:00',
  price: 20000,
  basePrice: 20000,
  maxAttendees: 16,
  status: 'OPEN',
  gatheringType: 'REGULAR' as const,
  tags: ['소셜', '대화'],
  createdAt: '2026-05-01T10:00:00',
  thumbnailUrl: '/home/home-2.png',
  imageUrls: ['/home/home-2.png', '/home/home-3.png'],
  location: { id: 'a2000000-0000-0000-0000-000000000001', name: '팜팜발리' },
  locationAddress: '서울 마포구 와우산로 21길 20',
  howToRun: ['자기소개', '미션', '네트워킹'],
  photoUrls: null,
  mileageReward: 500,
  averageRating: 4.5,
  reviewCount: 8,
  sessions: [mockOpenSession],
}

// 게더링 입금 계좌 (KAN-391). 없으면 유저 화면은 폴백 계좌(우리은행 1002-157-849052)를 쓴다.
export const mockGatheringAccount = {
  accountBank: '국민은행',
  accountNumber: '123-45-678901',
  accountHolder: '홍길동',
}

export const mockClosedGathering = {
  ...mockGathering,
  id: MOCK_CLOSED_GATHERING_ID,
  title: '대학생 게더링',
  status: 'CLOSED',
  eventDate: MOCK_CLOSED_DATE,
  startTime: '15:00:00',
  endTime: '17:30:00',
  price: 15000,
  basePrice: 15000,
  maxAttendees: 20,
  tags: ['소셜', '취미'],
  createdAt: '2026-05-02T10:00:00',
  thumbnailUrl: '/home/home-3.png',
  imageUrls: ['/home/home-3.png'],
  location: { id: 'a2000000-0000-0000-0000-000000000002', name: '서울대입구역' },
  locationAddress: '서울 관악구 봉천로 559',
  sessions: [mockClosedSession],
}

// DB seed의 users 테이블 — user1 (일반 유저)
export const mockUserProfile = {
  id: 'b1000000-0000-0000-0000-000000000002',
  email: 'user1@test.com',
  nickname: '지은이',
  name: '이지은',
  phone: '01011112222',
  bio: '조용한 게 좋아요',
  intro: null,
  instagramId: 'jieun_26',
  gender: 'FEMALE',
  age: 26,
  job: '그래픽 디자이너',
  mbti: 'INFP',
  animalType: null,
  animalColor: '',
  animalPose: '',
  interests: ['감성', '독서'],
  mileage: 1500,
  avatarUrl: null,
  admin: false,
}

// DB seed의 users 테이블 — admin
export const mockAdminProfile = {
  id: 'b1000000-0000-0000-0000-000000000001',
  email: 'admin@whatsuphouse.com',
  nickname: '큐레이터',
  name: '김큐레이터',
  phone: '01012340000',
  bio: '와썹하우스를 운영합니다',
  intro: null,
  instagramId: 'curator_wh',
  gender: 'MALE',
  age: 30,
  job: '플랫폼 운영',
  mbti: 'ENFJ',
  animalType: null,
  animalColor: '',
  animalPose: '',
  interests: [],
  mileage: 0,
  avatarUrl: null,
  admin: true,
}

export const mockApplications = [
  {
    id: 'app-001',
    bookingNumber: 'WH260514A1B2',
    status: 'PENDING',
    gathering: {
      id: MOCK_GATHERING_ID,
      title: '퇴근 게더링',
      eventDate: MOCK_OPEN_DATE,
      thumbnailUrl: '/home/home-2.png',
    },
    createdAt: '2026-05-10T10:00:00',
  },
  {
    id: 'app-002',
    bookingNumber: 'WH260518C3D4',
    status: 'CONFIRMED',
    gathering: {
      id: 'c2000000-0000-0000-0000-000000000003',
      title: '썬데이 러닝 클럽 (SRC)',
      eventDate: MOCK_CONFIRMED_DATE,
      thumbnailUrl: '/home/home-1.png',
    },
    createdAt: '2026-04-28T15:00:00',
  },
]

// DB seed의 gatherings 테이블 (관리자 목록 형태)
export const mockAdminGatherings = [
  {
    id: MOCK_GATHERING_ID,
    title: '퇴근 게더링',
    date: MOCK_OPEN_DATE,
    startTime: '19:30:00',
    endTime: '21:30:00',
    locationName: '팜팜발리',
    price: 20000,
    capacity: 16,
    currentApplicants: 5,
    applicantCount: 5,
    status: 'OPEN',
    thumbnailUrl: '/home/home-2.png',
    moodTags: ['감성'],
    activityTags: [],
  },
  {
    id: MOCK_CLOSED_GATHERING_ID,
    title: '대학생 게더링',
    date: MOCK_CLOSED_DATE,
    startTime: '15:00:00',
    endTime: '17:30:00',
    locationName: '서울대입구역',
    price: 15000,
    capacity: 20,
    currentApplicants: 20,
    applicantCount: 20,
    status: 'CLOSED',
    thumbnailUrl: '/home/home-3.png',
    moodTags: [],
    activityTags: [],
  },
]

// DB seed의 locations 테이블
export const mockLocations = [
  {
    id: 'a2000000-0000-0000-0000-000000000001',
    name: '팜팜발리',
    address: '서울 마포구 와우산로 21길 20',
    maxCapacity: 30,
    features: [],
    contractStatus: 'ACTIVE',
  },
  {
    id: 'a2000000-0000-0000-0000-000000000002',
    name: '서울대입구역',
    address: '서울 관악구 봉천로 559',
    maxCapacity: 40,
    features: [],
    contractStatus: 'ACTIVE',
  },
  {
    id: 'a2000000-0000-0000-0000-000000000003',
    name: '한강공원',
    address: '서울 영등포구 여의도동 85',
    maxCapacity: 50,
    features: [],
    contractStatus: 'ACTIVE',
  },
  {
    id: 'a2000000-0000-0000-0000-000000000004',
    name: '보라매공원',
    address: '서울 동작구 신대방동 395',
    maxCapacity: 50,
    features: [],
    contractStatus: 'ACTIVE',
  },
]

export const mockAdminApplications = [
  {
    id: 'app-101',
    bookingNumber: 'WH260514A1B2',
    name: '홍길동',
    phone: '01011112222',
    gender: 'MALE',
    age: 28,
    job: '개발자',
    mbti: 'INTJ',
    intro: '안녕하세요',
    referralSource: 'INSTAGRAM',
    status: 'PENDING',
    createdAt: '2026-05-10T10:00:00',
    isGuest: false,
  },
  {
    id: 'app-102',
    bookingNumber: null,
    name: '비회원유저',
    phone: '01033334444',
    gender: 'FEMALE',
    age: 25,
    job: null,
    mbti: null,
    intro: null,
    referralSource: null,
    status: 'CONFIRMED',
    createdAt: '2026-05-09T09:00:00',
    isGuest: true,
  },
]

// DB seed의 users 테이블 — 목록 형태 (user1)
export const mockAdminUsers = {
  content: [
    {
      id: 'b1000000-0000-0000-0000-000000000002',
      nickname: '지은이',
      name: '이지은',
      phone: '01011112222',
      email: 'user1@test.com',
      gender: 'FEMALE',
      age: 26,
      job: '그래픽 디자이너',
      mbti: 'INFP',
      createdAt: '2026-01-01T00:00:00',
      applicationCount: 3,
      mileage: 1500,
      accountStatus: 'ACTIVE',
    },
  ],
  totalElements: 1,
  totalPages: 1,
  number: 0,
  size: 10,
}

export const mockAdminUserDetail = {
  ...mockAdminUsers.content[0],
  bio: '조용한 게 좋아요',
  animalType: null,
  interests: ['감성', '독서'],
  applicationHistory: [
    { id: 'app-001', gatheringTitle: '퇴근 게더링', status: 'CONFIRMED', createdAt: '2026-05-01', isGuest: false },
  ],
}

// /reviews 페이지용 mock (API 인터셉트 시 사용)
export const mockGatheringReviews = [
  {
    reviewId: 'rev-001',
    userId: mockUserProfile.id,
    applicationId: 'app-001',
    gatheringId: MOCK_GATHERING_ID,
    reviewType: 'TEXT',
    images: [],
    reviewContent: '퇴근하고 팜팜발리에서 처음 만난 분들인데 이렇게 편안할 줄 몰랐어요. 2시간이 어떻게 지나갔는지 모를 정도였어요.',
    likeCount: 5,
    createdAt: '2026-05-01T12:00:00',
  },
  {
    reviewId: 'rev-002',
    userId: 'b1000000-0000-0000-0000-000000000003',
    applicationId: 'app-002',
    gatheringId: MOCK_GATHERING_ID,
    reviewType: 'PHOTO',
    images: [{ imageId: 'img-review-002', imageUrl: '/review/review1.JPG', displayOrder: 0 }],
    reviewContent: '분위기가 너무 좋았습니다.',
    likeCount: 2,
    createdAt: '2026-04-20T10:00:00',
  },
]

export const mockAllReviewsPage = {
  content: mockGatheringReviews,
  page: 0,
  size: 6,
  totalElements: mockGatheringReviews.length,
  totalPages: 1,
}

export const mockHeroCarouselSlides = MOCK_HERO_CAROUSEL_SLIDES
  .filter((slide) => slide.isActive)
  .map(({ isActive: _, ...slide }) => slide)

export const mockCuratedGatherings = mockAdminGatherings.map((gathering, index) => ({
  id: gathering.id,
  title: gathering.title,
  thumbnailUrl: gathering.thumbnailUrl,
  eventDate: gathering.date,
  locationName: gathering.locationName,
  price: gathering.price,
  status: gathering.status,
  curatedRank: index,
}))

export const mockHomeReviews = [
  {
    reviewId: 'home-review-001',
    nickname: '지은이',
    gatheringId: MOCK_GATHERING_ID,
    gatheringTitle: '퇴근 게더링',
    reviewContent: '퇴근하고 처음 만난 분들과 편안하게 이야기했어요.',
    likeCount: 5,
    thumbnailImageUrl: '/review/review1.JPG',
    homeDisplayOrder: 1,
  },
  {
    reviewId: 'home-review-002',
    nickname: '준서',
    gatheringId: 'c2000000-0000-0000-0000-000000000003',
    gatheringTitle: '썬데이 러닝 클럽',
    reviewContent: '가볍게 뛰고 커피까지 마시는 흐름이 좋았습니다.',
    likeCount: 2,
    thumbnailImageUrl: '/review/review2.JPG',
    homeDisplayOrder: 2,
  },
]

export const mockDashboardGatherings = [
  {
    id: MOCK_GATHERING_ID,
    title: '퇴근 게더링',
    eventDate: MOCK_OPEN_DATE,
    startTime: '19:30:00',
    endTime: '21:30:00',
    locationName: '팜팜발리',
    price: 20000,
    maxAttendees: 16,
    applicantCount: 5,
    pendingCount: 3,
    confirmedCount: 2,
    attendedCount: 0,
    status: 'OPEN',
  },
]

export const mockGatheringForm: GatheringForm = {
  formId: 'form-e2e-001',
  gatheringId: MOCK_GATHERING_ID,
  guideText: null,
  questions: [
    {
      questionId: 'q-name',
      questionKey: 'name',
      type: 'SHORT_TEXT',
      label: '이름',
      placeholder: '실명을 입력해주세요',
      required: true,
      displayOrder: 1,
      options: null,
      validation: null,
      systemReserved: true,
    },
    {
      questionId: 'q-phone',
      questionKey: 'phone',
      type: 'SHORT_TEXT',
      label: '연락처',
      placeholder: '01012345678',
      required: true,
      displayOrder: 2,
      options: null,
      validation: null,
      systemReserved: true,
    },
    {
      questionId: 'q-email',
      questionKey: 'email',
      type: 'SHORT_TEXT',
      label: '이메일',
      placeholder: 'example@email.com',
      required: true,
      displayOrder: 3,
      options: null,
      validation: null,
      systemReserved: true,
    },
    {
      questionId: 'q-gender',
      questionKey: 'gender',
      type: 'SINGLE_CHOICE',
      label: '성별',
      placeholder: null,
      required: true,
      displayOrder: 4,
      options: { choices: ['남성', '여성'] },
      validation: null,
      systemReserved: false,
    },
    {
      questionId: 'q-age',
      questionKey: 'age',
      type: 'NUMBER',
      label: '나이',
      placeholder: '나이를 입력해주세요',
      required: true,
      displayOrder: 5,
      options: null,
      validation: null,
      systemReserved: false,
    },
    {
      questionId: 'q-mbti',
      questionKey: 'mbti',
      type: 'MBTI_INPUT',
      label: 'MBTI',
      placeholder: null,
      required: false,
      displayOrder: 6,
      options: null,
      validation: null,
      systemReserved: false,
    },
    {
      questionId: 'q-referral',
      questionKey: 'referral_source',
      type: 'SINGLE_CHOICE',
      label: '유입 경로',
      placeholder: null,
      required: false,
      displayOrder: 7,
      options: { choices: ['인스타그램', '지인 추천', '검색'] },
      validation: null,
      systemReserved: false,
    },
  ],
}

// ─── API Route Interceptors ───────────────────────────────────────────────────

export function apiRes<T>(data: T) {
  return { success: true, message: 'OK', data }
}

export async function setupGuestContext(page: Page) {
  await page.route('**/api/users/me', (route) =>
    route.fulfill({ status: 401, json: { success: false, message: '인증 필요', data: null } })
  )
  await page.route('**/api/auth/refresh', (route) =>
    route.fulfill({ status: 200, json: apiRes(null) })
  )
}

export async function setupUserContext(page: Page) {
  await page.route('**/api/users/me', (route) =>
    route.fulfill({ status: 200, json: apiRes(mockUserProfile) })
  )
  await page.route('**/api/auth/refresh', (route) =>
    route.fulfill({ status: 200, json: apiRes(null) })
  )
}

export async function setupAdminContext(page: Page) {
  await page.route('**/api/users/me', (route) =>
    route.fulfill({ status: 200, json: apiRes(mockAdminProfile) })
  )
  await page.route('**/api/auth/refresh', (route) =>
    route.fulfill({ status: 200, json: apiRes(null) })
  )
}

export async function mockGatheringApis(page: Page) {
  await page.route('**/api/gatherings', (route) =>
    route.fulfill({ json: apiRes([mockGathering, mockClosedGathering]) })
  )
  await page.route('**/api/gatherings?*', (route) => {
    const status = new URL(route.request().url()).searchParams.get('status')
    if (status === 'DONE') {
      return route.fulfill({ json: apiRes([]) })
    }
    return route.fulfill({ json: apiRes([mockGathering, mockClosedGathering]) })
  })
  await page.route(`**/api/gatherings/${MOCK_GATHERING_ID}/form`, (route) =>
    route.fulfill({ json: apiRes(mockGatheringForm) })
  )
  await page.route(`**/api/gatherings/${MOCK_GATHERING_ID}/reviews**`, (route) =>
    route.fulfill({ json: apiRes(mockAllReviewsPage) })
  )
  await page.route(`**/api/gatherings/${MOCK_GATHERING_ID}`, (route) =>
    route.fulfill({ json: apiRes(mockGathering) })
  )
  await page.route(`**/api/gatherings/${MOCK_CLOSED_GATHERING_ID}`, (route) =>
    route.fulfill({ json: apiRes(mockClosedGathering) })
  )
  await page.route('**/api/dining/regions', (route) =>
    route.fulfill({ json: apiRes(['성수', '을지로', '강남', '홍대']) })
  )
}

export async function mockHomeApis(page: Page) {
  await page.route('**/api/home/carousel', (route) =>
    route.fulfill({ json: apiRes(mockHeroCarouselSlides) })
  )
  await page.route('**/api/home/curated', (route) =>
    route.fulfill({ json: apiRes(mockCuratedGatherings) })
  )
  await page.route('**/api/home/reviews', (route) =>
    route.fulfill({ json: apiRes(mockHomeReviews) })
  )
}

export async function mockReviewApis(page: Page) {
  await page.route('**/api/reviews**', (route) =>
    route.fulfill({ json: apiRes(mockAllReviewsPage) })
  )
}

export async function mockAdminHomeApis(page: Page) {
  const rawSlides = MOCK_HERO_CAROUSEL_SLIDES.map(({ isActive, ...slide }) => ({
    ...slide,
    active: isActive,
  }))
  const rawReviews = MOCK_ADMIN_HOME_REVIEWS.map(({ imageUrl, ...review }) => ({
    ...review,
    images: imageUrl ? [{ imageUrl }] : [],
  }))

  // 히어로 캐러셀 — 컬렉션
  await page.route('**/api/admin/carousel', (route) => {
    if (route.request().method() === 'GET') {
      return route.fulfill({ json: apiRes(rawSlides) })
    }
    return route.fulfill({ json: apiRes(rawSlides[0]) })
  })
  // 히어로 캐러셀 — 개별 항목(수정/삭제/토글)
  await page.route('**/api/admin/carousel/**', (route) =>
    route.fulfill({ json: apiRes(rawSlides[0]) })
  )

  // 홈 후기 — 컬렉션/개별 항목(노출 해제/삭제)
  await page.route('**/api/admin/reviews**', (route) => {
    const { pathname } = new URL(route.request().url())
    if (route.request().method() === 'GET' && pathname.endsWith('/api/admin/reviews')) {
      return route.fulfill({ json: apiRes({ content: rawReviews }) })
    }
    return route.fulfill({ json: apiRes(rawReviews[0]) })
  })
}

// ─── 피드 (KAN-382) — /api/feed 커서 페이지 목 ────────────────────────────────
// 미디어는 public/feed/* 정적 에셋. 0번은 릴스(VIDEO), 3번도 릴스(2배속 고정 이어짐 테스트용).

const FEED_COMMUTE = { id: MOCK_GATHERING_ID, title: '퇴근 게더링' }
const FEED_INSTAGRAM = 'https://www.instagram.com/whatsup_house/'
const feedImg = (name: string): FeedMedia => ({ type: 'IMAGE', url: `/feed/${name}.jpg` })
const feedReel = (n: number): FeedMedia => ({
  type: 'VIDEO',
  url: `/feed/reel-${n}.mp4`,
  posterUrl: `/feed/reel-${n}-poster.jpg`,
  width: 720,
  height: 1280,
})

const FEED_BASE: Omit<FeedItem, 'id' | 'postedAt'>[] = [
  { kind: 'POST', media: [feedReel(1)], gathering: FEED_COMMUTE, instagramUrl: FEED_INSTAGRAM,
    caption: '퇴근하고 바로 와도 괜찮아요 🙌\n처음 보는 사이인데 어느새 마지막 지하철 걱정하던 금요일 밤.\n이번 주 퇴근 게더링도 자리 남아 있어요!' },
  { kind: 'REVIEW', media: [feedImg('review-2'), feedImg('review-6')], gathering: FEED_COMMUTE, reviewId: 'mock-review-1',
    caption: '혼자 가서 어색할까 걱정했는데 호스트님이 자연스럽게 대화를 이어주셔서 3시간이 금방 갔어요. 다음엔 친구도 데려갈게요!' },
  { kind: 'POST', media: [feedImg('home-1'), feedImg('review-1'), feedImg('review-4')], gathering: null, instagramUrl: FEED_INSTAGRAM,
    caption: '청춘이 와썹 5월 🌿\n이번 달 게더링 일정이 나왔어요.' },
  { kind: 'POST', media: [feedReel(2)], gathering: null, instagramUrl: FEED_INSTAGRAM,
    caption: '처음 보는 4~6명이 함께하는 작은 저녁 🍽️' },
  { kind: 'REVIEW', media: [feedImg('review-5')], gathering: FEED_COMMUTE, reviewId: 'mock-review-2',
    caption: '음식도 맛있었지만 대화가 더 맛있었던 저녁.' },
  { kind: 'POST', media: [feedImg('home-3')], gathering: null, instagramUrl: FEED_INSTAGRAM,
    caption: '보라매공원 경찰과 도둑 🚓' },
]

const FEED_LATEST = new Date('2026-09-30T20:00:00+09:00').getTime()
const feedPage = (page: number, size: number): FeedItem[] =>
  Array.from({ length: size }, (_, i) => {
    const n = page * 10 + i
    return { ...FEED_BASE[n % FEED_BASE.length], id: `feed-${n}`, postedAt: new Date(FEED_LATEST - n * 30 * 3_600_000).toISOString() }
  })

// 첫 페이지 10개 + 커서 'p2' 로 한 번 더(4개) 붙고 끝난다.
export const mockFeedPages: Record<string, FeedResponse> = {
  first: { items: feedPage(0, 10), nextCursor: 'p2' },
  p2: { items: feedPage(1, 4), nextCursor: null },
}

export async function mockFeedApis(page: Page) {
  // 피드는 가까운 칸끼리 무작위로 섞인다. 난수를 0에 아주 가깝게 두면 목 데이터 순서 그대로 나온다
  // (상수로 고정하면 난수에 기대는 다른 코드가 깨지므로 값은 매번 조금씩 다르게)
  await page.addInitScript(() => {
    let n = 0
    Math.random = () => (++n % 1000) / 1e6
  })
  await page.route('**/api/feed**', (route) => {
    const cursor = new URL(route.request().url()).searchParams.get('cursor')
    return route.fulfill({ json: apiRes(mockFeedPages[cursor ?? 'first']) })
  })
}

// ─── 채팅 (KAN-332) — 백엔드 채팅 API 미배포라 전부 모킹 ─────────────────────────

export const MOCK_INQUIRY_ROOM_ID = 'd1000000-0000-0000-0000-000000000001'
export const MOCK_GROUP_ROOM_ID = 'd1000000-0000-0000-0000-000000000002'

// 문의방에서 관리자는 "와썹하우스"로 내려온다. BE ChatMessageResponse 실제 JSON 키(isX → x)
const mockHouseSender = { id: mockAdminProfile.id, nickname: '와썹하우스', admin: true }

export const mockInquiryWelcomeMessage: ChatMessage = {
  id: 'e1000000-0000-0000-0000-000000000001',
  roomId: MOCK_INQUIRY_ROOM_ID,
  sender: mockHouseSender,
  type: 'TEXT',
  content: '안녕하세요, 와썹하우스입니다. 무엇을 도와드릴까요?',
  imageUrl: null,
  systemKind: null,
  systemParams: null,
  linkPreview: null,
  reactions: [],
  unreadCount: 0,
  edited: false,
  deleted: false,
  createdAt: '2026-09-29T10:00:00',
}

// 시스템 메시지: BE AdminChatService(JOINED·KICKED·NOTICE_SET → nicknames 배열), ChatService.postSystemNotice(SYSTEM_NOTICE → text)
const mockSystemMessageBase: ChatMessage = {
  ...mockInquiryWelcomeMessage,
  type: 'SYSTEM',
  sender: null,
  content: null,
}

export const mockJoinedSystemMessage: ChatMessage = {
  ...mockSystemMessageBase,
  id: 'e1000000-0000-0000-0000-000000000010',
  systemKind: 'JOINED',
  systemParams: { nicknames: ['준서', '민지'] },
  createdAt: '2026-09-29T10:05:00',
}

export const mockSystemNoticeMessage: ChatMessage = {
  ...mockSystemMessageBase,
  id: 'e1000000-0000-0000-0000-000000000011',
  systemKind: 'SYSTEM_NOTICE',
  systemParams: { text: '우연한 식탁 테이블이 확정되었어요.\n일시: 2026.10.03 19:00~21:00' },
  createdAt: '2026-09-29T10:06:00',
}

export const mockChatRooms: ChatRoomSummary[] = [
  {
    id: MOCK_GROUP_ROOM_ID,
    type: 'GROUP',
    name: '퇴근 게더링 3조',
    memberCount: 5,
    // BE ChatLastMessageResponse
    lastMessage: {
      id: 'e1000000-0000-0000-0000-000000000002',
      type: 'TEXT',
      senderId: 'b1000000-0000-0000-0000-000000000003',
      content: '다들 잘 들어가셨나요?',
      systemKind: null,
      systemParams: null,
      deleted: false,
      createdAt: '2026-09-29T10:00:00',
    },
    unreadCount: 3,
  },
]

// BE ChatRoomDetailResponse 실제 JSON 키 (Lombok boolean isX → x)
export const mockInquiryRoomDetail: ChatRoomDetail = {
  id: MOCK_INQUIRY_ROOM_ID,
  type: 'INQUIRY',
  name: '와썹하우스',
  sourceType: null,
  sourceId: null,
  memberCount: 2,
  members: [
    { userId: mockUserProfile.id, nickname: mockUserProfile.nickname, admin: false },
    { userId: mockHouseSender.id, nickname: mockHouseSender.nickname, admin: true },
  ],
  notice: null,
  permissions: { canSend: true, muted: false, canLeave: false, canHide: true, admin: false },
}

// 방 목록·문의방 열기·방 상세·메시지 조회/전송. 전송한 메시지는 이후 조회에도 포함된다.
export async function mockChatApis(page: Page) {
  const messages: ChatMessage[] = [mockInquiryWelcomeMessage]

  await page.route('**/api/chat/rooms', (route) => route.fulfill({ json: apiRes(mockChatRooms) }))
  await page.route('**/api/chat/rooms/inquiry', (route) =>
    route.fulfill({ json: apiRes({ roomId: MOCK_INQUIRY_ROOM_ID }) })
  )
  await page.route(`**/api/chat/rooms/${MOCK_INQUIRY_ROOM_ID}`, (route) =>
    route.fulfill({ json: apiRes(mockInquiryRoomDetail) })
  )
  await page.route(`**/api/chat/rooms/${MOCK_INQUIRY_ROOM_ID}/messages**`, (route) => {
    const request = route.request()
    if (request.method() !== 'POST') return route.fulfill({ json: apiRes(messages) })

    const body = request.postDataJSON() as { type: 'TEXT' | 'IMAGE'; content: string }
    const message: ChatMessage = {
      ...mockInquiryWelcomeMessage,
      id: `e2000000-0000-0000-0000-${String(messages.length).padStart(12, '0')}`,
      sender: { id: mockUserProfile.id, nickname: mockUserProfile.nickname, admin: false },
      type: body.type,
      content: body.content,
      unreadCount: 1,
      createdAt: new Date().toISOString(),
    }
    messages.push(message)
    return route.fulfill({ json: apiRes(message) })
  })
}
