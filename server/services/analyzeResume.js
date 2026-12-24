import { analyzeResumeWithGemini } from './geminiService.js';

/** Run the authenticated resume analysis and expose the current result shape. */
export async function analyzeResume({ text, links = [], role = '', jobDescription = '' }) {
  const legacyResult = await analyzeResumeWithGemini({
    resumeText: text,
    pdfLinks: links,
    targetRole: role,
    jobDescription,
  });
  const score = Number(legacyResult.score ?? legacyResult.ats_score ?? legacyResult.criteria?.reduce((sum, item) => sum + (Number(item.points) || 0), 0) ?? 0);
  return {
    ...legacyResult,
    score,
    ats_score: score,
    fixes: Array.isArray(legacyResult.fixes) ? legacyResult.fixes : [],
    missingKeywords: Array.isArray(legacyResult.missingKeywords) ? legacyResult.missingKeywords : [],
  };
}

export default analyzeResume;
