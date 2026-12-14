'use client';

import { useEffect, useRef } from 'react';

const DEFAULT_COLORS = ['#E8F4FF', '#028DEE', '#0277CF', '#123B70', '#D2A24E'];
const DEFAULT_CHARSET = ' .:-=+*#%@';

function hexToRgb(hex) {
  const clean = String(hex || '').replace('#', '');
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  if (clean.length === 6) {
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  }
  return [2, 119, 207];
}

function sampleColor(palette, t) {
  if (!palette.length) return 'rgb(2, 119, 207)';
  if (palette.length === 1) {
    const [r, g, b] = palette[0];
    return `rgb(${r}, ${g}, ${b})`;
  }
  const clamped = Math.max(0, Math.min(1, t));
  const scaled = clamped * (palette.length - 1);
  const idx = Math.min(palette.length - 2, Math.floor(scaled));
  const frac = scaled - idx;
  const c0 = palette[idx];
  const c1 = palette[idx + 1];
  const r = Math.round(c0[0] + (c1[0] - c0[0]) * frac);
  const g = Math.round(c0[1] + (c1[1] - c0[1]) * frac);
  const b = Math.round(c0[2] + (c1[2] - c0[2]) * frac);
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Latar belakang gradien karakter ASCII halus bergaya ReactBits GradientASCII,
 * dirender melalui HTML5 Canvas 2D dengan palet resmi UniPath.
 */
export function GradientASCII({
  colors = DEFAULT_COLORS,
  charset = DEFAULT_CHARSET,
  cellSize = 18,
  speed = 0.00055,
  opacity = 0.24,
  className = '',
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const palette = colors.map(hexToRgb);
    const chars = charset.length > 0 ? charset : DEFAULT_CHARSET;
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = motionQuery.matches;

    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let rafId = 0;
    let startTime = performance.now();
    let isVisible = document.visibilityState === 'visible';

    const pointer = { x: -9999, y: -9999, active: false };

    function resize() {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.ceil(width / cellSize);
      rows = Math.ceil(height / cellSize);

      ctx.font = `600 ${Math.max(11, Math.round(cellSize * 0.72))}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
    }

    function drawFrame(now) {
      const t = reducedMotion ? 1.4 : (now - startTime) * speed;

      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = opacity;

      for (let r = 0; r < rows; r += 1) {
        const py = r * cellSize + cellSize * 0.5;
        const ny = r / Math.max(1, rows - 1);

        for (let c = 0; c < cols; c += 1) {
          const px = c * cellSize + cellSize * 0.5;
          const nx = c / Math.max(1, cols - 1);

          // Gelombang diagonal dua lapis + riak lembut
          const w1 = Math.sin(nx * 4.2 + ny * 2.6 - t * 1.4);
          const w2 = Math.cos(nx * 2.3 - ny * 3.8 + t * 1.1);
          const w3 = Math.sin((nx + ny) * 5.0 + t * 0.7);
          let val = (w1 * 0.45 + w2 * 0.35 + w3 * 0.2 + 1) * 0.5;

          if (pointer.active) {
            const dx = px - pointer.x;
            const dy = py - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 170) {
              const boost = (1 - dist / 170) * 0.28;
              val = Math.min(1, val + boost);
            }
          }

          val = Math.max(0, Math.min(1, val));
          const charIdx = Math.min(
            chars.length - 1,
            Math.floor(val * chars.length)
          );
          const ch = chars[charIdx];
          if (ch === ' ') continue;

          ctx.fillStyle = sampleColor(palette, val);
          ctx.fillText(ch, px, py);
        }
      }
    }

    function loop(now) {
      drawFrame(now);
      if (!reducedMotion && isVisible) {
        rafId = window.requestAnimationFrame(loop);
      } else {
        rafId = 0;
      }
    }

    function startLoop() {
      if (rafId) return;
      if (reducedMotion) {
        drawFrame(performance.now());
      } else if (isVisible) {
        rafId = window.requestAnimationFrame(loop);
      }
    }

    function stopLoop() {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    function handlePointerMove(e) {
      const rect = canvas.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      if (inside) {
        pointer.x = e.clientX - rect.left;
        pointer.y = e.clientY - rect.top;
        pointer.active = true;
      } else {
        pointer.active = false;
      }
    }

    function handleVisibilityChange() {
      isVisible = document.visibilityState === 'visible';
      if (isVisible) {
        startTime = performance.now();
        startLoop();
      } else {
        stopLoop();
      }
    }

    function handleMotionChange(e) {
      reducedMotion = e.matches;
      stopLoop();
      startLoop();
    }

    resize();
    startLoop();

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (reducedMotion || !isVisible) {
        drawFrame(performance.now());
      }
    });
    resizeObserver.observe(container);

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    motionQuery.addEventListener('change', handleMotionChange);

    return () => {
      stopLoop();
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, [colors, charset, cellSize, speed, opacity]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      <canvas ref={canvasRef} className="block size-full" />
    </div>
  );
}

export default GradientASCII;
