"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.saveDiagnosisResult = saveDiagnosisResult;
exports.getLatestDiagnosis = getLatestDiagnosis;
const supabase_js_1 = require("@supabase/supabase-js");
let supabase = null;
function getClient() {
    if (supabase)
        return supabase;
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_ANON_KEY;
    if (!url || !key) {
        console.warn("[DB] SUPABASE_URL or SUPABASE_ANON_KEY not set — skipping DB operations");
        return null;
    }
    supabase = (0, supabase_js_1.createClient)(url, key);
    return supabase;
}
async function saveDiagnosisResult(lineUserId, result, answers) {
    const client = getClient();
    if (!client)
        return;
    const { error } = await client.from("diagnosis_results").insert({
        line_user_id: lineUserId,
        skin_type: result.skinType,
        scores: result.scores,
        age_group: result.ageGroup,
        main_concern: result.mainConcern,
        budget: result.budget,
        answers,
    });
    if (error) {
        console.error("[DB] Failed to save diagnosis result:", error.message);
    }
}
async function getLatestDiagnosis(lineUserId) {
    const client = getClient();
    if (!client)
        return null;
    const { data, error } = await client
        .from("diagnosis_results")
        .select("skin_type, scores, budget")
        .eq("line_user_id", lineUserId)
        .order("diagnosed_at", { ascending: false })
        .limit(1)
        .single();
    if (error || !data)
        return null;
    return {
        skinType: data.skin_type,
        scores: data.scores,
        budget: data.budget,
    };
}
