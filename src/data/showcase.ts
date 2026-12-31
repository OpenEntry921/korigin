import { products } from "./products";
type Slide = {
  slug: string;
  scene?: string;
  tone: string;
  ms?: number;
  ja: string;
  ko: string;
  en: string;
};
const sequence: Slide[] = [
  {
    slug: "solraewon-malgeun-songi",
    scene: "solraewon/scene",
    tone: "#10271c",
    ms: 7000,
    ja: "松茸の繊細な香りを、一杯の余韻に。",
    ko: "자연산 송이의 은은한 향을 한 잔에.",
    en: "The delicate fragrance of wild matsutake.",
  },
  {
    slug: "byeolsan-yuja-sparkling",
    tone: "#564323",
    ja: "ゆずの香りと、軽やかな泡の出会い。",
    ko: "가벼운 기포를 따라 번지는 유자 향.",
    en: "Lively bubbles carry a bright note of yuja.",
  },
  {
    slug: "solraewon-jayeon-songiju",
    tone: "#472c20",
    ja: "十年の歳月が育む、天然松茸の深い香り。",
    ko: "십 년의 시간을 품은 자연산 송이.",
    en: "Wild matsutake, matured for ten years.",
  },
  {
    slug: "byeolsan-yuja",
    tone: "#495125",
    ja: "前菜に寄り添う、爽やかな柑橘の香り。",
    ko: "첫 접시에 곁들이는 산뜻한 유자 향.",
    en: "A citrus opening to the meal.",
  },
  {
    slug: "solraewon-malgeun-gangwon",
    scene: "hero/gangwon",
    tone: "#173549",
    ja: "澄んだ水から生まれる、なめらかな口当たり。",
    ko: "맑은 물과 저온 여과로 빚은 부드러움.",
    en: "Clear mountain water, a smooth finish.",
  },
  {
    slug: "byeolsan-mulberry",
    tone: "#492437",
    ja: "きめ細かな泡に、桑の実の果実味。",
    ko: "잔잔한 기포 속에 피어나는 오디의 풍미.",
    en: "Mulberry fruit meets a sparkling finish.",
  },
  {
    slug: "solraewon-dmz",
    scene: "hero/dmz",
    tone: "#222d23",
    ja: "平和への願いを込めた、森の恵み。",
    ko: "평화를 바라는 마음으로 담은 숲의 풍미.",
    en: "A blend inspired by the landscape of the DMZ.",
  },
  {
    slug: "byeolsan-standard",
    tone: "#374537",
    ja: "米のやさしい甘みと、ほどよい酸味。",
    ko: "쌀의 부드러운 단맛과 산미의 균형.",
    en: "Gentle sweetness balanced by a subtle tang.",
  },
];
export const slides = sequence.map((s) => {
  const item = products.find((p) => p.slug === s.slug);
  if (!item?.photo) throw Error(s.slug);
  return { ...s, item, photo: item.photo };
});
export const controls = {
  ja: ["前の商品", "次の商品", "自動再生を停止", "自動再生を開始"],
  en: ["Previous product", "Next product", "Pause slideshow", "Play slideshow"],
  ko: ["이전 상품", "다음 상품", "자동 재생 정지", "자동 재생 시작"],
};
