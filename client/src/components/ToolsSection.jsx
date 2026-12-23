import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import './ToolsSection.css';

const PATHFORGE_URL = 'https://path-forge-amber.vercel.app/';

const RUBRIC_ROWS = [
  { label: 'Formatting & Readability', score: '2 / 2' },
  { label: 'Keyword Relevance', score: '1 / 2' },
  { label: 'Experience & Metrics', score: '2 / 2' },
  { label: 'Structure & Order', score: '2 / 2' },
  { label: 'Clarity & Professional Tone', score: '1 / 2' },
];

const ROLES_DATA = [
  {
    role: 'Frontend Developer',
    match: 67,
    have: ['React', 'Git'],
    missing: ['TypeScript', 'Jest'],
  },
  {
    role: 'Backend Developer',
    match: 50,
    have: ['Node.js', 'Git'],
    missing: ['Docker', 'Redis'],
  },
  {
    role: 'Data Analyst',
    match: 75,
    have: ['SQL', 'Excel', 'Python'],
    missing: ['Tableau'],
  },
];

const LETTERS_DATA = [
  {
    company: 'Stripe',
    role: 'Intern',
    words: 312,
    text: 'Dear Hiring Team, I am writing to express my enthusiasm for the Software Engineering Internship at Stripe. My background in building responsive web applications and REST APIs directly aligns with your focus on reliable, well-documented payment systems.',
  },
  {
    company: 'Razorpay',
    role: 'SDE Intern',
    words: 287,
    text: 'Dear Hiring Team, I am excited to apply for the SDE Internship at Razorpay. Building full-stack projects with React and Node.js, and solving data structures problems regularly, has prepared me to contribute to fast-moving, high-reliability payment products.',
  },
  {
    company: 'Atlassian',
    role: 'Frontend Intern',
    words: 301,
    text: 'Dear Hiring Team, I am writing to apply for the Frontend Internship at Atlassian. I have shipped collaborative, real-time interfaces in React, and I care about accessible, polished UI, which matches the way your teams build tools for other teams.',
  },
];

const PATHWAYS = ['Frontend Dev', 'Backend Dev', 'Data Analyst', 'Machine Learning'];

const ROADMAP_PATH = 'M 36 112 C 150 112, 160 36, 240 36 S 360 112, 430 112 S 520 36, 564 36';

const ROADMAP_NODES = [
  { label: 'Basics', x: 36, y: 112, labelY: 140, delay: 0 },
  { label: 'Projects', x: 224, y: 36, labelY: 16, delay: 320 },
  { label: 'Advanced', x: 424, y: 112, labelY: 140, delay: 680 },
  { label: 'Job-ready', x: 564, y: 36, labelY: 16, delay: 1020 },
];

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReduced(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  return reduced;
}

function useElementInView(ref, threshold = 0.25) {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, threshold]);

  return inView;
}

// ==========================================
// 01. RESUME ANALYZER PREVIEW
// ==========================================

function ResumeAnalyzerPreview({ inView, reduced }) {
  const mark1Ref = useRef(null);
  const mark2Ref = useRef(null);
  const mark3Ref = useRef(null);
  const [lengths, setLengths] = useState([220, 260, 220]);
  const [score, setScore] = useState(reduced ? 8 : 0);
  const [annotated, setAnnotated] = useState(reduced);

  useEffect(() => {
    const next = [mark1Ref, mark2Ref, mark3Ref].map(
      (r) => r.current?.getTotalLength?.() || 240
    );
    setLengths(next);
  }, []);

  useEffect(() => {
    if (reduced) {
      setAnnotated(true);
      setScore(8);
      return undefined;
    }
    if (!inView) return undefined;

    setAnnotated(true);
    let rafId = null;
    const startTimer = setTimeout(() => {
      const startTime = performance.now();
      const duration = 900;
      const tick = (now) => {
        const t = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        setScore(Math.round(8 * eased));
        if (t < 1) rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }, 520);

    return () => {
      clearTimeout(startTimer);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [inView, reduced]);

  return (
    <div className="tools-preview-frame tools-preview-frame--deep-green">
      <div className="tools-preview-meta">
        <span>Resume evaluation</span>
        <span className="tools-preview-tag">Example preview</span>
      </div>

      <div className="ra-preview-layout">
        {/* Sheet with hand-drawn margin notes */}
        <div className="ra-sheet-wrap" aria-label="Example resume sheet with margin notes">
          <p className="ra-sheet-name">Asha Rao</p>
          <p className="ra-sheet-sub">B.Tech CS · 2026</p>

          <div className="ra-line-block">
            <div className="ra-line-heading" />
            <div className="ra-line ra-line--full" />
            <div className="ra-line ra-line--mid" />
          </div>

          <div className="ra-line-block">
            <div className="ra-line-heading" />
            <div className="ra-line ra-line--full" />
            <div className="ra-line ra-line--full" />
            <div className="ra-line ra-line--short" />
          </div>

          <div className="ra-line-block">
            <div className="ra-line-heading" />
            <div className="ra-line ra-line--mid" />
            <div className="ra-line ra-line--short" />
          </div>

          {/* Hand-drawn brackets & circles */}
          <svg
            className="ra-notes-svg"
            viewBox="0 0 240 256"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              ref={mark1Ref}
              className="ra-draw-mark"
              d="M12 66 C80 60, 148 62, 162 76 C164 88, 128 96, 62 94 C16 92, 10 74, 12 66 Z"
              stroke="#111111"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeDasharray={lengths[0]}
              strokeDashoffset={annotated || reduced ? 0 : lengths[0]}
              style={{ transitionDelay: '100ms' }}
            />
            <path
              ref={mark2Ref}
              className="ra-draw-mark"
              d="M12 126 C90 120, 152 122, 164 140 C166 154, 132 164, 62 162 C18 160, 10 136, 12 126 Z"
              stroke="#111111"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeDasharray={lengths[1]}
              strokeDashoffset={annotated || reduced ? 0 : lengths[1]}
              style={{ transitionDelay: '340ms' }}
            />
            <path
              ref={mark3Ref}
              className="ra-draw-mark"
              d="M12 192 C78 186, 142 188, 156 202 C158 216, 122 224, 58 222 C18 220, 10 202, 12 192 Z"
              stroke="#111111"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeDasharray={lengths[2]}
              strokeDashoffset={annotated || reduced ? 0 : lengths[2]}
              style={{ transitionDelay: '560ms' }}
            />
          </svg>

          <span className={`ra-margin-note ra-note-1 ${annotated || reduced ? 'is-shown' : ''}`}>
            Clear order
          </span>
          <span className={`ra-margin-note ra-note-2 ${annotated || reduced ? 'is-shown' : ''}`}>
            Add metrics
          </span>
          <span className={`ra-margin-note ra-note-3 ${annotated || reduced ? 'is-shown' : ''}`}>
            Keyword gap
          </span>
        </div>

        {/* Score + 5-part rubric */}
        <div className="ra-rubric-panel">
          <div className="ra-score-row">
            <span className="ra-score-label">Overall score</span>
            <span className="ra-score-value" aria-live="off">
              {score} / 10
            </span>
          </div>

          <div className="ra-rubric-list">
            {RUBRIC_ROWS.map((row) => (
              <div key={row.label} className="ra-rubric-item">
                <span>{row.label}</span>
                <span className="ra-rubric-pts">{row.score}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 02. SKILL GAP ANALYZER PREVIEW
// ==========================================

function SkillGapPreview({ inView, reduced }) {
  const [roleIndex, setRoleIndex] = useState(0);
  const [dropKey, setDropKey] = useState(0);
  const active = ROLES_DATA[roleIndex];

  const handleSelectRole = (idx) => {
    if (idx === roleIndex) return;
    setRoleIndex(idx);
    setDropKey((k) => k + 1);
  };

  const showBlocks = reduced || inView;

  return (
    <div className="tools-preview-frame">
      <div className="tools-preview-meta">
        <span>Role skill comparison</span>
        <span className="tools-preview-tag">Example preview</span>
      </div>

      <div className="sg-role-tabs" role="tablist" aria-label="Target role">
        {ROLES_DATA.map((item, idx) => (
          <button
            key={item.role}
            type="button"
            role="tab"
            aria-selected={idx === roleIndex}
            onClick={() => handleSelectRole(idx)}
            className={`sg-role-tab ${idx === roleIndex ? 'is-active' : ''}`}
          >
            {item.role}
          </button>
        ))}
      </div>

      {/* Role-shaped outline container */}
      <div className="sg-outline-box">
        <div className="sg-outline-head">
          <span className="sg-role-title">{active.role}</span>
          <span className="sg-match-num">{active.match}% match</span>
        </div>

        <div className="sg-track" aria-hidden="true">
          <div
            className="sg-track-fill"
            style={{ width: showBlocks ? `${active.match}%` : '0%' }}
          />
        </div>

        <div className="sg-blocks-grid" key={dropKey}>
          {active.have.map((skill, idx) => (
            <div
              key={`have-${skill}`}
              className={`sg-block sg-block--have ${showBlocks ? 'is-in' : ''}`}
              style={{ animationDelay: reduced ? '0ms' : `${idx * 90}ms` }}
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="3 8.5 6.5 12 13 4.5" />
              </svg>
              <span>{skill}</span>
              <span className="sg-block-state">Matched</span>
            </div>
          ))}

          {active.missing.map((skill, idx) => (
            <div
              key={`miss-${skill}`}
              className={`sg-block sg-block--missing ${showBlocks ? 'is-in' : ''}`}
              style={{ animationDelay: reduced ? '0ms' : `${(active.have.length + idx) * 90}ms` }}
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <line x1="3.5" y1="8" x2="12.5" y2="8" />
              </svg>
              <span>{skill}</span>
              <span className="sg-block-state">Missing</span>
            </div>
          ))}
        </div>
      </div>

      <div className="sg-legend">
        <span>Solid = matched on resume</span>
        <span>Dashed = missing from resume</span>
      </div>
    </div>
  );
}

// ==========================================
// 03. COVER LETTER GENERATOR PREVIEW
// ==========================================

function CoverLetterPreview({ inView, reduced }) {
  const [letterIdx, setLetterIdx] = useState(0);
  const [typedChars, setTypedChars] = useState(reduced ? LETTERS_DATA[0].text.length : 0);
  const [isFolded, setIsFolded] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);
  const [copied, setCopied] = useState(false);
  const switchTimerRef = useRef(null);

  const currentLetter = LETTERS_DATA[letterIdx];

  useEffect(() => {
    return () => {
      if (switchTimerRef.current) clearTimeout(switchTimerRef.current);
    };
  }, []);

  // Type letter on paper while in view and unfolded, then fold into envelope
  useEffect(() => {
    if (reduced) {
      setTypedChars(currentLetter.text.length);
      setIsFolded(false);
      return undefined;
    }
    if (!inView || isFolded || isSwitching) return undefined;

    const fullText = currentLetter.text;
    let pos = 0;
    let timerId = null;
    let active = true;
    setTypedChars(0);

    const step = () => {
      if (!active || document.hidden) {
        if (active) timerId = setTimeout(step, 200);
        return;
      }
      if (pos <= fullText.length) {
        setTypedChars(pos);
        const last = fullText[pos - 1];
        const delay = last === '.' ? 130 : last === ',' ? 65 : 18;
        pos += 1;
        timerId = setTimeout(step, delay);
      } else {
        // Pause briefly after finishing, then fold into envelope
        timerId = setTimeout(() => {
          if (active) setIsFolded(true);
        }, 1600);
      }
    };

    timerId = setTimeout(step, 280);
    return () => {
      active = false;
      clearTimeout(timerId);
    };
  }, [letterIdx, inView, isFolded, isSwitching, currentLetter.text, reduced]);

  // Always unfold before switching companies
  const handleSelectCompany = (idx) => {
    if (idx === letterIdx) {
      if (isFolded) setIsFolded(false);
      return;
    }
    if (switchTimerRef.current) clearTimeout(switchTimerRef.current);

    if (isFolded && !reduced) {
      setIsSwitching(true);
      setIsFolded(false);
      switchTimerRef.current = setTimeout(() => {
        setLetterIdx(idx);
        setTypedChars(0);
        setIsSwitching(false);
      }, 420);
    } else {
      setIsSwitching(false);
      setIsFolded(false);
      setLetterIdx(idx);
      setTypedChars(reduced ? LETTERS_DATA[idx].text.length : 0);
    }
  };

  const handleCopy = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(currentLetter.text).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const displayedWords = reduced
    ? currentLetter.words
    : Math.round(
        currentLetter.words *
          (currentLetter.text.length > 0 ? typedChars / currentLetter.text.length : 0)
      );

  const isTyping = !reduced && inView && !isFolded && typedChars < currentLetter.text.length;

  return (
    <div className="tools-preview-frame">
      <div className="tools-preview-meta">
        <span>Drafted cover letter</span>
        <span className="tools-preview-tag">Example preview</span>
      </div>

      <div className="cl-top-row">
        <div className="cl-company-tabs" role="tablist" aria-label="Target company">
          {LETTERS_DATA.map((item, idx) => (
            <button
              key={item.company}
              type="button"
              role="tab"
              aria-selected={idx === letterIdx}
              onClick={() => handleSelectCompany(idx)}
              className={`cl-company-tab ${idx === letterIdx ? 'is-active' : ''}`}
            >
              {item.company}
            </button>
          ))}
        </div>
        <span className="cl-word-count">{displayedWords} words</span>
      </div>

      <div className="cl-stage">
        <div className={`cl-paper ${isFolded ? 'is-folded' : ''}`}>
          <div className="cl-paper-head">
            <span>
              {currentLetter.company} · {currentLetter.role}
            </span>
            <span>{isFolded ? 'Sealed' : 'Draft'}</span>
          </div>
          <p className="cl-paper-body">
            {currentLetter.text.slice(0, typedChars)}
            {isTyping && <span className="cl-caret" aria-hidden="true" />}
          </p>
        </div>

        {/* Hand-drawn envelope */}
        <svg
          className={`cl-envelope ${isFolded ? 'is-sealed' : ''}`}
          viewBox="0 0 300 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <rect
            x="16"
            y="18"
            width="268"
            height="74"
            rx="4"
            fill="#101010"
            stroke="#F5F5F2"
            strokeWidth="1.5"
          />
          <path d="M16 92 L120 46 M284 92 L180 46" stroke="#3A3A3A" strokeWidth="1" />
          <path
            className="cl-envelope-flap"
            d="M16 18 L150 62 L284 18 Z"
            fill="#181818"
            stroke="#F5F5F2"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <div className="cl-actions">
        <button type="button" onClick={handleCopy} className="cl-btn">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            {copied ? (
              <polyline points="20 6 9 17 4 12" />
            ) : (
              <>
                <rect x="9" y="9" width="13" height="13" rx="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </>
            )}
          </svg>
          <span>{copied ? 'Copied' : 'Copy text'}</span>
        </button>

        <button
          type="button"
          onClick={() => setIsFolded((f) => !f)}
          className="cl-btn"
        >
          {isFolded ? 'Unfold letter' : 'Fold into envelope'}
        </button>
      </div>
    </div>
  );
}

// ==========================================
// 04. ROADMAP PREVIEW
// ==========================================

function RoadmapPreview({ inView, reduced }) {
  const pathRef = useRef(null);
  const [pathLen, setPathLen] = useState(640);
  const [drawn, setDrawn] = useState(reduced);

  useEffect(() => {
    const len = pathRef.current?.getTotalLength?.();
    if (len && len > 0) setPathLen(len);
  }, []);

  useEffect(() => {
    if (reduced) {
      setDrawn(true);
      return;
    }
    if (inView) setDrawn(true);
  }, [inView, reduced]);

  return (
    <div className="tools-preview-frame">
      <div className="tools-preview-meta">
        <span>Structured learning path</span>
        <span className="tools-preview-tag">Example preview</span>
      </div>

      <div className="rm-svg-wrap">
        <svg
          className="rm-path-svg"
          viewBox="0 0 600 160"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Learning path from Basics to Projects to Advanced to Job-ready"
        >
          {/* Dashed track */}
          <path
            d={ROADMAP_PATH}
            stroke="#232323"
            strokeWidth="2"
            strokeDasharray="4 5"
          />
          {/* Hand-drawn active path (green roadmap stroke) */}
          <path
            ref={pathRef}
            className="rm-draw-path"
            d={ROADMAP_PATH}
            stroke="#3DBB84"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray={pathLen}
            strokeDashoffset={drawn || reduced ? 0 : pathLen}
          />
          {/* Milestones */}
          {ROADMAP_NODES.map((node) => (
            <g
              key={node.label}
              className={`rm-node ${drawn || reduced ? 'is-shown' : ''}`}
              style={{ transitionDelay: reduced ? '0ms' : `${node.delay}ms` }}
            >
              <circle
                cx={node.x}
                cy={node.y}
                r="7"
                fill="#050505"
                stroke="#F5F5F2"
                strokeWidth="2"
              />
              <circle cx={node.x} cy={node.y} r="2.5" fill="#F5F5F2" />
              <text
                x={node.x}
                y={node.labelY}
                textAnchor={node.x < 60 ? 'start' : node.x > 540 ? 'end' : 'middle'}
                fill="#F5F5F2"
                fontSize="13"
                fontWeight="500"
                fontFamily="Geist, system-ui, sans-serif"
              >
                {node.label}
              </text>
            </g>
          ))}
        </svg>
      </div>

      <div>
        <span className="rm-chips-label">Explore pathways on PathForge</span>
        <div className="rm-chips">
          {PATHWAYS.map((pathway) => (
            <a
              key={pathway}
              href={PATHFORGE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="rm-chip"
            >
              <span>{pathway}</span>
              <span aria-hidden="true">↗</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// STACKED FULL-SCREEN TOOLS SECTION
// ==========================================

function ToolSheet({ id, zIndex, variant, index, heading, description, action, children }) {
  const sheetRef = useRef(null);
  const inView = useElementInView(sheetRef, 0.25);

  return (
    <article
      id={id}
      ref={sheetRef}
      style={{ zIndex }}
      className={`tools-sheet ${variant === 'surface' ? 'tools-sheet--surface' : 'tools-sheet--dark'}`}
    >
      <div className="tools-sheet-inner">
        <div className="tools-sheet-copy">
          <span className="tools-sheet-index">{index}</span>
          <h3 className="tools-sheet-heading">{heading}</h3>
          <p className="tools-sheet-desc">{description}</p>
          <div className="tools-sheet-action">
            {action.external ? (
              <a
                href={action.href}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary px-6 py-3 text-sm font-semibold"
              >
                {action.label}
              </a>
            ) : (
              <Link to={action.href} className="btn-primary px-6 py-3 text-sm font-semibold">
                {action.label}
              </Link>
            )}
          </div>
        </div>

        <div className="tools-sheet-preview">
          {typeof children === 'function' ? children(inView) : children}
        </div>
      </div>
    </article>
  );
}

export default function ToolsSection() {
  const reduced = usePrefersReducedMotion();

  return (
    <section id="tools" aria-label="Four tools. One workflow." className="tools-section scroll-mt-16">
      <div className="tools-section-header">
        <h2 className="tools-section-title">Four tools. One workflow.</h2>
        <p className="tools-section-note">Interactive previews show example data.</p>
      </div>

      <div className="tools-stack">
        {/* 01. Resume Analyzer */}
        <ToolSheet
          zIndex={1}
          variant="dark"
          index="01 / 04"
          heading="Resume Analyzer"
          description="Score your resume across five clear rubric dimensions and spot formatting or keyword gaps in seconds."
          action={{ label: 'Open tool', href: '/resume-analyzer' }}
        >
          {(inView) => <ResumeAnalyzerPreview inView={inView} reduced={reduced} />}
        </ToolSheet>

        {/* 02. Skill Gap Analyzer */}
        <ToolSheet
          zIndex={2}
          variant="surface"
          index="02 / 04"
          heading="Skill Gap Analyzer"
          description="Compare your extracted skills against a target role to see what you already match and what to learn next."
          action={{ label: 'Compare skills', href: '/skill-gap' }}
        >
          {(inView) => <SkillGapPreview inView={inView} reduced={reduced} />}
        </ToolSheet>

        {/* 03. Cover Letter Generator */}
        <ToolSheet
          zIndex={3}
          variant="dark"
          index="03 / 04"
          heading="Cover Letter Generator"
          description="Draft a concise, tailored cover letter grounded in your actual projects and experience for any role."
          action={{ label: 'Draft letter', href: '/cover-letter' }}
        >
          {(inView) => <CoverLetterPreview inView={inView} reduced={reduced} />}
        </ToolSheet>

        {/* 04. Roadmap (PathForge) */}
        <ToolSheet
          id="roadmap"
          zIndex={4}
          variant="surface"
          index="04 / 04"
          heading="Roadmap"
          description="Follow structured PathForge learning paths from fundamentals to job-ready projects once you know your gaps."
          action={{ label: 'Explore PathForge', href: PATHFORGE_URL, external: true }}
        >
          {(inView) => <RoadmapPreview inView={inView} reduced={reduced} />}
        </ToolSheet>
      </div>
    </section>
  );
}
