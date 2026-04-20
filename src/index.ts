/**
 * AI Skincare Diagnosis LINE Bot — MVP
 * Express server + LINE Messaging API webhook
 */

import express, { Request, Response } from "express";
import {
  ClientConfig,
  messagingApi,
  middleware,
  MiddlewareConfig,
  WebhookEvent,
  MessageEvent,
  FollowEvent,
  TextEventMessage,
} from "@line/bot-sdk";
import {
  QUESTIONS,
  UserSession,
  determineSkinType,
} from "./diagnosis";
import {
  buildWelcomeMessage,
  buildQuestionMessage,
  buildResultMessage,
  buildAlreadyDiagnosedMessage,
} from "./messages";
import { saveDiagnosisResult, getLatestDiagnosis } from "./db";

// --- Config ---
const channelAccessToken = process.env.LINE_CHANNEL_ACCESS_TOKEN ?? "";
const channelSecret = process.env.LINE_CHANNEL_SECRET ?? "";

const clientConfig: ClientConfig = { channelAccessToken };
const middlewareConfig: MiddlewareConfig = { channelSecret };

const client = new messagingApi.MessagingApiClient(clientConfig);

// --- Session store (in-memory for MVP; replace with Redis for production) ---
const sessions = new Map<string, UserSession>();

// --- Express app ---
const app = express();

// Health check (no LINE middleware)
app.get("/health", (_req: Request, res: Response) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// LINE webhook
app.post(
  "/webhook",
  middleware(middlewareConfig),
  async (req: Request, res: Response): Promise<void> => {
    const events: WebhookEvent[] = req.body.events;

    await Promise.all(
      events.map((event) => handleEvent(event).catch(console.error))
    );

    res.json({ status: "ok" });
  }
);

// --- Event handler ---
async function handleEvent(event: WebhookEvent): Promise<void> {
  // Follow event — send welcome
  if (event.type === "follow") {
    await handleFollow(event as FollowEvent);
    return;
  }

  // Only handle text messages
  if (event.type !== "message" || event.message.type !== "text") return;

  const messageEvent = event as MessageEvent;
  const textMessage = messageEvent.message as TextEventMessage;
  const userId = messageEvent.source.userId;
  if (!userId) return;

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
    messages: [buildWelcomeMessage()],
  });
}

async function handleFollow(event: FollowEvent): Promise<void> {
  await client.replyMessage({
    replyToken: event.replyToken,
    messages: [buildWelcomeMessage()],
  });
}

async function startDiagnosis(
  userId: string,
  replyToken: string
): Promise<void> {
  // Reset session
  sessions.set(userId, {
    userId,
    currentQuestion: 0,
    answers: [],
  });

  // Send first question
  await client.replyMessage({
    replyToken,
    messages: [buildQuestionMessage(0)],
  });
}

async function handleAnswer(
  userId: string,
  questionId: number,
  answerIndex: number,
  replyToken: string
): Promise<void> {
  const session = sessions.get(userId);

  // No active session — prompt to start
  if (!session) {
    const existing = await getLatestDiagnosis(userId);
    if (existing) {
      await client.replyMessage({
        replyToken,
        messages: [buildAlreadyDiagnosedMessage()],
      });
    } else {
      await client.replyMessage({
        replyToken,
        messages: [buildWelcomeMessage()],
      });
    }
    return;
  }

  const expectedQuestionId = QUESTIONS[session.currentQuestion].id;
  if (questionId !== expectedQuestionId) {
    // Out-of-order answer — resend current question
    await client.replyMessage({
      replyToken,
      messages: [buildQuestionMessage(session.currentQuestion)],
    });
    return;
  }

  // Record answer
  session.answers.push(answerIndex);
  session.currentQuestion++;

  // Store matching question data
  if (questionId === 11) {
    session.ageGroup = QUESTIONS[10].options[answerIndex];
  } else if (questionId === 12) {
    session.mainConcern = QUESTIONS[11].options[answerIndex];
  } else if (questionId === 13) {
    session.budget = QUESTIONS[12].options[answerIndex];
  }

  // All questions answered — show result
  if (session.currentQuestion >= QUESTIONS.length) {
    const result = determineSkinType(session.answers);

    // Save to DB
    await saveDiagnosisResult(userId, result, session.answers);

    // Send result as Flex carousel
    await client.replyMessage({
      replyToken,
      messages: [buildResultMessage(result) as any],
    });

    // Clean up session
    sessions.delete(userId);
    return;
  }

  // Next question
  await client.replyMessage({
    replyToken,
    messages: [buildQuestionMessage(session.currentQuestion)],
  });
}

async function showPreviousResult(
  userId: string,
  replyToken: string
): Promise<void> {
  const prev = await getLatestDiagnosis(userId);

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
    skinType: prev.skinType as any,
    scores: prev.scores as any,
    ageGroup: "",
    mainConcern: "",
    budget: prev.budget,
  };

  await client.replyMessage({
    replyToken,
    messages: [buildResultMessage(result) as any],
  });
}

// --- Start server ---
const PORT = process.env.PORT ?? 3000;

app.listen(PORT, () => {
  console.log(`[Skincare Bot] Running on port ${PORT}`);
});
