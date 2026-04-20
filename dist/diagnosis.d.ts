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
export declare const QUESTIONS: {
    id: number;
    text: string;
    options: string[];
    scores: number[];
    category: string;
}[];
export declare function determineSkinType(answers: number[]): DiagnosisResult;
export declare const SKIN_TYPE_INFO: Record<SkinType, {
    name: string;
    emoji: string;
    description: string;
    tips: string;
}>;
