import { useState } from 'react';
import { Link } from 'react-router-dom';
import './LandingBody.css';

const PATHFORGE = 'https://path-forge-amber.vercel.app/';

const FIXES = [
  { id: 'head', points: 1, title: 'Name sections plainly',
    before: 'My journey so far', after: 'Education' },
  { id: 'verb', points: 1, title: 'Lead with what you did',
    before: 'Was responsible for helping with a queue app.', after: 'Built a real-time lab queue app in React and Node.js.' },
  { id: 'num', points: 1, title: 'Show the result',
    before: 'Many students used it and liked it.', after: 'Used by 240 students; cut waiting time by 35%.' },
  { id: 'skill', points: 2, title: 'Write skills as words',
    before: '★★★★☆   ★★★☆☆   ★★★★★', after: 'React, Node.js, PostgreSQL, REST APIs, Git' },
];

const TOOLS = [
  { name: 'Resume Analyzer', to: '/resume-analyzer', text: 'A score out of 10 across five criteria, with the exact things to fix and a PDF report.' },
  { name: 'Skill Gap Analyzer', to: '/skill-gap', text: 'Pick a target role. See which skills you already match and which are missing.' },
  { name: 'Cover Letter Generator', to: '/cover-letter', text: 'A 250–400 word draft built from your resume and the job description.' },
];

function FixDemo({ cta }) {
  const [done, setDone] = useState([]);
  const score = 5 + FIXES.reduce((s, f) => s + (done.includes(f.id) ? f.points : 0), 0);
  const toggle = (id) => setDone((d) => (d.includes(id) ? d.filter((x) => x !== id) : [...d, id]));
  const line = (i) => {
    const f = FIXES[i];
    const fixed = done.includes(f.id);
    return (
      <button type="button" aria-pressed={fixed} onClick={() => toggle(f.id)}
        className={`lb-line ${fixed ? 'is-fixed' : ''}`}>
        {fixed ? f.after : f.before}
      </button>
    );
  };

  return (
    <section id="tools" className="lb-paper">
      <div className="lb-wrap">
        <h2 className="lb-h2">Same student. Same project.<br />Twice the score.</h2>
        <p className="lb-lead">Tap the marked lines on this example resume and watch what changes.</p>

        <div className="lb-demo">
          <div className="lb-sheet">
            <h3>Asha Rao</h3>
            <p className="lb-muted">asha.rao@example.edu, Bengaluru</p>
            {line(0)}
            <p>B.Tech Computer Science, 2022 to 2026</p>
            <h4>Projects</h4>
            {line(1)}
            {line(2)}
            <h4>Skills</h4>
            {line(3)}
          </div>

          <aside className="lb-side">
            <p className="lb-score" aria-live="polite">{score}<span>/10</span></p>
            <div className="lb-meter"><i style={{ width: `${score * 10}%` }} /></div>
            <ul>
              {FIXES.map((f) => (
                <li key={f.id}>
                  <button type="button" onClick={() => toggle(f.id)} aria-pressed={done.includes(f.id)}>
                    <span>{f.title}</span><b>+{f.points}</b>
                  </button>
                </li>
              ))}
            </ul>
            <Link to={cta} className="lb-btn">Score my resume</Link>
            <small>Illustrative scores, not a real analysis.</small>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default function LandingBody({ cta }) {
  const toTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  return (
    <div className="lb">
      <FixDemo cta={cta} />

      <section className="lb-dark">
        <div className="lb-wrap">
          <h2 className="lb-h2">From rejected to ready.</h2>
          {TOOLS.map((t) => (
            <Link key={t.name} to={t.to} className="lb-row">
              <h3>{t.name}</h3>
              <p>{t.text}</p>
              <span>Open</span>
            </Link>
          ))}
          <a id="roadmap" href={PATHFORGE} target="_blank" rel="noopener noreferrer" className="lb-row">
            <h3>Learning Roadmap</h3>
            <p>Close your gaps with structured paths on PathForge.</p>
            <span>Visit</span>
          </a>
        </div>
      </section>

      <footer className="lb-end">
        <div className="lb-wrap">
          <h2>Get read by a person.</h2>
          <Link to={cta} className="lb-btn lb-btn-ink">Analyze my resume</Link>
          <div className="lb-foot">
            <span>© 2026 InternIQ, crafted by Goutham</span>
            <Link to="/login">Log in</Link>
            <a href="https://github.com/gouthamkulall615-art" target="_blank" rel="noopener noreferrer">GitHub</a>
            <button type="button" onClick={toTop}>Back to top</button>
          </div>
          <p className="lb-mark" aria-hidden="true">InternIQ</p>
        </div>
      </footer>
    </div>
  );
}
