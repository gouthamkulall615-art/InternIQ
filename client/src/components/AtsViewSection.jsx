import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const W = 600, H = 760, COUNT = 14000;

const CAPTIONS = [
  ['This is what you see.', 'Two columns, skill bars, a design you are proud of.'],
  ['This is what may get read.', 'Columns can merge and graphics can lose their meaning.'],
  ['Fix the structure.', 'One column, plain headings, skills written as words.'],
  ['Then get shortlisted.', 'Check your own resume before a recruiter does.'],
];

// Draw each stage on a hidden canvas; the particles take their shape from it.
function drawStage(stage) {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = g.strokeStyle = '#fff';
  const text = (s, x, y, size = 20, weight = 500) => {
    g.font = `${weight} ${size}px Geist, system-ui, sans-serif`;
    g.fillText(s, x, y);
  };
  const frame = () => {
    g.lineWidth = 4;
    g.strokeRect(10, 10, W - 20, H - 20);
  };

  if (stage === 0) {
    frame();
    text('Asha Rao', 44, 90, 46, 800);
    g.fillRect(220, 130, 4, 580);
    ['Skills', 'Contact'].forEach((t, i) => text(t, 44, 160 + i * 300, 28, 800));
    [150, 120, 100, 80].forEach((w, i) => g.fillRect(44, 190 + i * 40, w, 14));
    [0, 1, 2].forEach((i) => {
      g.beginPath();
      g.arc(56, 500 + i * 46, 12, 0, Math.PI * 2);
      g.fill();
      g.fillRect(80, 495 + i * 46, 100, 9);
    });
    ['Projects', 'Education'].forEach((t, i) => {
      const y = 160 + i * 300;
      text(t, 250, y, 28, 800);
      for (let j = 0; j < 5; j++) g.fillRect(250, y + 30 + j * 34, j % 2 ? 250 : 310, 9);
    });
  } else if (stage === 1) {
    ['Asha SKILLS Rao PRO', '▯▯▯ JECTS Campus', 'Cont ▯ Queue real', '▯▯ act time EDU',
      'asha@ CATION ▯▯', '▯ B.Te tracker ch', 'Expense ▯▯▯ 20', 'Lens ▯ 2022 Ben',
      '▯▯▯▯ galuru ▯'].forEach((s, i) => text(s, 20 + ((i * 47) % 90), 110 + i * 68, 38, 700));
  } else if (stage === 2) {
    frame();
    text('Asha Rao', 44, 90, 46, 800);
    ['Summary', 'Skills', 'Projects', 'Education'].forEach((t, i) => {
      const y = 170 + i * 145;
      text(t, 44, y, 28, 800);
      g.fillRect(44, y + 14, 512, 3);
      if (t === 'Skills') {
        text('React, Node.js, Python, SQL, Git', 44, y + 58, 26);
      } else {
        [500, 460, 380].forEach((w, j) => g.fillRect(44, y + 36 + j * 28, w, 9));
      }
    });
  } else {
    g.lineWidth = 26;
    g.lineCap = g.lineJoin = 'round';
    g.beginPath();
    g.arc(300, 340, 210, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.moveTo(200, 345);
    g.lineTo(275, 420);
    g.lineTo(410, 265);
    g.stroke();
    g.textAlign = 'center';
    text('Shortlisted', 300, 660, 70, 800);
  }
  return g.getImageData(0, 0, W, H).data;
}

function samplePoints(data) {
  const ink = [];
  for (let y = 0; y < H; y += 2) {
    for (let x = 0; x < W; x += 2) {
      if (data[(y * W + x) * 4 + 3] > 128) ink.push(x, y);
    }
  }
  const out = new Float32Array(COUNT * 3);
  const n = ink.length / 2;
  for (let i = 0; i < COUNT; i++) {
    const k = Math.floor(Math.random() * n);
    out[i * 3] = (ink[k * 2] - W / 2 + Math.random() * 2) / 100;
    out[i * 3 + 1] = -(ink[k * 2 + 1] - H / 2 + Math.random() * 2) / 100;
    out[i * 3 + 2] = (Math.random() - 0.5) * 0.08;
  }
  return out;
}

const VERT = `
attribute vec3 p1, p2, p3;
attribute float seed;
uniform float uStage, uTime, uSize;
uniform vec2 uMouse;
varying float vHot, vGreen, vSeed;

float local(float s, float delay) {
  return smoothstep(0.0, 1.0, clamp((uStage - s - delay * 0.45) / 0.55, 0.0, 1.0));
}
void main() {
  // first change sweeps top to bottom, like a scanner; later ones burst randomly
  float a = local(0.0, clamp((3.8 - position.y) / 7.6, 0.0, 1.0));
  float b = local(1.0, seed);
  float c = local(2.0, seed);
  vec3 p = mix(mix(mix(position, p1, a), p2, b), p3, c);

  float moving = sin(a * 3.14159) + sin(b * 3.14159) + sin(c * 3.14159);
  p.x += sin(seed * 40.0 + uTime) * moving * 0.6;
  p.y += cos(seed * 70.0 + uTime) * moving * 0.4;
  p.z += sin(seed * 90.0) * moving * 2.2;
  p.z += sin(uTime * 1.4 + seed * 30.0) * 0.04;

  vec2 d = p.xy - uMouse;
  p.xy += normalize(d + 0.0001) * smoothstep(1.1, 0.0, length(d)) * 0.45;

  vHot = clamp(moving, 0.0, 1.0);
  vGreen = c;
  vSeed = seed;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * (0.7 + seed * 0.6) / -mv.z;
}`;

const FRAG = `
varying float vHot, vGreen, vSeed;
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  vec3 white = vec3(0.96, 0.96, 0.95);
  vec3 green = vec3(0.24, 0.73, 0.52);
  vec3 col = mix(white, green, max(max(vHot, vGreen), step(0.93, vSeed)));
  gl_FragColor = vec4(col, smoothstep(0.5, 0.2, d));
}`;

export default function AtsViewSection({ onCta }) {
  const root = useRef(null);
  const mount = useRef(null);
  const [step, setStep] = useState(0);
  const [reduced] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    const host = mount.current;
    let raf = 0, disposed = false, visible = true, points = null;
    let target = reduced ? 2 : 0;
    if (reduced) setStep(2);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    host.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    const uniforms = {
      uStage: { value: target },
      uTime: { value: 0 },
      uSize: { value: 40 },
      uMouse: { value: new THREE.Vector2(99, 99) },
    };

    const fit = () => {
      const w = host.clientWidth, h = host.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      const t = Math.tan((35 * Math.PI) / 360) * 2;
      const wide = w > 900;
      camera.position.z = Math.max((wide ? 9.6 : 13.5) / t, 6.6 / (t * camera.aspect));
      camera.updateProjectionMatrix();
      const visH = t * camera.position.z;
      if (points) {
        points.position.x = wide ? visH * camera.aspect * 0.2 : 0;
        points.position.y = wide ? 0 : visH * 0.12;
      }
      uniforms.uSize.value = h * dpr * 0.065 * (camera.position.z / 15) * (wide ? 1 : 0.8);
    };

    const draw = () => renderer.render(scene, camera);
    const clock = new THREE.Clock();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible || !points) return;
      uniforms.uTime.value = clock.getElapsedTime();
      uniforms.uStage.value += (target - uniforms.uStage.value) * 0.08;
      points.rotation.y = Math.sin(uniforms.uTime.value * 0.3) * 0.12;
      draw();
    };

    document.fonts.ready.then(() => {
      if (disposed) return;
      const [p0, p1, p2, p3] = [0, 1, 2, 3].map((s) => samplePoints(drawStage(s)));
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(p0, 3));
      geo.setAttribute('p1', new THREE.BufferAttribute(p1, 3));
      geo.setAttribute('p2', new THREE.BufferAttribute(p2, 3));
      geo.setAttribute('p3', new THREE.BufferAttribute(p3, 3));
      geo.setAttribute('seed', new THREE.BufferAttribute(
        Float32Array.from({ length: COUNT }, Math.random), 1));
      points = new THREE.Points(geo, new THREE.ShaderMaterial({
        uniforms, vertexShader: VERT, fragmentShader: FRAG,
        transparent: true, depthWrite: false,
      }));
      points.frustumCulled = false;
      scene.add(points);
      fit();
      if (reduced) draw();
      else tick();
    });

    const onMove = (e) => {
      if (!points) return;
      const r = host.getBoundingClientRect();
      const visH = Math.tan((35 * Math.PI) / 360) * 2 * camera.position.z;
      uniforms.uMouse.value.set(
        ((e.clientX - r.left) / r.width - 0.5) * visH * camera.aspect - points.position.x,
        (0.5 - (e.clientY - r.top) / r.height) * visH - points.position.y
      );
    };
    if (!reduced) host.addEventListener('pointermove', onMove);

    const ro = new ResizeObserver(() => { fit(); if (reduced) draw(); });
    ro.observe(host);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(host);

    const trigger = reduced ? null : ScrollTrigger.create({
      trigger: root.current,
      start: 'top 64px',
      end: '+=3600',
      pin: true,
      onUpdate: ({ progress }) => {
        const s = Math.min(progress * 3.3, 3);
        const i = Math.floor(s);
        target = Math.min(i + Math.min((s - i) / 0.7, 1), 3);
        setStep(Math.round(target));
      },
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      trigger?.kill(true);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener('pointermove', onMove);
      points?.geometry.dispose();
      points?.material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [reduced]);

  return (
    <section
      id="ats-view"
      ref={root}
      className="w-full overflow-hidden bg-[#050505] text-[#F5F5F2]"
      style={{ height: 'calc(100vh - 64px)', minHeight: 560 }}
    >
      <div className="relative h-full w-full">
        <div ref={mount} className="absolute inset-0" style={{ touchAction: 'pan-y' }} aria-hidden="true" />
        <div className="pointer-events-none relative mx-auto flex h-full max-w-[1200px] flex-col justify-end px-6 pb-10 lg:justify-center lg:pb-0">
          <div aria-live="polite" className="max-w-[460px]">
            <h2 style={{ fontSize: 'clamp(34px, 5vw, 68px)' }}>{CAPTIONS[step][0]}</h2>
            <p className="mt-4 text-[#9A9A96]">{CAPTIONS[step][1]}</p>
          </div>
          <div className="mt-6 flex gap-2" aria-hidden="true">
            {CAPTIONS.map((c, i) => (
              <span key={c[0]} className={`h-[3px] w-10 ${i <= step ? 'bg-[#3DBB84]' : 'bg-[#232323]'}`} />
            ))}
          </div>
          {step === 3 && onCta && (
            <button type="button" onClick={onCta} className="btn-primary pointer-events-auto mt-8 self-start px-8 py-4 font-semibold">
              Analyze my resume
            </button>
          )}
          <p className="mt-6 text-[#9A9A96]" style={{ fontSize: 13 }}>
            Illustration with a fictional resume. Parsing differs between systems.
          </p>
        </div>
      </div>
    </section>
  );
}
