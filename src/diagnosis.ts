/**
 * Skin diagnosis logic — 10 questions + 3 matching questions
 * Scoring → 5 skin types: normal, dry, oily, combination, sensitive
 */

export type SkinType = "normal" | "dry" | "oily" | "combination" | "sensitive";

export interface DiagnosisResult {
  skinType: SkinType;
  scores: {
    sebum: number;
    moisture: number;
    sensitive: number;
  };
  ageGroup: string;
  mainConcern: string;
  budget: string;
}

export interface UserSession {
  userId: string;
  currentQuestion: number;
  answers: number[];
  ageGroup?: string;
  mainConcern?: string;
  budget?: string;
}

export const QUESTIONS = [
  {
    id: 1,
    text: "Q1/13: 洗顔後に何もつけないと、肌がつっぱる感じがしますか？",
    options: ["よくある", "たまにある", "ほとんどない"],
    scores: [2, 1, 0],
    category: "moisture",
  },
  {
    id: 2,
    text: "Q2/13: 日中、Tゾーン（おでこ・鼻）がテカりやすいですか？",
    options: ["よくテカる", "少しテカる", "テカらない"],
    scores: [2, 1, 0],
    category: "sebum",
  },
  {
    id: 3,
    text: "Q3/13: 毛穴の黒ずみや開きが気になりますか？",
    options: ["とても気になる", "少し気になる", "気にならない"],
    scores: [2, 1, 0],
    category: "sebum",
  },
  {
    id: 4,
    text: "Q4/13: 肌が赤くなりやすいですか？（日焼け・摩擦・化粧品など）",
    options: ["よくなる", "たまになる", "ほとんどならない"],
    scores: [2, 1, 0],
    category: "sensitive",
  },
  {
    id: 5,
    text: "Q5/13: 季節の変わり目に肌の調子が崩れますか？",
    options: ["よく崩れる", "たまに崩れる", "安定している"],
    scores: [2, 1, 0],
    category: "sensitive",
  },
  {
    id: 6,
    text: "Q6/13: スキンケア後にヒリヒリ・ピリピリすることがありますか？",
    options: ["よくある", "たまにある", "ほとんどない"],
    scores: [2, 1, 0],
    category: "sensitive",
  },
  {
    id: 7,
    text: "Q7/13: ファンデーションやメイクが崩れやすいですか？",
    options: ["崩れやすい", "普通", "崩れにくい"],
    scores: [2, 1, 0],
    category: "sebum",
  },
  {
    id: 8,
    text: "Q8/13: 朝起きたとき、肌がベタつきますか？",
    options: ["ベタつく", "少しベタつく", "サラサラ"],
    scores: [2, 1, 0],
    category: "sebum",
  },
  {
    id: 9,
    text: "Q9/13: 乾燥による小じわやカサつきが気になりますか？",
    options: ["とても気になる", "少し気になる", "気にならない"],
    scores: [2, 1, 0],
    category: "moisture",
  },
  {
    id: 10,
    text: "Q10/13: ニキビ・吹き出物が繰り返しできますか？",
    options: ["よくできる", "たまにできる", "ほとんどない"],
    scores: [2, 1, 0],
    category: "sebum",
  },
  // Matching questions (11-13)
  {
    id: 11,
    text: "Q11/13: 年齢層を教えてください",
    options: ["10代〜20代前半", "20代後半〜30代", "40代以上"],
    scores: [0, 0, 0],
    category: "age",
  },
  {
    id: 12,
    text: "Q12/13: いちばん気になる肌悩みは？",
    options: ["乾燥・カサつき", "テカリ・毛穴", "シミ・くすみ", "ニキビ・肌荒れ"],
    scores: [0, 0, 0, 0],
    category: "concern",
  },
  {
    id: 13,
    text: "Q13/13: スキンケアの月予算は？",
    options: ["〜3,000円", "3,000〜5,000円", "5,000〜10,000円", "10,000円以上"],
    scores: [0, 0, 0, 0],
    category: "budget",
  },
];

const AGE_MAP = ["10-20s_early", "20s_late-30s", "40s_plus"];
const CONCERN_MAP = ["dryness", "oiliness", "pigmentation", "acne"];
const BUDGET_MAP = ["~3000", "3000~5000", "5000~10000", "10000~"];

export function determineSkinType(answers: number[]): DiagnosisResult {
  // Sebum score: Q2 + Q3 + Q7 + Q8 + Q10
  const sebum =
    QUESTIONS[1].scores[answers[1]] +
    QUESTIONS[2].scores[answers[2]] +
    QUESTIONS[6].scores[answers[6]] +
    QUESTIONS[7].scores[answers[7]] +
    QUESTIONS[9].scores[answers[9]];

  // Moisture score: Q1 + Q9
  const moisture =
    QUESTIONS[0].scores[answers[0]] + QUESTIONS[8].scores[answers[8]];

  // Sensitive score: Q4 + Q5 + Q6
  const sensitive =
    QUESTIONS[3].scores[answers[3]] +
    QUESTIONS[4].scores[answers[4]] +
    QUESTIONS[5].scores[answers[5]];

  let skinType: SkinType;

  if (sensitive >= 4) {
    skinType = "sensitive";
  } else if (sebum >= 6 && moisture >= 2) {
    skinType = "combination";
  } else if (sebum >= 5) {
    skinType = "oily";
  } else if (moisture >= 3) {
    skinType = "dry";
  } else {
    skinType = "normal";
  }

  return {
    skinType,
    scores: { sebum, moisture, sensitive },
    ageGroup: AGE_MAP[answers[10]] ?? "unknown",
    mainConcern: CONCERN_MAP[answers[11]] ?? "unknown",
    budget: BUDGET_MAP[answers[12]] ?? "unknown",
  };
}

export const SKIN_TYPE_INFO: Record<
  SkinType,
  { name: string; emoji: string; description: string; tips: string }
> = {
  normal: {
    name: "普通肌",
    emoji: "\u{1F31F}",
    description:
      "水分と油分のバランスが取れた理想的な肌状態です。大きなトラブルは少なく、キメも整いやすいタイプ。",
    tips: "現在のバランスを維持することが大切です。保湿と紫外線対策を基本に、シンプルなケアを続けましょう。",
  },
  dry: {
    name: "乾燥肌",
    emoji: "\u{1F4A7}",
    description:
      "肌の水分量が不足しがちで、カサつきやつっぱりを感じやすいタイプです。小じわが目立ちやすい傾向があります。",
    tips: "セラミドやヒアルロン酸など保湿成分を重視したケアがポイント。洗顔は優しく、保湿はたっぷりと。",
  },
  oily: {
    name: "脂性肌",
    emoji: "\u{2728}",
    description:
      "皮脂分泌が活発で、テカリや毛穴の開きが気になりやすいタイプ。ニキビができやすい傾向もあります。",
    tips: "さっぱり系の化粧水で水分を補い、軽めの乳液で適度に保湿。皮脂を取りすぎない洗顔も重要です。",
  },
  combination: {
    name: "混合肌",
    emoji: "\u{1F300}",
    description:
      "Tゾーンはテカるのに頬や目元は乾燥する、部位によって肌質が異なるタイプ。日本人に最も多い肌質です。",
    tips: "部位別のケアが効果的。Tゾーンはさっぱり、乾燥部分はしっかり保湿。バランスを意識しましょう。",
  },
  sensitive: {
    name: "敏感肌",
    emoji: "\u{1F33F}",
    description:
      "外部刺激に反応しやすく、赤みやヒリヒリが出やすいタイプ。バリア機能が低下している可能性があります。",
    tips: "低刺激・無添加処方のアイテムを選び、バリア機能の回復を優先。新しい製品は必ずパッチテストを。",
  },
};
