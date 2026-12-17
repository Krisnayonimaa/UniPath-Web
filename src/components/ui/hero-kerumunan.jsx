'use client';

import { useState, useSyncExternalStore } from 'react';
import HeroStudent from './HeroStudent';
import { HERO_STUDENTS } from './hero-student-assets';
import { getHeroPage } from '@/lib/hero-roster';
import './hero-kerumunan.css';

const ORDER = [18, 6, 15, 14, 4, 17, 1, 2, 3, 5, 7, 8, 9, 10, 11, 12, 13, 16, 19, 20];
const STUDENTS = ORDER.map(number => HERO_STUDENTS.find(student => student.number === number));
const subscribe = callback => {
  const media = matchMedia('(min-width: 640px)');
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
};
const getCount = () => matchMedia('(min-width: 640px)').matches ? 6 : 3;
const getServerCount = () => 6;

/** Satu baris siswa unik: pergantian hanya setelah pengguna menekan tombol. */
export default function HeroKerumunan({ className = '' }) {
  const count = useSyncExternalStore(subscribe, getCount, getServerCount);
  const [page, setPage] = useState(0);
  const current = getHeroPage(STUDENTS, page, count);
  return (
    <div className={`hero-roster ${className}`} role="group" aria-label="Ilustrasi pelajar Indonesia kelas XII">
      <div className="hero-roster-controls">
        <span className="hero-roster-caption">Beragam langkah, satu tujuan.</span>
        <div className="hero-roster-buttons">
          <button type="button" aria-label="Ilustrasi sebelumnya" disabled={current.page === 0} onClick={() => setPage(current.page - 1)}>←</button>
          <button type="button" aria-label="Ilustrasi berikutnya" disabled={current.page === current.pages - 1} onClick={() => setPage(current.page + 1)}>→</button>
        </div>
      </div>
      <span className="sr-only" aria-live="polite">Kelompok ilustrasi {current.page + 1} dari {current.pages}</span>
      <div className="hero-character-row">
        {current.items.map((student, index) => <div key={student.id} className="hero-character-slot"><HeroStudent student={student} index={index} /></div>)}
      </div>
    </div>
  );
}
