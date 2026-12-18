'use client';

import { useId, useRef, useState } from 'react';
import styles from './dialog-pembuka-cerita.module.css';

const CONTOH = [
  'Bu/Pak, boleh bantu aku memilih prodi? Aku masih bingung mulai dari mana.',
  'Aku takut salah pilih kampus. Boleh aku cerita dulu apa yang bikin aku ragu?',
  'Aku lagi mempertimbangkan dua kampus. Boleh kita bahas satu per satu?',
];
const AKSI = 'min-h-7 rounded-sm font-semibold text-[#0266B0] underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0266B0] dark:text-[#7CC8FF] dark:focus-visible:outline-[#7CC8FF]';

function diBackdrop(event) {
  if (event.target !== event.currentTarget) return false;
  const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
  return event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom;
}

export default function DialogPembukaCerita() {
  const id = useId();
  const dialog = useRef(null);
  const pemicu = useRef(null);
  const mulaiDiBackdrop = useRef(false);
  const permintaanSalin = useRef(0);
  const [hasilSalin, setHasilSalin] = useState(null);

  async function salin(index) {
    const permintaan = ++permintaanSalin.current;
    let berhasil;
    try {
      await navigator.clipboard.writeText(CONTOH[index]);
      berhasil = true;
    } catch {
      berhasil = false;
    }
    if (permintaan === permintaanSalin.current && dialog.current?.open) {
      setHasilSalin({ index, berhasil });
    }
  }

  function setelahTutup() {
    permintaanSalin.current++;
    pemicu.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <button
        ref={pemicu}
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          setHasilSalin(null);
          dialog.current.showModal();
        }}
        className={`mt-2 self-start cursor-pointer text-left text-[14px] ${AKSI}`}
      >
        Lihat contoh pembuka cerita
      </button>

      <dialog
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        onClose={setelahTutup}
        onPointerDown={(event) => { mulaiDiBackdrop.current = diBackdrop(event); }}
        onPointerUp={(event) => {
          if (mulaiDiBackdrop.current && diBackdrop(event)) dialog.current.close();
        }}
        className={`${styles.dialog} fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto overscroll-contain rounded-[10px] border border-[#9CCBF2] bg-white text-[#123B70] shadow-lg backdrop:bg-[#0B192E]/55 dark:border-[#6385AC] dark:bg-[#0F2647] dark:text-[#F7FAFD]`}
      >
        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <h2 id={id} className="font-heading text-xl leading-tight">Contoh pembuka cerita</h2>
            <button type="button" onClick={() => dialog.current.close()} className={`shrink-0 cursor-pointer text-sm ${AKSI}`}>
              Tutup
            </button>
          </div>
          <ol className="mt-3 grid gap-2 text-sm">
            {CONTOH.map((kalimat, index) => {
              const tersalin = hasilSalin?.index === index && hasilSalin.berhasil;
              const aksi = tersalin ? 'Tersalin' : 'Salin';
              return (
                <li key={kalimat} className="flex items-center gap-2 rounded-lg border border-[#D5DEE9] bg-[#F7FAFD] p-3 dark:border-[#1E3A63] dark:bg-[#0B192E]">
                  <p className="min-w-0 flex-1">{kalimat}</p>
                  <button
                    type="button"
                    onClick={() => salin(index)}
                    aria-label={`${aksi} contoh ${index + 1}`}
                    className={`w-16 shrink-0 cursor-pointer motion-safe:transition-colors ${AKSI} ${tersalin ? 'bg-[#E8F4FF] dark:bg-[#123B70]' : ''}`}
                  >
                    {aksi}
                  </button>
                </li>
              );
            })}
          </ol>
          <p role="status" className="min-h-6 pt-1 text-[13px] leading-5 text-[#4A5A6B] dark:text-[#C9D8EA]">
            {hasilSalin?.berhasil && <span className="sr-only">Contoh {hasilSalin.index + 1} tersalin.</span>}
            {hasilSalin && !hasilSalin.berhasil && 'Belum tersalin. Pilih teks untuk menyalinnya sendiri.'}
          </p>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px]">
            <a href="/check-in" className={`inline-flex items-center ${AKSI}`}>Masuk untuk Refleksi</a>
            <a href="/konsul" className={`inline-flex items-center ${AKSI}`}>Masuk untuk Bot Konsul</a>
          </div>
        </div>
      </dialog>
    </>
  );
}
