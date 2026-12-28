# 모임판 (Moimpan) IA · 사용자 플로우 · 화면설계 매핑

- **상태:** `Draft`
- **작성일:** 2026-12-27
- **상위 문서:** [전략 원페이저](../01-strategy/recreation-mvp.md) · [PRD](../02-prd/recreation-mvp.md)

---

## 1. IA (정보구조도 / 사이트맵)

```text
/ (Home Lobby — 비로그인 맛보기 4종 + 로그인 해금 6종 + 상단 참여자 방 코드 입장 바)
├── /login (Google 소셜 로그인 전용)
├── /play/free/[gameId] (비로그인 즉시 실행: 초성 퀴즈, 몸으로 말해요, 대형 타이머, 벌칙 룰렛)
├── /host/[roomId] (로그인 필수 — MC 올인원 진행 방)
│   ├── Stage 1: 대기실 (대형 QR 입장권, 5자리 코드, 팀전/개인전, 로봇 팀 리허설)
│   ├── Stage 2: 게임 허브 (8종 게임 그리드, 라이트 큐시트, 우측 누적 전광판, 상시 미니 QR)
│   ├── Stage 3: 게임 무대 (룰 안내 + 폰 프리뷰 + 연습하기 → 라이브 진행 → 라운드 결과)
│   ├── Stage 4: 최종 시상식 (1~3등 Podium, 드럼롤, 꼴찌 벌칙 룰렛 연계)
│   └── 하단 고정: MC 파티 툴킷 바 (팀 나누기 · 타이머 · 룰렛 · 응원점수 C · 배수 · 효과음 1~6 · QR확대 Q)
├── /play/[roomCode] (비로그인 3초 입장 — 참여자 모바일 전용)
│   ├── Step 1: 닉네임 입력 & 팀 선택
│   ├── Step 2: 게임별 실시간 컨트롤러 (선착순 버저 / 4지선다·OX·지목투표 / 라이어 비밀카드)
│   └── Step 3: 종료 결과 카드 & "우리 모임 방 무료로 만들기" 바이럴 CTA
├── /studio (로그인 필수 — 커스텀 퀴즈 스튜디오)
│   ├── 내 퀴즈 덱 목록 & 일괄 붙여넣기
│   ├── 문제 에디터 (인물 사진 · 4지선다 · OX · 초성)
│   └── MC 큰 화면 / 참여자 폰 실시간 미리보기 & 링크 공유
└── /terms, /privacy (법적 문서)
```

---

## 2. 사용자 플로우차트 (Mermaid)

### 2-1. MC(진행자) 온보딩 · 로그인 게이팅 · 방 진행 플로우
```mermaid
flowchart LR
    A["홈 로비 진입 (/)"] --> B{"선택한 게임/기능"}
    B -- "맛보기 4종 (초성·스피드·타이머·룰렛)" --> C["비로그인 즉시 실행"]
    C --> D["재미 체감 → 전체 게임 관심"]
    B -- "MC 방 열기 / QR 연동 6종" --> E{"Google 로그인 여부"}
    D --> E
    E -- "미로그인" --> F["Google 3초 원클릭 로그인"]
    F --> G["MC 방 생성 (/host/roomId)"]
    E -- "로그인 완료" --> G
    G --> H["대기실: QR 노출 & 로봇 팀 리허설"]
    H --> I["게임 허브: 큐시트 체크 & 전광판"]
    I --> J["게임 진행 (룰+폰프리뷰 → 라이브)"]
    J --> I
    I --> K["최종 시상식 (Podium) & 벌칙 룰렛"]
```

### 2-2. 참여자(QR 게스트) 입장 & 바이럴 전환 루프
```mermaid
flowchart LR
    P1["큰 화면 QR 스캔 또는 5자리 코드 입력"] --> P2["/play/roomCode 비로그인 3초 입장"]
    P2 --> P3["닉네임 입력 & 팀 선택"]
    P3 --> P4["게임별 실시간 컨트롤러 자동 전환"]
    P4 --> P5["시상식 종료 → 개인/팀 결과 카드 수신"]
    P5 --> P6["결과 카드 카톡 공유"]
    P5 --> P7["우리 모임 방 무료로 만들기 CTA 클릭"]
    P7 --> P8["홈 로비 → Google 로그인 (신규 MC 전환)"]
```

---

## 3. 화면설계 → Storybook 컴포넌트 매핑표

현재 모든 핵심 화면의 목업이 Storybook(`Pages/Moimpan`)에 선구현되어 있습니다.

| 화면명 | 라우트 | View 컴포넌트 (`apps/web/src/views`) | 핵심 하위 위젯/프리미티브 | Storybook 스토리명 |
| :--- | :--- | :--- | :--- | :--- |
| 홈 로비 (비로그인/로그인) | `/` | `LobbyPageView` | `Card`, `Badge`, `Input`, `Button` | `1. Home Lobby (비로그인 맛보기)`<br>`2. Home Lobby (로그인 전체 해금)` |
| MC 방 — 대기실 | `/host/[roomId]` | `HostRoomView (stage="lobby")` | `QRCode`, `QRCodeSvg`, `PartyToolkitBar`, `Kbd` | `3. MC Room — 대기실 (QR & 로봇 팀)` |
| MC 방 — 게임 허브 | `/host/[roomId]` | `HostRoomView (stage="hub")` | `PartyToolkitBar`, `QRCode`, 실시간 전광판 | `4. MC Room — 게임 허브 & 전광판` |
| MC 방 — 게임 룰 & 라이브 | `/host/[roomId]` | `HostRoomView (stage="stage")` | `PartyToolkitBar`, `Progress`, 폰 프리뷰 목업 | `5. MC Room — 게임 룰 & 라이브 진행` |
| MC 방 — 최종 시상식 | `/host/[roomId]` | `HostRoomView (stage="podium")` | `PartyToolkitBar`, Podium, 벌칙 룰렛 모달 | `6. MC Room — 최종 시상식 (Podium)` |
| 참여자 모바일 | `/play/[roomCode]` | `PlayerMobileView` | 390px 모바일 프레임, `Progress`, `Input`, `Card` | `7. Player Mobile — 참여자 스마트폰 화면` |
| 커스텀 퀴즈 스튜디오 | `/studio` | `QuizStudioView` | 3단 에디터, `Textarea`, `Label`, 큰화면/폰 미리보기 | `8. Custom Quiz Studio — 커스텀 문제 제작` |
