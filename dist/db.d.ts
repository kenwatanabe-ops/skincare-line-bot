/**
 * Supabase client — stores user diagnosis data
 *
 * Required table schema (run in Supabase SQL editor):
 *
 * CREATE TABLE diagnosis_results (
 *   id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
 *   line_user_id TEXT NOT NULL,
 *   skin_type TEXT NOT NULL,
 *   scores JSONB NOT NULL,
 *   age_group TEXT,
 *   main_concern TEXT,
 *   budget TEXT,
 *   answers INTEGER[] NOT NULL,
 *   diagnosed_at TIMESTAMPTZ DEFAULT NOW()
 * );
 *
 * CREATE INDEX idx_diagnosis_user ON diagnosis_results (line_user_id);
 */
import { DiagnosisResult } from "./diagnosis";
export declare function saveDiagnosisResult(lineUserId: string, result: DiagnosisResult, answers: number[]): Promise<void>;
export declare function getLatestDiagnosis(lineUserId: string): Promise<{
    skinType: string;
    scores: object;
    budget: string;
} | null>;
