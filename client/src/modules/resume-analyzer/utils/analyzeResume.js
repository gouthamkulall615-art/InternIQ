import api from '../../../lib/axios';

/**
 * Get the best available auth token.
 * Prefers the custom JWT from localStorage.
 */
async function getAuthToken() {
  const customToken = localStorage.getItem('token');
  if (customToken) return customToken;
  const error = new Error('Please sign in to analyze your resume.');
  error.code = 'AUTH_REQUIRED';
  throw error;
}

/**
 * Send extracted resume text to the server for Gemini AI analysis.
 * Automatically resolves the correct auth token.
 */
export async function analyzeResume(resumeText, fileName, {
  pdfLinks = [],
  targetRole = '',
  jobDescription = '',
  signal,
} = {}) {
  try {
    const token = await getAuthToken();

    const response = await api.post(
      '/api/analyzer/analyze',
      {
        text: resumeText,
        resumeText,
        fileName,
        links: pdfLinks,
        pdfLinks,
        role: targetRole,
        targetRole,
        jobDescription,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        signal,
      }
    );
    return response.data;
  } catch (error) {
    if (signal?.aborted || error.code === 'ERR_CANCELED' || error.code === 'AUTH_REQUIRED') throw error;

    const serverCode = error.response?.data?.code;
    const status = error.response?.status;
    let code = serverCode;
    if (!code && (status === 429 || status === 503)) code = 'AI_BUSY';
    if (!code && !error.response) code = 'NO_CONNECTION';
    if (!code) code = 'ANALYSIS_FAILED';

    const messages = {
      AI_BUSY: 'Gemini is busy or rate limited. Wait a moment, then try again.',
      DAILY_LIMIT_REACHED: error.response?.data?.error || 'You have reached today’s resume analysis limit. Try again tomorrow.',
      INVALID_AI_RESPONSE: 'The analyzer received an invalid AI response. Please try again.',
      NO_CONNECTION: 'Could not connect to the analysis server. Check your connection and try again.',
      ANALYSIS_FAILED: 'Analysis could not be completed. Please try again.',
    };
    const analysisError = new Error(error.response?.data?.error || messages[code] || messages.ANALYSIS_FAILED, { cause: error });
    analysisError.code = code;
    throw analysisError;
  }
}
