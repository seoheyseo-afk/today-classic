import type { Question } from "../types";

export const questions: Question[] = [
  {
    id: "air",
    title: "오늘의 공기는 어떤 색감에 가까우신가요?",
    options: [
      { id: "spring-light", label: "포근하고 가벼움 (마치 봄 라이트)", tags: ["warm", "light", "comfort", "gentle"] },
      { id: "spring-bright", label: "생기 있고 활발함 (봄 브라이트)", tags: ["bright", "lively", "adventure", "hopeful"] },
      { id: "summer-light", label: "맑고 선선함 (여름 라이트)", tags: ["cool", "clear", "gentle", "clarity"] },
      { id: "summer-muted", label: "비 오거나 축축함 (여름 뮤트)", tags: ["rainy", "muted", "melancholy", "afterglow"] },
      { id: "summer-bright", label: "쨍하고 선명함 (여름 브라이트)", tags: ["bright", "vivid", "clarity", "social"] },
      { id: "autumn-muted", label: "흐리고 조용함 (가을 뮤트)", tags: ["muted", "quiet", "reflective", "slow"] },
      { id: "autumn-strong", label: "풍요롭고 선명함 (가을 스트롱)", tags: ["warm", "vivid", "family", "classic-wide"] },
      { id: "autumn-deep", label: "깊고 묵직함 (가을 딥)", tags: ["deep", "dark", "inner-life", "afterglow"] },
      { id: "winter-deep", label: "차갑고 적막함 (겨울 딥)", tags: ["cold", "dark", "existential", "lonely"] },
      { id: "winter-bright", label: "새하얗고 반짝임 (겨울 브라이트)", tags: ["sparkle", "sharp", "satire", "new-perspective"] },
    ],
  },
  {
    id: "mood",
    title: "지금 마음은 어떤 상태에 가까우신가요?",
    options: [
      { id: "tired", label: "지치고 무기력함", tags: ["tired", "comfort", "gentle", "slow"] },
      { id: "lonely", label: "외롭거나 허전함", tags: ["lonely", "melancholy", "inner-life", "afterglow"] },
      { id: "excited", label: "설레거나 기대됨", tags: ["hopeful", "romance", "lively", "adventure"] },
      { id: "busy-mind", label: "복잡하고 생각이 많음", tags: ["reflective", "clarity", "society", "inner-life"] },
      { id: "escape", label: "현실에서 잠깐 벗어나고 싶음", tags: ["escape", "adventure", "fantasy", "sweep"] },
    ],
  },
  {
    id: "after",
    title: "책을 읽고 난 뒤 어떤 기분이 남았으면 하나요?",
    options: [
      { id: "comforted", label: "따뜻하게 위로받고 싶다", tags: ["comfort", "warm", "gentle", "family"] },
      { id: "clearer", label: "마음이 조금 선명해졌으면 좋겠다", tags: ["clarity", "clear", "growth", "inner-life"] },
      { id: "lingering", label: "깊은 여운이 오래 남았으면 좋겠다", tags: ["afterglow", "melancholy", "deep", "slow"] },
      { id: "different-view", label: "세상을 다르게 보고 싶다", tags: ["new-perspective", "satire", "society", "philosophical"] },
      { id: "swept-away", label: "강한 이야기에 휩쓸리고 싶다", tags: ["sweep", "dramatic", "eventful", "dark"] },
    ],
  },
  {
    id: "want",
    title: "오늘은 어떤 책을 원하시나요?",
    options: [
      { id: "mirrors-me", label: "지금 내 상황과 닮은 책", tags: ["inner-life", "realistic", "clarity", "growth"] },
      { id: "elsewhere", label: "지금과 전혀 다른 세계로 데려가는 책", tags: ["escape", "adventure", "fantasy", "journey"] },
      { id: "quiet-comfort", label: "지금의 나를 조용히 위로해주는 책", tags: ["comfort", "quiet", "gentle", "slow"] },
      { id: "small-sting", label: "지금의 나를 조금 불편하게 찌르는 책", tags: ["unsettling", "society", "existential", "sharp"] },
      { id: "immersive", label: "아무 생각 없이 몰입되는 책", tags: ["eventful", "sweep", "adventure", "dramatic"] },
    ],
  },
  {
    id: "relationship",
    title: "사랑이나 관계 이야기는 어느 정도 원하시나요?",
    options: [
      { id: "romance-main", label: "연애 중심 이야기가 좋다", tags: ["romance", "estate", "longing", "social"] },
      { id: "not-too-sweet", label: "사랑은 있어도 너무 달달하지 않았으면 좋겠다", tags: ["romance", "restrained", "realistic", "inner-life"] },
      { id: "regret", label: "엇갈림, 미련, 후회 같은 감정이 좋다", tags: ["regret", "melancholy", "longing", "afterglow"] },
      { id: "community", label: "가족, 우정, 공동체 관계가 더 좋다", tags: ["family", "friendship", "village", "community"] },
      { id: "human-inner", label: "관계보다 한 인간의 삶과 내면이 궁금하다", tags: ["inner-life", "existential", "growth", "philosophical"] },
    ],
  },
  {
    id: "density",
    title: "오늘은 어느 정도의 독서 밀도가 좋으신가요?",
    options: [
      { id: "easy-start", label: "가볍게 시작할 수 있는 고전", tags: ["light", "accessible", "gentle", "pace-fast"] },
      { id: "deep-easy", label: "감정선은 깊지만 문장은 어렵지 않은 책", tags: ["accessible", "afterglow", "inner-life", "restrained"] },
      { id: "eventful", label: "사건이 많고 몰입감 있는 책", tags: ["eventful", "sweep", "dramatic", "pace-fast"] },
      { id: "slow-lasting", label: "천천히 읽어야 하지만 오래 남는 책", tags: ["slow", "deep", "philosophical", "classic-wide"] },
      { id: "short-strong", label: "짧고 강렬한 책", tags: ["short", "sharp", "unsettling", "clarity"] },
    ],
  },
  {
    id: "person",
    title: "오늘 따라 끌리는 인물은 누구인가요?",
    options: [
      { id: "resilient", label: "상처가 있지만 쉽게 꺾이지 않는 사람", tags: ["resilient", "wound", "growth", "comfort"] },
      { id: "shaken-love", label: "사랑 앞에서 흔들리는 사람", tags: ["romance", "longing", "regret", "dramatic"] },
      { id: "against-rules", label: "사회의 규칙과 충돌하는 사람", tags: ["rebel", "society", "sharp", "unsettling"] },
      { id: "quiet-growth", label: "조용히 성장하는 사람", tags: ["growth", "quiet", "gentle", "village"] },
      { id: "dangerous", label: "어딘가 위험하고 모순적인 사람", tags: ["dangerous", "dark", "morally-complex", "inner-life"] },
    ],
  },
  {
    id: "world",
    title: "오늘 들어가고 싶은 세계는 어디인가요?",
    options: [
      { id: "estate", label: "저택, 사교계, 무도회, 우아한 긴장감", tags: ["estate", "social", "romance", "elegant"] },
      { id: "village", label: "시골, 자연, 작은 마을, 잔잔한 삶", tags: ["village", "nature", "gentle", "community"] },
      { id: "city-class", label: "도시, 계급, 노동, 현실의 압박", tags: ["city", "class", "labor", "realistic"] },
      { id: "journey", label: "모험, 여행, 낯선 장소", tags: ["adventure", "journey", "escape", "eventful"] },
      { id: "strange-dark", label: "어둡고 기괴하거나 비현실적인 분위기", tags: ["dark", "gothic", "fantasy", "unsettling"] },
    ],
  },
];
