export interface ChosungItem {
  category: string;
  clue: string;
  chosung: string;
  answer: string;
  hint: string;
}

export interface WordChainItem {
  front: string;
  back: string;
  category: string;
}

export interface ReverseWordItem {
  word: string;
  reversed: string;
}

/** 결정론적 시드 기반 Fisher-Yates 셔플 (SSR/클라이언트 Hydration 일치 + 매 판 랜덤) */
export function shuffleWithSeed<T>(items: readonly T[], seed: number, count?: number): T[] {
  const arr = [...items];
  let s = seed >>> 0 || 1;
  const nextRand = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    const tmp = arr[i]!;
    arr[i] = arr[j]!;
    arr[j] = tmp;
  }
  return count ? arr.slice(0, Math.min(count, arr.length)) : arr;
}

export const CHOSUNG_BANK: ChosungItem[] = [
  {
    category: "음식",
    clue: "한국인 소울푸드 대표 국물 요리",
    chosung: "ㄱㅊㅉㄱ",
    answer: "김치찌개",
    hint: "묵은지와 돼지고기로 끓이는 빨간 찌개",
  },
  {
    category: "음식",
    clue: "학교 앞 분식집 1등 메뉴",
    chosung: "ㄸㅂㅇ",
    answer: "떡볶이",
    hint: "고추장 양념에 떡과 어묵",
  },
  {
    category: "음식",
    clue: "MT 저녁 바비큐 필수 고기",
    chosung: "ㅅㄱㅅ",
    answer: "삼겹살",
    hint: "돼지고기 구이 1순위",
  },
  {
    category: "음식",
    clue: "얼얼한 중독성 중국 국물 요리",
    chosung: "ㅁㄹㅌ",
    answer: "마라탕",
    hint: "원하는 재료를 골라 담는 매운 탕",
  },
  {
    category: "음식",
    clue: "치킨 시키면 무조건 같이 오는 반찬",
    chosung: "ㅊㅋㅁ",
    answer: "치킨무",
    hint: "새콤달콤 하얀 네모 무",
  },
  {
    category: "음식",
    clue: "의정부 명물 햄·소시지 찌개",
    chosung: "ㅂㄷㅉㄱ",
    answer: "부대찌개",
    hint: "라면 사리와 치즈가 필수",
  },
  {
    category: "음식",
    clue: "비 오는 날 막걸리 단짝 안주",
    chosung: "ㅎㅁㅍㅈ",
    answer: "해물파전",
    hint: "오징어와 쪽파를 부친 전",
  },
  {
    category: "음식",
    clue: "이사하는 날 국룰 배달 면 요리",
    chosung: "ㅈㅈㅁ",
    answer: "짜장면",
    hint: "춘장 소스에 비벼 먹는 중식 면",
  },
  {
    category: "음식",
    clue: "소풍 도시락 부동의 1위 메뉴",
    chosung: "ㄱㅂ",
    answer: "김밥",
    hint: "김에 밥과 단무지를 말아 썬 음식",
  },
  {
    category: "음식",
    clue: "한여름 카페 대표 얼음 디저트",
    chosung: "ㅍㅂㅅ",
    answer: "팥빙수",
    hint: "간 얼음 위에 단팥과 떡",
  },
  {
    category: "영화",
    clue: "봉준호 감독 아카데미 작품상 수상작",
    chosung: "ㄱㅅㅊ",
    answer: "기생충",
    hint: "반지하 가족과 부잣집 이야기",
  },
  {
    category: "영화",
    clue: "마동석 형사 통쾌한 액션 시리즈",
    chosung: "ㅂㅈㄷㅅ",
    answer: "범죄도시",
    hint: "장첸 · 강해상 빌런 등장",
  },
  {
    category: "영화",
    clue: "수원 왕갈비 통닭 대박 난 형사 코미디",
    chosung: "ㄱㅎㅈㅇ",
    answer: "극한직업",
    hint: "지금까지 이런 맛은 없었다",
  },
  {
    category: "영화",
    clue: "달리는 KTX 안 좀비 재난 영화",
    chosung: "ㅂㅅㅎ",
    answer: "부산행",
    hint: "공유 · 마동석 주연",
  },
  {
    category: "영화",
    clue: "우주 웜홀과 시간 여행 SF 명작",
    chosung: "ㅇㅌㅅㅌㄹ",
    answer: "인터스텔라",
    hint: "크리스토퍼 놀란 감독 작품",
  },
  {
    category: "영화",
    clue: "'드루와' 명대사가 탄생한 한국 누아르",
    chosung: "ㅅㅇㄱ",
    answer: "신세계",
    hint: "이정재 · 황정민 · 최민식 주연",
  },
  {
    category: "예능",
    clue: "유재석 레전드 토요일 국민 예능",
    chosung: "ㅁㅎㄷㅈ",
    answer: "무한도전",
    hint: "MBC 13년 방영 전설 예능",
  },
  {
    category: "예능",
    clue: "나영석 PD와 토롱이 잡기 예능",
    chosung: "ㅈㄱㅇㄹㅅ",
    answer: "지구오락실",
    hint: "이은지 · 미미 · 이영지 · 안유진",
  },
  {
    category: "예능",
    clue: "이름표 뜯기로 전 세계 인기 끈 예능",
    chosung: "ㄹㄴㅁ",
    answer: "런닝맨",
    hint: "SBS 일요일 장수 버라이어티",
  },
  {
    category: "예능",
    clue: "무지개 회원들의 리얼 싱글 라이프",
    chosung: "ㄴㅎㅈㅅㄷ",
    answer: "나혼자산다",
    hint: "전현무 · 기안84 · 박나래",
  },
  {
    category: "예능",
    clue: "드래곤볼 모으기 여행 복불복 예능",
    chosung: "ㅅㅅㅇㄱ",
    answer: "신서유기",
    hint: "강호동 · 이수근 · 송민호",
  },
  {
    category: "예능",
    clue: "교복 입고 반말로 진행하는 토크 예능",
    chosung: "ㅇㄴㅎㄴ",
    answer: "아는형님",
    hint: "JTBC 교실 콘셉트 예능",
  },
  {
    category: "일상",
    clue: "얼죽아 직장인 국룰",
    chosung: "ㅇㅁㄹㅋㄴ",
    answer: "아메리카노",
    hint: "커피",
  },
  {
    category: "일상",
    clue: "출퇴근 지옥철로 불리는 대중교통",
    chosung: "ㅈㅎㅊ",
    answer: "지하철",
    hint: "1호선 · 2호선 전철",
  },
  {
    category: "일상",
    clue: "외출할 때 폰 방전 막아주는 필수템",
    chosung: "ㅂㅈㅂㅌㄹ",
    answer: "보조배터리",
    hint: "휴대용 충전기",
  },
  {
    category: "일상",
    clue: "콩나물 모양 무선 이어폰 대명사",
    chosung: "ㅇㅇㅍ",
    answer: "에어팟",
    hint: "애플 블루투스 이어폰",
  },
  {
    category: "일상",
    clue: "새벽에도 24시간 불 켜진 동네 가게",
    chosung: "ㅍㅇㅈ",
    answer: "편의점",
    hint: "삼각김밥 · 컵라면 파는 곳",
  },
  {
    category: "일상",
    clue: "회식 2차로 가장 많이 가는 곳",
    chosung: "ㄴㄹㅂ",
    answer: "노래방",
    hint: "마이크 잡고 탬버린 흔드는 곳",
  },
  {
    category: "속담",
    clue: "'오는 말이 곱다'의 앞 구절",
    chosung: "ㄱㄴㅁㅇㄱㅇㅇ",
    answer: "가는말이고와야",
    hint: "말을 예쁘게 해야 한다는 속담",
  },
  {
    category: "속담",
    clue: "작은 것도 모이면 큰 산이 된다",
    chosung: "ㅌㄲㅁㅇㅌㅅ",
    answer: "티끌모아태산",
    hint: "저축과 꾸준함을 강조하는 속담",
  },
];

export const WORD_CHAIN_BANK: WordChainItem[] = [
  { front: "부귀", back: "영화", category: "사자성어" },
  { front: "신혼", back: "부부", category: "네 글자" },
  { front: "이산", back: "가족", category: "네 글자" },
  { front: "일석", back: "이조", category: "사자성어" },
  { front: "동문", back: "서답", category: "사자성어" },
  { front: "금상", back: "첨화", category: "사자성어" },
  { front: "유비", back: "무환", category: "사자성어" },
  { front: "대중", back: "교통", category: "네 글자" },
  { front: "자유", back: "시간", category: "네 글자" },
  { front: "인공", back: "지능", category: "네 글자" },
  { front: "고진", back: "감래", category: "사자성어" },
  { front: "새옹", back: "지마", category: "사자성어" },
  { front: "일취", back: "월장", category: "사자성어" },
  { front: "백발", back: "백중", category: "사자성어" },
  { front: "우유", back: "부단", category: "사자성어" },
  { front: "청출", back: "어람", category: "사자성어" },
  { front: "자업", back: "자득", category: "사자성어" },
  { front: "오리", back: "무중", category: "사자성어" },
  { front: "천고", back: "마비", category: "사자성어" },
  { front: "기상", back: "천외", category: "사자성어" },
  { front: "비상", back: "연락", category: "네 글자" },
  { front: "주말", back: "농장", category: "네 글자" },
  { front: "인생", back: "네컷", category: "네 글자" },
  { front: "배달", back: "음식", category: "네 글자" },
  { front: "안전", back: "벨트", category: "네 글자" },
  { front: "신용", back: "카드", category: "네 글자" },
  { front: "고속", back: "도로", category: "네 글자" },
  { front: "야간", back: "개장", category: "네 글자" },
  { front: "무한", back: "리필", category: "네 글자" },
  { front: "최고", back: "기온", category: "네 글자" },
];

export const REVERSE_WORD_BANK: ReverseWordItem[] = [
  { word: "아메리카노", reversed: "노카리메아" },
  { word: "대한민국", reversed: "국민한대" },
  { word: "김치찌개", reversed: "개찌치김" },
  { word: "롤러코스터", reversed: "터스코러롤" },
  { word: "스마트폰", reversed: "폰트마스" },
  { word: "치킨무", reversed: "무킨치" },
  { word: "무한도전", reversed: "전도한무" },
  { word: "도라지", reversed: "지라도" },
  { word: "에어컨", reversed: "컨어에" },
  { word: "카푸치노", reversed: "노치푸카" },
  { word: "삼겹살", reversed: "살겹삼" },
  { word: "냉장고", reversed: "고장냉" },
  { word: "세탁기", reversed: "기탁세" },
  { word: "비행기", reversed: "기행비" },
  { word: "초콜릿", reversed: "릿콜초" },
  { word: "딸기우유", reversed: "유우기딸" },
  { word: "편의점", reversed: "점의편" },
  { word: "지하철", reversed: "철하지" },
  { word: "컴퓨터", reversed: "터퓨컴" },
  { word: "불고기", reversed: "기고불" },
  { word: "떡볶이", reversed: "이볶떡" },
  { word: "햄버거", reversed: "거버햄" },
  { word: "고구마", reversed: "마구고" },
  { word: "시금치", reversed: "치금시" },
  { word: "우산꽂이", reversed: "이꽂산우" },
  { word: "보조배터리", reversed: "리터배조보" },
  { word: "전기장판", reversed: "판장기전" },
  { word: "고속버스", reversed: "스버속고" },
  { word: "마라탕", reversed: "탕라마" },
  { word: "오므라이스", reversed: "스이라므오" },
];

export const CHARADES_BANK: string[] = [
  "롤러코스터",
  "좀비 영화",
  "스카이다이빙",
  "라면 끓이기",
  "지하철 만원",
  "인형뽑기",
  "노래방 열창",
  "볼링 스트라이크",
  "치과 치료",
  "택시 잡기",
  "사진 찍어주기",
  "고양이 세수",
  "마라탕 먹기",
  "시험 벼락치기",
  "축구 승부차기",
  "양궁 금메달",
  "복권 1등 당첨",
  "모기 잡기",
  "뜨거운 국물 먹기",
  "엘리베이터 방귀",
  "미용실 샴푸",
  "스키 타기",
  "낚시 대어 낚기",
  "길 잃은 관광객",
  "아기 재우기",
  "헬스장 데드리프트",
  "피아노 연주",
  "고백 거절당함",
  "새벽 화장실 가기",
  "버스 놓치기",
];

export interface BuzzerQuizItem {
  category: string;
  prompt: string;
  answer: string;
  hint: string;
}

export interface TelepathyItem {
  category: string;
  prompt: string;
  example: string;
}

export interface LiarGameItem {
  category: string;
  keyword: string;
}

export interface MusicIntroItem {
  title: string;
  artist: string;
  youtubeId: string;
  startSec: number;
}

export const BUZZER_QUIZ_BANK: BuzzerQuizItem[] = [
  {
    category: "상식",
    prompt: "대한민국에서 면적이 가장 넓은 도(道)는 어디일까요?",
    answer: "경상북도",
    hint: "안동·경주·포항이 있는 지역",
  },
  {
    category: "상식",
    prompt: "우리나라 최초의 지하철 노선은 몇 호선일까요?",
    answer: "서울 지하철 1호선",
    hint: "1974년 개통, 남색 노선",
  },
  {
    category: "상식",
    prompt: "올림픽 오륜기 5개 색깔은 파랑, 노랑, 검정, 초록 그리고 무슨 색?",
    answer: "빨강",
    hint: "무지개의 첫 번째 색",
  },
  {
    category: "상식",
    prompt: "세계에서 가장 깊은 호수는 어디일까요?",
    answer: "바이칼 호수",
    hint: "러시아 시베리아에 위치",
  },
  {
    category: "과학",
    prompt: "인체에서 가장 큰 장기(내부 기관이 아닌 전체 포함)는 무엇일까요?",
    answer: "피부",
    hint: "온몸을 감싸고 있는 기관",
  },
  {
    category: "과학",
    prompt: "태양계에서 가장 큰 행성은 무엇일까요?",
    answer: "목성",
    hint: "가스 행성, 대적점이 특징",
  },
  {
    category: "역사",
    prompt: "훈민정음을 창제한 조선의 왕은 누구일까요?",
    answer: "세종대왕",
    hint: "조선 제4대 왕",
  },
  {
    category: "역사",
    prompt: "임진왜란 때 거북선을 이끌고 한산도 대첩을 승리로 이끈 장군은?",
    answer: "이순신 장군",
    hint: "광화문 광장 동상",
  },
  {
    category: "예능",
    prompt: "무한도전에서 유재석의 대표 별명 중 '국민 MC' 외에 안경 벗으면 불리는 별명은?",
    answer: "메뚜기",
    hint: "초록색 곤충",
  },
  {
    category: "음식",
    prompt: "비빔밥으로 가장 유명한 전라북도의 도시는 어디일까요?",
    answer: "전주",
    hint: "한옥마을로도 유명",
  },
  {
    category: "지리",
    prompt: "호주(오스트레일리아)의 수도는 시드니가 아니라 어디일까요?",
    answer: "캔버라",
    hint: "시드니와 멜버른 사이의 계획도시",
  },
  {
    category: "지리",
    prompt: "대한민국 최동단에 위치한 우리 땅의 이름은 무엇일까요?",
    answer: "독도",
    hint: "경상북도 울릉군",
  },
  {
    category: "넌센스",
    prompt: "세상에서 가장 지루한 중학교는?",
    answer: "로딩중",
    hint: "인터넷 느릴 때 뜨는 화면",
  },
  {
    category: "넌센스",
    prompt: "왕이 넘어지면 뭐라고 할까요?",
    answer: "킹콩",
    hint: "거대 고릴라 이름",
  },
  {
    category: "넌센스",
    prompt: "아몬드가 죽으면 뭐가 될까요?",
    answer: "다이아몬드",
    hint: "보석 이름",
  },
  {
    category: "상식",
    prompt: "커피 원두 중 세계 생산량 1위 국가는 어디일까요?",
    answer: "브라질",
    hint: "남미 최대 국가",
  },
  {
    category: "스포츠",
    prompt: "축구 경기에서 한 선수가 한 경기 동안 3골을 넣는 것을 무엇이라 할까요?",
    answer: "해트트릭",
    hint: "모자에서 유래한 용어",
  },
  {
    category: "스포츠",
    prompt: "야구에서 1회부터 9회까지 한 팀의 정규 수비 인원은 몇 명일까요?",
    answer: "9명",
    hint: "투수·포수·내야·외야 합계",
  },
  {
    category: "일상",
    prompt: "신용카드 뒷면 서명란 옆에 있는 3자리 보안 숫자를 보통 뭐라고 부를까요?",
    answer: "CVC (또는 CVV)",
    hint: "영문 알파벳 3글자",
  },
  {
    category: "상식",
    prompt: "1년 중 낮의 길이가 가장 긴 절기는 무엇일까요?",
    answer: "하지",
    hint: "6월 21일경 여름 절기",
  },
];

export const TELEPATHY_BANK: TelepathyItem[] = [
  {
    category: "음식",
    prompt: "라면 끓일 때 무조건 넣는 필수 재료 1가지는?",
    example: "계란 / 대파 / 치즈 / 떡",
  },
  {
    category: "음식",
    prompt: "MT 저녁 바비큐에 빠지면 안 되는 고기 부위는?",
    example: "삼겹살 / 목살 / 항정살",
  },
  {
    category: "여행",
    prompt: "국내 여름 휴가지 하면 가장 먼저 떠오르는 곳은?",
    example: "부산 / 제주도 / 강릉 / 양양",
  },
  {
    category: "동작",
    prompt: "'야구' 하면 떠오르는 포즈를 동시에 취하세요!",
    example: "타자 스윙 / 투수 와인드업",
  },
  {
    category: "동작",
    prompt: "'고양이'를 몸으로 표현해 보세요!",
    example: "야옹 손짓 / 세수 포즈",
  },
  {
    category: "일상",
    prompt: "아침에 일어나자마자 가장 먼저 하는 행동은?",
    example: "폰 확인 / 알람 끄기 / 양치 / 물 마시기",
  },
  {
    category: "음식",
    prompt: "분식집에서 딱 한 메뉴만 시킨다면?",
    example: "떡볶이 / 김밥 / 순대 / 튀김",
  },
  {
    category: "예능",
    prompt: "대한민국 대표 국민 MC 하면 떠오르는 사람은?",
    example: "유재석 / 강호동 / 신동엽",
  },
  {
    category: "계절",
    prompt: "'겨울' 하면 가장 먼저 생각나는 간식은?",
    example: "붕어빵 / 호빵 / 군고구마 / 귤",
  },
  {
    category: "동작",
    prompt: "'사진 찍을 때' 가장 자주 하는 포즈는?",
    example: "브이(V) / 손하트 / 엄지척",
  },
  {
    category: "일상",
    prompt: "카페에서 가장 무난하게 시키는 음료는?",
    example: "아이스 아메리카노 / 카페라떼",
  },
  {
    category: "음식",
    prompt: "치킨 시킬 때 국룰 양념(맛)은?",
    example: "후라이드 / 양념 / 간장 / 반반",
  },
  {
    category: "여행",
    prompt: "해외여행으로 가장 가고 싶은 가까운 나라는?",
    example: "일본 / 태국 / 베트남 / 대만",
  },
  {
    category: "동작",
    prompt: "'복싱' 하면 떠오르는 동작을 동시에!",
    example: "원투 펀치 / 가드 올리기",
  },
  {
    category: "일상",
    prompt: "로또 1등 당첨되면 가장 먼저 사고 싶은 것은?",
    example: "집(아파트) / 자동차 / 건물",
  },
];

export const LIAR_GAME_BANK: LiarGameItem[] = [
  { category: "음식", keyword: "김치찌개" },
  { category: "음식", keyword: "마라탕" },
  { category: "음식", keyword: "붕어빵" },
  { category: "장소", keyword: "노래방" },
  { category: "장소", keyword: "편의점" },
  { category: "장소", keyword: "지하철" },
  { category: "직업", keyword: "소방관" },
  { category: "직업", keyword: "유튜버" },
  { category: "동물", keyword: "펭귄" },
  { category: "동물", keyword: "기린" },
  { category: "스포츠", keyword: "배드민턴" },
  { category: "스포츠", keyword: "볼링" },
  { category: "물건", keyword: "에어팟" },
  { category: "물건", keyword: "보조배터리" },
  { category: "물건", keyword: "칫솔" },
];

export const MUSIC_INTRO_BANK: MusicIntroItem[] = [
  { artist: "뉴진스", title: "Hype Boy", youtubeId: "11cta61wi0g", startSec: 14 },
  { artist: "데이식스", title: "한 페이지가 될 수 있게", youtubeId: "vnS_jn2uibs", startSec: 2 },
  { artist: "에스파", title: "Supernova", youtubeId: "phuiiNCxRMg", startSec: 12 },
  { artist: "아이브", title: "LOVE DIVE", youtubeId: "Y8JFxS1HlDo", startSec: 8 },
  { artist: "싸이", title: "강남스타일", youtubeId: "9bZkp7q19f0", startSec: 4 },
  { artist: "빅뱅", title: "뱅뱅뱅", youtubeId: "2ips2mM7Zqw", startSec: 10 },
  { artist: "소녀시대", title: "다시 만난 세계", youtubeId: "0k2Zzkw_-0I", startSec: 15 },
  { artist: "BTS", title: "Dynamite", youtubeId: "gdZLi9oWNZg", startSec: 5 },
  { artist: "아이유", title: "좋은 날", youtubeId: "jeqdYqsrsA0", startSec: 12 },
  { artist: "블랙핑크", title: "뚜두뚜두", youtubeId: "IHNzOHi8sJs", startSec: 10 },
  { artist: "윤하", title: "사건의 지평선", youtubeId: "BBdC1rl5sKY", startSec: 15 },
  { artist: "악뮤", title: "200%", youtubeId: "0Oi8jDMvd_w", startSec: 6 },
  { artist: "버스커버스커", title: "벚꽃 엔딩", youtubeId: "tXV7dfvSefo", startSec: 5 },
  { artist: "르세라핌", title: "ANTIFRAGILE", youtubeId: "pyf8cbqyfPs", startSec: 8 },
  { artist: "지코", title: "아무노래", youtubeId: "UuV2BmJ1p_I", startSec: 4 },
];

export interface MovieSoundItem {
  title: string;
  clue: string;
  hint: string;
  youtubeId: string;
  startSec: number;
}

export const MOVIE_SOUND_BANK: MovieSoundItem[] = [
  {
    title: "인터스텔라",
    clue: "우주 · 한스 짐머의 파이프 오르간 테마",
    hint: "크리스토퍼 놀란 감독, 아버지와 딸의 우주 이야기",
    youtubeId: "UDVtMYqUAyw",
    startSec: 45,
  },
  {
    title: "겨울왕국",
    clue: "애니메이션 · 전 세계를 강타한 눈의 여왕 OST",
    hint: "엘사가 얼음 성을 지으며 부르는 노래",
    youtubeId: "L0MK7qz13bU",
    startSec: 55,
  },
  {
    title: "라라랜드",
    clue: "뮤지컬 · 재즈 피아노 선율이 흐르는 로맨스",
    hint: "라이언 고슬링 & 엠마 스톤 주연",
    youtubeId: "GTWqwSNQCcg",
    startSec: 12,
  },
  {
    title: "어벤져스",
    clue: "히어로 · 웅장한 금관악기 메인 테마",
    hint: "아이언맨, 캡틴 아메리카, 토르가 모이는 팀",
    youtubeId: "FOabQZHT4qY",
    startSec: 55,
  },
  {
    title: "해리포터",
    clue: "판타지 · 신비로운 첼레스타 종소리 테마",
    hint: "호그와트 마법학교 입학 편지",
    youtubeId: "Htaj3o3JD8I",
    startSec: 8,
  },
  {
    title: "타이타닉",
    clue: "로맨스 · 아일랜드 피리 선율로 시작하는 명곡",
    hint: "잭과 로즈, 대서양 초호화 여객선",
    youtubeId: "F2RnxZnubCM",
    startSec: 15,
  },
  {
    title: "기생충",
    clue: "한국 영화 · 바로크풍 웅장한 현악 테마",
    hint: "봉준호 감독, 아카데미 작품상 수상작",
    youtubeId: "PhPROyE0OaM",
    startSec: 20,
  },
  {
    title: "올드보이",
    clue: "한국 영화 · 애절한 왈츠풍 클래식 테마",
    hint: "군만두, 15년 감금, 장도리 액션",
    youtubeId: "1mbKjV5OChA",
    startSec: 18,
  },
  {
    title: "알라딘",
    clue: "뮤지컬 · 양탄자를 타고 밤하늘을 나는 OST",
    hint: "요술 램프의 요정 지니",
    youtubeId: "eitDnP0_83k",
    startSec: 40,
  },
  {
    title: "캐리비안의 해적",
    clue: "어드벤처 · 질주하는 해적선 오케스트라 테마",
    hint: "잭 스패로우 선장",
    youtubeId: "27mB8verLK8",
    startSec: 10,
  },
  {
    title: "범죄도시",
    clue: "한국 액션 · '진실의 방으로' 통쾌한 형사물",
    hint: "마동석 주연, 마석도 형사",
    youtubeId: "p9K0b8yN6iE",
    startSec: 15,
  },
  {
    title: "신세계",
    clue: "한국 느와르 · '드루와', '살려는 드릴게'",
    hint: "황정민 · 이정재 · 최민식 주연",
    youtubeId: "e8q3G3t7K5E",
    startSec: 20,
  },
];

export const DEFAULT_GAME_QUESTION_COUNTS: Record<string, number> = {
  "chosung-quiz": 15,
  "word-chain": 15,
  "reverse-word": 15,
  "first-buzzer": 10,
  "music-intro": 10,
  "movie-sound": 10,
  telepathy: 10,
  "liar-game": 5,
  "speed-charades": 15,
  "person-quiz": 10,
  "face-puzzle": 10,
};
