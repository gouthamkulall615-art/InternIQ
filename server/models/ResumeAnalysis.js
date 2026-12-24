import mongoose from 'mongoose';

const resumeAnalysisSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  fileName: String,
  extractedText: String,
  pdfLinks: [String],
  targetRole: String,
  jobDescription: String,
  score: Number,
  atsScore: Number,
  scoreReasoning: String,
  criteria: [
    {
      name: String,
      points: Number,
      reason: String,
      evidence: String,
    },
  ],
  strengths: [
    {
      text: String,
      evidence: String,
    },
  ],
  fixes: [
    {
      priority: String,
      section: String,
      originalLine: String,
      rewrittenLine: String,
      why: String,
    },
  ],
  missingKeywords: [String],
  improvements: [
    {
      area: String,
      issue: String,
      suggestion: String,
      priority: String,
      why: String,
    },
  ],
  extractedSkills: [String],
  analyzedAt: { type: Date, default: Date.now },
});

const ResumeAnalysis = mongoose.model('ResumeAnalysis', resumeAnalysisSchema);
export default ResumeAnalysis;
