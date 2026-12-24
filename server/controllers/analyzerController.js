import { generateCoverLetterWithGemini } from '../services/geminiService.js';
import { analyzeResume as runResumeAnalysis } from '../services/analyzeResume.js';
import ResumeAnalysis from '../models/ResumeAnalysis.js';
import AnalysisUsage from '../models/AnalysisUsage.js';

function safeErrorLog(error, sensitiveValues = []) {
  let message = String(error?.message || 'Unknown analyzer error');
  const redactions = [process.env.GEMINI_API_KEY, ...sensitiveValues]
    .filter((value) => typeof value === 'string' && value.length > 0)
    .sort((a, b) => b.length - a.length);

  for (const value of redactions) message = message.split(value).join('[REDACTED]');
  return {
    name: error?.name || 'Error',
    code: error?.code || null,
    status: error?.status || error?.response?.status || null,
    causeCode: error?.cause?.code || null,
    message,
  };
}

function isNetworkFailure(error) {
  const code = error?.cause?.code || error?.code;
  return ['ECONNRESET', 'ECONNREFUSED', 'ENOTFOUND', 'EAI_AGAIN', 'ETIMEDOUT', 'UND_ERR_CONNECT_TIMEOUT'].includes(code)
    || /fetch failed|network|socket hang up|connection refused/i.test(error?.message || '');
}

export const analyzeResume = async (req, res) => {
  const resumeText = typeof req.body?.text === 'string' ? req.body.text : req.body?.resumeText;
  const fileName = req.body?.fileName || 'resume';
  const pdfLinks = Array.isArray(req.body?.links) ? req.body.links : (Array.isArray(req.body?.pdfLinks) ? req.body.pdfLinks : []);
  const targetRole = req.body?.role ?? req.body?.targetRole ?? '';
  const jobDescription = req.body?.jobDescription ?? '';

  console.log('[Analyzer] POST /api/analyzer/analyze — request received');

  if (typeof resumeText !== 'string' || resumeText.trim() === '') {
    return res.status(400).json({ error: 'No resume text provided.' });
  }
  if (resumeText.length > 100_000 || String(jobDescription).length > 50_000) {
    return res.status(413).json({ code: 'INPUT_TOO_LARGE', error: 'The resume or job description is too long.' });
  }

  try {
    const userId = String(req.user.id);
    const day = new Date().toISOString().slice(0, 10);
    const dailyLimit = Math.max(1, Number.parseInt(process.env.RESUME_ANALYSIS_DAILY_LIMIT || '10', 10) || 10);
    try {
      await AnalysisUsage.findOneAndUpdate(
        { userId, day },
        { $setOnInsert: { userId, day, count: 0 } },
        { upsert: true, new: true }
      );
    } catch (usageInitError) {
      if (usageInitError?.code !== 11000) throw usageInitError;
    }
    const usage = await AnalysisUsage.findOneAndUpdate(
      { userId, day, count: { $lt: dailyLimit } },
      { $inc: { count: 1 } },
      { new: true }
    );
    if (!usage) {
      return res.status(429).json({ code: 'DAILY_LIMIT_REACHED', error: `You have reached your daily limit of ${dailyLimit} resume analyses. Try again tomorrow.` });
    }

    const result = await runResumeAnalysis({ text: resumeText, links: pdfLinks, role: targetRole, jobDescription });

    // Persist to MongoDB — upsert so each user has exactly one analysis doc
    let analysisId;
    let analyzedAt = new Date();
    try {
      const savedAnalysis = await ResumeAnalysis.findOneAndUpdate(
        { userId },
        {
          userId,
          fileName: fileName || 'resume',
          extractedText: resumeText,
          pdfLinks,
          targetRole,
          jobDescription,
          score: result.score,
          atsScore: result.score,
          scoreReasoning: result.score_reasoning,
          criteria: result.criteria,
          strengths: result.strengths,
          fixes: result.fixes,
          missingKeywords: result.missingKeywords,
          improvements: result.improvements,
          extractedSkills: result.extracted_skills || [],
          analyzedAt: new Date(),
        },
        { upsert: true, new: true }
      );
      analysisId = String(savedAnalysis._id);
      analyzedAt = savedAnalysis.analyzedAt || analyzedAt;
      console.log('[Analyzer] Analysis saved to MongoDB for user:', userId);
    } catch (dbError) {
      // Log but don't fail the request — the user still gets their analysis
      console.error('[Analyzer] MongoDB save error (non-fatal):', dbError.message);
    }

    res.json({ ...result, analysisId, analyzedAt });
  } catch (error) {
    console.error('[Analyzer] Gemini analysis failed:', safeErrorLog(error, [
      resumeText,
      targetRole,
      jobDescription,
      ...(Array.isArray(pdfLinks) ? pdfLinks : []),
    ]));

    const status = error?.status || error?.response?.status;
    if (error?.code === 'INVALID_AI_RESPONSE') {
      return res.status(502).json({
        code: 'INVALID_AI_RESPONSE',
        error: 'The analyzer received an invalid AI response. Please try again.',
      });
    }

    if (isNetworkFailure(error)) {
      return res.status(503).json({
        code: 'NO_CONNECTION',
        error: 'The analysis service could not be reached. Please try again.',
      });
    }

    if (status === 429) {
      return res.status(429).json({
        code: 'AI_BUSY',
        error:
          'Our AI service is experiencing high demand right now. Please try again in a minute.',
      });
    }

    if (status === 503) {
      return res.status(503).json({
        code: 'AI_BUSY',
        error:
          'The analysis service is temporarily unavailable. Please try again shortly.',
      });
    }

    res.status(500).json({
      code: 'ANALYSIS_FAILED',
      error:
        'Something went wrong analyzing your resume. Please try again.',
    });
  }
};

export const getLatestAnalysis = async (req, res) => {
  try {
    const analysis = await ResumeAnalysis.findOne({ userId: req.user.id })
      .sort({ analyzedAt: -1 })
      .lean();

    if (!analysis) {
      return res.status(404).json({ message: 'No resume analyzed yet' });
    }

    res.json({
      analysisId: String(analysis._id),
      extractedSkills: analysis.extractedSkills,
      analyzedAt: analysis.analyzedAt,
      fileName: analysis.fileName,
      score: analysis.score ?? analysis.atsScore,
      atsScore: analysis.score ?? analysis.atsScore,
      score_reasoning: analysis.scoreReasoning,
      resumeText: analysis.extractedText || '',
      links: analysis.pdfLinks || [],
      role: analysis.targetRole || '',
      jobDescription: analysis.jobDescription || '',
      criteria: analysis.criteria || [],
      strengths: analysis.strengths || [],
      fixes: analysis.fixes?.length ? analysis.fixes : (analysis.improvements || []).map((item) => ({
        section: item.section || item.area || 'Resume',
        priority: item.priority || 'Medium',
        originalLine: item.originalLine || item.issue || '',
        rewrittenLine: item.rewrittenLine || item.suggestion || '',
        why: item.why || item.issue || '',
      })),
      missingKeywords: analysis.missingKeywords || [],
      improvements: analysis.improvements || [],
    });
  } catch (error) {
    console.error('[Analyzer] getLatestAnalysis error:', error.message);
    res.status(500).json({ error: 'Failed to fetch analysis data.' });
  }
};

export const generateCoverLetter = async (req, res) => {
  const { jobDescription, companyName, roleTitle } = req.body;

  console.log('[Analyzer] POST /api/analyzer/generate-cover-letter — request received');

  if (!jobDescription || jobDescription.trim() === '') {
    return res.status(400).json({ error: 'Job description is required.' });
  }

  try {
    // Fetch the user's most recent resume analysis for extractedText
    const analysis = await ResumeAnalysis.findOne({ userId: req.user.id })
      .sort({ analyzedAt: -1 })
      .lean();

    if (!analysis) {
      return res.status(404).json({ message: 'No resume analyzed yet' });
    }

    const coverLetter = await generateCoverLetterWithGemini(
      analysis.extractedText,
      jobDescription,
      companyName || '',
      roleTitle || ''
    );

    res.json({ coverLetter });
  } catch (error) {
    console.error('[Analyzer] generateCoverLetter Error:', error.message);

    const status = error?.status || error?.response?.status;

    if (status === 429) {
      return res.status(429).json({
        error:
          'Our AI service is experiencing high demand right now. Please try again in a minute.',
      });
    }

    if (status === 503) {
      return res.status(503).json({
        error:
          'The cover letter service is temporarily unavailable. Please try again shortly.',
      });
    }

    res.status(500).json({
      error:
        'Something went wrong generating your cover letter. Please try again.',
    });
  }
};
