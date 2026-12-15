'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronDown } from 'lucide-react';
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
}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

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

    const safety = setTimeout(() => setVisible(true), 1400 + delay);

    return () => {
      observer.disconnect();
      clearTimeout(safety);
    };
  }, [delay]);

  return (
    <div
      ref={ref}
      className={cn('motion-reduce:transform-none motion-reduce:opacity-100', className)}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translate3d(0, 0, 0)' : `translate3d(0, ${y}px, 0)`,
        transitionProperty: 'opacity, transform',
        transitionDuration: `${duration}ms`,
        transitionDelay: `${delay}ms`,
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
  duration = 900,
  className,
}) {
  const ref = useRef(null);
  const [val, setVal] = useState(to);
  const hasPlayedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    if (
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ||
        typeof IntersectionObserver === 'undefined')
    ) {
      return undefined;
    }

    let rafId = 0;

    const startAnim = () => {
      if (hasPlayedRef.current) return;
      hasPlayedRef.current = true;
      const startTime = performance.now();
      const tick = (now) => {
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const nextVal = Math.round(from + (to - from) * eased);
        setVal(nextVal);
        if (progress < 1) {
          rafId = requestAnimationFrame(tick);
        }
      };
      rafId = requestAnimationFrame(tick);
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
      { threshold: 0.2 }
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [to, from, duration]);

  return (
    <span ref={ref} className={className}>
      {val}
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
  const [pos, setPos] = useState({ x: 0, y: 0, active: false });

  function handleMove(e) {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    setPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={() => setPos((p) => ({ ...p, active: false }))}
      className={cn('relative overflow-hidden', className)}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: pos.active ? 1 : 0,
          background: `radial-gradient(320px circle at ${pos.x}px ${pos.y}px, ${spotlightColor}, transparent 75%)`,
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
                  unoptimized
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
