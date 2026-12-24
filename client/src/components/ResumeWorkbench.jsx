import { useMemo, useState } from 'react';
import { Copy, RotateCcw, Check, X, Download } from 'lucide-react';
import './ResumeWorkbench.css';

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const linePattern = (line) => new RegExp(escapeRegExp(String(line || '').trim()).split(/\s+/).join('\\s+'));
const priorityRank = { high: 0, medium: 1, low: 2 };

function normalizeResult(value = {}) {
  const criteria = Array.isArray(value.criteria) ? value.criteria : [];
  const fixes = Array.isArray(value.fixes) && value.fixes.length
    ? value.fixes
    : (value.improvements || []).map((item) => ({
      priority: item.priority || 'medium',
      section: item.section || item.area || 'Resume',
      originalLine: item.originalLine || item.issue || '',
      rewrittenLine: item.rewrittenLine || item.suggestion || '',
      why: item.why || item.issue || '',
    }));
  return {
    ...value,
    score: Number(value.score ?? value.ats_score ?? value.atsScore ?? criteria.reduce((sum, item) => sum + (Number(item.points) || 0), 0)),
    criteria,
    fixes: fixes.map((fix) => ({
      priority: fix.priority || 'medium',
      section: fix.section || fix.area || 'Resume',
      originalLine: fix.originalLine || fix.issue || '',
      rewrittenLine: fix.rewrittenLine || fix.suggestion || '',
      why: fix.why || '',
    })),
    strengths: Array.isArray(value.strengths) ? value.strengths : [],
    missingKeywords: Array.isArray(value.missingKeywords) ? value.missingKeywords : [],
  };
}

function labelStrength(strength) {
  return typeof strength === 'string' ? { text: strength, evidence: '' } : strength || { text: '', evidence: '' };
}

export default function ResumeWorkbench({ text = '', result, onRescore, onDownloadReport, onNewAnalysis }) {
  const normalized = useMemo(() => normalizeResult(result), [result]);
  const [draft, setDraft] = useState(text);
  const [report, setReport] = useState(normalized);
  const [before, setBefore] = useState(null);
  const [edits, setEdits] = useState({});
  const [statuses, setStatuses] = useState({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const fixes = [...report.fixes].sort((a, b) => (priorityRank[String(a.priority).toLowerCase()] ?? 3) - (priorityRank[String(b.priority).toLowerCase()] ?? 3));
  const total = (value) => Number(value?.score ?? value?.ats_score ?? value?.atsScore ?? (value?.criteria || []).reduce((sum, item) => sum + (Number(item.points) || 0), 0));

  function accept(fix, index) {
    const replacement = (edits[index] ?? fix.rewrittenLine).trim();
    if (!replacement || /\[[^\]]+\]/.test(replacement)) return setMessage('Replace the bracketed placeholders with your details first.');
    if (!fix.originalLine || !linePattern(fix.originalLine).test(draft)) return setMessage('That original line was not found. Copy the rewrite and add it manually.');
    setDraft((current) => current.replace(linePattern(fix.originalLine), () => replacement));
    setStatuses((current) => ({ ...current, [index]: 'Accepted' }));
    setMessage('');
  }

  async function rescore() {
    setBusy(true);
    setMessage('');
    try {
      const fresh = normalizeResult(await onRescore(draft));
      setBefore(total(report));
      setReport(fresh);
      setEdits({});
      setStatuses({});
    } catch (error) {
      setMessage(error?.message || 'Re-scoring failed. Try again.');
    } finally {
      setBusy(false);
    }
  }

  async function copyText() {
    try {
      await navigator.clipboard.writeText(draft);
      setMessage('Updated resume text copied.');
    } catch {
      setMessage('Copy was unavailable. Select the resume text and copy it manually.');
    }
  }

  const activeMatches = fixes.filter((fix, index) => !statuses[index] && fix.originalLine && linePattern(fix.originalLine).test(draft))
    .map((fix) => draft.match(linePattern(fix.originalLine))?.[0]).filter(Boolean);
  const highlightPattern = activeMatches.length
    ? new RegExp(`(${activeMatches.map((item) => escapeRegExp(item)).join('|')})`, 'g')
    : null;
  const textParts = highlightPattern ? draft.split(highlightPattern) : [draft];

  return (
    <div className="rw">
      <header className="rw-score">
        <div>
          <p className="rw-score-value"><strong>{total(report)}</strong><span>/ 10</span></p>
          {before !== null && <p className="rw-previous">Previous score: {before}/10</p>}
          {report.score_reasoning && <p className="rw-verdict">{report.score_reasoning}</p>}
          {report.fileName && <p className="rw-file">{report.fileName}</p>}
        </div>
        <div className="rw-actions">
          <button className="rw-primary" type="button" onClick={rescore} disabled={busy || draft === text}>
            <RotateCcw aria-hidden="true" size={16} /> {busy ? 'Scoring…' : 'Re-score'}
          </button>
          <button type="button" onClick={copyText}><Copy aria-hidden="true" size={16} /> Copy updated text</button>
          {onDownloadReport && <button type="button" onClick={() => onDownloadReport(report)}><Download aria-hidden="true" size={16} /> Download report</button>}
          {onNewAnalysis && <button type="button" onClick={onNewAnalysis}>Analyze another resume</button>}
        </div>
      </header>
      <p className="rw-msg" role="status" aria-live="polite">{message}</p>

      <div className="rw-grid">
        <section className="rw-feedback" aria-label="Resume feedback">
          <h2>Score by criteria</h2>
          {report.criteria.length ? report.criteria.map((criterion) => (
            <article className="rw-bar" key={criterion.name}>
              <div className="rw-bar-heading"><strong>{criterion.name}</strong><span>{criterion.points}/2</span></div>
              <progress max="2" value={Math.max(0, Math.min(2, Number(criterion.points) || 0))} aria-label={`${criterion.name}: ${criterion.points} out of 2`} />
              <p>{criterion.reason}</p>
              {criterion.evidence && <blockquote>“{criterion.evidence}”</blockquote>}
            </article>
          )) : <p className="rw-muted">Detailed criteria are not available in this saved report.</p>}

          <h2 className="rw-section-title">Fix these first</h2>
          {!fixes.length && <p className="rw-muted">No fixes suggested.</p>}
          {fixes.map((fix, index) => (
            <article className="rw-fix" key={`${fix.section}-${fix.originalLine}-${index}`}>
              <div className="rw-fix-heading"><strong>{fix.section}</strong><span>{fix.priority}</span></div>
              {fix.originalLine && <p className="rw-before"><span>Before</span><del>{fix.originalLine}</del></p>}
              <label className="rw-after">After<textarea aria-label={`Suggested rewrite for ${fix.section}`} value={edits[index] ?? fix.rewrittenLine} disabled={!!statuses[index] || busy} onChange={(event) => setEdits((current) => ({ ...current, [index]: event.target.value }))} /></label>
              {fix.why && <p className="rw-why">{fix.why}</p>}
              {statuses[index] ? <p className="rw-status"><Check aria-hidden="true" size={15} /> {statuses[index]}</p> : (
                <div className="rw-actions rw-fix-actions">
                  <button className="rw-primary" type="button" disabled={busy} onClick={() => accept(fix, index)}>Accept</button>
                  <button type="button" disabled={busy} onClick={() => setStatuses((current) => ({ ...current, [index]: 'Skipped' }))}><X aria-hidden="true" size={15} /> Skip</button>
                </div>
              )}
            </article>
          ))}

          <div className="rw-lists">
            <section><h2>Strengths</h2>{report.strengths.length ? <ul>{report.strengths.map((entry, index) => {
              const strength = labelStrength(entry);
              return <li key={`${strength.text}-${index}`}><strong>{strength.text}</strong>{strength.evidence && <p>“{strength.evidence}”</p>}</li>;
            })}</ul> : <p className="rw-muted">No strengths were included in this saved report.</p>}</section>
            <section><h2>Missing keywords</h2>{report.missingKeywords.length ? <ul className="rw-keywords">{report.missingKeywords.map((keyword) => <li key={keyword}>{keyword}</li>)}</ul> : <p className="rw-muted">No missing keywords were flagged.</p>}</section>
          </div>
        </section>

        <section className="rw-doc-panel">
          <label htmlFor="rw-resume-text">Your resume text</label>
          <div id="rw-resume-text" className="rw-doc" role="textbox" aria-readonly="true" aria-label="Resume text with suggested lines highlighted">
            {textParts.map((part, index) => index % 2 === 1 ? <mark key={index}>{part}</mark> : part)}
          </div>
        </section>
      </div>
    </div>
  );
}
