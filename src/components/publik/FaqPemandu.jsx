/*
 * FAQ beranda: daftar pertanyaan di tengah dengan ajakan bertanya di bawahnya.
 * Susunan mengikuti referensi 21st.dev/@ln-dev7/components/faqs-01, ditulis ulang dengan
 * palet dan isi UniPath. Memakai <details> bawaan browser agar tidak perlu JavaScript.
 */
import Link from 'next/link';
import { ArrowRight, ChevronDown, MessageCircleHeart, Sparkles } from 'lucide-react';

export default function FaqPemandu({ items }) {
  return (
    <div className="mx-auto max-w-[720px]">
      <div className="text-center">
        <p className="inline-flex items-center gap-1.5 rounded-full border border-[#D5DEE9] bg-white px-3 py-1 text-[12.5px] font-semibold text-[#4A5A6B] dark:border-[#1E3A63] dark:bg-[#0F2647] dark:text-[#C9D8EA]">
          <Sparkles className="size-3.5 text-[#D2A24E]" aria-hidden />
          FAQ
        </p>
        <h2 className="mt-4 font-heading text-[30px] leading-[1.15] text-balance text-[#123B70] md:text-[40px] dark:text-[#F7FAFD]">
          Yang sering ditanyakan
        </h2>
        <p className="mx-auto mt-3 max-w-[460px] text-[15px] leading-[23px] text-pretty text-[#4A5A6B] dark:text-[#C9D8EA]">
          Jawaban singkat sebelum kamu mulai menghitung peluang dan menyusun Rencana A dan B.
        </p>
      </div>

      <div className="mt-10">
        {items.map((it, i) => (
          <details
            key={it.q}
            name="faq-beranda"
            open={i === 0}
            className="group border-b border-[#D5DEE9] dark:border-[#1E3A63]"
          >
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-sm py-3.5 text-[15.5px] leading-[23px] font-semibold text-[#123B70] transition-colors hover:text-[#0277CF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#028DEE] dark:text-[#F7FAFD] dark:hover:text-[#7CC8FF] [&::-webkit-details-marker]:hidden">
              {it.q}
              <ChevronDown
                className="size-4 shrink-0 text-[#4A5A6B] transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none dark:text-[#C9D8EA]"
                aria-hidden
              />
            </summary>
            <p className="max-w-[640px] pb-5 text-[15px] leading-[24px] text-[#4A5A6B] dark:text-[#C9D8EA]">{it.a}</p>
          </details>
        ))}
      </div>

      <div className="mt-8 flex flex-col gap-4 rounded-[14px] border border-[#D5DEE9] bg-[#F7FAFD] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5 dark:border-[#1E3A63] dark:bg-[#0F2647]">
        <div className="flex items-center gap-3.5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#123B70] text-white dark:bg-[#0277CF]">
            <MessageCircleHeart className="size-5" aria-hidden />
          </span>
          <div>
            <h3 className="text-[15.5px] font-semibold text-[#123B70] dark:text-[#F7FAFD]">Masih ada pertanyaan?</h3>
            <p className="text-[13.5px] leading-[20px] text-[#4A5A6B] dark:text-[#C9D8EA]">
              Tanyakan ke Bot Konsul setelah masuk akun.
            </p>
          </div>
        </div>
        <Link
          href="/masuk?next=/konsul"
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-[8px] bg-[#0277CF] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#0266B0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#028DEE]"
        >
          Tanya Bot Konsul
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </div>
  );
}
