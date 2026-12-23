import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import PillNav from './PillNav';

export default function LandingHeader({
  items,
  activeIndex,
  onNavigate,
  isAuthenticated,
  mobileMenuOpen,
  setMobileMenuOpen,
}) {
  // Close mobile menu on Escape, resize to desktop, and lock body scroll while open
  useEffect(() => {
    if (!mobileMenuOpen) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };

    const onResize = () => {
      if (window.innerWidth >= 768) {
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [mobileMenuOpen, setMobileMenuOpen]);

  const handleLogoClick = () => {
    setMobileMenuOpen(false);
    onNavigate(0, items[0]);
  };

  const activeHref = items[activeIndex]?.href ?? items[0]?.href;

  return (
    <>
      <header className="sticky top-0 z-40 h-16 w-full max-w-full bg-[#050505] border-b border-[#232323]">
        <div className="max-w-[1200px] mx-auto px-6 h-full flex items-center justify-between gap-4">
          {/* Left: Wordmark (Geist 800, 20px) */}
          <Link
            to="/"
            onClick={handleLogoClick}
            className="text-[20px] font-extrabold leading-none tracking-[-0.03em] text-[#F5F5F2] hover:text-[#D4D4D0] transition-colors flex-shrink-0"
          >
            InternIQ
          </Link>

          {/* Center: React Bits PillNav with rising fill rollover & sliding active dot */}
          <div className="hidden md:flex items-center justify-center">
            <PillNav
              items={items}
              activeHref={activeHref}
              onItemClick={(item, index, event) => {
                event.preventDefault();
                onNavigate(index, item);
              }}
              theme="dark"
              layout="split"
              size="md"
              surface="solid"
              itemStyle="plain"
              hoverEffect="fill"
              indicator="dot"
              barColor="#101010"
              textColor="#F5F5F2"
              highlightColor="#3DBB84"
              highlightTextColor="#050505"
              collapse="never"
              ariaLabel="Primary navigation"
              style={{
                '--pn-text': '#9A9A96',
                '--pn-edge': '#232323',
                '--pn-rim': 'transparent',
                '--pn-shadow': 'none',
                '--pn-pill-shadow': 'none',
                '--pn-ring': '#F5F5F2',
              }}
            />
          </div>

          {/* Right: Desktop auth actions */}
          <div className="hidden md:flex items-center gap-5 flex-shrink-0">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="btn-primary px-5 py-2 text-sm font-medium whitespace-nowrap"
              >
                Open dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-medium text-[#9A9A96] hover:text-[#F5F5F2] transition-colors whitespace-nowrap"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="btn-primary px-5 py-2 text-sm font-medium whitespace-nowrap"
                >
                  Get started
                </Link>
              </>
            )}
          </div>

          {/* Mobile: Menu toggle button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-landing-menu"
            className="md:hidden h-10 w-10 inline-flex items-center justify-center rounded-full border border-[#3A3A3A] bg-transparent text-[#F5F5F2] hover:bg-[#101010] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" strokeWidth={1.75} /> : <Menu className="h-5 w-5" strokeWidth={1.75} />}
          </button>
        </div>
      </header>

      {/* Full-screen black mobile menu */}
      {mobileMenuOpen && (
        <div
          id="mobile-landing-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="md:hidden fixed inset-0 z-50 bg-[#050505] text-[#F5F5F2] flex flex-col"
        >
          {/* Top bar */}
          <div className="h-16 px-6 border-b border-[#232323] flex items-center justify-between flex-shrink-0">
            <Link
              to="/"
              onClick={handleLogoClick}
              className="text-[20px] font-extrabold leading-none tracking-[-0.03em] text-[#F5F5F2]"
            >
              InternIQ
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close menu"
              className="h-10 w-10 inline-flex items-center justify-center rounded-full border border-[#3A3A3A] bg-transparent text-[#F5F5F2] hover:bg-[#101010] transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" strokeWidth={1.75} />
            </button>
          </div>

          {/* Large left-aligned links */}
          <nav aria-label="Mobile navigation links" className="flex-1 px-6 py-10 flex flex-col items-start gap-6">
            {items.map((item, idx) => {
              const isActive = activeIndex === idx;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    setMobileMenuOpen(false);
                    onNavigate(idx, item);
                  }}
                  className={`text-4xl font-semibold tracking-[-0.03em] leading-none transition-colors ${
                    isActive ? 'text-[#F5F5F2]' : 'text-[#9A9A96] hover:text-[#F5F5F2]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Auth buttons anchored at bottom */}
          <div className="px-6 py-6 border-t border-[#232323] flex flex-col gap-3 flex-shrink-0">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="btn-primary w-full px-5 py-3 text-base font-medium min-h-[48px]"
              >
                Open dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-secondary w-full px-5 py-3 text-base font-medium min-h-[48px]"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-primary w-full px-5 py-3 text-base font-medium min-h-[48px]"
                >
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
