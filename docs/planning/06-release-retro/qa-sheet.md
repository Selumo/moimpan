# 모임판 (Moimpan) MVP QA 시트 & 검증 결과 리포트

- **QA 일시:** 2026-12-27
- **대상 환경:** `http://localhost:3000` (Next.js 15 Production Build + Hono API + libSQL/SQLite)
- **관련 문서:** [전략](../01-strategy/recreation-mvp.md) · [PRD](../02-prd/recreation-mvp.md) · [15종 게임 룰](../02-prd/game-rules-spec.md) · [정책](../03-policy/recreation-mvp.md) · [WBS](../05-tasks-wbs/recreation-mvp.md)

---

## 1. 종합 결과 요약

| 구분 | 총 항목 | PASS | FAIL | 비고 |
| :--- | :---: | :---: | :---: | :--- |
| **정적 검증 · 빌드 · 보안** | 6 | **6** | 0 | `oxfmt` · `oxlint` · `steiger(FSD)` · `tsgo` · `next build` · `audit(High/Critical 0)` |
| **백엔드 API 통합 QA** | 11 | **11** | 0 | 방/팀/입장/버저/듀얼평점/유튜브덱/문의/404 전 구간 통과 |
| **브라우저 E2E QA** | 7 | **7** | 0 | 실제 PC(MC) + 모바일(참여자) 멀티탭 실시간 동기화 검증 완료 |
| **합계** | **24** | **24** | **0** | **100% PASS (출시 가능 상태)** |

---

## 2. 정적 검증 · 빌드 · 보안 게이트

| ID | 검증 항목 | 명령어 / 기준 | 결과 | 비고 |
| :---: | :--- | :--- | :---: | :--- |
| GATE-01 | 코드 포맷팅 | `pnpm format:check` (`oxfmt`) | **PASS** | 332 files 정상 |
| GATE-02 | 정적 린트 | `pnpm lint` (`oxlint`) | **PASS** | 0 errors (5 minor warnings) |
| GATE-03 | FSD 레이어 규칙 | `pnpm lint:fsd` (`steiger`) | **PASS** | No problems found |
| GATE-04 | 전체 모노레포 타입체크 | `pnpm typecheck` (`tsgo`) | **PASS** | 5/5 workspace 0 errors |
| GATE-05 | Next.js 프로덕션 빌드 | `pnpm build` | **PASS** | 전 라우트 정상 빌드 |
| GATE-06 | 패키지 보안 감사 | `pnpm audit --audit-level=high` | **PASS** | High/Critical 0건 (devDeps moderate 5건) |

---

## 3. 백엔드 API 통합 QA (`http://localhost:3000/api`)

| ID | 테스트 케이스 | 엔드포인트 | 기대 결과 | 실제 결과 | 판정 |
| :---: | :--- | :--- | :--- | :--- | :---: |
| API-01 | 헬스 체크 & DB 연결 | `GET /api/health` | HTTP 200, `database: "connected"` | HTTP 200, `connected` | **PASS** |
| API-02 | MC 방 생성 | `POST /api/v1/rooms` | HTTP 201, 5자리 코드 + 4팀 자동 생성 | `code=71296`, 4팀 생성 | **PASS** |
| API-03 | 랜덤 팀명 짓기 | `POST /api/v1/rooms/:code/teams/randomize-names` | HTTP 200, 재밌는 팀명 일괄 변경 | `1팀 불꽃호랑이` 등 반영 | **PASS** |
| API-04 | 커스텀 팀 추가 | `POST /api/v1/rooms/:code/teams` | HTTP 201, `개발팀` 추가 | `teams=5` 확인 | **PASS** |
| API-05 | 점수 배수(×2) & 점수 보정 | `PATCH /rooms/:code` + `PATCH /teams/:id` | 배수 ×2 적용 시 `+50` → `100점` | `score=100` | **PASS** |
| API-06 | 참여자 비로그인 3초 입장 | `POST /api/v1/rooms/:code/join` | HTTP 200, 2명 입장 및 `sessionToken` 발급 | `participants=2` | **PASS** |
| API-07 | 선착순 버저 서버 타임스탬프 판정 | `POST /api/v1/rooms/:code/buzz` | 먼저 누른 참가자 1위, 다음 2위 | `ranks=1, 2` | **PASS** |
| API-08 | MC + 모임판 듀얼 평점 저장/집계 | `POST /api/v1/rooms/:code/reviews` | HTTP 201, 평균 평점·한 줄 후기 집계 | `mcAvg=5`, `serviceAvg=5` | **PASS** |
| API-09 | 커스텀 퀴즈(유튜브 1초) 저장 | `POST /api/v1/decks` | HTTP 201, `shareSlug` 발급 및 DB 저장 | `shareSlug=90abb655` | **PASS** |
| API-10 | 플로팅 문의(게임 추가 요청) 저장 | `POST /api/v1/feedback` | HTTP 201, `feedback_inquiries` 저장 | `id` 반환 확인 | **PASS** |
| API-11 | 존재하지 않는 방 코드 예외 처리 | `GET /api/v1/rooms/00000` | HTTP 404 및 안내 메시지 | HTTP 404 반환 | **PASS** |

---

## 4. 브라우저 E2E QA (`http://localhost:3000` 실동작 클릭 검증)

| ID | 시나리오 | 테스트 절차 | 검증 포인트 | 판정 |
| :---: | :--- | :--- | :--- | :---: |
| E2E-01 | 홈 로비 & 태그 필터 & 플로팅 문의 | `/` 진입 → `#MT` 클릭 → 우측 하단 `게임 요청 · 문의` 클릭 & 전송 | 다크+G마켓산스+실사 Hero+흰색 기울어진 느낌표+구글 로그인 버튼+대형 방 입장 바+필터(15→14개)+`POST /api/v1/feedback` 201 | **PASS** |
| E2E-02 | 비로그인 즉시 실행 (초성 퀴즈) | 홈에서 `초성 퀴즈` 클릭 → `힌트 보기` → `정답 공개` → `다음 문제` | `/play/free/chosung-quiz` 이동, 초성(`ㄱㅊㅉㄱ`) → 힌트 → `김치찌개` → 2번 문제 전환 정상 | **PASS** |
| E2E-03 | MC 방 생성 & 대기실 & 플로팅 숨김 | `무료로 방 만들기` 클릭 → `/host/28056` → `랜덤 팀명 짓기` | QR+5자리 코드 표시, 팀명 변경(`1팀 불꽃호랑이` 등), MC 방에서 플로팅 문의 버튼 비노출 확인 | **PASS** |
| E2E-04 | 참여자 3초 입장 & 선착순 버저 | 새 탭 `/play/28056` → `QA참가자` + `1팀 불꽃호랑이` 입장 → `누르기` | 비로그인 3초 입장, 버저 클릭 시 `1등으로 눌렀습니다!` 즉시 표시 | **PASS** |
| E2E-05 | MC 실시간 버저 수신 & 점수 & 시상식 | MC 탭 `진행 화면` → `QA참가자` 1위 확인 → `정답 (+50점)` → `시상식` | 1위 실시간 동기화, 점수 50점 누적, `1팀 불꽃호랑이 50점 1위` 시상대 노출 | **PASS** |
| E2E-06 | 참여자 듀얼 평점 & MC 실시간 집계 | 참여자 탭 자동 시상식 전환 → MC 5점 + 모임판 5점 + `QA 최고!` 저장 | `POST /reviews` 201 후 MC 탭 시상식 하단에 `★ 5 / 5.0 · 1명 참여 · "QA 최고!"` 실시간 반영 | **PASS** |
| E2E-07 | 커스텀 퀴즈 스튜디오 (유튜브 1초) | `/studio` 이동 → `노래 1초 (유튜브)` 폼 확인 → `저장 · 공유` | 유튜브 ID 파싱·미리보기 정상, `POST /api/v1/decks` 201 및 `저장됨` 상태, 플로팅 문의 버튼 노출 | **PASS** |

---

## 5. QA 중 발견 및 즉시 해결한 결함 로그

| 결함 ID | 심각도 | 현상 | 원인 및 수정 조치 | 상태 |
| :---: | :---: | :--- | :--- | :---: |
| BUG-01 | **Blocker** | `next start` 환경에서 `POST /api/v1/rooms` 호출 시 테이블 미존재 500 에러 | `pnpm db:push`는 `packages/db/local.db`에 생성했으나 `next start`는 `apps/web/local.db`를 열었음 → `packages/db/src/client.ts` 경로 해석 수정 및 `.env` `DATABASE_URL` 절대경로 고정 | **Resolved** |
| BUG-02 | **Major** | 다크 모드에서 헤더 `구글 로그인` 버튼 배경이 어둡게 묻혀 텍스트 가독성 저하 | `variant="outline"`의 `dark:bg-input/30` 오버라이드 → `dark:bg-white dark:text-zinc-900` 명시 적용 | **Resolved** |
| BUG-03 | **Minor** | G마켓 산스 적용 후 1280px 폭에서 Hero `이거 하나로 끝내세요!` 끝 글자 줄바꿈 | `max-w-2xl` + `whitespace-nowrap` 적용으로 한 줄 고정 | **Resolved** |
| BUG-04 | **Minor** | React Compiler `set-state-in-effect` 린트 에러 7건 | 타이머·폴링·초기화 로직을 `setInterval` 콜백 및 `useState` lazy initializer로 리팩터링 | **Resolved** |
| BUG-05 | **Major** | 비로그인 6종 게임에서 `Space`·`←`·`→` 키보드 단축키 미동작 | `FreeGamePlayView` & `LiveHostRoomView` 글로벌 `keydown` 리스너 추가 (입력창 포커스 시 오발동 차단 포함) | **Resolved** |

---

## 6. 2차 전수 QA — 6종 게임 키보드 단축키 & 로그인 모달 (`2026-12-27`)

| ID | 대상 게임 / 기능 | 검증 내용 (`←` / `Space` / `→` / 모달) | 판정 |
| :---: | :--- | :--- | :---: |
| KBD-01 | 초성 퀴즈 (`/play/free/chosung-quiz`) | `←` 힌트 표시 · `Space` 정답 공개(`김치찌개`) · `→` 다음 문제(`ㄸㅂㅇ`) 및 상태 초기화 | **PASS** |
| KBD-02 | 이어 말하기 (`/play/free/word-chain`) | `←` 3초 카운트 시작 · `Space` 정답(`부귀영화`) · `→` 다음 문제(`신혼`) | **PASS** |
| KBD-03 | 거꾸로 말해요 아하 (`/play/free/reverse-word`) | `←` 3초 카운트 · `Space` 정답(`노카리메아`) · `→` 다음 단어(`대한민국`) | **PASS** |
| KBD-04 | 몸으로 말해요 (`/play/free/speed-charades`) | `Space` 시작 → `Space` 정답+1 → `→` 패스+1 → `←` 초기화 | **PASS** |
| KBD-05 | 대형 타이머 (`/play/free/big-timer`) | `Space` 시작/일시정지 · `←` `01:00` 리셋 | **PASS** |
| KBD-06 | 벌칙 · 경품 룰렛 (`/play/free/penalty-roulette`) | 입력창 띄어쓰기 시 오발동 차단 확인 + 포커스 해제 후 `Space` 회전·낙찰 정상 | **PASS** |
| GATE-07 | 로그인 전용 게임 모달 게이팅 (`/`) | 비로그인 `얼굴 조각 맞히기` 클릭 시 페이지 이탈 없이 Google 로그인 모달 오픈 | **PASS** |
