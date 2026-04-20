"use strict";
/**
 * Product recommendations by skin type + concern + budget
 * Affiliate links are placeholders — replace with real ASP links
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRecommendations = getRecommendations;
function budgetTier(budget) {
    if (budget === "~3000")
        return "low";
    if (budget === "3000~5000")
        return "mid";
    return "high";
}
const PRODUCT_DB = {
    normal: {
        low: [
            {
                name: "ハトムギ化粧水",
                brand: "ナチュリエ",
                price: 715,
                category: "化粧水",
                description: "大容量でバシャバシャ使える。肌のバランスを整える定番アイテム。",
                affiliateUrl: "https://example.com/aff/hatomugi",
            },
            {
                name: "極潤ヒアルロン液",
                brand: "肌ラボ",
                price: 814,
                category: "化粧水",
                description: "3種のヒアルロン酸配合。しっとり潤うのにベタつかない使い心地。",
                affiliateUrl: "https://example.com/aff/gokujun",
            },
            {
                name: "パーフェクトホイップ",
                brand: "専科",
                price: 528,
                category: "洗顔",
                description: "きめ細かい泡で優しく洗える。肌のうるおいを守りながら汚れを落とす。",
                affiliateUrl: "https://example.com/aff/perfectwhip",
            },
        ],
        mid: [
            {
                name: "モイスチャライジングローション",
                brand: "ETVOS",
                price: 3520,
                category: "化粧水",
                description: "ヒト型セラミド配合。肌本来のバリア機能をサポート。",
                affiliateUrl: "https://example.com/aff/etvos-lotion",
            },
            {
                name: "オルビスユー ローション",
                brand: "ORBIS",
                price: 2970,
                category: "化粧水",
                description: "とろぱしゃテクスチャーで浸透感のある保湿。",
                affiliateUrl: "https://example.com/aff/orbisu",
            },
            {
                name: "薬用クリアローション",
                brand: "無印良品",
                price: 1490,
                category: "化粧水",
                description: "天然水使用。敏感肌にも使いやすいシンプル処方。",
                affiliateUrl: "https://example.com/aff/muji-clear",
            },
        ],
        high: [
            {
                name: "フェイシャル トリートメント エッセンス",
                brand: "SK-II",
                price: 12650,
                category: "美容液",
                description: "ピテラ(TM)が肌のキメを整え、クリアな素肌へ導く。",
                affiliateUrl: "https://example.com/aff/skii-fte",
            },
            {
                name: "アドバンス ナイトリペア",
                brand: "エスティ ローダー",
                price: 11550,
                category: "美容液",
                description: "夜の肌再生をサポートする美容液。翌朝のハリ感が違う。",
                affiliateUrl: "https://example.com/aff/estee-anr",
            },
            {
                name: "クレ・ド・ポー ボーテ ローション",
                brand: "資生堂",
                price: 13200,
                category: "化粧水",
                description: "肌の知性に着目した高機能化粧水。深い潤いとツヤを与える。",
                affiliateUrl: "https://example.com/aff/cdp-lotion",
            },
        ],
    },
    dry: {
        low: [
            {
                name: "極潤プレミアム ヒアルロン液",
                brand: "肌ラボ",
                price: 990,
                category: "化粧水",
                description: "7種のヒアルロン酸+スクワラン配合。乾燥肌のための濃密保湿。",
                affiliateUrl: "https://example.com/aff/gokujun-premium",
            },
            {
                name: "ニベアクリーム",
                brand: "ニベア",
                price: 547,
                category: "クリーム",
                description: "高保湿の定番クリーム。全身に使えるコスパの良さ。",
                affiliateUrl: "https://example.com/aff/nivea",
            },
            {
                name: "セラコラ保湿クリーム",
                brand: "明色化粧品",
                price: 1078,
                category: "クリーム",
                description: "セラミド+コラーゲン配合。乾燥による小じわを目立たなくする。",
                affiliateUrl: "https://example.com/aff/ceracolla",
            },
        ],
        mid: [
            {
                name: "モイストバリアクリーム",
                brand: "ETVOS",
                price: 3850,
                category: "クリーム",
                description: "ヒト型セラミド5種配合。バリア機能を強化し乾燥から肌を守る。",
                affiliateUrl: "https://example.com/aff/etvos-barrier",
            },
            {
                name: "キュレル 潤浸保湿フェイスクリーム",
                brand: "花王キュレル",
                price: 2530,
                category: "クリーム",
                description: "セラミド機能成分配合。乾燥性敏感肌のための高保湿クリーム。",
                affiliateUrl: "https://example.com/aff/curel-cream",
            },
            {
                name: "ヒフミド エッセンスローション",
                brand: "小林製薬",
                price: 3300,
                category: "化粧水",
                description: "天然ヒト型セラミド3種配合。角質層から潤いを与える。",
                affiliateUrl: "https://example.com/aff/hifmid",
            },
        ],
        high: [
            {
                name: "モイスチャー リポソーム II",
                brand: "コスメデコルテ",
                price: 12100,
                category: "美容液",
                description: "多重層リポソーム技術で持続的に潤いを届ける。乾燥肌の救世主。",
                affiliateUrl: "https://example.com/aff/decorte-liposome",
            },
            {
                name: "クリーム ドゥ・ラ・メール",
                brand: "ドゥ・ラ・メール",
                price: 24200,
                category: "クリーム",
                description: "ミラクル ブロス(TM)配合。究極の保湿クリーム。",
                affiliateUrl: "https://example.com/aff/lamer",
            },
            {
                name: "ジェニフィック アドバンスト N",
                brand: "ランコム",
                price: 11550,
                category: "美容液",
                description: "美肌菌に着目した美容液。肌のバリア機能と保湿力を高める。",
                affiliateUrl: "https://example.com/aff/lancome-genifique",
            },
        ],
    },
    oily: {
        low: [
            {
                name: "アクネケア 薬用化粧水",
                brand: "ロゼット",
                price: 880,
                category: "化粧水",
                description: "オイルフリーでさっぱり保湿。余分な皮脂を抑えてテカリを防ぐ。",
                affiliateUrl: "https://example.com/aff/rosette-acne",
            },
            {
                name: "皮脂トラブルケア 化粧水",
                brand: "花王キュレル",
                price: 1980,
                category: "化粧水",
                description: "過剰な皮脂を抑えつつセラミド機能成分で保湿。ベタつかない使用感。",
                affiliateUrl: "https://example.com/aff/curel-sebum",
            },
            {
                name: "酵素洗顔パウダー",
                brand: "suisai",
                price: 1980,
                category: "洗顔",
                description: "酵素の力で毛穴の黒ずみ・角栓をオフ。つるすべ肌へ。",
                affiliateUrl: "https://example.com/aff/suisai",
            },
        ],
        mid: [
            {
                name: "Cセラム",
                brand: "ビーグレン",
                price: 5170,
                category: "美容液",
                description: "ピュアビタミンC配合。毛穴・テカリ・ニキビ跡に多角的にアプローチ。",
                affiliateUrl: "https://example.com/aff/bglen-cserum",
            },
            {
                name: "タカミスキンピール",
                brand: "タカミ",
                price: 5500,
                category: "美容液",
                description: "角質ケア美容液。肌のターンオーバーを整えてなめらかな肌に。",
                affiliateUrl: "https://example.com/aff/takami",
            },
            {
                name: "ルナメアAC スキンコンディショナー",
                brand: "富士フイルム",
                price: 2420,
                category: "化粧水",
                description: "独自ナノ技術で毛穴に有効成分を届ける。ニキビ予防に。",
                affiliateUrl: "https://example.com/aff/lunamer-ac",
            },
        ],
        high: [
            {
                name: "クレイウォッシュ",
                brand: "ビーグレン",
                price: 4290,
                category: "洗顔",
                description: "天然クレイが余分な皮脂だけを吸着。必要な潤いは残す洗顔。",
                affiliateUrl: "https://example.com/aff/bglen-clay",
            },
            {
                name: "オバジC25 セラム NEO",
                brand: "ロート製薬",
                price: 11000,
                category: "美容液",
                description: "高濃度ビタミンC配合。毛穴・テカリ・キメを集中ケア。",
                affiliateUrl: "https://example.com/aff/obagi-c25",
            },
            {
                name: "ゼオスキン バランサートナー",
                brand: "ゼオスキン",
                price: 7040,
                category: "化粧水",
                description: "肌のpHバランスを整え、過剰な皮脂分泌をコントロール。",
                affiliateUrl: "https://example.com/aff/zoskin-toner",
            },
        ],
    },
    combination: {
        low: [
            {
                name: "ハトムギ保湿ジェル",
                brand: "ナチュリエ",
                price: 990,
                category: "ジェル",
                description: "みずみずしいジェルで軽やかに保湿。混合肌のバランスケアに。",
                affiliateUrl: "https://example.com/aff/hatomugi-gel",
            },
            {
                name: "皮脂トラブルケア 保湿ジェル",
                brand: "花王キュレル",
                price: 1980,
                category: "ジェル",
                description: "Tゾーンのテカリを抑えながら乾燥部分もしっかり潤す。",
                affiliateUrl: "https://example.com/aff/curel-gel",
            },
            {
                name: "アクアフォースローション",
                brand: "ORBIS",
                price: 1650,
                category: "化粧水",
                description: "ベタつかないのにしっかり潤う。混合肌に最適な水分バランス。",
                affiliateUrl: "https://example.com/aff/orbis-aqua",
            },
        ],
        mid: [
            {
                name: "イプサ ザ・タイムR アクア",
                brand: "イプサ",
                price: 4400,
                category: "化粧水",
                description: "肌の水分バランスを整える薬用化粧水。混合肌の定番。",
                affiliateUrl: "https://example.com/aff/ipsa-timer",
            },
            {
                name: "モイスチャライジングセラム",
                brand: "ETVOS",
                price: 4400,
                category: "美容液",
                description: "ヒト型セラミド配合美容液。部位別ケアなしで全顔バランス保湿。",
                affiliateUrl: "https://example.com/aff/etvos-serum",
            },
            {
                name: "dプログラム バランスケア ローション",
                brand: "資生堂",
                price: 3740,
                category: "化粧水",
                description: "テカリ・カサつき両方にアプローチ。混合肌のための薬用化粧水。",
                affiliateUrl: "https://example.com/aff/dprogram-balance",
            },
        ],
        high: [
            {
                name: "クリニーク モイスチャー サージ",
                brand: "クリニーク",
                price: 6050,
                category: "ジェルクリーム",
                description: "72時間保湿テクノロジー。オイルフリーで混合肌に最適。",
                affiliateUrl: "https://example.com/aff/clinique-surge",
            },
            {
                name: "アルビオン エクサージュ 薬用スキンミルク",
                brand: "アルビオン",
                price: 5500,
                category: "乳液",
                description: "先行乳液の名品。肌のバランスを整えてキメを美しく。",
                affiliateUrl: "https://example.com/aff/albion-exage",
            },
            {
                name: "ポーラ B.A ローション",
                brand: "POLA",
                price: 22000,
                category: "化粧水",
                description: "エイジングケアの最高峰。ハリと潤いを同時にかなえる。",
                affiliateUrl: "https://example.com/aff/pola-ba",
            },
        ],
    },
    sensitive: {
        low: [
            {
                name: "ミノン アミノモイスト ローション",
                brand: "第一三共",
                price: 1540,
                category: "化粧水",
                description: "9種のアミノ酸配合。バリア機能をサポートする低刺激処方。",
                affiliateUrl: "https://example.com/aff/minon-lotion",
            },
            {
                name: "キュレル 潤浸保湿 化粧水",
                brand: "花王キュレル",
                price: 1980,
                category: "化粧水",
                description: "セラミド機能成分配合。外部刺激から肌を守る乾燥性敏感肌のための化粧水。",
                affiliateUrl: "https://example.com/aff/curel-lotion",
            },
            {
                name: "無添加 泡の洗顔料",
                brand: "カウブランド",
                price: 660,
                category: "洗顔",
                description: "着色料・香料・防腐剤・品質安定剤フリー。やさしい泡で洗える。",
                affiliateUrl: "https://example.com/aff/cowbrand",
            },
        ],
        mid: [
            {
                name: "アヤナス ローション コンセントレート",
                brand: "ディセンシア",
                price: 3850,
                category: "化粧水",
                description: "敏感肌専門ブランドの高保湿化粧水。ストレスによる肌荒れにも。",
                affiliateUrl: "https://example.com/aff/ayanasu",
            },
            {
                name: "ラ ロッシュ ポゼ トレリアン 敏感肌用化粧水",
                brand: "ラ ロッシュ ポゼ",
                price: 3740,
                category: "化粧水",
                description: "皮膚科医推奨。ターマルウォーター配合で肌を落ち着かせる。",
                affiliateUrl: "https://example.com/aff/lrp-toleriane",
            },
            {
                name: "dプログラム アレルバリア エッセンス",
                brand: "資生堂",
                price: 3300,
                category: "美容液",
                description: "花粉・ほこりなど外部刺激から肌を守るバリア美容液。",
                affiliateUrl: "https://example.com/aff/dprogram-allerbarrier",
            },
        ],
        high: [
            {
                name: "ノブ III バリアコンセントレイト",
                brand: "常盤薬品",
                price: 5500,
                category: "美容液",
                description: "臨床皮膚医学に基づいた高保湿美容液。天然セラミド3配合。",
                affiliateUrl: "https://example.com/aff/nov-barrier",
            },
            {
                name: "アベンヌ スキンバランスクリーム",
                brand: "アベンヌ",
                price: 4180,
                category: "クリーム",
                description: "温泉水配合。刺激を受けやすい肌を穏やかに整える。",
                affiliateUrl: "https://example.com/aff/avene-balance",
            },
            {
                name: "ヘパソフト 薬用 顔の乳液",
                brand: "ロート製薬",
                price: 1430,
                category: "乳液",
                description: "ヘパリン類似物質配合。乾燥性敏感肌の根本保湿ケア。",
                affiliateUrl: "https://example.com/aff/heparsoft",
            },
        ],
    },
};
function getRecommendations(skinType, budget) {
    const tier = budgetTier(budget);
    return PRODUCT_DB[skinType]?.[tier] ?? PRODUCT_DB[skinType].mid;
}
