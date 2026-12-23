import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Check,
  CircleAlert,
  Menu,
  X,
} from 'lucide-react';
import {
  Target,
  FileText,
  ArrowUpRight,
} from '@phosphor-icons/react';
import GooeyNav from '../components/GooeyNav';
import CrowdStory from '../components/CrowdStory';
import RibbonMarquee from '../components/RibbonMarquee';
import ProblemCards from '../components/ProblemCards';
import ToolsSection from '../components/ToolsSection';
import HowItWorks from '../components/HowItWorks';
import Magnet from '../components/Magnet';
import StaggeredMenu from '../components/StaggeredMenu';
import VideoHero from '../components/VideoHero';
import Footer from '../components/Footer';
import { useAuth } from '../contexts/AuthContext';

export default function Landing() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedRoleIndex, setSelectedRoleIndex] = useState(0);
  const [activeNavIndex, setActiveNavIndex] = useState(0);
  const isClickScrollingRef = useRef(false);
  const clickTimeoutRef = useRef(null);

  const navItems = [
    { label: 'Overview', href: '#overview' },
    { label: 'Tools', href: '#tools' },
    { label: 'How it works', href: '#how-it-works' },
    { label: 'Skill benchmark', href: '#skill-benchmark' },
  ];

  const handleNavChange = (index, item) => {
    isClickScrollingRef.current = true;
    setActiveNavIndex(index);
    if (clickTimeoutRef.current) clearTimeout(clickTimeoutRef.current);
    clickTimeoutRef.current = setTimeout(() => {
      isClickScrollingRef.current = false;
    }, 1200);

    if (item.href === '#overview' || item.href === '#' || index === 0) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (item.href?.startsWith('#')) {
      const el = document.querySelector(item.href);
      if (el) {
        const headerOffset = 70;
        const elementPosition = el.getBoundingClientRect().top + window.scrollY;
        const offsetPosition = elementPosition - headerOffset;
        window.scrollTo({
          top: Math.max(0, offsetPosition),
          behavior: 'smooth'
        });
      }
    }
  };

  useEffect(() => {
    const sectionIds = ['overview', 'tools', 'how-it-works', 'skill-benchmark'];
    let ticking = false;

    const handleScroll = () => {
      if (isClickScrollingRef.current) return;
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrollY = window.scrollY;

          // 1. When near top of the page, always lock to Overview (0)
          if (scrollY < 120) {
            setActiveNavIndex(0);
            ticking = false;
            return;
          }

          // 2. When reached bottom of the page, activate the last section
          const scrollBottom = scrollY + window.innerHeight;
          const docHeight = document.documentElement.scrollHeight;
          if (scrollBottom >= docHeight - 60) {
            setActiveNavIndex(sectionIds.length - 1);
            ticking = false;
            return;
          }

          // 3. Compute absolute document top for each section
          const scrollPosition = scrollY + 200;
          let currentSectionIndex = 0;

          for (let i = sectionIds.length - 1; i >= 0; i--) {
            const el = document.getElementById(sectionIds[i]);
            if (el) {
              const rect = el.getBoundingClientRect();
              const sectionTop = rect.top + scrollY;
              if (scrollPosition >= sectionTop) {
                currentSectionIndex = i;
                break;
              }
            }
          }
          setActiveNavIndex(currentSectionIndex);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (clickTimeoutRef.current) clearTimeout(clickTimeoutRef.current);
    };
  }, []);

  const roles = [
    {
      title: 'Frontend Developer',
      matched: ['HTML5', 'CSS3', 'JavaScript (ES6+)', 'React', 'Git', 'REST APIs', 'Tailwind CSS', 'Responsive Design'],
      missing: ['TypeScript', 'Testing (Jest)', 'Vite / Webpack', 'Web Accessibility (a11y)'],
      readiness: 67,
    },
    {
      title: 'Backend Developer',
      matched: ['Node.js', 'Express', 'MongoDB', 'REST APIs', 'Git', 'Authentication (JWT)', 'API Security'],
      missing: ['Docker', 'SQL / PostgreSQL', 'Redis Caching', 'Unit Testing'],
      readiness: 64,
    },
    {
      title: 'Full Stack Developer',
      matched: ['JavaScript', 'React', 'Node.js', 'Express', 'MongoDB', 'Git', 'REST APIs'],
      missing: ['TypeScript', 'SQL', 'System Design Basics', 'CI/CD Deployment'],
      readiness: 58,
    },
    {
      title: 'Data Analyst',
      matched: ['Excel', 'SQL', 'Python', 'Pandas', 'Data Visualization', 'Communication'],
      missing: ['Power BI / Tableau', 'Statistics', 'A/B Testing', 'Data Cleaning Pipeline'],
      readiness: 60,
    },
  ];

  return (
    <div className="landing antialiased min-h-screen selection:bg-[#FFFFFF] selection:text-[#000000] relative bg-[var(--bg)] text-[var(--text)] w-full max-w-full overflow-x-hidden">
      {/* 1. TOP NAV */}
      <header className="sticky top-0 z-40 w-full max-w-full bg-[#000000]/95 backdrop-blur-md border-b border-[var(--border)]">
        <div className="max-w-[1200px] mx-auto px-6 h-12 sm:h-14 md:h-16 flex items-center justify-between gap-4">
          {/* Wordmark */}
          <div className="flex items-center flex-shrink-0">
            <Link
              to="/"
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                setActiveNavIndex(0);
              }}
              className="text-lg sm:text-xl md:text-2xl font-semibold tracking-[-0.02em] text-[#FFFFFF] hover:text-[#D4D4D4] transition-colors"
            >
              InternIQ
            </Link>
          </div>

          {/* Gooey Navigation Bar (Desktop) */}
          <div className="hidden md:flex items-center justify-center">
            <GooeyNav
              items={navItems}
              activeIndex={activeNavIndex}
              onChange={(index, item) => handleNavChange(index, item)}
              theme="dark"
              size="sm"
              frame={true}
              particleCount={15}
              spread={56}
              animationTime={600}
              timeVariance={300}
              gooeyness={0.5}
              wobble={0.5}
              hoverEffect={true}
              colors={['#FFFFFF', '#D4D4D4', '#A3A3A3']}
            />
          </div>

          {/* Action Links */}
          <div className="hidden md:flex items-center gap-3 flex-shrink-0">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="btn-primary px-5 py-2 text-sm font-medium min-h-[44px]"
              >
                Open Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="btn-secondary px-4 py-2 text-sm font-medium min-h-[44px]"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="btn-primary px-5 py-2 text-sm font-medium min-h-[44px]"
                >
                  Get started
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="h-8 w-8 sm:h-9 sm:w-9 p-1.5 text-[#FFFFFF] rounded-full border border-[var(--border-strong)] bg-transparent hover:bg-[var(--surface-2)] flex items-center justify-center cursor-pointer transition-colors"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" strokeWidth={1.75} /> : <Menu className="h-4 w-4" strokeWidth={1.75} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <StaggeredMenu
        isOpen={mobileMenuOpen}
        onMenuClose={() => setMobileMenuOpen(false)}
        position="left"
        isFixed={true}
        hideToggle={true}
        colors={['#000000', '#0C0C0C', '#161616']}
        accentColor="#FFFFFF"
        displaySocials={true}
        displayItemNumbering={true}
        items={navItems.map((item, idx) => ({
          label: item.label,
          link: item.href,
          active: activeNavIndex === idx,
          onClick: (e) => {
            e.preventDefault();
            setMobileMenuOpen(false);
            handleNavChange(idx, item);
          }
        }))}
        socialItems={[
          { label: 'GitHub', link: 'https://github.com' },
          { label: 'LinkedIn', link: 'https://linkedin.com' },
          { label: 'PathForge', link: 'https://github.com' }
        ]}
        authSection={
          isAuthenticated ? (
            <Link
              to="/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="btn-primary w-full px-5 py-3 text-sm font-semibold min-h-[44px]"
            >
              Open Dashboard
            </Link>
          ) : (
            <div className="flex flex-col gap-2.5 w-full">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="btn-secondary w-full px-4 py-2.5 text-sm font-medium min-h-[44px]"
              >
                Log in
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="btn-primary w-full px-5 py-2.5 text-sm font-semibold min-h-[44px]"
              >
                Get started
              </Link>
            </div>
          )
        }
      />

      {/* 2. HERO SECTION */}
      <VideoHero onCta={() => navigate(isAuthenticated ? '/resume-analyzer' : '/register')} />

      {/* CROWD STORY (Scroll-driven storytelling) */}
      <CrowdStory onCta={() => navigate(isAuthenticated ? '/resume-analyzer' : '/register')} />

      {/* 3D SATIN RIBBON MARQUEE */}
      <RibbonMarquee
        className="w-full max-w-full bg-[var(--bg)] text-[var(--text)] border-t border-[var(--border)] relative z-10"
        items={[
          "Fix your resume before they see it",
          "Beat the ATS",
          "Get shortlisted",
        ]}
      />

      {/* 3. PROBLEM CARDS */}
      <ProblemCards />

      {/* 4. THE FOUR TOOLS */}
      <ToolsSection />

      {/* 5. HOW IT WORKS */}
      <HowItWorks />

      {/* 6. SKILL GAP BENCHMARK SECTION */}
      <section id="skill-benchmark" className="scroll-mt-20 py-20 md:py-[160px] w-full max-w-full overflow-hidden bg-[var(--bg)] text-[var(--text)] relative z-10 border-t border-[var(--border)]">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Side: Context */}
            <div className="lg:col-span-5 space-y-6">
              <span className="eyebrow text-[var(--text-muted)] block">
                Skill gap benchmark
              </span>

              <h2 className="text-[var(--text)]">
                Know exactly what to study before your interview.
              </h2>

              <p className="text-[17px] text-[var(--text-muted)] leading-[1.6] max-w-[60ch]">
                Instead of guessing what hiring managers look for, compare your profile against standardized industry criteria across eight technical and product tracks. No vague advice—only clear matched competencies and missing skills.
              </p>

              {/* Interactive Role Switcher */}
              <div className="pt-2 space-y-2">
                <span className="text-sm text-[var(--text-muted)] block">
                  Select a role to preview benchmarks:
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {roles.map((r, idx) => (
                    <button
                      key={r.title}
                      type="button"
                      onClick={() => setSelectedRoleIndex(idx)}
                      className={`text-left text-xs px-3 py-2.5 rounded-full border transition-colors min-h-[44px] cursor-pointer ${selectedRoleIndex === idx
                          ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000] font-semibold'
                          : 'border-[var(--border-strong)] bg-transparent text-[var(--text-muted)] hover:text-[#FFFFFF] hover:border-[#FFFFFF]'
                        }`}
                    >
                      {r.title}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--border)]">
                <Link
                  to="/skill-gap"
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#FFFFFF] hover:text-[#D4D4D4] transition-colors min-h-[44px]"
                >
                  <span>Open full Skill Gap Analyzer</span>
                  <ArrowUpRight size={16} weight="bold" />
                </Link>
              </div>
            </div>

            {/* Right Side: Detailed Sample Card */}
            <div className="lg:col-span-7 bg-[var(--surface)] border border-[var(--border)] rounded-[4px] p-6 sm:p-8 space-y-6 text-[var(--text)]">
              {/* Card Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
                <div>
                  <span className="text-xs font-medium text-[var(--text-muted)]">
                    Target role
                  </span>
                  <h3 className="text-[32px] font-semibold tracking-[-0.03em] text-[var(--text)] mt-0.5">
                    {roles[selectedRoleIndex].title}
                  </h3>
                </div>
                <div className="text-right">
                  <span className="text-xs text-[var(--text-muted)] block">
                    Readiness score
                  </span>
                  <span className="text-2xl font-semibold text-[#FFFFFF]">
                    {roles[selectedRoleIndex].readiness}%
                  </span>
                </div>
              </div>

              {/* Readiness Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-[var(--text-muted)]">
                  <span>
                    {roles[selectedRoleIndex].matched.length} of {roles[selectedRoleIndex].matched.length + roles[selectedRoleIndex].missing.length} competencies verified
                  </span>
                  <span>{roles[selectedRoleIndex].readiness}%</span>
                </div>
                <div className="w-full bg-[var(--surface-2)] h-2 rounded-[4px] border border-[var(--border)] overflow-hidden">
                  <div
                    className="bg-[#FFFFFF] h-full transition-all duration-300"
                    style={{ width: `${roles[selectedRoleIndex].readiness}%` }}
                  />
                </div>
              </div>

              {/* Matched Skills */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-medium text-[#FFFFFF]">
                  <Check className="h-4 w-4" strokeWidth={2} />
                  <span>Matched skills ({roles[selectedRoleIndex].matched.length})</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {roles[selectedRoleIndex].matched.map((s) => (
                    <span
                      key={s}
                      className="text-xs bg-[var(--surface-2)] text-[#FFFFFF] border border-[var(--border-strong)] px-2.5 py-1 rounded-[4px]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              {/* Missing Skills */}
              <div className="space-y-2 pt-2 border-t border-[var(--border)]">
                <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-muted)]">
                  <CircleAlert className="h-4 w-4" strokeWidth={2} />
                  <span>Missing skills ({roles[selectedRoleIndex].missing.length})</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {roles[selectedRoleIndex].missing.map((s) => (
                    <span
                      key={s}
                      className="text-xs bg-[var(--surface-2)] text-[var(--text-muted)] border border-[var(--border)] px-2.5 py-1 rounded-[4px]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              {/* Note */}
              <div className="pt-2 text-xs text-[var(--text-muted)] border-t border-[var(--border)] flex items-center justify-between">
                <span>Directly syncs with your uploaded resume</span>
                <span className="text-xs font-semibold text-[#FFFFFF]">
                  {roles[selectedRoleIndex].missing.length} learning targets
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. "COMING NEXT" ROW */}
      <section className="py-20 md:py-[160px] w-full max-w-full overflow-hidden bg-[var(--bg)] border-t border-[var(--border)]">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="mb-10 max-w-2xl">
            <span className="eyebrow text-[var(--text-muted)] block">
              In development
            </span>
            <h2 className="text-[var(--text)] mt-2">
              Planned additions to the workspace.
            </h2>
            <p className="text-[17px] text-[var(--text-muted)] mt-2 leading-[1.6] max-w-[60ch]">
              Features currently under active development.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Card 1: Application Tracker */}
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[4px] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-[4px] flex items-center justify-center bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text-muted)] flex-shrink-0">
                  <Target size={22} weight="duotone" />
                </div>
                <span className="text-xs font-medium text-[var(--text-muted)] bg-[var(--surface-2)] border border-[var(--border)] px-2 py-0.5 rounded-[4px]">
                  Planned
                </span>
              </div>
              <h3 className="text-[32px] font-semibold tracking-[-0.03em] text-[var(--text)]">
                Application Tracker
              </h3>
              <p className="text-[17px] text-[var(--text-muted)] leading-[1.6] max-w-[60ch]">
                A focused board to log internships, submission deadlines, interview rounds, and follow-ups in one place, replacing disjointed spreadsheets.
              </p>
            </div>

            {/* Card 2: LinkedIn Optimizer */}
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[4px] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-[4px] flex items-center justify-center bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text-muted)] flex-shrink-0">
                  <FileText size={22} weight="duotone" />
                </div>
                <span className="text-xs font-medium text-[var(--text-muted)] bg-[var(--surface-2)] border border-[var(--border)] px-2 py-0.5 rounded-[4px]">
                  Planned
                </span>
              </div>
              <h3 className="text-[32px] font-semibold tracking-[-0.03em] text-[var(--text)]">
                LinkedIn Optimizer
              </h3>
              <p className="text-[17px] text-[var(--text-muted)] leading-[1.6] max-w-[60ch]">
                Audit your public profile headlines, summary sections, and experience entries against active recruiter query parameters.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 8. FINAL CTA BAND */}
      <section className="py-20 md:py-[160px] w-full max-w-full overflow-hidden bg-[var(--bg)] text-[var(--text)] border-t border-[var(--border)]">
        <div className="max-w-[1200px] mx-auto px-6 text-left space-y-4">
          <span className="eyebrow text-[var(--text-muted)] block">
            Get started
          </span>
          <h2 className="text-[var(--text)]">
            Review your resume before your next application.
          </h2>
          <p className="text-[17px] text-[var(--text-muted)] max-w-[60ch] leading-[1.6]">
            Takes less than sixty seconds. Free for all students and early-career job seekers.
          </p>
          <div className="pt-2">
            <Magnet
              padding={60}
              magnetStrength={2.5}
              tilt={8}
              scale={1.04}
              maxOffset={18}
            >
              <Link
                to={isAuthenticated ? "/resume-analyzer" : "/register"}
                className="btn-primary px-7 py-3.5 text-sm font-semibold min-h-[44px]"
              >
                Analyze my resume — it's free
              </Link>
            </Magnet>
          </div>
        </div>
      </section>

      {/* 10. REBUILT FOOTER */}
      <Footer />
    </div>
  );
}
