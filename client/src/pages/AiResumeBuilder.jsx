import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Download, Sparkles } from 'lucide-react';
import { API_BASE_URL } from '../lib/axios';
import './AiResumeBuilder.css';
import sheetCss from './AiResumeBuilder.css?inline';

const EXAMPLE = 'Name, email, phone, links\nCollege, degree, years, CGPA\nSkills you know\nProjects: what you built and with what\nClubs, hackathons, achievements';
const PLACEHOLDER = /\[[^\]]*\]/;
const SAMPLE_LINES = {
  Projects: [
    'Added [feature] using [technology] so users can [benefit]',
    'Deployed on [platform] and tested with [number] users',
    'Solved [problem] by [what you did]',
  ],
  Experience: ['Worked on [task] using [tools] at [organisation]'],
  Achievements: [
    'Secured [rank] in [competition] among [number] teams',
    'Solved [number]+ problems on [platform]',
  ],
  Activities: ['[Role] at [club], where I [what you did]', 'Attended [workshop] on [topic]'],
};

function addSampleLines(resume) {
  for (const [title, lines] of Object.entries(SAMPLE_LINES)) {
    let section = resume.sections.find((entry) => entry.title === title);
    if (!section) {
      if (title === 'Experience') continue;
      section = { title, items: [{ heading: '', date: '', bullets: [] }] };
      resume.sections.push(section);
    }

    for (const item of section.items) {
      for (const line of lines) {
        if (item.bullets.length >= 3) break;
        if (!item.bullets.includes(line)) item.bullets.push(line);
      }
    }
  }
}

function printableResume(sheet) {
  const copy = sheet.cloneNode(true);
  copy.querySelectorAll('[contenteditable]').forEach((element) => {
    if (!PLACEHOLDER.test(element.textContent)) return;
    const line = element.closest('li') || element;
    line.remove();
  });
  copy.querySelectorAll('li, p, h3, .ab-row span').forEach((element) => {
    if (PLACEHOLDER.test(element.textContent)) element.remove();
  });
  copy.querySelectorAll('ul').forEach((element) => {
    if (!element.children.length) element.remove();
  });
  copy.querySelectorAll('.ab-item, .ab-row').forEach((element) => {
    if (!element.textContent.trim()) element.remove();
  });
  copy.querySelectorAll('section').forEach((element) => {
    if (element.children.length < 2) element.remove();
  });
  return copy.outerHTML;
}

function Edit({ as: Tag = 'span', value = '', onSave, ...rest }) {
  const node = useRef(null);
  return (
    <Tag
      {...rest}
      ref={node}
      data-sample={PLACEHOLDER.test(String(value || '')) ? '' : undefined}
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      onBlur={(event) => onSave(event.currentTarget.textContent.trim())}
    >
      {value || ''}
    </Tag>
  );
}

function EditableContact({ value, onSave }) {
  const contactRef = useRef(null);
  const pieces = String(value || '').split(/(https?:\/\/[^\s|]+|[\w.+-]+@[\w.-]+\.[A-Za-z]{2,})/g);
  return (
    <p
      ref={contactRef}
      className="ab-contact"
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      onBlur={(event) => onSave(event.currentTarget.textContent.trim())}
    >
      {pieces.map((piece, index) => {
        if (/^https?:\/\//i.test(piece)) return <a key={index} href={piece} target="_blank" rel="noreferrer">{piece}</a>;
        if (/^[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}$/.test(piece)) return <a key={index} href={`mailto:${piece}`}>{piece}</a>;
        return piece;
      })}
    </p>
  );
}

function resumeToText(resume) {
  if (!resume) return '';
  const lines = [resume.name, resume.contact, resume.summary && `Summary\n${resume.summary}`].filter(Boolean);
  for (const section of resume.sections || []) {
    lines.push(section.title);
    for (const item of section.items || []) {
      if (item.heading) lines.push(item.heading);
      if (item.date) lines.push(item.date);
      for (const bullet of item.bullets || []) lines.push(`• ${bullet}`);
    }
  }
  return lines.join('\n');
}

export default function AiResumeBuilder({ authHeaders = {}, userId = 'me' }) {
  const key = `interniq_ai_resume_${userId}`;
  const navigate = useNavigate();
  const [data, setData] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; }
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [usage, setUsage] = useState({ limit: 10, remaining: 10, appDailyRemaining: null, isAdmin: false });
  const [pageWarning, setPageWarning] = useState(false);
  const contentRef = useRef(null);
  const { role = '', notes = '', resume, questions = [] } = data;

  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(data)); } catch { /* storage unavailable */ }
  }, [data, key]);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE_URL}/api/resume-builder/usage`, { headers: authHeaders })
      .then(async (response) => {
        const body = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(body.error || 'Could not load AI usage.');
        return body;
      })
      .then((body) => { if (active) setUsage(body); })
      .catch(() => { if (active) setError('AI usage is temporarily unavailable. Your draft remains editable and printable.'); });
    return () => { active = false; };
  }, [authHeaders.Authorization]);

  useEffect(() => {
    const node = contentRef.current;
    if (!node) return undefined;
    const measure = () => setPageWarning(node.getBoundingClientRect().height > (267 * 96 / 25.4));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [resume]);

  const set = (patch) => setData((current) => ({ ...current, ...patch }));
  const change = (fn) => setData((current) => {
    if (!current.resume) return current;
    const next = structuredClone(current.resume);
    fn(next);
    return { ...current, resume: next };
  });

  async function build() {
    if (resume && !window.confirm('This replaces your edits. Continue?')) return;
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/api/resume-builder`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({ role, notes }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (body.remaining !== undefined) setUsage((current) => ({ ...current, remaining: body.remaining }));
        throw new Error(body.error || 'Could not build your resume. Try again.');
      }
      set({ resume: body.resume, questions: body.questions || [] });
      setUsage({ limit: body.limit ?? 10, remaining: body.remaining ?? 0, appDailyRemaining: body.appDailyRemaining ?? null, isAdmin: Boolean(body.isAdmin) });
    } catch (requestError) {
      setError(requestError.message || 'Could not build your resume. Try again.');
    } finally {
      setBusy(false);
    }
  }

  function download() {
    if (!resume) return;
    const sheet = document.querySelector('.ab-sheet');
    if (!sheet) return;

    const frame = document.createElement('iframe');
    frame.title = 'Resume PDF print view';
    frame.style.cssText = 'position:fixed;left:-10000px;top:0;width:210mm;height:297mm;border:0';
    document.body.appendChild(frame);

    const printDocument = frame.contentDocument;
    if (!printDocument || !frame.contentWindow) {
      frame.remove();
      setError('Could not prepare the resume for printing. Please try again.');
      return;
    }

    const fileName = `${resume.name.trim().replace(/\s+/g, '_') || 'My'}_Resume`;
    printDocument.open();
    printDocument.write(`<!doctype html><html><head><meta charset="utf-8"><style>${sheetCss}</style></head><body>${printableResume(sheet)}</body></html>`);
    printDocument.close();
    printDocument.title = fileName;

    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      frame.remove();
    };
    frame.contentWindow.addEventListener('afterprint', cleanup, { once: true });
    window.setTimeout(cleanup, 60000);

    window.setTimeout(async () => {
      if (!frame.isConnected) return;
      await Promise.race([
        printDocument.fonts?.ready || Promise.resolve(),
        new Promise((resolve) => window.setTimeout(resolve, 2000)),
      ]);
      frame.contentWindow?.focus();
      frame.contentWindow?.print();
    }, 100);
  }

  function checkScore() {
    const text = resumeToText(resume);
    navigate('/resume-analyzer', {
      state: {
        resumeBuilderText: text,
        resumeBuilderName: `${resume.name.trim().replace(/\s+/g, '_')}_Resume.pdf`,
      },
    });
  }

  function moveProject(sectionIndex, itemIndex, direction) {
    change((next) => {
      const items = next.sections[sectionIndex].items;
      const targetIndex = itemIndex + direction;
      if (targetIndex < 0 || targetIndex >= items.length) return;
      [items[itemIndex], items[targetIndex]] = [items[targetIndex], items[itemIndex]];
    });
  }

  return (
    <main className="ab">
      <aside className="ab-controls">
        <header>
          <h1>AI resume builder</h1>
          <p>Describe your experience, then edit every line in the preview.</p>
        </header>
        <label>Target role
          <input value={role} onChange={(event) => set({ role: event.target.value })} placeholder="Full-stack intern" />
        </label>
        <label>Tell us about yourself, in your own words
          <textarea rows={12} maxLength={6000} value={notes} placeholder={EXAMPLE} onChange={(event) => set({ notes: event.target.value })} />
        </label>
        <p className="ab-usage" aria-live="polite">{usage.isAdmin ? <>Admin access: <strong>unlimited AI builds</strong>.</> : <>AI builds remaining this week: <strong>{usage.remaining}</strong> of {usage.limit}. {usage.appDailyRemaining === 0 ? 'The app-wide daily AI cap has been reached.' : ''}</>}</p>
        <button className="ab-main" type="button" onClick={build} disabled={busy || notes.trim().length < 50 || (!usage.isAdmin && (usage.remaining <= 0 || usage.appDailyRemaining === 0))}>
          <Sparkles aria-hidden="true" size={16} /> {busy ? 'Writing your resume…' : resume ? 'Rebuild resume' : 'Build my resume'}
        </button>
        {resume && <>
          <button type="button" onClick={() => change(addSampleLines)}>Add sample lines</button>
          <p className="ab-sample-note">Highlighted lines are samples. Edit them with your real details, or they’ll be left out of the PDF.</p>
          <button type="button" onClick={download}><Download aria-hidden="true" size={16} /> Download PDF</button>
          <button className="ab-score" type="button" onClick={checkScore}>Check my score <ArrowRight aria-hidden="true" size={16} /></button>
          <p className="ab-print-note">In the print dialog choose <strong>Save as PDF</strong>, paper size <strong>A4</strong>, and turn off <strong>Headers and footers</strong>.</p>
          {pageWarning && <p className="ab-warning" role="status">This resume may print to two pages. Consider shortening it for a one-page resume.</p>}
        </>}
        <p className="ab-error" role="alert">{error}</p>
        {questions.length > 0 && <section className="ab-questions">
          <h2>Add these details to make it stronger</h2>
          <ul>{questions.map((question, index) => <li key={`${index}-${question}`}>{question}</li>)}</ul>
        </section>}
        <p className="ab-save-note">Your role, notes and resume edits autosave in this browser for your account.</p>
      </aside>

      {!resume ? <p className="ab-empty">Your resume will appear here. You can click any line to edit it.</p> : (
        <article className="ab-sheet" key={JSON.stringify(resume)}>
          <div className="ab-page-content" ref={contentRef}>
            <Edit as="h1" value={resume.name} onSave={(value) => change((next) => { next.name = value; })} />
            <EditableContact value={resume.contact} onSave={(value) => change((next) => { next.contact = value; })} />
            {resume.summary?.trim() && <section>
              <h2>Summary</h2>
              <Edit as="p" value={resume.summary} onSave={(value) => change((next) => { next.summary = value; })} />
            </section>}
            {(resume.sections || []).map((section, sectionIndex) => {
              const items = (section.items || []).map((item, itemIndex) => {
                const originalHeading = String(item.heading || '').trim();
                const heading = section.title === 'Skills' && originalHeading.toLowerCase() === 'technical skills' ? '' : originalHeading;
                const date = String(item.date || '').trim();
                const bullets = (item.bullets || [])
                  .map((bullet, bulletIndex) => ({ text: String(bullet || '').trim(), bulletIndex }))
                  .filter((bullet) => bullet.text);
                return { itemIndex, heading, date, bullets };
              }).filter((item) => item.heading || item.date || item.bullets.length > 0);

              if (!items.length) return null;
              return (
                <section key={`${section.title}-${sectionIndex}`}>
                  <h2>{section.title}</h2>
                  {items.map(({ itemIndex, heading, date, bullets }) => (
                    <div className="ab-item" key={`${sectionIndex}-${itemIndex}`}>
                      {(heading || date) && <div className="ab-row">
                        {heading && <Edit as="h3" value={heading} onSave={(value) => change((next) => { next.sections[sectionIndex].items[itemIndex].heading = value; })} />}
                        {date && <Edit as="span" className="ab-date" value={date} onSave={(value) => change((next) => { next.sections[sectionIndex].items[itemIndex].date = value; })} />}
                      </div>}
                      {section.title === 'Projects' && <div className="ab-reorder"><button type="button" className="ab-screen-only" aria-label="Move project up" disabled={itemIndex === 0} onClick={() => moveProject(sectionIndex, itemIndex, -1)}>Move up</button><button type="button" className="ab-screen-only" aria-label="Move project down" disabled={itemIndex === section.items.length - 1} onClick={() => moveProject(sectionIndex, itemIndex, 1)}>Move down</button></div>}
                      {bullets.length > 0 && <ul>
                        {bullets.map(({ text, bulletIndex }) => <li className="ab-bullet-row" key={bulletIndex}>
                          <Edit value={text} onSave={(value) => change((next) => {
                            const list = next.sections[sectionIndex].items[itemIndex].bullets;
                            if (value) list[bulletIndex] = value; else list.splice(bulletIndex, 1);
                          })} />
                        </li>)}
                      </ul>}
                    </div>
                  ))}
                </section>
              );
            })}
          </div>
        </article>
      )}
    </main>
  );
}
