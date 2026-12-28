# 모임판 (Moimpan) MVP 태스크 분해 (WBS) & PEV 검증 게이트

- **상태:** `Draft`
- **작성일:** 2026-12-27
- **상위 문서:** [전략 원페이저](../01-strategy/recreation-mvp.md) · [PRD](../02-prd/recreation-mvp.md) · [정책](../03-policy/recreation-mvp.md) · [IA/플로우](../04-ia-flow/recreation-mvp.md)

---

## 1. 작업 분해 (개발 착수 시 순서대로 실행)

### Phase 1: 디자인 확정 & Storybook 검증 (현재 진행 중)
- [x] 핵심 4대 페이지 뷰, `MoimpanLogo`, 하단 `PartyToolkitBar` Storybook 초안 구성 (`Pages/Moimpan` 9개 스토리)
- [ ] Storybook에서 최종 `tweakcn` 컬러 프리셋(다크 모드 기준) 및 폰트 확정 후 `apps/web/src/app/layout.tsx` 반영
- [ ] 개별 게임 라이브 화면(초성 퀴즈 · 몸으로 말해요 · 인물 퀴즈 · 실시간 4지선다 · 라이어 게임 · 폭탄 돌리기) 상세 스토리 보강

### Phase 2: DB 스키마 & Hono API (`packages/db`, `packages/shared`, `packages/api`)
- [ ] `packages/db`: `rooms`, `room_teams`, `room_participants`, `custom_decks`, `custom_questions` Drizzle 스키마 작성 및 `pnpm db:push`
- [ ] `packages/shared`: 방 생성/입장, 점수 보정, 게임 액션, 커스텀 덱 Zod 스키마 및 상태 머신 타입 정의
- [ ] `packages/api`: 방 CRUD · 5자리 코드 발급 · 비로그인 참여자 입장(`sessionToken`) · 팀/점수 관리 API 구현 (Next.js 비의존 유지)
- [ ] `packages/api`: 실시간 동기화 채널 구현 (Open Decision 확정 후 WebSocket 또는 SSE+Pub/Sub 적용)
- [ ] `packages/api`: 커스텀 퀴즈 덱 CRUD 및 이미지 업로드 Presigned URL/스토리지 연동

### Phase 3: 핵심 게임 엔진 & 파티 툴킷 기능화 (`apps/web` FSD)
- [ ] `features/sound-engine`: Web Audio API 기반 MC 효과음 보드(`1~6` 단축키) + 타이머 3·2·1 카운트다운 사운드 구현
- [ ] `features/mc-shortcuts`: `Space`(다음), `Q`(QR 확대), `F`(전체화면), `C`(응원 점수), `M`(음소거) 글로벌 단축키 훅
- [ ] 비로그인 맛보기 4종 실제 플레이 구현 (`초성 퀴즈`, `몸으로 말해요`, `대형 타이머`, `벌칙 룰렛`)
- [ ] 로그인 해금 QR 연동 6종 실제 플레이 구현 (`선착순 버저`, `실시간 스피드 퀴즈`, `라이어 게임`, `지목 투표/밸런스`, `인물 퀴즈`, `폭탄 돌리기`)
- [ ] `로봇 팀 넣기` 가상 참가자 시뮬레이터(자동 버저/응답) 및 `연습하기` 모드 구현

### Phase 4: 라우트 연결 · 커스텀 스튜디오 · 바이럴 루프
- [ ] `apps/web/src/app/`: `/`, `/play/free/[gameId]`, `/host/[roomId]`, `/play/[roomCode]`, `/studio` 라우트 연결 및 Better Auth 로그인 게이팅 가드 적용
- [ ] 커스텀 퀴즈 스튜디오(`/studio`) 저장·일괄 붙여넣기·공유 링크 연동
- [ ] 참여자 종료 결과 카드 이미지 저장/공유 및 *"우리 모임 방 무료로 만들기"* 바이럴 CTA 연결

### Phase 5: SEO · 관측성 · 배포 준비
- [ ] `site.ts`, `sitemap.ts`, `public/llms.txt`, JSON-LD(`SoftwareApplication`, `FAQPage`) 업데이트
- [ ] Umami 핵심 전환 이벤트(`guest_game_started`, `login_unlocked`, `room_created`, `player_joined_qr`, `viral_cta_clicked`) 심기
- [ ] GlitchTip 에러 컨텍스트(`roomId`, `gameId`) 연동
- [ ] Chatwoot 플로팅 위젯 경로 제한 적용 (`/` · `/studio`만 노출, `/host/*` · `/play/*` 비노출 — 개선점·게임 추가 요청 접수용)

---

## 2. 결정론적 완료 게이트 (Verifier — 모두 통과해야 완료)
- [ ] `pnpm format && pnpm check` (`oxfmt` · `oxlint` · `steiger` FSD · `tsgo` **0 errors**)
- [ ] `pnpm audit` (High/Critical **0건**)
- [ ] `pnpm build` (Next.js 프로덕션 빌드 성공)
- [ ] PC(MC 화면) + 모바일 뷰포트 2개 이상 동시 접속 E2E 시나리오 검증 (QR 입장 → 버저/투표 → 평균 점수 보정 → 시상식 → 바이럴 CTA)

---

## 3. 리스크 & 백업 방안

| 리스크 | 발생 가능성 | 대응 / 백업 방안 |
| :--- | :---: | :--- |
| 행사장 Wi-Fi 지연으로 실시간 연결 끊김 | 높음 | `localStorage` 세션 토큰 기반 자동 재연결 + 서버 타임스탬프 버저 판정 + 상태 스냅샷 폴백 |
| 8종 게임 동시 개발로 MVP 출시 지연 | 중 | **1차 출시 4종**(초성·몸으로말해요·선착순버저·실시간퀴즈) 선오픈 후 나머지 4종(라이어·인물·지목투표·폭탄) 순차 배포 옵션 유지 |
| 기본 문제 뱅크 콘텐츠 부족 | 중 | 초기 카테고리별 검증된 한국어 기본 문제 300개+ 시드 데이터(JSON) 우선 구축 + 커스텀 퀴즈로 무한 확장 |
| 모바일 브라우저 자동재생(Autoplay) 차단 | 높음 | MC 첫 클릭(`방 열기` / `시작`) 시 `AudioContext.resume()` 호출로 사운드 엔진 안전하게 활성화 |
