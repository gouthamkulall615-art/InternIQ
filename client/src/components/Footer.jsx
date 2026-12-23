import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  const footerRef = useRef(null);
  const svgRef = useRef(null);
  const textRef = useRef(null);
  const [inView, setInView] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  // Trigger outline draw once on entering view
  useEffect(() => {
    if (inView) return undefined;
    const el = footerRef.current;
    if (!el) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [inView]);

  // Fit SVG viewBox snugly around rendered Geist wordmark
  useEffect(() => {
    const calibrate = () => {
      if (!textRef.current || !svgRef.current) return;
      try {
        const bbox = textRef.current.getBBox();
        if (bbox && bbox.width > 0 && bbox.height > 0) {
          const pad = 6;
          svgRef.current.setAttribute(
            'viewBox',
            `${bbox.x - pad} ${bbox.y - pad} ${bbox.width + pad * 2} ${bbox.height + pad * 2}`
          );
        }
      } catch {
        /* keep default viewBox */
      }
    };
    calibrate();
    document.fonts?.ready?.then(calibrate);
  }, []);

  const handleToolsClick = (e) => {
    const el = document.getElementById('tools');
    if (el) {
      e.preventDefault();
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const top = el.getBoundingClientRect().top + window.scrollY - 64;
      window.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' });
    }
  };

  const handleBackToTop = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <footer
      ref={footerRef}
      className={`site-footer ${inView ? 'is-in-view' : ''}`}
      aria-label="Footer"
    >
      <div className="site-footer-inner">
        {/* Top row */}
        <div className="site-footer-top">
          <p className="site-footer-tagline">
            Practical career preparation for students and early-career applicants.
          </p>
          <nav className="site-footer-links" aria-label="Footer navigation">
            <a href="#tools" onClick={handleToolsClick} className="site-footer-link">
              Tools
            </a>
            <Link to="/login" className="site-footer-link">
              Log in
            </Link>
            <Link to="/register" className="site-footer-link">
              Register
            </Link>
            <a
              href="https://github.com/gouthamkulall615-art"
              target="_blank"
              rel="noopener noreferrer"
              className="site-footer-link"
            >
              GitHub
            </a>
          </nav>
        </div>

        {/* Middle: Giant INTERNIQ outline */}
        <div className="site-footer-wordmark-wrap" aria-hidden="true">
          <svg
            ref={svgRef}
            className="site-footer-wordmark-svg"
            viewBox="0 0 1160 220"
            xmlns="http://www.w3.org/2000/svg"
          >
            <text
              ref={textRef}
              x="580"
              y="185"
              textAnchor="middle"
              fontSize="240"
              className="site-footer-wordmark-text"
            >
              INTERNIQ
            </text>
          </svg>
        </div>

        {/* Bottom row */}
        <div className="site-footer-bottom">
          <span>© 2026 InternIQ</span>
          <span>Crafted by Goutham</span>
          <button
            type="button"
            onClick={handleBackToTop}
            className="site-footer-top-btn"
          >
            Back to top
          </button>
        </div>
      </div>
    </footer>
  );
}
