import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import './FinalCta.css';

export default function FinalCta({ to }) {
  const sectionRef = useRef(null);
  const [inView, setInView] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (inView) return undefined;
    const el = sectionRef.current;
    if (!el) return undefined;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [inView]);

  return (
    <section
      ref={sectionRef}
      aria-label="Analyze your resume"
      className={`final-cta-section ${inView ? 'is-in-view' : ''}`}
    >
      <div className="final-cta-inner">
        {/* Left: Headline + Single White Pill CTA (sheet never overlaps) */}
        <div className="final-cta-copy">
          <h2 className="final-cta-headline">See what your resume is missing.</h2>
          <Link
            to={to}
            className="btn-primary px-8 py-4 text-base font-semibold whitespace-nowrap"
          >
            Analyze my resume
          </Link>
        </div>

        {/* Right: Hand-drawn tray labelled Shortlisted + rising resume sheet */}
        <div className="final-cta-art" aria-hidden="true">
          <svg
            className="final-cta-svg"
            viewBox="0 0 320 320"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <clipPath id="tray-slot-clip">
                <rect x="0" y="0" width="320" height="226" />
              </clipPath>
            </defs>

            {/* Back wall of hand-drawn tray */}
            <path
              d="M44 196 L64 176 L256 176 L276 196"
              stroke="#F5F5F2"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Rising off-white resume sheet clipped cleanly at tray lip */}
            <g clipPath="url(#tray-slot-clip)">
              <g className="final-cta-sheet">
                <rect
                  x="86"
                  y="36"
                  width="148"
                  height="196"
                  rx="4"
                  fill="#F5F5F2"
                  stroke="#F5F5F2"
                  strokeWidth="1.5"
                />
                {/* Clean single-column resume lines inside sheet */}
                <rect x="104" y="56" width="68" height="8" rx="1" fill="#111111" />
                <rect x="104" y="70" width="96" height="4" rx="1" fill="#52524E" />
                <line x1="104" y1="86" x2="216" y2="86" stroke="#D4D4D0" strokeWidth="1" />
                <rect x="104" y="98" width="44" height="5" rx="1" fill="#111111" />
                <rect x="104" y="109" width="112" height="3.5" rx="1" fill="#8A8A86" />
                <rect x="104" y="117" width="98" height="3.5" rx="1" fill="#8A8A86" />
                <rect x="104" y="134" width="52" height="5" rx="1" fill="#111111" />
                <rect x="104" y="145" width="112" height="3.5" rx="1" fill="#8A8A86" />
                <rect x="104" y="153" width="106" height="3.5" rx="1" fill="#8A8A86" />
                <rect x="104" y="161" width="84" height="3.5" rx="1" fill="#8A8A86" />
                <rect x="104" y="178" width="38" height="5" rx="1" fill="#111111" />
                <rect x="104" y="189" width="110" height="3.5" rx="1" fill="#8A8A86" />
                {/* Crisp check mark at top-right */}
                <path
                  d="M201 60 L206 65 L216 54"
                  stroke="#111111"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            </g>

            {/* Front wall of hand-drawn tray */}
            <path
              d="M42 196 L118 196 C126 214, 194 214, 202 196 L278 196 L272 280 C271 284, 267 288, 262 288 L58 288 C53 288, 49 284, 48 280 L42 196 Z"
              fill="#050505"
              stroke="#F5F5F2"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Hand-drawn label box on front of tray */}
            <rect
              x="108"
              y="236"
              width="104"
              height="30"
              rx="2"
              fill="#101010"
              stroke="#232323"
              strokeWidth="1"
            />
            <text
              x="160"
              y="256"
              textAnchor="middle"
              fill="#F5F5F2"
              fontSize="13"
              fontWeight="600"
              fontFamily="Geist, system-ui, sans-serif"
            >
              Shortlisted
            </text>
          </svg>
        </div>
      </div>
    </section>
  );
}
