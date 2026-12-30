---
name: 모임판 (Moimpan)
description: 빔프로젝터 대형 MC 무대와 3초 QR 모바일 참여를 잇는 다크 전용 한국형 예능 레크레이션 디자인 시스템
colors:
  stage-signal-orange: "#ff5e2b"
  stage-charcoal: "#111010"
  stage-card: "#1b1918"
  stage-sidebar: "#161413"
  warm-ash: "#262321"
  dimmed-console: "#211e1c"
  hairline-charcoal: "#2e2a27"
  cream-chalk: "#faf7f2"
  muted-stone: "#a8a29e"
  ember-surface: "#3d1d12"
  ember-peach: "#ffb499"
  buzzer-red: "#ef4444"
  admin-canvas: "#ffffff"
  admin-ink: "#09090b"
  admin-border: "#e4e4e7"
typography:
  display:
    fontFamily: '"GmarketSans", "GmarketSansMedium", "Pretendard", sans-serif'
    fontSize: "3rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.04em"
  headline:
    fontFamily: '"GmarketSans", "GmarketSansMedium", "Pretendard", sans-serif'
    fontSize: "1.875rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.03em"
  title:
    fontFamily: '"GmarketSans", "GmarketSansMedium", "Pretendard", sans-serif'
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.35
    letterSpacing: "-0.02em"
  body:
    fontFamily: '"GmarketSans", "GmarketSansMedium", "Pretendard", sans-serif'
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.55
    letterSpacing: "-0.01em"
  label:
    fontFamily: '"GmarketSans", "GmarketSansMedium", "Pretendard", sans-serif'
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "0em"
rounded:
  sm: "8px"
  md: "10px"
  lg: "12px"
  xl: "16px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  2xl: "24px"
  3xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.stage-signal-orange}"
    textColor: "{colors.stage-charcoal}"
    rounded: "{rounded.lg}"
    padding: "10px 20px"
    height: "40px"
  button-secondary:
    backgroundColor: "{colors.warm-ash}"
    textColor: "{colors.cream-chalk}"
    rounded: "{rounded.lg}"
    padding: "8px 16px"
    height: "36px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.cream-chalk}"
    rounded: "{rounded.sm}"
    padding: "6px 12px"
    height: "32px"
  card-stage:
    backgroundColor: "{colors.stage-card}"
    textColor: "{colors.cream-chalk}"
    rounded: "{rounded.xl}"
    padding: "20px"
  input-code:
    backgroundColor: "{colors.dimmed-console}"
    textColor: "{colors.cream-chalk}"
    rounded: "{rounded.lg}"
    padding: "10px 14px"
    height: "40px"
  chip-filter:
    backgroundColor: "{colors.warm-ash}"
    textColor: "{colors.muted-stone}"
    rounded: "{rounded.full}"
    padding: "6px 14px"
  chip-filter-active:
    backgroundColor: "{colors.ember-surface}"
    textColor: "{colors.ember-peach}"
    rounded: "{rounded.full}"
    padding: "6px 14px"
---

# Design System: 모임판 (Moimpan)

## Overview

**Creative North Star: "The Broadcast Cue Desk"**

모임판의 시각 언어는 어두운 행사장·MT 숙소·강의실 빔프로젝터 앞에서 빛을 발하는 **한국형 예능 방송 큐시트 데스크**를 지향합니다. 짙은 웜 차콜 무대 위에 단 하나의 신호색(Stage Signal Orange)으로 시선을 집중시키고, 굵은 기하학적 한글 타이포그래피(Gmarket Sans)로 뒷자리 참가자도 0.5초 만에 문제와 점수를 읽을 수 있도록 설계되었습니다.

일반적인 SaaS 화이트 대시보드나 보라·파랑 네온 AI 템플릿을 의도적으로 배제합니다. MC 무대와 참여자 모바일은 다크 전용 톤을 유지하며, 사전 준비·콘솔 관리 화면(`.admin-surface`)에만 독립된 화이트 스코프를 허용합니다.

**Key Characteristics:**

- 웜 차콜 다크 캔버스 위 단색 비비드 오렌지 포인트로 빔프로젝터 눈부심을 차단
- Gmarket Sans 중심의 높은 판독성과 예능 자막 같은 펀치감 있는 제목 위계
- 하단 고정 파티 툴킷 바와 키보드 단축키(`Space`, `Q`, `C`, `1~6`)를 노출하는 오퍼레이션 중심 레이아웃
- 한글 어절 깨짐을 막는 `word-break: keep-all` 전역 적용

## Colors

따뜻한 무채색 차콜 계열을 바탕으로 단일 오렌지 시그널을 얹어 무대 집중도를 극대화하는 팔레트입니다.

### Primary

- **Stage Signal Orange** (`#ff5e2b`): 핵심 CTA, 방 생성, 활성 배수/효과음 버튼, 브랜드 심볼 포인트 타일에 사용합니다.
- **Ember Glow Surface** (`#3d1d12`) & **Soft Ember Peach** (`#ffb499`): 선택된 필터 칩, 활성 배지, 보조 강조 배경과 텍스트 쌍으로 사용합니다.

### Neutral

- **Stage Charcoal** (`#111010`): 전역 기본 캔버스 배경(`--background`).
- **Stage Card** (`#1b1918`) & **Stage Sidebar** (`#161413`): 카드·모달·사이드 패널용 1단계 상승 표면.
- **Warm Ash** (`#262321`) & **Dimmed Console** (`#211e1c`): 보조 버튼, 입력 필드, 툴킷 바 내부 그룹 배경.
- **Hairline Charcoal** (`#2e2a27`): 표면 경계를 구분하는 1px 구조선(`--border`, `--input`).
- **Cream Chalk** (`#faf7f2`) & **Muted Stone** (`#a8a29e`): 본문 기본 텍스트와 보조 라벨/메타 텍스트.

### Semantic & Scoped

- **Buzzer Red** (`#ef4444`): 오답(`땡`), 타이머 임박, 삭제·경고 상태 전용.
- **Admin Canvas / Ink / Border** (`#ffffff` / `#09090b` / `#e4e4e7`): `.admin-surface` 스코프 내부 어드민 콘솔에만 제한적으로 적용.

### Named Rules

**The Single-Signal Spotlight Rule.** 무대 화면에서 고채도 액센트는 Stage Signal Orange 하나만 유지합니다. 여러 색상의 그라데이션이나 무지개 배지를 섞지 않고, 오직 현재 MC가 눌러야 할 주 액션과 점수/버저 강조에만 오렌지를 허락합니다.

**The Projector Warm-Dark Rule.** 순수 검정(`#000000`)과 순수 흰색(`#ffffff`)의 차가운 대비 대신 웜 차콜(`#111010`)과 크림 초크(`#faf7f2`) 조합을 사용해 어두운 실내 빔프로젝터 환경에서 눈의 피로를 줄입니다.

## Typography

**Display / Body / Label Fonts:** `"GmarketSans", "GmarketSansMedium", "Pretendard", sans-serif` (전역 `data-font="gmarket-sans"` 기본, 본문 보조·폴백으로 Pretendard Variable 로드). 기하학적이면서 획이 분명한 Gmarket Sans가 예능 자막·전광판 펀치감을 담당하며, `word-break: keep-all`로 한글 문장이 어절 단위로 깔끔하게 줄바꿈됩니다.

### Hierarchy

- **Display** (700, 48px / `3rem`, line-height 1.1, tracking `-0.04em`): 히어로 타이틀, 대형 제시어 카드, 카운트다운 숫자.
- **Headline** (700, 30px / `1.875rem`, line-height 1.2, tracking `-0.03em`): 섹션 제목, 게임 대기실/시상식 타이틀.
- **Title** (700, 18px / `1.125rem`, line-height 1.35, tracking `-0.02em`): 게임 카드 제목, 모달 헤더, 브랜드 워드마크(`모임판`).
- **Body** (500, 14px / `0.875rem`, line-height 1.55, tracking `-0.01em`): 게임 설명, 안내 문구, 일반 본문.
- **Label** (700, 12px / `0.75rem`, line-height 1.3, tracking `0em`): 필터 칩, 단축키 키캡(`Kbd`), 툴킷 버튼 라벨, 상태 배지.

## Layout

로비 및 콘텐츠 화면은 `max-w-6xl` (`1152px`) 중앙 컨테이너와 `20px` (`px-5`) 좌우 여백을 기준으로 정렬됩니다. 상단 네비게이션은 `sticky top-0 z-30`으로 고정되며, MC 진행 방은 좌측 메인 무대 + 우측 누적 전광판 + 하단 고정 `PartyToolkitBar` 3분할 오퍼레이션 구조를 따릅니다.

간격은 4px 기본 단위(`4 / 8 / 12 / 16 / 20 / 24 / 32px`)로 리듬을 맞추며, 반응형 브레이크포인트는 Tailwind 기본(`sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px`)을 따릅니다.

## Elevation & Depth

다크 캔버스 위에서는 무거운 드롭 섀도우 대신 **톤 레이어링(Tonal Layering)**과 `1px solid #2e2a27` 헤어라인 보더로 깊이를 구분합니다 (`#111010` 캔버스 → `#161413` 사이드바 → `#1b1918` 카드 → `#262321` 컨트롤). 상단 헤더와 하단 `PartyToolkitBar`에만 반투명 배경(`bg-background/90`, `bg-card/95`)과 얕은 블러(`backdrop-blur`)를 허용합니다.

**Shadow Vocabulary:**

- `stage-panel`: `0 8px 24px rgba(0, 0, 0, 0.35)` — 모달, 드롭다운, 팝오버 등 무대 위 오버레이에만 제한 사용.
- `signal-glow`: `0 0 0 2px rgba(255, 94, 43, 0.35)` — 포커스 링 및 활성 버저/카운트다운 강조.

**The Flat-Stage Layering Rule.** 일반 카드나 버튼에 번지는 네온 글로우 그림자를 쓰지 않습니다. 표면 밝기 단계(`#111010` → `#1b1918` → `#262321`)와 1px 보더만으로 위계를 분리합니다.

## Shapes

기본 모서리 반경은 `12px` (`--radius: 0.75rem`)이며, 요소 크기에 따라 `8px` (`sm`, 키캡·작은 버튼), `10px` (`md`), `12px` (`lg`, 주 버튼·입력창), `16px` (`xl`, 게임 카드·모달), `9999px` (`full`, 상황 태그 칩·상태 배지)로 일관되게 스케일링됩니다. 브랜드 심볼(`MoimpanLogo`)의 4분할 타일 역시 `rx="3.2"`의 부드러운 사각 보드 언어를 공유하며 우상단 오렌지 타일만 `8deg` 회전해 판이 열리는 역동감을 줍니다.

## Components

### Primary Button (`button-primary`)

무대 위 가장 중요한 행동을 즉시 구분시키는 오렌지 솔리드 버튼.

- **Shape & Padding:** `12px` 반경, `10px 20px` 패딩, 높이 `40px`.
- **Colors:** 배경 `#ff5e2b`, 텍스트 `#111010` (WCAG AA 6.6:1 고대비).
- **States:** Hover 시 명도 소폭 상승(`#ff6f42`), Active 시 `scale(0.98)`, Focus 시 `2px` `#ff5e2b` 링, Disabled 시 불투명도 `0.45`.

### Secondary & Ghost Controls (`button-secondary`, `button-ghost`)

툴킷 바와 보조 액션에서 시선을 뺏지 않는 차콜 컨트롤.

- **Shape & Padding:** Secondary `12px` 반경(`8px 16px`, 높이 `36px`), Ghost `8px` 반경(`6px 12px`, 높이 `32px`).
- **Colors:** Secondary 배경 `#262321` / 텍스트 `#faf7f2`; Ghost 투명 배경 / 텍스트 `#faf7f2`.
- **States:** Hover 시 `#2e2a27` 표면 전환, Focus 시 `#ff5e2b` 포커스 링.

### Game Card (`card-stage`)

로비와 게임 허브에서 16종 게임을 일관되게 탐색하는 카드 컨테이너.

- **Shape & Padding:** `16px` 반경, `20px` 패딩, `1px solid #2e2a27` 보더.
- **Colors:** 배경 `#1b1918`, 제목 `#faf7f2`, 설명 `#a8a29e`.
- **States:** Hover 시 보더 `#ff5e2b` 강조 및 미세 상승, 잠금(로그인 필요) 게임은 카드 하단 액션 옆 잠금 아이콘으로 썸네일을 가리지 않고 명확히 구분.

### Room Code Input (`input-code`)

참가자가 5자리 방 코드를 빠르게 입력하는 고대비 입력 필드.

- **Shape & Padding:** `12px` 반경, `10px 14px` 패딩, 높이 `40px`, `1px solid #2e2a27` 보더.
- **Colors:** 배경 `#211e1c`, 텍스트 `#faf7f2`, 플레이스홀더 `#a8a29e`.
- **States:** Focus 시 보더 `#ff5e2b` + `0 0 0 2px rgba(255, 94, 43, 0.35)` 링, Error 시 보더 `#ef4444`.

### Occasion & Category Filter Chip (`chip-filter`, `chip-filter-active`)

`#MT`, `#송년회`, `#워크샵` 등 모임 상황과 게임 모드를 원클릭 필터링하는 필 칩.

- **Shape & Padding:** `9999px` 완전 둥근 알약형, `6px 14px` 패딩.
- **Colors:** 기본 `#262321` / `#a8a29e`; 활성 `#3d1d12` 배경 / `#ffb499` 텍스트 + `1px solid rgba(255, 94, 43, 0.45)`.

### Signature: PartyToolkitBar & MoimpanLogo

- **PartyToolkitBar:** MC 진행 방 하단 고정 컨트롤 바(`#1b1918` 95% 반투명 + `1px solid #2e2a27` 상단 선). 좌측에 `팀 나누기 · 타이머 · 벌칙 룰렛 · 응원 점수(C) · 점수 배수(×1/×2/×3)`, 우측에 `효과음 보드(1~6)`와 음소거 토글을 배치해 단축키(`Kbd`)를 시각적으로 상시 안내합니다.
- **MoimpanLogo:** 4개의 보드 타일 중 우상단 1개가 `#F97316`으로 8도 기울어진 심볼 + `font-black tracking-[-0.04em]` 워드마크 `모임판`.

## Do's and Don'ts

### Do:

- **Do** 다크 캔버스(`#111010`)와 카드(`#1b1918`) 위에서 모든 주 액션을 Stage Signal Orange(`#ff5e2b`) 단일 포인트로 통일합니다.
- **Do** 한글 텍스트 전반에 `word-break: keep-all`을 유지하고, MC 무대 제목·제시어는 Gmarket Sans Bold로 원거리 가독성을 확보합니다.
- **Do** 단축키가 연결된 MC 컨트롤에는 `Kbd` 배지(`Space`, `C`, `Q`, `1~6`)를 함께 노출해 현장 조작 학습 비용을 줄입니다.
- **Do** 빔프로젝터 무대(`/host/*`)와 참여자 모바일(`/play/*`)에서는 외부 플로팅 위젯을 숨겨 화면 가림과 오클릭을 방지합니다.

### Don't:

- **Don't** 보라색·파란색 그라데이션 배경이나 무지개 보더, 장식용 네온 글로우 그림자를 카드와 히어로에 추가하지 않습니다.
- **Don't** `.admin-surface` 스코프 밖의 일반 로비·무대·참여자 화면에 화이트 배경이나 라이트/다크 토글을 임의로 도입하지 않습니다.
- **Don't** 실제 보유하지 않은 누적 사용자 수, 가짜 평점·후기 배지, 의미 없는 장식 통계를 히어로에 배치하지 않습니다.
- **Don't** `apps/web/src/shared/ui/primitives/` 벤더 프리미티브를 직접 수정해 스타일을 덮어쓰지 않고, 조합·래핑은 `widgets/` 또는 `features/`에서 수행합니다.
