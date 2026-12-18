'use client';

import { useRef, useState } from 'react';
import { Slider } from '@/components/ui/slider';

const ASPEK = [
  { label: 'Kejelasan arah', acuan: 2 },
  { label: 'Tekanan pilihan', acuan: 4, rendahLebihBaik: true },
  { label: 'Kesiapan', acuan: 2 },
];
const NILAI_AWAL = [4, 2, 4];
const FOKUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0266B0] dark:focus-visible:outline-[#7CC8FF]';

export default function SimulasiRefleksi() {
  const [mode, setMode] = useState('Sesudah');
  const [nilai, setNilai] = useState(NILAI_AWAL);
  const tombolSesudah = useRef(null);
  const sebelum = mode === 'Sebelum';
  const aktif = nilai !== NILAI_AWAL;

  function ulangi() {
    setNilai(NILAI_AWAL);
    setMode('Sesudah');
    tombolSesudah.current?.focus();
  }

  return (
    <>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[12px]">
        <div
          role="group"
          aria-label="Waktu refleksi"
          className="inline-flex rounded-lg border border-[#D5DEE9] bg-[#F7FAFD] p-0.5 dark:border-[#6385AC] dark:bg-[#0B192E]"
        >
          {['Sebelum', 'Sesudah'].map((pilihan) => (
            <button
              key={pilihan}
              ref={pilihan === 'Sesudah' ? tombolSesudah : undefined}
              type="button"
              aria-pressed={mode === pilihan}
              onClick={() => setMode(pilihan)}
              className={`min-h-7 cursor-pointer rounded-md px-2.5 font-semibold text-[#4A5A6B] hover:underline aria-pressed:bg-[#0266B0] aria-pressed:text-white motion-safe:transition-colors dark:text-[#C9D8EA] dark:aria-pressed:bg-[#7CC8FF] dark:aria-pressed:text-[#0B192E] ${FOKUS}`}
            >
              {pilihan}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span role="status" className="w-28 rounded-full bg-[#E8F4FF] py-0.5 text-center font-medium text-[#0266B0] dark:bg-[#123B70] dark:text-[#C9D8EA]">
            {aktif ? 'Simulasi aktif' : 'Contoh tampilan'}
          </span>
          <button
            type="button"
            onClick={ulangi}
            className={`min-h-7 cursor-pointer rounded-sm font-semibold text-[#0266B0] underline underline-offset-2 dark:text-[#7CC8FF] ${FOKUS} ${aktif ? '' : 'invisible'}`}
          >
            Ulangi
          </button>
        </div>
      </div>

      <dl className="mt-3 space-y-2">
        {ASPEK.map(({ label, acuan, rendahLebihBaik }, index) => {
          const saatIni = sebelum ? acuan : nilai[index];
          const beda = saatIni - acuan;
          const membaik = rendahLebihBaik ? beda < 0 : beda > 0;
          const perbandingan = beda === 0 ? `Tetap di ${saatIni}` : `${beda > 0 ? 'Naik' : 'Turun'} dari ${acuan} ke ${saatIni}`;

          return (
            <div key={label} className="grid grid-cols-[1fr_auto] items-center gap-x-3 sm:grid-cols-[7.75rem_minmax(0,1fr)_7rem]">
              <dt className="text-[14px] font-medium text-[#123B70] dark:text-[#F7FAFD]">
                {label}
                {rendahLebihBaik && (
                  <span className="block text-[12px] font-normal text-[#4A5A6B] dark:text-[#C9D8EA]">Lebih rendah lebih baik</span>
                )}
              </dt>
              <dd className="text-right text-[13px] tabular-nums sm:order-last">
                <span className={membaik ? 'font-semibold text-[#0266B0] dark:text-[#7CC8FF]' : 'text-[#4A5A6B] dark:text-[#C9D8EA]'}>
                  {perbandingan}
                </span>
              </dd>
              <dd className="col-span-2 min-w-0 sm:col-span-1">
                <Slider
                  min={1}
                  max={5}
                  segmented
                  value={saatIni}
                  disabled={sebelum}
                  ariaLabel={label}
                  ariaValueText={`${saatIni} dari 5. ${perbandingan}${rendahLebihBaik ? '. Lebih rendah lebih baik' : ''}`}
                  onChange={(skor) => setNilai((lama) => lama.map((angka, i) => (i === index ? skor : angka)))}
                />
              </dd>
            </div>
          );
        })}
      </dl>
    </>
  );
}
