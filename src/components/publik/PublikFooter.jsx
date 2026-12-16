'use client';

import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import FooterPanel from './FooterPanel';

export default function PublikFooter() {
  const [showUp, setShowUp] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowUp(window.scrollY > 320);
    };
    const id = window.requestAnimationFrame(onScroll);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(id);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  function scrollToTop() {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  }

  return (
    <>
      <footer className="bg-white transition-colors dark:bg-[#0B192E]">
        <FooterPanel />
      </footer>

      {/* Floating Up Button saat scroll ke bawah */}
      <button
        type="button"
        data-testid="floating-back-to-top"
        onClick={scrollToTop}
        aria-label="Kembali ke atas halaman"
        className={`fixed right-5 bottom-6 z-40 inline-flex size-11 cursor-pointer items-center justify-center rounded-full bg-[#0277CF] text-white shadow-[0_10px_24px_rgba(2,119,207,0.32)] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-1 hover:bg-[#0266B0] active:scale-[0.95] motion-reduce:transition-none dark:bg-[#028DEE] dark:hover:bg-[#0277CF] ${
          showUp
            ? 'pointer-events-auto translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-4 opacity-0'
        }`}
      >
        <ArrowUp className="size-5" aria-hidden />
      </button>
    </>
  );
}
