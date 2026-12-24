import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './Ending.css';

gsap.registerPlugin(ScrollTrigger);

const STEPS = [
  ['Basics', 'Learn the fundamentals your target role asks for.'],
  ['Projects', 'Build work you can show and talk about.'],
  ['Advanced', 'Close the gaps your skill comparison found.'],
  ['Job ready', 'Apply with a resume that backs you up.'],
];

export default function Ending({ cta }) {
  const root = useRef(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia(root);
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const q = gsap.utils.selector(root);
      gsap.from(q('.en-line'), {
        scaleY: 0,
        ease: 'none',
        scrollTrigger: { trigger: q('.en-steps')[0], start: 'top 70%', end: 'bottom 70%', scrub: true },
      });
      q('.en-step').forEach((step) => {
        gsap.from(step, {
          x: 80,
          autoAlpha: 0,
          duration: 0.7,
          ease: 'power3.out',
          scrollTrigger: { trigger: step, start: 'top 72%', toggleActions: 'play none none reverse' },
        });
      });
      gsap.from(q('.en-word'), {
        yPercent: 110,
        stagger: 0.12,
        duration: 0.9,
        ease: 'power4.out',
        scrollTrigger: { trigger: q('.en-cta')[0], start: 'top 60%', toggleActions: 'play none none reverse' },
      });
      gsap.fromTo(q('.en-mark'), { xPercent: 0 }, {
        xPercent: -30,
        ease: 'none',
        scrollTrigger: { trigger: q('.en-foot')[0], start: 'top bottom', end: 'bottom bottom', scrub: true },
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={root} className="en">
      <section id="roadmap" className="en-road">
        <header>
          <h2>Know what comes next.</h2>
          <a href="https://path-forge-amber.vercel.app/" target="_blank" rel="noopener noreferrer">Explore PathForge</a>
        </header>
        <ol className="en-steps">
          <i className="en-line" aria-hidden="true" />
          {STEPS.map(([name, text]) => (
            <li key={name} className="en-step">
              <h3>{name}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="en-cta">
        <h2 aria-label="Your turn to get picked.">
          {['Your', 'turn', 'to', 'get', 'picked.'].map((word) => (
            <span key={word} className="en-mask" aria-hidden="true"><span className="en-word">{word}</span></span>
          ))}
        </h2>
        <Link to={cta}>Analyze my resume</Link>
      </section>

      <footer className="en-foot">
        <p className="en-mark" aria-hidden="true">InternIQ InternIQ InternIQ</p>
        <nav aria-label="Footer">
          <span>© 2026 InternIQ, crafted by Goutham</span>
          <Link to="/login">Log in</Link>
          <Link to="/register">Register</Link>
          <a href="https://github.com/gouthamkulall615-art" target="_blank" rel="noopener noreferrer">GitHub</a>
        </nav>
      </footer>
    </div>
  );
}
