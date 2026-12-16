'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  BookOpen,
  Compass,
  Minus,
  Plus,
  Search,
  Shield,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const FAQ_KATEGORI = [
  { id: 'umum', label: 'Tentang UniPath', Icon: BookOpen },
  { id: 'jalur', label: 'Jalur & Peluang', Icon: Compass },
  { id: 'fitur', label: 'Fitur & Simulasi', Icon: Sparkles },
  { id: 'akun', label: 'Akun & Keamanan', Icon: Shield },
];

const KATEGORI_IKON = {
  umum: BookOpen,
  jalur: Compass,
  fitur: Sparkles,
  akun: Shield,
};

/**
 * ScrollFAQAccordion bergaya chat-bubble dengan scroll-reactive auto-open,
 * filter pencarian + 4 kartu kategori, serta klik langsung single-open.
 */
export function ScrollFAQAccordion({
  items = [],
  className = '',
  questionClassName = '',
  answerClassName = '',
}) {
  const [kategoriAktif, setKategoriAktif] = useState(null);
  const [kataKunci, setKataKunci] = useState('');
  const [openKey, setOpenKey] = useState(items[0]?.q ?? null);

  const listRef = useRef(null);
  const itemRefs = useRef(new Map());
  const manualLockRef = useRef(false);

  const query = kataKunci.trim().toLowerCase();
  const filtered = useMemo(() => {
    return items.filter((item) => {
      const cocokKategori = !kategoriAktif || item.kategori === kategoriAktif;
      const cocokCari =
        !query ||
        item.q.toLowerCase().includes(query) ||
        item.a.toLowerCase().includes(query);
      return cocokKategori && cocokCari;
    });
  }, [items, kategoriAktif, query]);

  useEffect(() => {
    if (query || filtered.length === 0) return undefined;
    if (typeof window === 'undefined') return undefined;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return undefined;

    let rafId = 0;

    const pickByViewport = () => {
      rafId = 0;
      if (manualLockRef.current || !listRef.current) return;

      const listRect = listRef.current.getBoundingClientRect();
      if (listRect.bottom < 120 || listRect.top > window.innerHeight - 120) {
        return;
      }

      const targetY = window.innerHeight * 0.44;
      let bestKey = null;
      let bestDistance = Number.POSITIVE_INFINITY;

      for (const item of filtered) {
        const node = itemRefs.current.get(item.q);
        if (!node) continue;
        const rect = node.getBoundingClientRect();
        if (rect.bottom < 60 || rect.top > window.innerHeight - 60) continue;
        const centerY = rect.top + Math.min(rect.height, 96) * 0.5;
        const distance = Math.abs(centerY - targetY);
        if (distance < bestDistance) {
          bestDistance = distance;
          bestKey = item.q;
        }
      }

      if (bestKey) {
        setOpenKey((prev) => (prev === bestKey ? prev : bestKey));
      }
    };

    const onScroll = () => {
      if (manualLockRef.current || rafId) return;
      rafId = window.requestAnimationFrame(pickByViewport);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, [filtered, query]);

  function pilihKategori(id) {
    const next = kategoriAktif === id ? null : id;
    setKategoriAktif(next);
    manualLockRef.current = false;
    const firstMatch = items.find(
      (item) =>
        (!next || item.kategori === next) &&
        (!query ||
          item.q.toLowerCase().includes(query) ||
          item.a.toLowerCase().includes(query))
    );
    setOpenKey(firstMatch?.q ?? null);
  }

  function handleToggle(key) {
    setOpenKey((prev) => {
      const closing = prev === key;
      manualLockRef.current = !closing;
      return closing ? null : key;
    });
  }

  return (
    <div className={cn('mx-auto w-full max-w-[820px] space-y-6', className)}>
      <div className="space-y-3 text-center">
        <span className="inline-flex rounded-full border border-[#D5DEE9] bg-[#E8F4FF] px-3 py-1 text-[11px] font-bold tracking-wider text-[#0266B0] uppercase dark:border-[#1E3A63] dark:bg-[#123B70] dark:text-[#7CC8FF]">
          FAQ
        </span>
        <h2 className="font-heading text-[30px] leading-tight text-[#123B70] dark:text-[#F7FAFD] md:text-[36px]">
          Pertanyaan yang Sering Diajukan
        </h2>
        <p className="mx-auto max-w-[520px] text-[13.5px] leading-[20px] text-[#4A5A6B] dark:text-[#C9D8EA]">
          Gulir atau klik pertanyaan soal SNBP, SNBT, Mandiri, simulasi nilai, sampai keamanan data di UniPath.
        </p>
        <div className="pt-1">
          <Link
            href="/masuk?next=/konsul"
            className="inline-flex items-center justify-center rounded-full border border-[#D5DEE9] bg-white px-5 py-2 font-sans text-[13px] font-semibold text-[#123B70] transition-all hover:border-[#0277CF] hover:text-[#0277CF] active:scale-[0.98] dark:border-[#1E3A63] dark:bg-[#0F2647] dark:text-[#F7FAFD] dark:hover:border-[#028DEE]"
          >
            Tanya Bot Konsul
          </Link>
        </div>
      </div>

      {/* Kolom pencarian */}
      <div className="relative">
        <Search
          className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-[#6B6B6B] dark:text-[#9BB5D6]"
          aria-hidden
        />
        <input
          type="search"
          value={kataKunci}
          onChange={(e) => {
            setKataKunci(e.target.value);
            manualLockRef.current = false;
          }}
          placeholder="Cari pertanyaan (misal: nilai TKA, SNBP, UTBK, hapus akun)..."
          aria-label="Cari pertanyaan FAQ"
          className="h-11 w-full rounded-full border border-[#D5DEE9] bg-white pr-4 pl-11 text-[13.5px] text-[#123B70] placeholder:text-[#6B6B6B] focus:border-[#028DEE] focus:outline-none dark:border-[#1E3A63] dark:bg-[#0F2647] dark:text-[#F7FAFD] dark:placeholder:text-[#9BB5D6]"
        />
      </div>

      {/* 4 Kartu Filter Kategori */}
      <div className="grid gap-3 sm:grid-cols-2">
        {FAQ_KATEGORI.map(({ id, label, Icon }) => {
          const aktif = kategoriAktif === id;
          const jumlah = items.filter((it) => it.kategori === id).length;
          return (
            <button
              key={id}
              type="button"
              data-testid={`faq-cat-${id}`}
              aria-pressed={aktif}
              onClick={() => pilihKategori(id)}
              className={cn(
                'flex cursor-pointer items-center gap-3.5 rounded-[14px] border p-4 text-left transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.99] motion-reduce:transition-none',
                aktif
                  ? 'border-[#0277CF] bg-[#E8F4FF]/70 shadow-xs dark:border-[#028DEE] dark:bg-[#123B70]'
                  : 'border-[#D5DEE9] bg-white hover:border-[#028DEE] dark:border-[#1E3A63] dark:bg-[#0F2647] dark:hover:border-[#028DEE]'
              )}
            >
              <span
                className={cn(
                  'grid size-10 shrink-0 place-items-center rounded-full transition-colors',
                  aktif
                    ? 'bg-[#0277CF] text-white dark:bg-[#028DEE]'
                    : 'bg-[#E8F4FF] text-[#0277CF] dark:bg-[#123B70] dark:text-[#7CC8FF]'
                )}
              >
                <Icon className="size-4" aria-hidden />
              </span>
              <span>
                <span className="block text-[14px] font-semibold text-[#123B70] dark:text-[#F7FAFD]">
                  {label}
                </span>
                <span className="block text-[12px] text-[#6B6B6B] dark:text-[#9BB5D6]">
                  {jumlah} pertanyaan {aktif ? '· Aktif' : ''}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {kategoriAktif && (
        <div className="flex items-center justify-between text-[12.5px] text-[#4A5A6B] dark:text-[#9BB5D6]">
          <span>Menampilkan {filtered.length} pertanyaan terpilih</span>
          <button
            type="button"
            data-testid="faq-show-all"
            onClick={() => {
              setKategoriAktif(null);
              manualLockRef.current = false;
              setOpenKey(items[0]?.q ?? null);
            }}
            className="cursor-pointer font-semibold text-[#0277CF] hover:underline dark:text-[#7CC8FF]"
          >
            Tampilkan semua
          </button>
        </div>
      )}

      {/* Daftar Chat-Bubble ScrollFAQAccordion (Single-Open) */}
      <div ref={listRef} className="space-y-4">
        {filtered.length === 0 ? (
          <p className="rounded-[14px] border border-[#D5DEE9] bg-white px-5 py-6 text-center text-[13.5px] text-[#6B6B6B] dark:border-[#1E3A63] dark:bg-[#0F2647] dark:text-[#9BB5D6]">
            Belum ada pertanyaan yang cocok. Coba kata kunci lain atau tanyakan ke Bot Konsul.
          </p>
        ) : (
          filtered.map((item, idx) => {
            const terbuka = openKey === item.q;
            const panelId = `faq-panel-${idx}`;
            const buttonId = `faq-trigger-${idx}`;
            const KatIcon = KATEGORI_IKON[item.kategori] || BookOpen;

            return (
              <div
                key={item.q}
                ref={(el) => {
                  if (el) itemRefs.current.set(item.q, el);
                  else itemRefs.current.delete(item.q);
                }}
                className="space-y-2.5"
              >
                {/* Gelembung Pertanyaan (Kiri) + Ikon Plus/Minus */}
                <button
                  id={buttonId}
                  type="button"
                  data-testid={`faq-item-${idx}`}
                  aria-expanded={terbuka}
                  aria-controls={panelId}
                  onClick={() => handleToggle(item.q)}
                  className="group flex w-full cursor-pointer items-center justify-start gap-3 text-left"
                >
                  <span
                    className={cn(
                      'inline-flex max-w-[calc(100%-36px)] items-center gap-3 rounded-2xl rounded-bl-sm border px-4 py-3 text-[14.5px] leading-[21px] font-semibold transition-all duration-200',
                      terbuka
                        ? 'border-[#0277CF]/40 bg-[#E8F4FF] text-[#123B70] shadow-[0_6px_18px_rgba(2,119,207,0.10)] dark:border-[#028DEE]/50 dark:bg-[#123B70] dark:text-[#F7FAFD]'
                        : 'border-[#D5DEE9] bg-white text-[#123B70] hover:border-[#028DEE] hover:bg-[#F7FAFD] dark:border-[#1E3A63] dark:bg-[#0F2647] dark:text-[#F7FAFD] dark:hover:border-[#028DEE]',
                      questionClassName
                    )}
                  >
                    <span
                      className={cn(
                        'grid size-7 shrink-0 place-items-center rounded-full transition-colors',
                        terbuka
                          ? 'bg-[#0277CF] text-white dark:bg-[#028DEE]'
                          : 'bg-[#EDF0F3] text-[#4A5A6B] group-hover:bg-[#E8F4FF] group-hover:text-[#0277CF] dark:bg-[#1E3A63] dark:text-[#9BB5D6]'
                      )}
                    >
                      <KatIcon className="size-3.5" aria-hidden />
                    </span>
                    <span>{item.q}</span>
                  </span>

                  <span
                    aria-hidden
                    className={cn(
                      'grid size-7 shrink-0 place-items-center rounded-full border transition-colors',
                      terbuka
                        ? 'border-[#0277CF] bg-[#0277CF] text-white dark:border-[#028DEE] dark:bg-[#028DEE]'
                        : 'border-[#D5DEE9] bg-white text-[#4A5A6B] group-hover:border-[#028DEE] group-hover:text-[#0277CF] dark:border-[#1E3A63] dark:bg-[#0F2647] dark:text-[#9BB5D6]'
                    )}
                  >
                    {terbuka ? (
                      <Minus className="size-3.5" />
                    ) : (
                      <Plus className="size-3.5" />
                    )}
                  </span>
                </button>

                {/* Gelembung Jawaban (Kanan) + Avatar Mini Pathy */}
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className={cn(
                    'grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                    terbuka ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  )}
                >
                  <div className="overflow-hidden">
                    <div className="flex items-end justify-end gap-2.5 pt-1 pl-6 sm:pl-14">
                      <div
                        className={cn(
                          'max-w-[560px] rounded-2xl rounded-br-sm bg-[#0277CF] px-4 py-3 text-left text-[13.5px] leading-[21px] text-white shadow-[0_10px_24px_rgba(2,119,207,0.18)] dark:bg-[#0266B0]',
                          answerClassName
                        )}
                      >
                        {item.a}
                      </div>
                      <span className="grid size-8 shrink-0 place-items-center rounded-full border border-[#D5DEE9] bg-white shadow-xs dark:border-[#1E3A63] dark:bg-[#0F2647]">
                        <Image
                          src="/images/maskot-burung.svg"
                          alt="Pathy"
                          width={22}
                          height={22}
                        />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default ScrollFAQAccordion;
