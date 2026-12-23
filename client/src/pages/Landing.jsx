import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import LandingHeader from '../components/LandingHeader';
import VideoHero from '../components/VideoHero';
import CrowdStory from '../components/CrowdStory';
import RibbonMarquee from '../components/RibbonMarquee';
import SortingStory from '../components/SortingStory';
import ToolsRail from '../components/ToolsRail';
import { useAuth } from '../contexts/AuthContext';

export default function Landing() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNavIndex, setActiveNavIndex] = useState(0);
  const isClickScrollingRef = useRef(false);
  const clickTimeoutRef = useRef(null);

  const navItems = [
    { label: 'Overview', href: '#overview' },
    { label: 'Tools', href: '#tools' },
    { label: 'Roadmap', href: '#roadmap' },
  ];

  const ctaTarget = isAuthenticated ? '/resume-analyzer' : '/register';

  const handleNavChange = (index, item) => {
    isClickScrollingRef.current = true;
    setActiveNavIndex(index);
    if (clickTimeoutRef.current) clearTimeout(clickTimeoutRef.current);
    clickTimeoutRef.current = setTimeout(() => {
      isClickScrollingRef.current = false;
    }, 1200);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior = reduced ? 'auto' : 'smooth';

    if (item.href === '#overview' || item.href === '#' || index === 0) {
      window.scrollTo({ top: 0, behavior });
    } else if (item.href?.startsWith('#')) {
      const el = document.querySelector(item.href);
      if (el) {
        const headerOffset = 64;
        const elementPosition = el.getBoundingClientRect().top + window.scrollY;
        const offsetPosition = elementPosition - headerOffset;
        window.scrollTo({
          top: Math.max(0, offsetPosition),
          behavior,
        });
      }
    }
  };

  useEffect(() => {
    const sectionIds = ['overview', 'tools', 'roadmap'];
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

  return (
    <div className="landing antialiased min-h-screen selection:bg-[#F5F5F2] selection:text-[#050505] relative bg-[var(--bg)] text-[var(--text)] w-full max-w-full overflow-x-clip">
      {/* 1. HEADER & FULL-SCREEN MOBILE MENU */}
      <LandingHeader
        items={navItems}
        activeIndex={activeNavIndex}
        onNavigate={handleNavChange}
        isAuthenticated={isAuthenticated}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
      />

      {/* 2. VIDEO HERO */}
      <VideoHero onCta={() => navigate(ctaTarget)} />

      {/* 3. CROWD STORY */}
      <CrowdStory onCta={() => navigate(ctaTarget)} />

      {/* 4. RIBBON MARQUEE */}
      <RibbonMarquee
        className="w-full max-w-full bg-[var(--bg)] text-[var(--text)] border-t border-[var(--border)] relative z-10"
        items={[
          'Fix your resume before they see it',
          'Beat the ATS',
          'Get shortlisted',
        ]}
      />

      {/* 5. SORTING STORY */}
      <SortingStory />

      {/* 6. TOOLS RAIL */}
      <ToolsRail />
    </div>
  );
}
