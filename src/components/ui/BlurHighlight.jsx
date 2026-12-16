'use client';

/*
 * Kalimat yang muncul kata demi kata dari kabur (blur), lalu frasa penting disorot dengan
 * penanda emas. Gagasan mengikuti "Blur Highlight" (React Bits), ditulis ulang tanpa
 * pustaka tambahan. `segments`: [{ t: 'teks', hl?: true }]; spasi ditulis apa adanya di `t`.
 * Gaya ada di globals.css (.bh-kata, .bh-sorot); gerak dimatikan bila gerak dikurangi.
 */
import { Fragment, useEffect, useRef, useState } from 'react';

const JEDA_KATA = 40;

export default function BlurHighlight({ segments, className }) {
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
      { threshold: 0.6 }
    );
    pengamat.observe(el);
    return () => pengamat.disconnect();
  }, []);

  const potongan = segments.map((s) => ({ ...s, token: s.t.match(/\S+|\s+/g) ?? [] }));
  const jumlahKata = potongan.reduce((n, s) => n + s.token.filter((k) => k.trim()).length, 0);
  let urutan = 0;

  return (
    <p ref={ref} data-tampil={tampil ? '' : undefined} className={className}>
      {potongan.map((s, i) => {
        const isi = s.token.map((k, j) =>
          k.trim() ? (
            <span key={j} className="bh-kata" style={{ transitionDelay: `${urutan++ * JEDA_KATA}ms` }}>
              {k}
            </span>
          ) : (
            <Fragment key={j}>{k}</Fragment>
          )
        );
        return s.hl ? (
          <mark key={i} className="bh-sorot" style={{ transitionDelay: `${jumlahKata * JEDA_KATA + 150}ms` }}>
            {isi}
          </mark>
        ) : (
          <Fragment key={i}>{isi}</Fragment>
        );
      })}
    </p>
  );
}
