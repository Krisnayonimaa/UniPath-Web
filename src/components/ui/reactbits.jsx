'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { BookOpen, ChevronDown, Compass, Search, Shield, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

export function BlurText({
  text = '',
  className,
  delay = 0,
  stepMs = 45,
  as: Tag = 'span',
}) {
  const words = String(text).split(' ');

  return (
    <Tag className={cn('inline', className)}>
      <style>{`
        @keyframes rbBlurIn {
          from {
            opacity: 0;
            filter: blur(8px);
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            filter: blur(0px);
            transform: translateY(0px);
          }
        }
        .rb-blur-word {
          display: inline-block;
          animation: rbBlurIn 520ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        @media (prefers-reduced-motion: reduce) {
          .rb-blur-word {
            animation: none !important;
          }
        }
      `}</style>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="rb-blur-word"
          style={{ animationDelay: `${delay + idx * stepMs}ms` }}
        >
          {word}
          {idx < words.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </Tag>
  );
}

export function FadeContent({
  children,
  className,
  delay = 0,
  duration = 500,
  y = 14,
  eager = false,
}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  // Batasi penundaan agar konten di atas lipatan cepat selesai digambar (LCP/Speed Index).
  const tunda = Math.min(delay, 150);
  const durasi = Math.min(duration, 350);

  useEffect(() => {
    const el = ref.current;
    if (!el || eager) return undefined;

    if (
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ||
        typeof IntersectionObserver === 'undefined')
    ) {
      const id = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.08 }
    );
    observer.observe(el);

    const safety = setTimeout(() => setVisible(true), 1400 + tunda);

    return () => {
      observer.disconnect();
      clearTimeout(safety);
    };
  }, [tunda, eager]);

  // Mode `eager` untuk konten di atas lipatan: reveal memakai animasi CSS murni sejak
  // HTML diterima, bukan menunggu IntersectionObserver setelah hidrasi React. Pola lama
  // membuat hero opacity 0 sampai JS selesai, yang menunda LCP sampai ±2 detik.
  if (eager) {
    return (
      <div
        ref={ref}
        className={cn('motion-reduce:animate-none', className)}
        style={{
          animation: `rbFadeUp ${durasi}ms cubic-bezier(0.22, 1, 0.36, 1) both`,
          animationDelay: `${tunda}ms`,
        }}
      >
        <style>{`
          @keyframes rbFadeUp {
            from { opacity: 0; transform: translate3d(0, ${y}px, 0); }
            to { opacity: 1; transform: translate3d(0, 0, 0); }
          }
        `}</style>
        {children}
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className={cn('motion-reduce:transform-none motion-reduce:opacity-100', className)}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translate3d(0, 0, 0)' : `translate3d(0, ${y}px, 0)`,
        transitionProperty: 'opacity, transform',
        transitionDuration: `${durasi}ms`,
        transitionDelay: `${tunda}ms`,
        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {children}
    </div>
  );
}

export function CountUp({
  to,
  from = 0,
  suffix = '',
  duration = 1100,
  delay = 0,
  className,
}) {
  const ref = useRef(null);
  const hasPlayedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    // Tulis angka langsung ke DOM, bukan setState per frame. Pola lama memicu re-render
    // React pada setiap frame animasi, yang menambah beban main thread.
    const tulis = (nilai) => {
      el.textContent = `${nilai}${suffix}`;
    };

    if (
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ||
        typeof IntersectionObserver === 'undefined')
    ) {
      const id = requestAnimationFrame(() => tulis(to));
      return () => cancelAnimationFrame(id);
    }

    let rafId = 0;
    let delayTimer = 0;

    const startAnim = () => {
      if (hasPlayedRef.current) return;
      hasPlayedRef.current = true;
      delayTimer = window.setTimeout(() => {
        const startTime = performance.now();
        const tick = (now) => {
          const progress = Math.min(1, (now - startTime) / duration);
          const eased = 1 - Math.pow(1 - progress, 2);
          tulis(progress >= 1 ? to : Math.floor(from + (to - from) * eased));
          if (progress < 1) {
            rafId = requestAnimationFrame(tick);
          }
        };
        rafId = requestAnimationFrame(tick);
      }, delay);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            startAnim();
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);

    const safety = window.setTimeout(() => {
      if (!hasPlayedRef.current) startAnim();
    }, 1200 + delay);

    return () => {
      observer.disconnect();
      if (delayTimer) clearTimeout(delayTimer);
      if (rafId) cancelAnimationFrame(rafId);
      clearTimeout(safety);
    };
  }, [to, from, suffix, duration, delay]);

  return (
    <span ref={ref} className={className}>
      {from}
      {suffix}
    </span>
  );
}

export function SpotlightCard({
  children,
  className,
  spotlightColor = 'rgba(2, 141, 238, 0.12)',
}) {
  const ref = useRef(null);
  const spotRef = useRef(null);
  const rafRef = useRef(0);

  // Sorotan digambar lewat style langsung + throttle rAF, bukan setState pada setiap
  // mousemove. Menghilangkan re-render beruntun saat pointer bergerak di atas kartu.
  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  function handleMove(e) {
    const rect = ref.current?.getBoundingClientRect();
    const spot = spotRef.current;
    if (!rect || !spot) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (rafRef.current) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      spot.style.background = `radial-gradient(320px circle at ${x}px ${y}px, ${spotlightColor}, transparent 75%)`;
      spot.style.opacity = '1';
    });
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={() => {
        if (spotRef.current) spotRef.current.style.opacity = '0';
      }}
      className={cn('relative overflow-hidden', className)}
    >
      <div
        ref={spotRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
        style={{
          background: `radial-gradient(320px circle at 50% 50%, ${spotlightColor}, transparent 75%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

export function LogoLoop({ items = [], className }) {
  return (
    <div className={cn('relative overflow-hidden py-1', className)}>
      <style>{`
        @keyframes rbLogoLoop {
          from {
            transform: translateX(0);
          }
          to {
            transform: translateX(-50%);
          }
        }
        .rb-logo-track {
          display: flex;
          width: max-content;
          animation: rbLogoLoop 30s linear infinite;
        }
        .rb-logo-track:hover {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          .rb-logo-track {
            animation: none !important;
            width: 100%;
            flex-wrap: wrap;
            justify-content: center;
          }
          .rb-logo-dup {
            display: none;
          }
        }
      `}</style>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-14 bg-gradient-to-r from-[#F7FAFD] to-transparent dark:from-[#0B192E]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-14 bg-gradient-to-l from-[#F7FAFD] to-transparent dark:from-[#0B192E]"
      />
      <div className="rb-logo-track gap-8">
        {[0, 1].map((dup) => (
          <div
            key={dup}
            aria-hidden={dup === 1 || undefined}
            className={cn('flex shrink-0 items-center gap-8', dup === 1 && 'rb-logo-dup')}
          >
            {items.map((item) => (
              <a
                key={`${dup}-${item.nama}`}
                href={item.href}
                target="_blank"
                rel="noreferrer"
                tabIndex={dup === 1 ? -1 : undefined}
                className="group inline-flex items-center gap-3 px-2 py-2 opacity-80 grayscale-[25%] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-0.5 hover:opacity-100 hover:grayscale-0 motion-reduce:transition-none"
              >
                <Image
                  src={item.logo}
                  alt={item.nama}
                  width={120}
                  height={36}
                  sizes="118px"
                  className="h-9 w-auto max-w-[118px] shrink-0 object-contain transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
                />
                <span className="text-left">
                  <span className="block text-[13.5px] leading-tight font-semibold text-[#123B70] transition-colors group-hover:text-[#0277CF] dark:text-[#F7FAFD] dark:group-hover:text-[#028DEE]">
                    {item.nama}
                  </span>
                  <span className="block text-[11.5px] leading-tight text-[#6B6B6B] dark:text-[#9BB5D6]">
                    {item.host}
                  </span>
                </span>
              </a>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function FaqAccordion({ items = [], className }) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div
      className={cn(
        'divide-y divide-[#EDF0F3] rounded-[16px] border border-[#D5DEE9] bg-white dark:divide-[#1E3A63] dark:border-[#1E3A63] dark:bg-[#0F2647]',
        className
      )}
    >
      {items.map(([q, a], idx) => {
        const terbuka = openIndex === idx;
        const panelId = `faq-panel-${idx}`;
        const buttonId = `faq-trigger-${idx}`;
        return (
          <div key={q} className="px-5 py-4">
            <button
              id={buttonId}
              type="button"
              aria-expanded={terbuka}
              aria-controls={panelId}
              onClick={() => setOpenIndex((prev) => (prev === idx ? -1 : idx))}
              className="flex w-full cursor-pointer items-center justify-between gap-4 text-left"
            >
              <span
                className={cn(
                  'text-[15px] leading-[22px] font-semibold transition-colors',
                  terbuka
                    ? 'text-[#0277CF] dark:text-[#028DEE]'
                    : 'text-[#123B70] hover:text-[#0277CF] dark:text-[#F7FAFD] dark:hover:text-[#028DEE]'
                )}
              >
                {q}
              </span>
              <ChevronDown
                aria-hidden
                className={cn(
                  'size-4 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none',
                  terbuka ? 'rotate-180 text-[#0277CF] dark:text-[#028DEE]' : 'text-[#6B6B6B] dark:text-[#9BB5D6]'
                )}
              />
            </button>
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
                <p className="pt-2.5 text-[13.5px] leading-[21px] text-[#4A5A6B] dark:text-[#C9D8EA]">
                  {a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

const FAQ_KATEGORI = [
  { id: 'umum', label: 'Tentang UniPath', Icon: BookOpen },
  { id: 'jalur', label: 'Jalur & Peluang', Icon: Compass },
  { id: 'fitur', label: 'Fitur & Simulasi', Icon: Sparkles },
  { id: 'akun', label: 'Akun & Keamanan', Icon: Shield },
];

export function FaqFilterSection({ items = [], className }) {
  const [kategoriAktif, setKategoriAktif] = useState(null);
  const [kataKunci, setKataKunci] = useState('');
  const [openKey, setOpenKey] = useState(items[0]?.q ?? null);

  const query = kataKunci.trim().toLowerCase();
  const filtered = items.filter((item) => {
    const cocokKategori = !kategoriAktif || item.kategori === kategoriAktif;
    const cocokCari =
      !query ||
      item.q.toLowerCase().includes(query) ||
      item.a.toLowerCase().includes(query);
    return cocokKategori && cocokCari;
  });

  function pilihKategori(id) {
    const next = kategoriAktif === id ? null : id;
    setKategoriAktif(next);
    const firstMatch = items.find(
      (item) =>
        (!next || item.kategori === next) &&
        (!query ||
          item.q.toLowerCase().includes(query) ||
          item.a.toLowerCase().includes(query))
    );
    setOpenKey(firstMatch?.q ?? null);
  }

  return (
    <div className={cn('mx-auto w-full max-w-[780px] space-y-6', className)}>
      <div className="space-y-3 text-center">
        <span className="inline-flex rounded-full border border-[#D5DEE9] bg-[#E8F4FF] px-3 py-1 text-[11px] font-bold tracking-wider text-[#0277CF] uppercase dark:border-[#1E3A63] dark:bg-[#123B70] dark:text-[#028DEE]">
          FAQ
        </span>
        <h2 className="font-heading text-[30px] leading-tight text-[#123B70] dark:text-[#F7FAFD] md:text-[36px]">
          Pertanyaan yang Sering Diajukan
        </h2>
        <p className="mx-auto max-w-[500px] text-[13.5px] leading-[20px] text-[#4A5A6B] dark:text-[#C9D8EA]">
          Temukan jawaban soal SNBP, SNBT, Mandiri, simulasi nilai, sampai keamanan data di UniPath.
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

      {/* Search bar ala Image #2 */}
      <div className="relative">
        <Search
          className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-[#6B6B6B] dark:text-[#9BB5D6]"
          aria-hidden
        />
        <input
          type="search"
          value={kataKunci}
          onChange={(e) => setKataKunci(e.target.value)}
          placeholder="Cari pertanyaan (misal: nilai TKA, SNBP, UTBK, hapus akun)..."
          aria-label="Cari pertanyaan FAQ"
          className="h-11 w-full rounded-full border border-[#D5DEE9] bg-white pr-4 pl-11 text-[13.5px] text-[#123B70] placeholder:text-[#6B6B6B] focus:border-[#028DEE] focus:outline-none dark:border-[#1E3A63] dark:bg-[#0F2647] dark:text-[#F7FAFD] dark:placeholder:text-[#9BB5D6]"
        />
      </div>

      {/* 4 Kartu Filter Kategori (2x2) ala Image #2 */}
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
                    : 'bg-[#E8F4FF] text-[#0277CF] dark:bg-[#123B70] dark:text-[#028DEE]'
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
            onClick={() => {
              setKategoriAktif(null);
              setOpenKey(items[0]?.q ?? null);
            }}
            className="cursor-pointer font-semibold text-[#0277CF] hover:underline dark:text-[#028DEE]"
          >
            Tampilkan semua
          </button>
        </div>
      )}

      {/* Daftar Accordion Single-Open */}
      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <p className="rounded-[12px] border border-[#D5DEE9] bg-white px-5 py-6 text-center text-[13.5px] text-[#6B6B6B] dark:border-[#1E3A63] dark:bg-[#0F2647] dark:text-[#9BB5D6]">
            Belum ada pertanyaan yang cocok. Coba kata kunci lain atau tanyakan ke Bot Konsul.
          </p>
        ) : (
          filtered.map((item, idx) => {
            const terbuka = openKey === item.q;
            const panelId = `faq-panel-${idx}`;
            const buttonId = `faq-trigger-${idx}`;
            return (
              <div
                key={item.q}
                className={cn(
                  'rounded-[12px] border bg-white px-5 py-4 transition-colors dark:bg-[#0F2647]',
                  terbuka
                    ? 'border-[#028DEE] dark:border-[#028DEE]'
                    : 'border-[#D5DEE9] dark:border-[#1E3A63]'
                )}
              >
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={terbuka}
                  aria-controls={panelId}
                  onClick={() => setOpenKey((prev) => (prev === item.q ? null : item.q))}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 text-left"
                >
                  <span
                    className={cn(
                      'text-[14.5px] leading-[21px] font-semibold transition-colors',
                      terbuka
                        ? 'text-[#0277CF] dark:text-[#028DEE]'
                        : 'text-[#123B70] hover:text-[#0277CF] dark:text-[#F7FAFD] dark:hover:text-[#028DEE]'
                    )}
                  >
                    {item.q}
                  </span>
                  <ChevronDown
                    aria-hidden
                    className={cn(
                      'size-4 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none',
                      terbuka ? 'rotate-180 text-[#0277CF] dark:text-[#028DEE]' : 'text-[#6B6B6B] dark:text-[#9BB5D6]'
                    )}
                  />
                </button>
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
                    <p className="pt-2.5 text-[13.5px] leading-[21px] text-[#4A5A6B] dark:text-[#C9D8EA]">
                      {item.a}
                    </p>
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
