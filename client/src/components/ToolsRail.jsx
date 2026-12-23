import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './ToolsRail.css';

gsap.registerPlugin(ScrollTrigger);

const LETTER = 'Dear Hiring Team, I built a live lab queue app that 240 students use, and I would love to bring that care to your frontend team.';

export default function ToolsRail() {
  const root = useRef(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia(root);
    mm.add(
      { motion: '(prefers-reduced-motion: no-preference)', wide: '(min-width: 861px)' },
      ({ conditions: { motion, wide } }) => {
        if (!motion) return;
        const q = gsap.utils.selector(root);
        const track = q('.tr-track')[0];
        const panels = q('.tr-panel');
        let move;
        if (wide) {
          root.current.classList.add('is-rail');
          const distance = () => track.scrollWidth - window.innerWidth;
          move = gsap.to(track, {
            x: () => -distance(),
            ease: 'none',
            scrollTrigger: { trigger: root.current, start: 'top 64px', end: () => `+=${distance()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true },
          });
        }

        const play = (i) => {
          const sideways = wide && i > 0;
          return gsap.timeline({
            scrollTrigger: {
              trigger: panels[i],
              containerAnimation: sideways ? move : undefined,
              start: sideways ? 'left 55%' : 'top 60%',
              toggleActions: 'play none none reverse',
            },
          });
        };

        const num = q('.tr-num')[0];
        const count = { v: 0 };
        play(0)
          .from(q('.tr-ring'), { strokeDashoffset: 1, duration: 1.4, ease: 'power3.out' })
          .fromTo(count, { v: 0 }, { v: 8, duration: 1.4, ease: 'power3.out', onUpdate: () => { num.textContent = Math.round(count.v); } }, 0)
          .from(q('.tr-check li'), { x: 40, autoAlpha: 0, stagger: 0.15 }, 0.3);

        play(1)
          .from(q('.tr-chip'), { y: -220, rotation: () => gsap.utils.random(-30, 30), autoAlpha: 0, duration: 0.9, ease: 'bounce.out', stagger: 0.18 })
          .from(q('.tr-bar i'), { scaleX: 0, duration: 0.8, ease: 'power3.inOut' }, '-=0.4');

        play(2)
          .from(q('.tr-paper'), { y: 120, rotation: 6, autoAlpha: 0, duration: 0.7, ease: 'back.out(1.4)' })
          .from(q('.tr-word'), { autoAlpha: 0, duration: 0.05, stagger: 0.07 });

        return () => {
          root.current?.classList.remove('is-rail');
          num.textContent = '8';
        };
      }
    );
    return () => mm.revert();
  }, []);

  return (
    <section id="tools" ref={root} className="tr">
      <div className="tr-track">
        <article className="tr-panel">
          <div>
            <h2>Know your score.</h2>
            <p>Five criteria, ten points, and what to fix first.</p>
            <Link to="/resume-analyzer">Analyze my resume</Link>
          </div>
          <div className="tr-show">
            <div className="tr-dial">
              <svg viewBox="0 0 120 120" aria-hidden="true">
                <circle cx="60" cy="60" r="54" />
                <circle className="tr-ring" cx="60" cy="60" r="54" pathLength="1" />
              </svg>
              <strong><span className="tr-num">8</span>/10</strong>
            </div>
            <ul className="tr-check">
              <li>Clear structure</li>
              <li>Measured results</li>
              <li>Add missing keywords</li>
            </ul>
          </div>
        </article>

        <article className="tr-panel tr-dark">
          <div>
            <h2>See the gap.</h2>
            <p>Compare your skills with the role you want.</p>
            <Link to="/skill-gap">Compare my skills</Link>
          </div>
          <div className="tr-show">
            <b>Frontend Developer, 50% match</b>
            <div className="tr-bar"><i /></div>
            <div className="tr-chips">
              <span className="tr-chip">React</span>
              <span className="tr-chip">Git</span>
              <span className="tr-chip is-missing">TypeScript</span>
              <span className="tr-chip is-missing">Jest</span>
            </div>
            <small>Solid: you have it. Dashed: still to learn.</small>
          </div>
        </article>

        <article className="tr-panel">
          <div>
            <h2>Say why you.</h2>
            <p>A cover letter drafted from your resume and the job description.</p>
            <Link to="/cover-letter">Draft my letter</Link>
          </div>
          <div className="tr-show">
            <p className="tr-paper">
              {LETTER.split(' ').map((w, i) => <span key={i} className="tr-word">{w} </span>)}
            </p>
          </div>
        </article>
      </div>
    </section>
  );
}
