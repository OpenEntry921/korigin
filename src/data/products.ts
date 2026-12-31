import type { categories } from "./categories";
import type { Language, manufacturers } from "./manufacturers";
type Product = {
  featured?: boolean;
  slug: string;
  category: Exclude<
    (typeof categories)["beverages"][number],
    "craft-beverages"
  >;
  maker: keyof typeof manufacturers;
  ml: number;
  abv: string;
  photo?: string;
  ingredients?: Record<Language, string>;
  copy: Record<Language, [string, string, string, string]>;
};
const components = {
  rice: ["韓国産米", "Korean rice", "한국산 쌀"],
  koji: ["米麹", "rice koji", "쌀누룩"],
  yeast: [
    "柿酢抽出酵母",
    "yeast extracted from persimmon vinegar",
    "감식초 추출 효모",
  ],
  cane: ["サトウキビ", "sugarcane", "사탕수수"],
  potato: ["じゃがいも", "potato", "감자"],
  sweet: ["さつまいも", "sweet potato", "고구마"],
  yuja: ["柚子果汁", "yuja juice", "유자 과즙"],
  berry: ["桑の実果汁", "mulberry juice", "오디 과즙"],
};
function ingredients(...keys: (keyof typeof components)[]) {
  const list = (idx: number) =>
    keys.map((k) => components[k][idx]).join(idx === 0 ? "、" : ", ");
  return { ja: list(0), en: list(1), ko: list(2) };
}
export const products: Product[] = [
  {
    slug: "solraewon-malgeun-songi",
    featured: true,
    maker: "solraewon",
    category: "liqueur",
    ml: 360,
    abv: "19.5",
    photo: "images/solraewon/malgeun-songi.webp",
    copy: {
      ja: [
        "マルグンソンイ",
        "天然松茸のほのかな香りを楽しむ、韓国のリキュールです。",
        "力強い松茸の香りを控えめに仕上げ、口当たりはまろやか。",
        "白身魚の刺身、塩焼き、きのこの炭火焼き",
      ],
      ko: [
        "맑은송이",
        "자연산 송이의 은은한 향을 담은 한국 리큐르입니다.",
        "강한 송이 향이 부담스러운 분도 향을 부드럽게 즐길 수 있도록 빚었습니다.",
        "흰살생선회, 생선 소금구이, 숯불 버섯구이",
      ],
      en: [
        "Malgeun Songi",
        "A Korean liqueur with a delicate fragrance of wild matsutake.",
        "A soft texture and a restrained aroma for those who prefer a subtler expression of matsutake.",
        "White fish sashimi, salt-grilled fish or charcoal-grilled mushrooms",
      ],
    },
  },
  {
    slug: "solraewon-jayeon-songiju",
    maker: "solraewon",
    category: "liqueur",
    ml: 720,
    abv: "18",
    photo: "images/solraewon/jayeon-songiju.webp",
    copy: {
      ja: [
        "チャヨンソンイジュ",
        "収穫後の松茸の香りを保つ研究から生まれた、ソルレウォン初のお酒です。",
        "天然松茸を10年熟成。深い香りと旨みが広がります。",
        "松茸ご飯、鶏の炭火焼き",
      ],
      ko: [
        "자연송이주",
        "수확한 송이의 향을 오래 보존하는 연구에서 탄생한 솔래원의 첫 술입니다.",
        "자연산 송이를 10년간 숙성해 깊은 향과 감칠맛을 담았습니다.",
        "송이밥, 숯불 닭구이",
      ],
      en: [
        "Jayeon Songiju",
        "Solraewon’s first release grew out of research into preserving the scent of freshly picked matsutake.",
        "Wild matsutake aged for ten years lends a deep aroma and a savory finish.",
        "Matsutake rice or charcoal-grilled chicken",
      ],
    },
  },
  {
    slug: "solraewon-malgeun-gangwon",
    maker: "solraewon",
    category: "distilled",
    ml: 360,
    abv: "19.5",
    photo: "images/solraewon/malgeun-gangwon.webp",
    copy: {
      ja: [
        "マルグンガンウォン",
        "金剛山から流れる水を使い、低温でろ過した蒸留酒です。",
        "松茸エキスをわずかに加え、香りを抑えて滑らかな口当たりに。",
        "焼き鳥、豚肉の炭火焼き",
      ],
      ko: [
        "맑은강원",
        "금강산에서 흘러오는 물로 빚어 저온 여과한 일반증류주입니다.",
        "송이 추출액을 소량 더해 향보다 부드러운 목넘김에 집중했습니다.",
        "닭꼬치, 숯불 돼지구이",
      ],
      en: [
        "Malgeun Gangwon",
        "A cold-filtered spirit made with water flowing from Mount Geumgang.",
        "A touch of matsutake extract gives a smooth texture with very little mushroom aroma.",
        "Yakitori or grilled pork",
      ],
    },
  },
  {
    slug: "solraewon-dmz",
    maker: "solraewon",
    category: "traditional-liquor",
    ml: 450,
    abv: "25",
    photo: "images/solraewon/dmz.webp",
    copy: {
      ja: [
        "DMZ",
        "平和への願いを込め、非武装地帯から流れる水で仕込んだお酒です。",
        "山で栽培した高麗人参、天然松茸、在来種のミツバチの蜂蜜をブレンド。",
        "牛カルビ焼き、根菜のロースト",
      ],
      ko: [
        "DMZ",
        "평화를 염원하며 비무장지대에서 흘러온 물로 빚었습니다.",
        "산양산삼과 자연산 송이, 토종벌꿀을 블렌딩했습니다.",
        "소갈비구이, 구운 뿌리채소",
      ],
      en: [
        "DMZ",
        "Made with water flowing from Korea’s demilitarized zone, this drink pays tribute to peace.",
        "The blend combines mountain-grown ginseng, wild matsutake and honey from native bees.",
        "Grilled beef ribs or roasted root vegetables",
      ],
    },
  },
  {
    slug: "byeolsan-standard",
    photo: "images/products/standard.webp",
    ingredients: ingredients("rice", "koji", "yeast", "cane"),
    ml: 800,
    abv: "6.5",
    category: "makgeolli",
    maker: "yangju",
    copy: {
      ja: [
        "星山マッコリ スタンダード",
        "シリーズの基準となる生マッコリ。韓国料理と合わせて、発酵由来の風味を楽しむ一本です。",
        "穏やかな甘みと酸味のバランス",
        "海鮮チヂミ、焼き魚",
      ],
      en: [
        "Byeolsan Standard Makgeolli",
        "The starting point for the collection, a fresh makgeolli to serve alongside a shared Korean meal.",
        "A balance of gentle sweetness and tang",
        "Seafood pancakes and grilled fish",
      ],
      ko: [
        "별산 스탠다드 막걸리",
        "별산의 발효 풍미를 처음 접하기 좋은 기본 생막걸리입니다.",
        "은은한 단맛과 산미의 균형",
        "해물파전, 생선구이",
      ],
    },
  },
  {
    slug: "byeolsan-yuja",
    photo: "images/products/yuja.webp",
    ingredients: ingredients(
      "rice",
      "koji",
      "potato",
      "sweet",
      "yuja",
      "yeast",
      "cane",
    ),
    ml: 500,
    abv: "5.8",
    category: "makgeolli",
    maker: "yangju",
    copy: {
      ja: [
        "星山5.8（柚子）",
        "ゆずの香りを楽しむ小ぶりの一本。前菜に合わせたグラスでの提供にも。",
        "ゆずの爽やかな柑橘香",
        "白身魚の握り、帆立のカルパッチョ",
      ],
      en: [
        "Byeolsan 5.8 Yuja Makgeolli",
        "A smaller bottle accented with Korean citrus, ideal for a by-the-glass introduction to the range.",
        "Bright, fragrant yuja citrus",
        "White fish nigiri and scallop carpaccio",
      ],
      ko: [
        "별산 5.8 유자 막걸리",
        "유자의 향을 담은 작은 용량의 막걸리로 전채 요리와 함께 잔으로 제안하기 좋습니다.",
        "산뜻한 유자 향",
        "흰살생선 초밥, 가리비 카르파초",
      ],
    },
  },
  {
    slug: "byeolsan-yuja-sparkling",
    photo: "images/products/yuja-sparkling.webp",
    ingredients: ingredients("rice", "koji", "potato", "sweet", "yuja", "cane"),
    ml: 800,
    abv: "6.0",
    category: "makgeolli",
    maker: "yangju",
    copy: {
      ja: [
        "星山 YUJA-Tok-Tok",
        "乾杯の一杯に、ゆずの香りと泡を組み合わせたマッコリを。",
        "柑橘の香りと軽快な発泡感",
        "海老の天ぷら、フライドチキン",
      ],
      en: [
        "Byeolsan Yuja Tok Tok Sparkling",
        "A sparkling expression of yuja makgeolli for a welcome drink or a celebratory toast.",
        "Citrus aromatics and a lively fizz",
        "Prawn tempura and Korean fried chicken",
      ],
      ko: [
        "별산 유자 톡톡 스파클링",
        "식사 전이나 축하 자리에서 건배주로 즐기기 좋은 유자 스파클링 막걸리입니다.",
        "감귤류의 향과 경쾌한 탄산감",
        "새우튀김, 프라이드치킨",
      ],
    },
  },
  {
    slug: "byeolsan-mulberry",
    photo: "images/products/mulberry.webp",
    ingredients: ingredients("rice", "koji", "yeast", "cane", "berry"),
    ml: 800,
    abv: "6.0",
    category: "makgeolli",
    maker: "yangju",
    copy: {
      ja: [
        "星山スパークリング 桑の実",
        "桑の実をテーマにした発泡タイプ。肉料理に果実のニュアンスを添えます。",
        "ベリーを思わせる果実香と泡",
        "牛ステーキ、鴨のロースト",
      ],
      en: [
        "Byeolsan Mulberry Sparkling",
        "A fruit-led sparkling makgeolli to accompany a richer main course.",
        "Berry notes with a sparkling finish",
        "Grilled steak and roast duck",
      ],
      ko: [
        "별산 오디 스파클링",
        "육류 중심의 메인 요리에 과실의 향을 곁들일 수 있는 오디 스파클링 막걸리입니다.",
        "베리류를 떠올리는 과실 향과 탄산감",
        "소고기 스테이크, 오리구이",
      ],
    },
  },
];
