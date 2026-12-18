'use client';

import styles from './sorotan-kampus.module.css';

let mediaSorotan;

function ikutiPenunjuk(event) {
  if (event.pointerType === 'touch') return;
  mediaSorotan ??= window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)');
  if (!mediaSorotan.matches) return;

  const kartu = event.currentTarget;
  const { left, top } = kartu.getBoundingClientRect();
  kartu.style.setProperty('--x', `${event.clientX - left}px`);
  kartu.style.setProperty('--y', `${event.clientY - top}px`);
}

export default function KartuSorotanKampus({ children }) {
  return (
    <li
      onPointerMove={ikutiPenunjuk}
      className={`${styles.kartu} rounded-[10px] border border-(--garis-kartu) bg-white p-5 [--garis-kartu:#D5DEE9] dark:bg-[#0F2647] dark:[--garis-kartu:#1E3A63]`}
    >
      {children}
    </li>
  );
}
