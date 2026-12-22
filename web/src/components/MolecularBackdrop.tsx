import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

interface MolecularBackdropProps {
  /** Boosts ambient glow & bond energy when the 6-stage OEM molecule completes */
  energized?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  depth: number; // 0.45 (far) -> 1.0 (near)
  isHexCluster: boolean;
  angle: number;
  vAngle: number;
  phase: number;
}

/**
 * 60fps Interactive Biotech Molecular Network Canvas
 * - Drifting depth-layered atoms + micro hexagonal ring clusters
 * - Dynamic covalent proximity bonds in Opera Bio Ice Sapphire (#63B3ED / #BEE3F8)
 * - Gentle pointer-reactive attraction & IntersectionObserver auto-pause
 */
export const MolecularBackdrop: React.FC<MolecularBackdropProps> = ({ energized = false }) => {
  const prefersReduced = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const energizedRef = useRef(energized);

  useEffect(() => {
    energizedRef.current = energized;
  }, [energized]);

  useEffect(() => {
    if (prefersReduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let visible = true;
    const pointer = { x: -9999, y: -9999, active: false };

    const particles: Particle[] = [];

    const initParticles = () => {
      particles.length = 0;
      const count = Math.min(62, Math.max(28, Math.floor((width * height) / 22000)));
      for (let i = 0; i < count; i++) {
        const depth = 0.45 + Math.random() * 0.55;
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.34 * depth,
          vy: (Math.random() - 0.5) * 0.3 * depth,
          r: (1.8 + Math.random() * 2.8) * depth,
          depth,
          isHexCluster: i % 8 === 0,
          angle: Math.random() * Math.PI * 2,
          vAngle: (Math.random() - 0.5) * 0.004,
          phase: Math.random() * Math.PI * 2,
        });
      }
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initParticles();
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
        pointer.x = x;
        pointer.y = y;
        pointer.active = true;
      } else {
        pointer.active = false;
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let energyBlend = 0;

    const drawHexCluster = (p: Particle, alpha: number) => {
      const hr = 10 + p.r * 2.8;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3;
        const hx = Math.cos(a) * hr;
        const hy = Math.sin(a) * hr;
        if (k === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.strokeStyle = `rgba(144, 205, 244, ${alpha * 0.45})`;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Tiny corner atoms on alternating vertices
      for (let k = 0; k < 6; k += 2) {
        const a = (k * Math.PI) / 3;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * hr, Math.sin(a) * hr, 1.7, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(190, 227, 248, ${alpha * 0.72})`;
        ctx.fill();
      }
      ctx.restore();
    };

    const render = (now: number) => {
      rafId = window.requestAnimationFrame(render);
      if (!visible || width === 0 || height === 0) return;

      const t = now * 0.001;
      const targetEnergy = energizedRef.current ? 1 : 0;
      energyBlend += (targetEnergy - energyBlend) * 0.035;

      ctx.clearRect(0, 0, width, height);

      const bondDist = 155 + energyBlend * 22;
      const speedMult = 1 + energyBlend * 0.35;

      // 1. Update positions & gentle pointer interaction
      for (const p of particles) {
        p.x += p.vx * speedMult;
        p.y += p.vy * speedMult;
        p.angle += p.vAngle * speedMult;

        if (pointer.active) {
          const dx = pointer.x - p.x;
          const dy = pointer.y - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 28 && dist < 190) {
            const pull = (1 - dist / 190) * 0.014 * p.depth;
            p.x += dx * pull;
            p.y += dy * pull;
          }
        }

        // Seamless edge wrap with soft margin
        const pad = 40;
        if (p.x < -pad) p.x = width + pad;
        if (p.x > width + pad) p.x = -pad;
        if (p.y < -pad) p.y = height + pad;
        if (p.y > height + pad) p.y = -pad;
      }

      // 2. Draw covalent proximity bonds between nearby atoms
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < bondDist) {
            const proximity = 1 - dist / bondDist;
            const alpha = proximity * (0.2 + energyBlend * 0.14) * Math.min(a.depth, b.depth);
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(99, 179, 237, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.8 + proximity * 0.7;
            ctx.stroke();
          }
        }
      }

      // 3. Draw pointer bonds for tactile responsiveness
      if (pointer.active) {
        for (const p of particles) {
          const dist = Math.hypot(pointer.x - p.x, pointer.y - p.y);
          if (dist < 165) {
            const alpha = (1 - dist / 165) * 0.28;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = `rgba(190, 227, 248, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.9;
            ctx.stroke();
          }
        }
      }

      // 4. Draw floating atoms & subtle hexagonal clusters
      for (const p of particles) {
        const pulse = 0.75 + Math.sin(t * 1.4 + p.phase) * 0.25;
        const baseAlpha = (0.34 + energyBlend * 0.2) * p.depth * pulse;

        if (p.isHexCluster) {
          drawHexCluster(p, baseAlpha);
        }

        // Outer soft sapphire halo
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4.2);
        grad.addColorStop(0, `rgba(190, 227, 248, ${(baseAlpha * 0.85).toFixed(3)})`);
        grad.addColorStop(0.4, `rgba(99, 179, 237, ${(baseAlpha * 0.32).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(99, 179, 237, 0)');
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 4.2, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        // Crisp specular atom nucleus
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(235, 248, 255, ${(baseAlpha * 1.15).toFixed(3)})`;
        ctx.fill();
      }
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [prefersReduced]);

  if (prefersReduced) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 opacity-90"
    />
  );
};
