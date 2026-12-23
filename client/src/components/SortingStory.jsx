import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './SortingStory.css';

gsap.registerPlugin(ScrollTrigger);

const LINES = [
  ['Responsible for helping with a queue app', 'Built a live lab queue app in React'],
  ['Many students liked it', '240 students use it; waits cut by 35%'],
  ['★★★★☆  ★★★☆☆', 'React, Node.js, PostgreSQL, Git'],
  ['Hard worker, quick learner', 'Led 2 hackathons with 120 participants'],
];

const CAPTIONS = [
  '96 people apply for one opening.',
  'Most are filtered out fast.',
  'Yours was one of them.',
  'Change what it says.',
  'Now it gets read.',
];

export default function SortingStory() {
  const root = useRef(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia(root);
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const q = gsap.utils.selector(root);
      const caps = q('.ss-cap');
      gsap.set(caps, { autoAlpha: 0, yPercent: 60 });
      gsap.set(caps[0], { autoAlpha: 1, yPercent: 0 });
      gsap.set(q('.ss-pile'), { display: 'grid' });
      gsap.set(q('.ss-mine'), { scale: 0.14 });
      gsap.set(q('.ss-new'), { clipPath: 'inset(0 100% 0 0)' });
      gsap.set(q('.ss-stamp'), { autoAlpha: 0, scale: 3, rotate: -30 });

      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: 'top 64px', end: '+=3800', pin: true, scrub: 0.6 },
      });
      const caption = (i) => {
        tl.to(caps[i - 1], { autoAlpha: 0, yPercent: -60, duration: 0.4 })
          .to(caps[i], { autoAlpha: 1, yPercent: 0, duration: 0.4 });
      };

      tl.from(q('.ss-pile i'), { scale: 0, duration: 0.5, stagger: { amount: 1, from: 'center' } });
      caption(1);
      tl.to(q('.ss-pile i'), {
        y: () => window.innerHeight,
        rotation: () => gsap.utils.random(-120, 120),
        autoAlpha: 0,
        ease: 'power2.in',
        duration: 1,
        stagger: { amount: 1.6, from: 'random' },
      });
      caption(2);
      tl.to(q('.ss-mine'), { scale: 1, duration: 1.4, ease: 'power3.inOut' }, '<');
      caption(3);
      q('.ss-line').forEach((line) => {
        tl.to(line.querySelector('.ss-old'), { autoAlpha: 0, x: 40, duration: 0.3 })
          .to(line.querySelector('.ss-new'), { clipPath: 'inset(0 0% 0 0)', duration: 0.6, ease: 'none' });
      });
      caption(4);
      tl.to(q('.ss-stamp'), { autoAlpha: 1, scale: 1, rotate: -9, duration: 0.35, ease: 'power4.in' })
        .to(q('.ss-mine'), { y: 8, duration: 0.08, yoyo: true, repeat: 1 })
        .to(root.current, { backgroundColor: '#fff', color: '#000', duration: 0.8 })
        .to({}, { duration: 0.6 });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className="ss">
      <div className="ss-caps">
        {CAPTIONS.map((c) => <h2 key={c} className="ss-cap">{c}</h2>)}
      </div>
      <div className="ss-stage">
        <div className="ss-pile" aria-hidden="true">
          {Array.from({ length: 96 }, (_, i) => <i key={i} />)}
        </div>
        <div className="ss-mine">
          <h3>Your resume</h3>
          {LINES.map(([before, after]) => (
            <div key={after} className="ss-line">
              <span className="ss-old" aria-hidden="true">{before}</span>
              <span className="ss-new">{after}</span>
            </div>
          ))}
          <b className="ss-stamp">Shortlisted</b>
        </div>
      </div>
    </section>
  );
}
