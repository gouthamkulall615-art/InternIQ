import { useCallback, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Download,
  FileDown,
  FileSearch,
  FileText,
  LoaderCircle,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { extractResumeContent } from './utils/parseResume';
import { analyzeResume } from './utils/analyzeResume';
import { generateReportPDF } from '../../utils/generateReportPDF';

const PRIORITY_ORDER = { High: 0, Medium: 1, Low: 2 };

function normalizeFixes(result) {
  const fixes = Array.isArray(result.fixes) && result.fixes.length
    ? result.fixes
    : (result.improvements || []).map((item) => ({
      priority: item.priority || 'Medium',
      section: item.section || item.area || 'Resume',
      originalLine: item.originalLine || item.issue || '',
      rewrittenLine: item.rewrittenLine || item.suggestion || '',
      why: item.why || item.issue || '',
    }));
  return [...fixes].sort((a, b) => (PRIORITY_ORDER[a.priority] ?? 3) - (PRIORITY_ORDER[b.priority] ?? 3));
}

function normalizeResult(result, fileName) {
  const criteria = Array.isArray(result.criteria) ? result.criteria : [];
  return {
    ...result,
    fileName: result.fileName || fileName,
    ats_score: Number(result.ats_score ?? result.atsScore ?? criteria.reduce((total, item) => total + (Number(item.points) || 0), 0)),
    score_reasoning: result.score_reasoning || result.scoreReasoning || 'Your resume analysis is ready.',
    criteria,
    fixes: normalizeFixes(result),
    strengths: Array.isArray(result.strengths) ? result.strengths : [],
    missingKeywords: Array.isArray(result.missingKeywords) ? result.missingKeywords : [],
  };
}

function failureFor(error) {
  if (error.code === 'UNSUPPORTED_FILE') {
    return { title: 'Unsupported file', message: 'Choose a PDF or DOCX file.', code: error.code };
  }
  if (error.code === 'AUTH_REQUIRED') {
    return { title: 'Sign in required', message: error.message, code: error.code };
  }
  if (error.code === 'AI_BUSY') {
    return { title: 'AI service is busy', message: 'Gemini is busy or rate limited. Wait a moment, then try again.', code: error.code };
  }
  if (error.code === 'INVALID_AI_RESPONSE') {
    return { title: 'Report could not be validated', message: 'The analyzer received an invalid AI response. Please try again.', code: error.code };
  }
  if (error.code === 'NO_CONNECTION') {
    return { title: 'Connection unavailable', message: 'Could not connect to the analysis server. Check your connection and try again.', code: error.code };
  }
  if (error.code === 'UNREADABLE_FILE') {
    return { title: 'File could not be read', message: 'This file may be damaged, password protected, or image-only. Try a text-based PDF or DOCX.', code: error.code };
  }
  return { title: 'Analysis failed', message: 'Something interrupted the analysis. Please try again.', code: error.code || 'ANALYSIS_FAILED' };
}

function ScoreGauge({ score }) {
  const radius = 68;
  const circumference = 2 * Math.PI * radius;
  const value = Math.max(0, Math.min(10, Number(score) || 0));

  return (
    <div className="relative mx-auto h-40 w-40 shrink-0" aria-label={`ATS score ${value} out of 10`}>
      <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="80" cy="80" r={radius} fill="none" stroke="currentColor" strokeWidth="8" className="text-[#DDDDD8] dark:text-[#232323]" />
        <circle
          cx="80"
          cy="80"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - value / 10)}
          className="text-[#1F7A54] dark:text-[#3DBB84]"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-5xl font-semibold tracking-tight">{value}</span>
        <span className="mt-1 text-sm text-[#5F5F5B] dark:text-[#9A9A96]">out of 10</span>
      </div>
    </div>
  );
}

function FixCard({ fix, index }) {
  const [open, setOpen] = useState(index === 0);

  return (
    <article className="overflow-hidden rounded border border-[#DDDDD8] bg-white dark:border-[#232323] dark:bg-[#101010]">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-[#F5F5F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1F7A54] dark:hover:bg-[#181818] dark:focus-visible:ring-[#3DBB84]"
      >
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#0F2A20] text-xs font-semibold text-[#F5F5F2] dark:bg-[#3DBB84] dark:text-[#050505]">{index + 1}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">{fix.section || 'Resume'}</span>
          {!open && <span className="mt-0.5 block truncate text-xs text-[#5F5F5B] dark:text-[#9A9A96]">{fix.why}</span>}
        </span>
        <span className="shrink-0 rounded-full border border-[#DDDDD8] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#5F5F5B] dark:border-[#232323] dark:text-[#9A9A96]">{fix.priority || 'Medium'}</span>
        {open ? <ChevronUp aria-hidden="true" className="h-4 w-4 shrink-0" /> : <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0" />}
      </button>
      {open && (
        <div className="space-y-3 px-4 pb-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="min-w-0 rounded border border-[#DDDDD8] bg-[#F5F5F2] p-3 dark:border-[#232323] dark:bg-[#181818]">
              <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[#5F5F5B] dark:text-[#9A9A96]">Before</p>
              <p className="break-words text-sm leading-6">{fix.originalLine || fix.issue}</p>
            </div>
            <div className="min-w-0 rounded border border-[#B8D6C7] bg-[#F1F8F4] p-3 dark:border-[#24533E] dark:bg-[#0F2A20]">
              <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[#1F7A54] dark:text-[#3DBB84]">After</p>
              <p className="break-words text-sm leading-6">{fix.rewrittenLine || fix.suggestion}</p>
            </div>
          </div>
          <p className="text-sm leading-6 text-[#5F5F5B] dark:text-[#9A9A96]">{fix.why}</p>
        </div>
      )}
    </article>
  );
}

const PROGRESS_STEPS = [
  { key: 'reading', label: 'Reading file' },
  { key: 'analyzing', label: 'Analyzing' },
  { key: 'preparing', label: 'Preparing report' },
];

export default function ResumeAnalyzer() {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const runIdRef = useRef(0);
  const abortRef = useRef(null);
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('idle');
  const [result, setResult] = useState(null);
  const [failure, setFailure] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [targetRole, setTargetRole] = useState('');
  const [jobDescription, setJobDescription] = useState('');

  const handleFile = useCallback(async (selectedFile) => {
    if (!selectedFile) return;
    const extension = selectedFile.name.split('.').pop()?.toLowerCase();
    if (!['pdf', 'docx'].includes(extension)) {
      abortRef.current?.abort();
      abortRef.current = null;
      runIdRef.current += 1;
      setFile(selectedFile);
      setResult(null);
      setFailure(failureFor(Object.assign(new Error('Unsupported file'), { code: 'UNSUPPORTED_FILE' })));
      setStatus('error');
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    const runId = ++runIdRef.current;
    abortRef.current = controller;
    const isCurrentRun = () => runIdRef.current === runId && !controller.signal.aborted;

    setFile(selectedFile);
    setResult(null);
    setFailure(null);
    setStatus('reading');

    try {
      let extracted;
      try {
        extracted = await extractResumeContent(selectedFile, { signal: controller.signal });
      } catch (error) {
        if (controller.signal.aborted) return;
        const readError = new Error('Could not extract readable text from this file.');
        readError.code = 'UNREADABLE_FILE';
        readError.cause = error;
        throw readError;
      }

      if (!isCurrentRun()) return;
      if (!extracted.text || extracted.text.trim().length < 50) {
        const readError = new Error('The file did not contain enough readable text.');
        readError.code = 'UNREADABLE_FILE';
        throw readError;
      }

      setStatus('analyzing');
      const analysis = await analyzeResume(extracted.text, selectedFile.name, {
        pdfLinks: extracted.links,
        targetRole,
        jobDescription,
        signal: controller.signal,
      });

      if (!isCurrentRun()) return;
      setStatus('preparing');
      await new Promise((resolve) => requestAnimationFrame(resolve));
      if (!isCurrentRun()) return;

      setResult(normalizeResult(analysis, selectedFile.name));
      setStatus('done');
    } catch (error) {
      if (controller.signal.aborted || error.name === 'AbortError' || error.code === 'ERR_CANCELED') return;
      setFailure(failureFor(error));
      setStatus('error');
    } finally {
      if (runIdRef.current === runId) abortRef.current = null;
    }
  }, [targetRole, jobDescription]);

  const cancelAnalysis = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    runIdRef.current += 1;
    setFile(null);
    setFailure(null);
    setResult(null);
    setStatus('idle');
    if (inputRef.current) inputRef.current.value = '';
  };

  const reset = () => {
    cancelAnalysis();
  };

  const isLoading = ['reading', 'analyzing', 'preparing'].includes(status);
  const currentStep = PROGRESS_STEPS.findIndex((step) => step.key === status);

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#F5F5F2] px-4 py-7 text-[#050505] dark:bg-[#050505] dark:text-[#F5F5F2] sm:px-6 sm:py-10">
      <div className="mx-auto w-full max-w-4xl">
        <header className="mb-7">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded bg-[#1F7A54] text-white dark:bg-[#3DBB84] dark:text-[#050505]">
              <FileSearch aria-hidden="true" className="h-5 w-5" />
            </span>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Resume Analyzer</h1>
          </div>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#5F5F5B] dark:text-[#9A9A96]">
            Get a clear score, evidence-backed feedback, and practical edits for your next application.
          </p>
        </header>

        {(status === 'idle' || status === 'error') && (
          <>
            <section
              aria-label="Upload your resume"
              onDragOver={(event) => { event.preventDefault(); setDragActive(true); }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragActive(false);
                if (event.dataTransfer.files?.[0]) handleFile(event.dataTransfer.files[0]);
              }}
              className={`rounded border border-dashed bg-white p-6 text-center transition-colors dark:bg-[#101010] sm:p-10 ${dragActive ? 'border-[#1F7A54] bg-[#F1F8F4] dark:border-[#3DBB84] dark:bg-[#0F2A20]' : 'border-[#B9B9B2] dark:border-[#3A3A36]'}`}
            >
              <input
                ref={inputRef}
                type="file"
                accept=".pdf,.docx"
                className="sr-only"
                onChange={(event) => {
                  const selected = event.target.files?.[0];
                  event.target.value = '';
                  if (selected) handleFile(selected);
                }}
              />
              <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full bg-[#F1F8F4] text-[#1F7A54] dark:bg-[#0F2A20] dark:text-[#3DBB84]">
                <Upload aria-hidden="true" className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-semibold">Drop your resume here</h2>
              <p className="mt-1 text-sm text-[#5F5F5B] dark:text-[#9A9A96]">PDF or DOCX, up to 10 MB</p>
              {file && <p className="mt-3 truncate text-sm text-[#5F5F5B] dark:text-[#9A9A96]">Selected: {file.name}</p>}
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#1F7A54] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#196544] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F7A54] focus-visible:ring-offset-2 dark:bg-[#3DBB84] dark:text-[#050505] dark:hover:bg-[#34A674] dark:focus-visible:ring-[#3DBB84]"
              >
                <Upload aria-hidden="true" className="h-4 w-4" /> Choose file
              </button>
              <div className="mt-4">
                <a
                  href="/ats-resume-template.pdf"
                  download
                  className="inline-flex min-h-10 items-center rounded-full px-3 text-sm font-medium text-[#1F7A54] underline decoration-transparent underline-offset-4 transition-colors hover:decoration-current focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F7A54] dark:text-[#3DBB84] dark:focus-visible:ring-[#3DBB84]"
                >
                  <FileDown aria-hidden="true" className="mr-1.5 h-4 w-4" /> Download template
                </a>
              </div>
            </section>

            <details className="mt-4 rounded border border-[#DDDDD8] bg-white dark:border-[#232323] dark:bg-[#101010]">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1F7A54] dark:focus-visible:ring-[#3DBB84]">
                Compare with a job (optional)
                <ChevronDown aria-hidden="true" className="h-4 w-4 text-[#5F5F5B] dark:text-[#9A9A96]" />
              </summary>
              <div className="grid gap-4 border-t border-[#DDDDD8] p-4 dark:border-[#232323] sm:grid-cols-2">
                <label className="block text-sm font-medium">
                  Target role
                  <input
                    value={targetRole}
                    onChange={(event) => setTargetRole(event.target.value)}
                    placeholder="Frontend engineering intern"
                    className="mt-2 min-h-11 w-full rounded border border-[#DDDDD8] bg-transparent px-3 text-sm placeholder:text-[#8A8A85] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F7A54] dark:border-[#232323] dark:placeholder:text-[#777772] dark:focus-visible:ring-[#3DBB84]"
                  />
                </label>
                <label className="block text-sm font-medium">
                  Job description
                  <textarea
                    value={jobDescription}
                    onChange={(event) => setJobDescription(event.target.value)}
                    placeholder="Paste the job description to identify relevant missing keywords."
                    rows={3}
                    className="mt-2 min-h-11 w-full resize-y rounded border border-[#DDDDD8] bg-transparent px-3 py-2 text-sm leading-5 placeholder:text-[#8A8A85] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F7A54] dark:border-[#232323] dark:placeholder:text-[#777772] dark:focus-visible:ring-[#3DBB84]"
                  />
                </label>
              </div>
            </details>

            {failure && (
              <section role="alert" className="mt-4 flex flex-col gap-4 rounded border border-[#DDDDD8] bg-white p-4 dark:border-[#232323] dark:bg-[#101010] sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                  <AlertCircle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-[#1F7A54] dark:text-[#3DBB84]" />
                  <div className="min-w-0">
                    <h2 className="text-sm font-semibold">{failure.title}</h2>
                    <p className="mt-1 text-sm leading-5 text-[#5F5F5B] dark:text-[#9A9A96]">{failure.message}</p>
                  </div>
                </div>
                {file && !['UNSUPPORTED_FILE', 'AUTH_REQUIRED'].includes(failure.code) && (
                  <button
                    type="button"
                    onClick={() => handleFile(file)}
                    className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 self-start rounded-full border border-[#1F7A54] px-4 text-sm font-semibold text-[#1F7A54] transition-colors hover:bg-[#F1F8F4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F7A54] focus-visible:ring-offset-2 dark:border-[#3DBB84] dark:text-[#3DBB84] dark:hover:bg-[#0F2A20] dark:focus-visible:ring-[#3DBB84] sm:self-auto"
                  >
                    <RotateCcw aria-hidden="true" className="h-4 w-4" /> Try again
                  </button>
                )}
              </section>
            )}
          </>
        )}

        {isLoading && (
          <section aria-live="polite" aria-label="Analysis progress" className="rounded border border-[#DDDDD8] bg-white p-5 dark:border-[#232323] dark:bg-[#101010] sm:p-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <LoaderCircle aria-hidden="true" className="h-5 w-5 shrink-0 animate-spin text-[#1F7A54] dark:text-[#3DBB84] motion-reduce:animate-none" />
                <div className="min-w-0">
                  <h2 className="text-base font-semibold">Analyzing your resume</h2>
                  <p className="mt-1 flex min-w-0 items-center gap-1.5 truncate text-sm text-[#5F5F5B] dark:text-[#9A9A96]">
                    <FileText aria-hidden="true" className="h-4 w-4 shrink-0" /> {file?.name}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={cancelAnalysis}
                className="inline-flex min-h-10 items-center justify-center gap-2 self-start rounded-full border border-[#DDDDD8] px-4 text-sm font-medium text-[#5F5F5B] transition-colors hover:bg-[#F5F5F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F7A54] dark:border-[#232323] dark:text-[#9A9A96] dark:hover:bg-[#181818] dark:focus-visible:ring-[#3DBB84] sm:self-auto"
              >
                <X aria-hidden="true" className="h-4 w-4" /> Cancel
              </button>
            </div>
            <ol className="mt-6 grid gap-3 sm:grid-cols-3">
              {PROGRESS_STEPS.map((step, index) => {
                const complete = index < currentStep;
                const active = index === currentStep;
                return (
                  <li key={step.key} className={`flex items-center gap-2 rounded border px-3 py-3 text-sm ${active ? 'border-[#1F7A54] bg-[#F1F8F4] font-semibold text-[#1F7A54] dark:border-[#3DBB84] dark:bg-[#0F2A20] dark:text-[#3DBB84]' : complete ? 'border-[#B8D6C7] text-[#1F7A54] dark:border-[#24533E] dark:text-[#3DBB84]' : 'border-[#DDDDD8] text-[#9A9A96] dark:border-[#232323]'}`}>
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-current">
                      {complete ? <Check aria-hidden="true" className="h-3.5 w-3.5" /> : index + 1}
                    </span>
                    {step.label}
                  </li>
                );
              })}
            </ol>
          </section>
        )}

        {status === 'done' && result && (
          <div className="space-y-6">
            <section aria-label="Analysis summary" className="grid gap-5 rounded border border-[#DDDDD8] bg-white p-5 dark:border-[#232323] dark:bg-[#101010] sm:grid-cols-[180px_1fr] sm:items-center sm:p-7">
              <ScoreGauge score={result.ats_score} />
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#1F7A54] dark:text-[#3DBB84]">Resume analysis</p>
                <h2 className="mt-2 break-words text-xl font-semibold tracking-tight">{result.score_reasoning}</h2>
                <p className="mt-3 flex items-center gap-2 break-all text-sm text-[#5F5F5B] dark:text-[#9A9A96]">
                  <FileText aria-hidden="true" className="h-4 w-4 shrink-0" /> {result.fileName}
                </p>
              </div>
            </section>

            <section aria-labelledby="criteria-title" className="rounded border border-[#DDDDD8] bg-white p-5 dark:border-[#232323] dark:bg-[#101010] sm:p-6">
              <h2 id="criteria-title" className="mb-5 text-lg font-semibold">Five scoring criteria</h2>
              {result.criteria.length ? (
                <div className="space-y-5">
                  {result.criteria.map((criterion) => (
                    <article key={criterion.name}>
                      <div className="mb-2 flex items-start justify-between gap-4">
                        <h3 className="text-sm font-semibold">{criterion.name}</h3>
                        <span className="shrink-0 text-sm font-semibold text-[#1F7A54] dark:text-[#3DBB84]">{criterion.points}/2</span>
                      </div>
                      <div className="mb-2 h-1.5 overflow-hidden rounded-full bg-[#E8E8E3] dark:bg-[#232323]">
                        <div className="h-full rounded-full bg-[#1F7A54] dark:bg-[#3DBB84]" style={{ width: `${Math.max(0, Math.min(100, (criterion.points / 2) * 100))}%` }} />
                      </div>
                      <p className="text-sm leading-6 text-[#5F5F5B] dark:text-[#9A9A96]">{criterion.reason}</p>
                      {criterion.evidence && <blockquote className="mt-2 border-l-2 border-[#1F7A54] pl-3 text-xs leading-5 text-[#5F5F5B] dark:border-[#3DBB84] dark:text-[#9A9A96]">“{criterion.evidence}”</blockquote>}
                    </article>
                  ))}
                </div>
              ) : <p className="text-sm text-[#5F5F5B] dark:text-[#9A9A96]">Detailed criteria are unavailable in this saved report.</p>}
            </section>

            <section aria-labelledby="fixes-title">
              <h2 id="fixes-title" className="mb-3 text-lg font-semibold">Fix these first</h2>
              {result.fixes.length ? (
                <div className="space-y-3">{result.fixes.map((fix, index) => <FixCard key={`${fix.section}-${index}`} fix={fix} index={index} />)}</div>
              ) : <p className="rounded border border-[#DDDDD8] bg-white p-4 text-sm text-[#5F5F5B] dark:border-[#232323] dark:bg-[#101010] dark:text-[#9A9A96]">No fixes were included in this report.</p>}
            </section>

            <section className="grid gap-4 sm:grid-cols-2">
              <div className="rounded border border-[#DDDDD8] bg-white p-5 dark:border-[#232323] dark:bg-[#101010]">
                <h2 className="mb-3 text-base font-semibold">Strengths</h2>
                {result.strengths.length ? (
                  <ul className="space-y-3">
                    {result.strengths.map((strength, index) => (
                      <li key={`${strength.text}-${index}`} className="text-sm leading-6">
                        <p>{strength.text}</p>
                        {strength.evidence && <p className="mt-1 text-xs text-[#5F5F5B] dark:text-[#9A9A96]">“{strength.evidence}”</p>}
                      </li>
                    ))}
                  </ul>
                ) : <p className="text-sm text-[#5F5F5B] dark:text-[#9A9A96]">Strength details are unavailable in this saved report.</p>}
              </div>
              <div className="rounded border border-[#DDDDD8] bg-white p-5 dark:border-[#232323] dark:bg-[#101010]">
                <h2 className="mb-3 text-base font-semibold">Missing keywords</h2>
                {result.missingKeywords.length ? (
                  <ul className="flex flex-wrap gap-2">
                    {result.missingKeywords.map((keyword) => <li key={keyword} className="rounded-full border border-[#DDDDD8] px-3 py-1 text-xs dark:border-[#232323]">{keyword}</li>)}
                  </ul>
                ) : <p className="text-sm text-[#5F5F5B] dark:text-[#9A9A96]">No target-specific keywords were flagged.</p>}
              </div>
            </section>

            <div className="flex flex-col items-stretch justify-center gap-3 pt-1 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => navigate('/skill-gap')}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#1F7A54] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#196544] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F7A54] focus-visible:ring-offset-2 dark:bg-[#3DBB84] dark:text-[#050505] dark:hover:bg-[#34A674] dark:focus-visible:ring-[#3DBB84]"
              >
                Check skill gaps <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => generateReportPDF({ ...result, atsScore: result.ats_score, fixes: result.fixes, analyzedAt: result.analyzedAt || new Date() })}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#1F7A54] px-5 py-2.5 text-sm font-semibold text-[#1F7A54] transition-colors hover:bg-[#F1F8F4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F7A54] focus-visible:ring-offset-2 dark:border-[#3DBB84] dark:text-[#3DBB84] dark:hover:bg-[#0F2A20] dark:focus-visible:ring-[#3DBB84]"
              >
                <Download aria-hidden="true" className="h-4 w-4" /> Download report
              </button>
              <button
                type="button"
                onClick={reset}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#DDDDD8] px-5 py-2.5 text-sm font-semibold text-[#5F5F5B] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F7A54] focus-visible:ring-offset-2 dark:border-[#232323] dark:text-[#9A9A96] dark:hover:bg-[#101010] dark:focus-visible:ring-[#3DBB84]"
              >
                <RotateCcw aria-hidden="true" className="h-4 w-4" /> Analyze another resume
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
