"use strict";
/**
 * LINE message templates — quick replies, Flex Messages, welcome
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildWelcomeMessage = buildWelcomeMessage;
exports.buildQuestionMessage = buildQuestionMessage;
exports.buildResultMessage = buildResultMessage;
exports.buildAlreadyDiagnosedMessage = buildAlreadyDiagnosedMessage;
const diagnosis_1 = require("./diagnosis");
const products_1 = require("./products");
function buildWelcomeMessage() {
    return {
        type: "text",
        text: [
            "\u{1F33F} ようこそ！AI肌診断へ",
            "",
            "13問の簡単な質問に答えるだけで、あなたの肌タイプを診断し、ぴったりのスキンケアアイテムをご提案します。",
            "",
            "所要時間: 約1〜2分",
            "",
            "※ 本サービスは一般的な肌傾向の参考情報を提供するものであり、医学的な診断や治療の代替となるものではありません。肌トラブルが気になる場合は皮膚科医への相談をおすすめします。",
            "※ 効果には個人差があります。掲載商品の使用感は個人の感想であり、効果・効能を保証するものではありません。",
        ].join("\n"),
        quickReply: {
            items: [
                {
                    type: "action",
                    action: {
                        type: "message",
                        label: "\u{1F50D} 肌診断を始める",
                        text: "診断スタート",
                    },
                },
            ],
        },
    };
}
function buildQuestionMessage(questionIndex) {
    const q = diagnosis_1.QUESTIONS[questionIndex];
    const quickReply = {
        items: q.options.map((opt, i) => ({
            type: "action",
            action: {
                type: "message",
                label: opt,
                text: `A${q.id}:${i}`,
            },
        })),
    };
    return {
        type: "text",
        text: q.text,
        quickReply,
    };
}
function buildResultMessage(result) {
    const info = diagnosis_1.SKIN_TYPE_INFO[result.skinType];
    const products = (0, products_1.getRecommendations)(result.skinType, result.budget);
    const productBubbles = products.map((p) => buildProductBubble(p));
    return {
        type: "flex",
        altText: `\u{1F33F} あなたの肌タイプ: ${info.name}`,
        contents: {
            type: "carousel",
            contents: [buildResultBubble(info, result), ...productBubbles],
        },
    };
}
function buildResultBubble(info, result) {
    return {
        type: "bubble",
        size: "mega",
        header: {
            type: "box",
            layout: "vertical",
            contents: [
                {
                    type: "text",
                    text: `${info.emoji} あなたの肌タイプ`,
                    color: "#FFFFFF",
                    size: "sm",
                },
                {
                    type: "text",
                    text: info.name,
                    color: "#FFFFFF",
                    size: "xxl",
                    weight: "bold",
                },
            ],
            backgroundColor: "#6B8E7B",
            paddingAll: "20px",
        },
        body: {
            type: "box",
            layout: "vertical",
            contents: [
                {
                    type: "text",
                    text: info.description,
                    wrap: true,
                    size: "sm",
                    color: "#555555",
                },
                { type: "separator", margin: "lg" },
                {
                    type: "text",
                    text: "\u{1F4A1} ケアのポイント",
                    weight: "bold",
                    margin: "lg",
                    size: "sm",
                },
                {
                    type: "text",
                    text: info.tips,
                    wrap: true,
                    size: "sm",
                    color: "#555555",
                    margin: "sm",
                },
                { type: "separator", margin: "lg" },
                {
                    type: "box",
                    layout: "horizontal",
                    margin: "lg",
                    contents: [
                        {
                            type: "box",
                            layout: "vertical",
                            contents: [
                                { type: "text", text: "皮脂", size: "xs", color: "#999999", align: "center" },
                                { type: "text", text: `${result.scores.sebum}/10`, size: "sm", align: "center", weight: "bold" },
                            ],
                            flex: 1,
                        },
                        {
                            type: "box",
                            layout: "vertical",
                            contents: [
                                { type: "text", text: "水分", size: "xs", color: "#999999", align: "center" },
                                { type: "text", text: `${result.scores.moisture}/4`, size: "sm", align: "center", weight: "bold" },
                            ],
                            flex: 1,
                        },
                        {
                            type: "box",
                            layout: "vertical",
                            contents: [
                                { type: "text", text: "敏感度", size: "xs", color: "#999999", align: "center" },
                                { type: "text", text: `${result.scores.sensitive}/6`, size: "sm", align: "center", weight: "bold" },
                            ],
                            flex: 1,
                        },
                    ],
                },
                {
                    type: "text",
                    text: "\u{27A1}\u{FE0F} スワイプしておすすめ商品をチェック！",
                    size: "xs",
                    color: "#999999",
                    margin: "lg",
                    align: "center",
                },
            ],
            paddingAll: "20px",
        },
    };
}
function buildProductBubble(product) {
    return {
        type: "bubble",
        size: "mega",
        body: {
            type: "box",
            layout: "vertical",
            contents: [
                {
                    type: "text",
                    text: product.category,
                    size: "xs",
                    color: "#6B8E7B",
                    weight: "bold",
                },
                {
                    type: "text",
                    text: product.name,
                    size: "lg",
                    weight: "bold",
                    margin: "sm",
                    wrap: true,
                },
                {
                    type: "text",
                    text: product.brand,
                    size: "sm",
                    color: "#999999",
                },
                { type: "separator", margin: "lg" },
                {
                    type: "text",
                    text: product.description,
                    wrap: true,
                    size: "sm",
                    color: "#555555",
                    margin: "lg",
                },
                {
                    type: "text",
                    text: `\u{00A5}${product.price.toLocaleString()}(税込)`,
                    size: "lg",
                    weight: "bold",
                    margin: "lg",
                    color: "#6B8E7B",
                },
            ],
            paddingAll: "20px",
        },
        footer: {
            type: "box",
            layout: "vertical",
            contents: [
                {
                    type: "button",
                    action: {
                        type: "uri",
                        label: "\u{1F6D2} 詳細を見る",
                        uri: product.affiliateUrl,
                    },
                    style: "primary",
                    color: "#6B8E7B",
                },
            ],
            paddingAll: "10px",
        },
    };
}
function buildAlreadyDiagnosedMessage() {
    return {
        type: "text",
        text: "前回の診断結果がありますが、もう一度診断しますか？\n肌の状態は変化するので、定期的な再診断がおすすめです。",
        quickReply: {
            items: [
                {
                    type: "action",
                    action: {
                        type: "message",
                        label: "\u{1F504} 再診断する",
                        text: "診断スタート",
                    },
                },
                {
                    type: "action",
                    action: {
                        type: "message",
                        label: "\u{1F4CB} 前回の結果を見る",
                        text: "前回の結果",
                    },
                },
            ],
        },
    };
}
