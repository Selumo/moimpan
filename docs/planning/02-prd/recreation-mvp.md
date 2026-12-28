# 모임판 (Moimpan) MVP PRD (요구사항정의서)

- **상태:** `Draft`
- **작성일:** 2026-12-27
- **상위 문서:** [전략 원페이저](../01-strategy/recreation-mvp.md) · [15종 게임 마스터 룰 명세서](./game-rules-spec.md)

---

## 1. 현재 상태 (Current State)
- **이미 구현된 것:**
  - `Selumo/base-template` 모노레포 기반 (Next.js 15 App Router, Tailwind v4, FSD, Hono API, Drizzle + libSQL/Turso, Better Auth Google OAuth, `qrcode` 프리미티브).
  - Storybook(`Pages/Recreation Service`)에 4대 핵심 페이지 목업 8개 스토리 구성 완료 (`LobbyPageView`, `HostRoomView`, `PlayerMobileView`, `QuizStudioView`, `PartyToolkitBar`).
- **부족하거나 없는 것 (이번 MVP 개발 대상):**
  - 실제 방(Room) 생성·만료, 팀/참여자 관리, 누적 점수 DB 스키마 및 Hono API.
  - MC 화면 ↔ 참여자 모바일 간 실시간 상태 동기화(입장, 버저, 퀴즈 응답, 라이어 역할 배정, 투표 집계).
  - 8종 핵심 게임의 실제 게임 엔진(문제 뱅크 JSON/DB, 라운드 상태 머신, 타이머, Web Audio 효과음).
  - 커스텀 퀴즈 CRUD + 이미지 업로드(스토리지) + 공유 링크.
  - `apps/web/src/app/` 실제 라우트 연결 및 SEO/GEO 메타데이터.

---

## 2. 유저스토리 & 인수조건 (Acceptance Criteria)

| ID | 유저스토리 ("~로서 ~을 원한다") | 완료/인수 조건 (검증 가능한 문장) | 우선순위 |
| :--- | :--- | :--- | :---: |
| US-01 | 비로그인 방문자로서 가입 없이 바로 게임 1~2개를 체험하고 싶다 | 로그인 없이 `초성 퀴즈`, `스피드 퀴즈(몸으로 말해요)`, `대형 타이머`, `벌칙 룰렛`을 즉시 실행·플레이 가능 | P0 |
| US-02 | 진행자(MC)로서 Google 계정으로 3초 만에 로그인해 모든 게임을 무료 해금하고 싶다 | Better Auth Google OAuth 완료 시 자물쇠가 해제되고 MC 방 생성 및 전체 8종 게임·전광판 접근 가능 | P0 |
| US-03 | 진행자로서 방을 열고 QR코드와 5자리 코드로 참가자를 초대하고 싶다 | 방 생성 시 고유 5자리 코드·QR 자동 발급, `팀전(평균 보정)`/`개인전` 전환, `로봇 팀 넣기`로 혼자 리허설 가능 | P0 |
| US-04 | 참여자로서 앱 설치·로그인 없이 QR을 찍고 3초 만에 방에 들어가고 싶다 | `/play/[roomCode]` 진입 후 닉네임 입력·팀 선택만으로 입장 완료, MC 대기실에 1초 이내 실시간 반영 | P0 |
| US-05 | 진행자로서 게임 간 끊김 없이 올인원 파티 툴킷을 쓰고 싶다 | 하단 고정 바에서 `팀 나누기`, `타이머`, `벌칙 룰렛`, `응원 점수(C)`, `점수 배수(×1/×2/×3)`, `효과음 보드(1~6)`, `QR 확대(Q)`가 모든 화면에서 동작 | P0 |
| US-06 | 진행자로서 오늘 진행할 게임 순서를 미리 골라두고 원버튼으로 넘기고 싶다 | 게임 허브에서 큐시트 체크 시 순서대로 배지 노출, `Space` 키(PPT 클리커)로 다음 단계 진행 가능 | P1 |
| US-07 | 진행자로서 MC 진행 게임과 QR 참여형 게임을 한 방에서 이어서 하고 싶다 | 각 게임의 점수가 우측 `실시간 종합 순위`에 자동 누적(팀전은 팀원 평균 보정)되고, 최종 `시상식(Podium)`으로 연결 | P0 |
| US-08 | 참여자로서 QR로 `선착순 버저`, `실시간 스피드 퀴즈`, `라이어 게임`, `지목 투표`를 즐기고 싶다 | 게임 시작 시 참여자 폰 화면이 해당 게임 전용 컨트롤러로 자동 전환되고, 응답이 MC 큰 화면에 실시간 집계 | P0 |
| US-09 | 진행자로서 우리 모임 사진과 TMI로 커스텀 퀴즈를 만들어 저장·공유하고 싶다 | `/studio`에서 문제 추가·수정·이미지 첨부·일괄 붙여넣기 후 저장 시 내 덱으로 즉시 MC 방 실행 및 링크 공유 가능 | P1 |
| US-10 | 참여자로서 게임 종료 후 내 순위 결과를 공유하고 다음 모임에서 직접 MC가 되고 싶다 | 시상식 종료 시 참여자 폰에 개인 결과 카드와 *"우리 모임 방 무료로 만들기"* 버튼 노출 및 홈/로그인으로 연결 | P1 |

---

## 3. MVP 게임 & 파티 툴킷 상세 스펙

### 3-1. 비로그인 즉시 실행 (맛보기 — 4종 게임 + 2종 도구)
1. **초성 퀴즈 (`chosung-quiz`):** 카테고리(음식·영화·속담·사자성어·노래 등) 선택 → 대형 초성 카드 + 힌트 공개 + 정답 공개 + 딩동댕/땡 효과음.
2. **이어 말하기 (`word-chain`):** MT 국룰 네 글자·속담·사자성어 앞글자 제시 → 3초 카운트다운 안에 뒷글자 외치기.
3. **거꾸로 말해요 아하 (`reverse-word`):** 무한도전 레전드 스피드 말놀이 — 화면에 뜬 단어를 3초 안에 거꾸로 외치기.
4. **몸으로 말해요 · 고요 속의 외침 (`speed-charades`):** 제한시간(60/90/120초) + 대형 제시어 카드 + `정답(Space)` / `패스(→)` 카운트 + 종료 버저.
5. **대형 타이머 (`big-timer`):** 프리셋(15/30/60/180초) + 풀스크린 카운트다운 + 3·2·1 카운트 효과음.
6. **기본 벌칙 룰렛 (`penalty-roulette`):** 항목 직접 입력 또는 프리셋 선택 → 애니메이션 회전 → 당첨 결과 팝업.

### 3-2. Google 로그인 시 100% 무료 해금 (올인원 MC + QR 연동 — 11종 게임 + 풀 툴킷)
1. **얼굴 조각 맞히기 (`face-crop`):** 눈·코·입 일부 확대 또는 3×3 타일 가리기 조각을 하나씩 열어 누구인지 맞히기 (진행자 로컬 사진 업로드 자동 크롭·비공개 방 전용).
2. **인물 퀴즈 3초 컷 (`person-quiz`):** 3초 카운트다운 + 사진 노출 + 정답/땡 판정 (동기·교수님·원하는 사진 로컬 업로드 지원).
3. **노래 1초 듣기 (`music-intro`, QR):** 진행자가 `/studio`에서 **YouTube URL + 시작 시점(초) + 재생 길이(1/3/5초) + 정답(가수-곡명)**을 직접 등록 → MC 화면에서 YouTube 공식 임베드 API로 영상·제목을 가린 채 구간 재생 + 참여자 QR 선착순 버저 연동.
4. **일심동체 텔레파시 (`telepathy`, QR):** 무한도전 레전드 — 제시어 보고 팀원들이 폰에 같은 답을 쓰면 성공 (실시간 응답 일치율/구멍 멤버 공개).
5. **이구동성 (`same-voice`):** 무한도전 레전드 — 4글자 단어를 각 팀원 폰에 1글자씩 배정 후 동시에 외쳐 상대 팀이 맞히기.
6. **훈민정음 · 외래어 금지 (`hunmin`, QR):** 지구오락실 레전드 — 금지 시간 동안 외래어 발화 시 참여자 폰 신고 버저로 즉시 적발·감점.
7. **랜덤 플레이 댄스 (`random-dance`):** 지구오락실 레전드 — 유저가 등록한 유튜브 곡이 랜덤 전환되는 댄스 서바이벌 + MC 통과/탈락 원클릭 판정.
8. **실시간 스피드 퀴즈 (`live-speed-quiz`, QR):** OX · 4지선다 · 주관식(띄어쓰기 무시), 빠를수록 고득점(기본점수 + 속도 보너스), 팀원 평균 점수 자동 보정.
9. **라이어 게임 (`liar-game`, QR):** 주제 선택 → 서버가 무작위 1명(또는 설정 인원)을 라이어로 지정 → 참여자 폰에 개별 비밀 카드 전송(시민=제시어, 라이어="당신은 라이어!") → 토론 타이머 → 실시간 라이어 지목 투표 → 결과 공개.
10. **선착순 퀴즈 버저 (`first-buzzer`, QR):** MC가 구두·노래·PPT 문제 출제 → 참여자 폰 대형 버저 → 서버 수신 시각 기준 0.01초 단위 1~3등 표시 → MC `정답(+점수)` / `땡(2등 기회 넘기기)` 판정.
11. **지목 투표 · 밸런스 게임 (`who-is-most`, QR):** "우리 중 가장 ~할 것 같은 사람은?" 익명 실시간 투표(입장 참가자 목록 자동 후보화) 및 A vs B 밸런스 게임 실시간 비율 막대 그래프.
12. **상황 태그 필터링 (`#MT`, `#송년회`, `#워크샵`, `#회식`, `#동아리`, `#수련회`):** 홈 로비 및 MC 게임 허브에서 모임 성격에 맞는 게임만 원클릭 필터링.
13. **올인원 세션 툴킷:** 팀명 정하기(직접 수정 · `+ 팀 추가` · 재밌는 팀명 랜덤 생성), 랜덤 팀 자동 나누기, 실시간 누적 전광판(수동 ±점수 보정), 응원 점수(`C`), 점수 배수(`×1/×2/×3`), MC 효과음 보드(`1~6`), 라이트 큐시트, 최종 시상식(`Podium`).

---

## 4. 시스템 변경 범위 (Base Template 매핑)

- **DB (`packages/db` — Drizzle ORM + libSQL/Turso):**
  - `rooms`: 방 ID, 5자리 `code`, `hostUserId`, `title`, `mode` (`team` | `solo`), `status` (`lobby` | `hub` | `playing` | `podium` | `closed`), `multiplier` (1|2|3), `cueSheetJson`, `activeGameStateJson`, `expiresAt`.
  - `room_teams`: 팀 ID, `roomId`, `name`, `emoji`, `color`, `score`, `isBot`.
  - `room_participants`: 참가자 ID, `roomId`, `teamId`, `nickname`, `sessionToken`, `connectedAt`.
  - `custom_decks`: 덱 ID, `ownerUserId`, `title`, `gameType`, `isPublic`, `shareSlug`, `createdAt`.
  - `custom_questions`: 문제 ID, `deckId`, `orderIndex`, `type`, `prompt`, `answer`, `choicesJson`, `imageUrl`, `timeLimitSec`.
  - `reviews`: 후기 ID, `roomId`, `hostUserId` (평가 대상 MC/강사), `participantId` (익명 중복 방지), `mcRating` (1~5, 선택), `serviceRating` (1~5, 선택), `comment` (최대 80자, 선택), `occasionTag`, `isPublic` (홈 소셜프루프 노출 여부), `createdAt`.
- **공용 스키마 (`packages/shared`):**
  - 방 생성/입장, 점수 보정, 게임 액션(버저·정답 제출·투표), 커스텀 덱 CRUD용 Zod 스키마 및 게임 상태 타입.
- **API (`packages/api` — Hono, Next.js 비의존 유지):**
  - `/api/v1/rooms` (POST 생성, GET 조회, PATCH 설정/큐시트/배수/상태 전이)
  - `/api/v1/rooms/:code/join` (POST 참여자 비로그인 3초 입장 — `sessionToken` 발급)
  - `/api/v1/rooms/:roomId/teams` (POST/PATCH/DELETE 팀 추가·로봇 팀·랜덤 배정·점수/응원 점수 보정)
  - `/api/v1/rooms/:roomId/events` (실시간 동기화 채널 — 아래 Open Decisions 참조)
  - `/api/v1/rooms/:roomId/actions` (POST 참여자 버저/정답/투표 제출)
  - `/api/v1/decks` (GET/POST/PATCH/DELETE 커스텀 퀴즈 덱 CRUD + 공유 조회)
  - `/api/v1/rooms/:roomId/reviews` (POST 참여자 종료 화면 원탭 MC·서비스 듀얼 평점/후기 저장, GET MC 본인 진행 방 평점·응원 리포트 조회)
- **Web (`apps/web` — FSD 엄격 준수):**
  - `entities/recreation/`: 게임 카탈로그, 팀/방/퀴즈 도메인 타입 & 기본 문제 뱅크.
  - `features/room-realtime/`: 방 상태 구독 훅, 효과음 Web Audio 엔진, 단축키(`Space`, `Q`, `F`, `C`, `1~6`) 훅.
  - `widgets/party-toolkit/`: `PartyToolkitBar`, 타이머·룰렛·응원점수·QR 확대 모달.
  - `views/`: `LobbyPageView`, `HostRoomView`, `PlayerMobileView`, `QuizStudioView`.
  - `app/`: `/`, `/host/[roomId]`, `/play/[roomCode]`, `/studio`, `/play/free/[gameId]` 라우트 어댑터.
- **Mobile (`apps/mobile`):** 1차 MVP는 모바일 웹(`/play/[roomCode]`) 최우선 — 앱 설치 없는 3초 입장이 핵심이므로 Expo 앱은 제외.

---

## 5. 비기능 요구사항
- **실시간성:** 버저·투표·입장 이벤트 반영 지연 < 500ms (일반 Wi-Fi/LTE 기준).
- **SEO / GEO / AEO:** `site.ts`, `sitemap.ts`, `public/llms.txt`에 "무료 MT 레크레이션 게임", "QR 참여 퀴즈", "인물퀴즈·라이어게임·선착순 버저" 키워드 및 `SoftwareApplication`/`FAQPage` JSON-LD 반영.
- **관측성 / 분석 / CS (Chatwoot):**
  - Umami 커스텀 이벤트(`room_created`, `guest_game_started`, `login_unlocked`, `player_joined_qr`, `viral_cta_clicked`) 및 GlitchTip 방 ID 컨텍스트 에러 리포팅.
  - **Chatwoot 문의·피드백 플로팅 위젯 (개선점 & 게임 추가 요청 접수):**
    - 노출 경로: **홈 로비(`/`) 및 퀴즈 스튜디오(`/studio`)에만 플로팅 노출** (env-gated: `NEXT_PUBLIC_CHATWOOT_WEBSITE_TOKEN` 설정 시 활성화).
    - 숨김 경로: **MC 진행 방(`/host/[roomId]`) 및 참여자 모바일(`/play/[roomCode]`)에서는 비노출** (빔프로젝터 화면 가림·오클릭 방지).
    - 환영 메시지: *"모임판에 추가됐으면 하는 게임이나 개선할 점을 편하게 남겨주세요!"*

---

## 6. 결정 필요 (Open Decisions)
- [ ] **실시간 동기화 인프라 선택:**
  - *옵션 A (추천 — Coolify Docker 단일 배포 시):* Hono 내장 WebSocket / SSE + 인메모리 룸 허브 (비용 0원, 초저지연).
  - *옵션 B (Vercel 서버리스 배포 시):* Upstash Redis Pub/Sub + SSE 또는 PartyKit/Ably 무료 티어 연동.
- [ ] **커스텀 인물 퀴즈 이미지 스토리지:** Vercel Blob / Cloudflare R2 / 자체 Garage S3 중 선택 (현재 환경에 Garage MCP가 있어 R2/Garage S3 호환 연동 가능).
- [x] **정식 서비스명 확정:** **모임판 (Moimpan)** (`moimpan.kr` 도메인 후보)
