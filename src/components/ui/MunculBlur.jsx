'use client';

/*
 * Membungkus konten yang muncul dari kabur (blur) saat masuk layar, sekali saja.
 * Mengikuti AnimatedContainer di 21st.dev/@shaban/components/footer-section, ditulis ulang
 * tanpa pustaka animasi. Gerak dimatikan bila pengguna memilih gerak dikurangi.
 */
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

export default function MunculBlur({ children, className, delay = 0 }) {
  const ref = useRef(null);
  const [tampil, setTampil] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || typeof IntersectionObserver === 'undefined') {
      const id = requestAnimationFrame(() => setTampil(true));
      return () => cancelAnimationFrame(id);
    }
    const pengamat = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setTampil(true);
          pengamat.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    pengamat.observe(el);
    return () => pengamat.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={cn(
        'transition-[opacity,filter,translate] duration-[800ms] ease-out motion-reduce:transition-none [@media(scripting:none)]:opacity-100 [@media(scripting:none)]:blur-none [@media(scripting:none)]:translate-y-0',
        tampil ? 'translate-y-0 opacity-100 blur-none' : '-translate-y-2 opacity-0 blur-[4px]',
        className
      )}
    >
      {children}
    </div>
  );
}
