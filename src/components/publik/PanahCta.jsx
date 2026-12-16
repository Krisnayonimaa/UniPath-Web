'use client';

/*
 * Panah putus-putus dari kursor ke elemen [data-panah-target] di dalamnya.
 * Mengikuti ide "Arrow CTA" (21st.dev), tetapi memakai SVG yang digambar saat kursor bergerak,
 * hanya di area ini, sehingga tidak ada animasi yang berjalan terus. Layar sentuh tidak menampilkannya.
 */
import { useRef } from 'react';

export default function PanahCta({ children, className = '' }) {
  const svgRef = useRef(null);

  function sembunyi() {
    svgRef.current.style.opacity = 0;
  }

  function gambar(e) {
    if (e.pointerType !== 'mouse') return;
    const area = e.currentTarget.getBoundingClientRect();
    const t = e.currentTarget.querySelector('[data-panah-target]').getBoundingClientRect();
    const x0 = e.clientX - area.left;
    const y0 = e.clientY - area.top;
    const cx = t.left - area.left + t.width / 2;
    const cy = t.top - area.top + t.height / 2;

    // ujung panah berhenti 12px di luar tombol
    const a = Math.atan2(cy - y0, cx - x0);
    const r = Math.min((t.width / 2 + 12) / Math.abs(Math.cos(a)), (t.height / 2 + 12) / Math.abs(Math.sin(a)));
    const x1 = cx - Math.cos(a) * r;
    const y1 = cy - Math.sin(a) * r;
    const jarak = Math.hypot(x1 - x0, y1 - y0);
    const lengkung = Math.min(200, jarak * 0.5) * Math.max(-1, Math.min(1, (y0 - y1) / 200));
    const kx = (x0 + x1) / 2;
    const ky = (y0 + y1) / 2 + lengkung;

    const sudut = Math.atan2(y1 - ky, x1 - kx);
    const sayap = (s) => `M${x1} ${y1}L${x1 - 11 * Math.cos(sudut + s)} ${y1 - 11 * Math.sin(sudut + s)}`;
    const [garis, kepala] = svgRef.current.children;
    garis.setAttribute('d', `M${x0} ${y0}Q${kx} ${ky} ${x1} ${y1}`);
    kepala.setAttribute('d', sayap(-Math.PI / 6) + sayap(Math.PI / 6));

    // memudar saat kursor mendekati tombol
    const dekat = Math.hypot(cx - x0, cy - y0) - t.width / 2;
    svgRef.current.style.opacity = Math.max(0, Math.min(0.9, dekat / 160));
  }

  return (
    <div onPointerMove={gambar} onPointerLeave={sembunyi} className={`relative isolate overflow-hidden ${className}`}>
      <svg
        ref={svgRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 size-full text-[#0277CF] transition-opacity duration-200 motion-reduce:hidden dark:text-[#7CC8FF]"
        style={{ opacity: 0 }}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      >
        <path strokeDasharray="9 7" />
        <path />
      </svg>
      {children}
    </div>
  );
}
