import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import api from '../lib/axios';

const TOOL_LINKS = [
  {
    name: 'Resume Analyzer',
    description: 'Get an ATS score and practical resume improvements.',
    href: '/resume-analyzer',
  },
  {
    name: 'Skill Gap Analyzer',
    description: 'See which skills match a role and which to build next.',
    href: '/skill-gap',
  },
  {
    name: 'Cover Letter Generator',
    description: 'Create a tailored letter from your resume and a job description.',
    href: '/cover-letter',
  },
];

const THEME_TOKENS = {
  dark: {
    fontFamily: "'Geist', system-ui, sans-serif",
    '--bg': '#050505',
    '--surface': '#101010',
    '--surface-muted': '#181818',
    '--border': '#232323',
    '--text': '#F5F5F2',
    '--text-muted': '#9A9A96',
    '--primary': '#0A66C2',
    '--primary-hover': '#004182',
    '--primary-soft': 'rgba(10, 102, 194, 0.14)',
    '--on-primary': '#FFFFFF',
  },
  light: {
    fontFamily: "'Geist', system-ui, sans-serif",
    '--bg': '#F5F5F2',
    '--surface': '#FFFFFF',
    '--surface-muted': '#EEEEEA',
    '--border': '#DDDDD8',
    '--text': '#050505',
    '--text-muted': '#5F5F5B',
    '--primary': '#0A66C2',
    '--primary-hover': '#004182',
    '--primary-soft': 'rgba(10, 102, 194, 0.10)',
    '--on-primary': '#FFFFFF',
  },
};

function useCountUp(value, reducedMotion) {
  const [count, setCount] = useState(value ?? 0);

  useEffect(() => {
    if (value === null || value === undefined || reducedMotion) {
      setCount(value ?? 0);
      return undefined;
    }

    let frame;
    const start = performance.now();
    const duration = 700;
    const target = Number(value);
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      setCount(target * progress);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    setCount(0);
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, reducedMotion]);

  if (value === null || value === undefined) return null;
  const precision = String(value).includes('.') ? String(value).split('.')[1].length : 0;
  const factor = 10 ** Math.min(precision, 2);
  return Math.round(count * factor) / factor;
}

export default function Dashboard() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const [stats, setStats] = useState({
    atsScore: null,
    skillsToLearn: null,
    lettersGenerated: null,
    loading: true,
  });
  const [isVisible, setIsVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const animatedAtsScore = useCountUp(stats.atsScore, reducedMotion);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotionPreference = () => setReducedMotion(query.matches);
    syncMotionPreference();
    query.addEventListener?.('change', syncMotionPreference);
    return () => query.removeEventListener?.('change', syncMotionPreference);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      setIsVisible(true);
      return undefined;
    }
    const frame = requestAnimationFrame(() => setIsVisible(true));
    return () => cancelAnimationFrame(frame);
  }, [reducedMotion]);

  useEffect(() => {
    let isMounted = true;

    async function loadStats() {
      try {
        const storedScore = localStorage.getItem('interniq_ats_score');
        const storedLetters = localStorage.getItem('interniq_cover_letters_count');
        const storedSkills = localStorage.getItem('interniq_skills_gap_count');

        let atsScore = storedScore ? Number(storedScore) : null;
        const lettersGenerated = storedLetters ? Number(storedLetters) : null;
        const skillsToLearn = storedSkills ? Number(storedSkills) : null;

        const token = localStorage.getItem('token');
        if (token) {
          try {
            const res = await api.get('/api/analyzer/latest', {
              headers: { Authorization: `Bearer ${token}` },
            });
            const latestScore = res.data?.score ?? res.data?.atsScore ?? res.data?.ats_score;
            if (latestScore !== undefined && latestScore !== null) atsScore = Number(latestScore);
          } catch {
            // Keep the empty state when no previous analysis exists.
          }
        }

        if (isMounted) setStats({ atsScore, skillsToLearn, lettersGenerated, loading: false });
      } catch {
        if (isMounted) {
          setStats({ atsScore: null, skillsToLearn: null, lettersGenerated: null, loading: false });
        }
      }
    }

    loadStats();
    return () => { isMounted = false; };
  }, []);

  let nextStep = {
    title: 'Scan your resume',
    description: 'Start with an ATS score and a few focused improvements.',
    href: '/resume-analyzer',
  };
  if (stats.atsScore !== null && stats.skillsToLearn === null) {
    nextStep = {
      title: 'Check your skill gaps',
      description: 'Compare your resume with the role you want next.',
      href: '/skill-gap',
    };
  } else if (stats.atsScore !== null && stats.skillsToLearn !== null) {
    nextStep = {
      title: 'Draft a cover letter',
      description: 'Use your resume and a job description to make a tailored draft.',
      href: '/cover-letter',
    };
  }

  const statCards = [
    {
      label: 'Latest ATS score',
      value: stats.atsScore === null ? null : `${animatedAtsScore}/10`,
      hint: 'Your latest resume scan',
      href: '/resume-analyzer',
    },
    {
      label: 'Skills to learn',
      value: stats.skillsToLearn,
      hint: 'Identified skill gaps',
      href: '/skill-gap',
    },
    {
      label: 'Cover letters',
      value: stats.lettersGenerated,
      hint: 'Tailored drafts created',
      href: '/cover-letter',
    },
  ];

  return (
    <main
      className={`dashboard min-h-[calc(100vh-4rem)] bg-[var(--bg)] text-[var(--text)] ${isVisible ? 'opacity-100' : 'opacity-0'} transition-opacity duration-200 motion-reduce:transition-none`}
      style={THEME_TOKENS[theme === 'dark' ? 'dark' : 'light']}
    >
      <div className="mx-auto w-full max-w-3xl space-y-9 px-5 py-9 sm:space-y-11 sm:px-8 sm:py-12">
        <header>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Welcome back{user?.name ? `, ${user.name.trim().split(/\s+/)[0]}` : ''}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--text-muted)] sm:text-base">
            Take one clear step toward your next opportunity.
          </p>
        </header>

        <section aria-labelledby="next-step-title" className="rounded border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">Next step</p>
          {stats.loading ? (
            <p className="mt-3 text-sm text-[var(--text-muted)]" aria-live="polite">Preparing your workspace…</p>
          ) : (
            <div className="mt-3 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 id="next-step-title" className="text-xl font-semibold tracking-tight sm:text-2xl">{nextStep.title}</h2>
                <p className="mt-1 text-sm leading-6 text-[var(--text-muted)]">{nextStep.description}</p>
              </div>
              <Link
                to={nextStep.href}
                className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--primary)] px-5 py-2.5 text-sm font-semibold text-[var(--on-primary)] transition-colors hover:bg-[var(--primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]"
              >
                {nextStep.title}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>
          )}
        </section>

        <section aria-label="Your progress">
          <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
            {statCards.map((stat) => (
              <Link
                key={stat.label}
                to={stat.href}
                className="min-w-0 rounded border border-[var(--border)] bg-[var(--surface)] p-3 transition-colors hover:border-[var(--primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)] sm:p-5"
              >
                <p className="min-h-9 text-[10px] font-semibold uppercase leading-4 tracking-wide text-[var(--text-muted)] sm:min-h-0 sm:text-xs">{stat.label}</p>
                <p className={`mt-2 break-words text-lg font-semibold tracking-tight sm:text-2xl ${stat.value === null && !stats.loading ? 'text-[var(--text-muted)]' : ''}`}>
                  {stats.loading ? '…' : stat.value === null ? 'Not yet' : stat.value}
                </p>
                <p className="mt-1 text-[10px] leading-4 text-[var(--text-muted)] sm:text-xs sm:leading-5">
                  {stat.value === null && !stats.loading
                    ? stat.href === '/resume-analyzer'
                      ? 'Scan resume'
                      : stat.href === '/skill-gap'
                        ? 'Compare a role'
                        : 'Create a letter'
                    : stat.hint}
                </p>
              </Link>
            ))}
          </div>
        </section>

        <section aria-labelledby="tools-title">
          <h2 id="tools-title" className="mb-3 text-sm font-semibold text-[var(--text-muted)]">Your tools</h2>
          <div className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
            {TOOL_LINKS.map((tool) => (
              <Link
                key={tool.href}
                to={tool.href}
                className="group flex min-h-[76px] items-center justify-between gap-4 py-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--primary)]"
              >
                <span className="min-w-0">
                  <span className="block text-sm font-semibold group-hover:text-[var(--primary)]">{tool.name}</span>
                  <span className="mt-1 block text-xs leading-5 text-[var(--text-muted)] sm:text-sm">{tool.description}</span>
                </span>
                <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--primary)]" />
              </Link>
            ))}
          </div>
        </section>

        <p className="text-xs leading-5 text-[var(--text-muted)]">
          <span className="font-semibold">Coming soon</span>
          <span aria-hidden="true"> · </span>Application Tracker
          <span aria-hidden="true"> · </span>LinkedIn Optimizer
        </p>
      </div>
    </main>
  );
}
