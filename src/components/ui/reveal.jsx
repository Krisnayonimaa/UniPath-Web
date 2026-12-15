import Image from 'next/image';
import { cn } from '@/lib/utils';

// Komponen presentasi murni CSS: sengaja TANPA 'use client' agar dirender sebagai
// Server Component. Sebelumnya komponen ini ikut hidrasi React di browser, padahal
// tidak punya state maupun event handler, sehingga menambah long task dan TBT.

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
          {idx < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </Tag>
  );
}

export function Reveal({
  children,
  className,
  delay = 0,
  duration = 350,
  y = 14,
}) {
  const tunda = Math.min(delay, 150);
  const durasi = Math.min(duration, 350);

  return (
    <div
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
