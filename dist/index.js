"use strict";
/**
 * AI Skincare Diagnosis LINE Bot — MVP
 * Express server + LINE Messaging API webhook
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const bot_sdk_1 = require("@line/bot-sdk");
const diagnosis_1 = require("./diagnosis");
const messages_1 = require("./messages");
const db_1 = require("./db");
// --- Config ---
const channelAccessToken = process.env.LINE_CHANNEL_ACCESS_TOKEN ?? "";
const channelSecret = process.env.LINE_CHANNEL_SECRET ?? "";
const clientConfig = { channelAccessToken };
const middlewareConfig = { channelSecret };
const client = new bot_sdk_1.messagingApi.MessagingApiClient(clientConfig);
// --- Session store (in-memory for MVP; replace with Redis for production) ---
const sessions = new Map();
// --- Express app ---
const app = (0, express_1.default)();
// Health check (no LINE middleware)
app.get("/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
});
// LINE webhook
app.post("/webhook", (0, bot_sdk_1.middleware)(middlewareConfig), async (req, res) => {
    const events = req.body.events;
    await Promise.all(events.map((event) => handleEvent(event).catch(console.error)));
    res.json({ status: "ok" });
});
// --- Event handler ---
async function handleEvent(event) {
    // Follow event — send welcome
    if (event.type === "follow") {
        await handleFollow(event);
        return;
    }
    // Only handle text messages
    if (event.type !== "message" || event.message.type !== "text")
        return;
    const messageEvent = event;
    const textMessage = messageEvent.message;
    const userId = messageEvent.source.userId;
    if (!userId)
        return;
    const text = textMessage.text.trim();
    // Start diagnosis
    if (text === "診断スタート" || text === "肌診断を始める") {
        await startDiagnosis(userId, messageEvent.replyToken);
        return;
    }
    // Show previous result
    if (text === "前回の結果") {
        await showPreviousResult(userId, messageEvent.replyToken);
        return;
    }
    // Answer to a question (format: A{questionId}:{answerIndex})
    const answerMatch = text.match(/^A(\d+):(\d+)$/);
    if (answerMatch) {
        const questionId = parseInt(answerMatch[1], 10);
        const answerIndex = parseInt(answerMatch[2], 10);
        await handleAnswer(userId, questionId, answerIndex, messageEvent.replyToken);
        return;
    }
    // Default: show menu
    await client.replyMessage({
        replyToken: messageEvent.replyToken,
        messages: [(0, messages_1.buildWelcomeMessage)()],
    });
}
async function handleFollow(event) {
    await client.replyMessage({
        replyToken: event.replyToken,
        messages: [(0, messages_1.buildWelcomeMessage)()],
    });
}
async function startDiagnosis(userId, replyToken) {
    // Reset session
    sessions.set(userId, {
        userId,
        currentQuestion: 0,
        answers: [],
    });
    // Send first question
    await client.replyMessage({
        replyToken,
        messages: [(0, messages_1.buildQuestionMessage)(0)],
    });
}
async function handleAnswer(userId, questionId, answerIndex, replyToken) {
    const session = sessions.get(userId);
    // No active session — prompt to start
    if (!session) {
        const existing = await (0, db_1.getLatestDiagnosis)(userId);
        if (existing) {
            await client.replyMessage({
                replyToken,
                messages: [(0, messages_1.buildAlreadyDiagnosedMessage)()],
            });
        }
        else {
            await client.replyMessage({
                replyToken,
                messages: [(0, messages_1.buildWelcomeMessage)()],
            });
        }
        return;
    }
    const expectedQuestionId = diagnosis_1.QUESTIONS[session.currentQuestion].id;
    if (questionId !== expectedQuestionId) {
        // Out-of-order answer — resend current question
        await client.replyMessage({
            replyToken,
            messages: [(0, messages_1.buildQuestionMessage)(session.currentQuestion)],
        });
        return;
    }
    // Record answer
    session.answers.push(answerIndex);
    session.currentQuestion++;
    // Store matching question data
    if (questionId === 11) {
        session.ageGroup = diagnosis_1.QUESTIONS[10].options[answerIndex];
    }
    else if (questionId === 12) {
        session.mainConcern = diagnosis_1.QUESTIONS[11].options[answerIndex];
    }
    else if (questionId === 13) {
        session.budget = diagnosis_1.QUESTIONS[12].options[answerIndex];
    }
    // All questions answered — show result
    if (session.currentQuestion >= diagnosis_1.QUESTIONS.length) {
        const result = (0, diagnosis_1.determineSkinType)(session.answers);
        // Save to DB
        await (0, db_1.saveDiagnosisResult)(userId, result, session.answers);
        // Send result as Flex carousel
        await client.replyMessage({
            replyToken,
            messages: [(0, messages_1.buildResultMessage)(result)],
        });
        // Clean up session
        sessions.delete(userId);
        return;
    }
    // Next question
    await client.replyMessage({
        replyToken,
        messages: [(0, messages_1.buildQuestionMessage)(session.currentQuestion)],
    });
}
async function showPreviousResult(userId, replyToken) {
    const prev = await (0, db_1.getLatestDiagnosis)(userId);
    if (!prev) {
        await client.replyMessage({
            replyToken,
            messages: [
                {
                    type: "text",
                    text: "まだ診断結果がありません。肌診断を始めてみましょう！",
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
                },
            ],
        });
        return;
    }
    // Reconstruct a minimal result for display
    const result = {
        skinType: prev.skinType,
        scores: prev.scores,
        ageGroup: "",
        mainConcern: "",
        budget: prev.budget,
    };
    await client.replyMessage({
        replyToken,
        messages: [(0, messages_1.buildResultMessage)(result)],
    });
}
// --- Start server ---
const PORT = process.env.PORT ?? 3000;
app.listen(PORT, () => {
    console.log(`[Skincare Bot] Running on port ${PORT}`);
});
