'use client';

import { useRef, useState } from 'react';

const PANJANG = 6;

// Enam kotak angka; nilai gabungan dikirim lewat input tersembunyi bernama "kode".
export default function KodeOtp() {
  const [digit, setDigit] = useState(Array(PANJANG).fill(''));
  const refs = useRef([]);

  function isi(i, nilai) {
    const bersih = nilai.replace(/\D/g, '');
    const next = [...digit];
    if (bersih.length <= 1) {
      next[i] = bersih;
      setDigit(next);
      if (bersih && i < PANJANG - 1) refs.current[i + 1]?.focus();
      return;
    }
    // tempel banyak digit sekaligus
    bersih.slice(0, PANJANG - i).split('').forEach((d, k) => {
      next[i + k] = d;
    });
    setDigit(next);
    refs.current[Math.min(i + bersih.length, PANJANG - 1)]?.focus();
  }

  function tekan(i, e) {
    if (e.key === 'Backspace' && !digit[i] && i > 0) refs.current[i - 1]?.focus();
  }

  return (
    <div>
      <div className="flex justify-center gap-2" role="group" aria-label="Kode verifikasi 6 digit">
        {digit.map((d, i) => (
          <input
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            value={d}
            onChange={(e) => isi(i, e.target.value)}
            onKeyDown={(e) => tekan(i, e)}
            inputMode="numeric"
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
            aria-label={`Digit ${i + 1}`}
            className="h-14 w-12 rounded-[10px] border border-[#D5DEE9] bg-white text-center font-heading text-[22px] text-[#123B70] focus:border-[#0277CF] focus:ring-2 focus:ring-[#0277CF]/30 focus:outline-none"
          />
        ))}
      </div>
      <input type="hidden" name="kode" value={digit.join('')} />
    </div>
  );
}
