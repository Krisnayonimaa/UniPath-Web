/*
 * FAQ beranda: akordeon tanpa garis tepi (baris dipisah latar warna) dengan ikon plus/minus, isi dua kolom, dan tombol di pojok.
 * Susunan mengikuti komponen Accordion02 (21st.dev), ditulis ulang dengan palet dan isi UniPath.
 * Memakai <details> bawaan browser agar tidak perlu JavaScript.
 */
import Link from 'next/link';
import { ArrowRight, Minus, Plus } from 'lucide-react';

const TOPIK = {
  umum: {
    label: 'Tentang UniPath',
    terkait: 'Data prodi UNUD, Undiksha, dan PNB, sumber resmi, tahun data',
    aksi: { href: '/prodi', label: 'Lihat data prodi' },
  },
  jalur: {
    label: 'Jalur & peluang',
    terkait: 'SNBP, SNBT, Mandiri, empat label peluang, Rencana A dan B',
    aksi: { href: '/#peluang', label: 'Pahami tingkat peluang' },
  },
  fitur: {
    label: 'Fitur & simulasi',
    terkait: 'Simulasi What-If, Bot Konsul, roadmap berkas, check-in mingguan',
    aksi: { href: '/masuk?next=/konsul', label: 'Tanya Bot Konsul' },
  },
  akun: {
    label: 'Akun & keamanan',
    terkait: 'Data pribadi, tautan orang tua, persetujuan data',
    aksi: { href: '/privasi', label: 'Baca kebijakan privasi' },
  },
};

const IKON =
  'absolute inset-0 size-6 transition-[opacity,rotate] duration-300 motion-reduce:transition-none';

export default function FaqPemandu({ items }) {
  return (
    <div>
      <h2 className="text-center font-heading text-[30px] leading-[1.15] text-balance text-[#123B70] md:text-[40px] dark:text-[#F7FAFD]">
        Yang sering ditanyakan
      </h2>
      <p className="mx-auto mt-3 max-w-[460px] text-center text-[15px] leading-[23px] text-pretty text-[#4A5A6B] dark:text-[#C9D8EA]">
        Jawaban singkat sebelum kamu mulai menghitung peluang dan menyusun Rencana A dan B.
      </p>

      <div className="mt-10 flex flex-col gap-3">
        {items.map((it, i) => {
          const topik = TOPIK[it.kategori];
          const aksi = it.aksi ?? topik.aksi;
          return (
            <details
              key={it.q}
              name="faq-beranda"
              open={i === 0}
              className="faq-item group overflow-hidden rounded-[14px] bg-[#E8F4FF]/60 transition-colors open:bg-[#E8F4FF] dark:bg-[#0F2647] dark:open:bg-[#123B70]/60"
            >
              <summary className="flex min-h-16 cursor-pointer list-none items-center gap-4 px-4 py-4 text-[16px] leading-[24px] font-semibold text-[#123B70] transition-colors hover:text-[#0277CF] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#028DEE] md:px-6 md:text-[18px] md:leading-[26px] dark:text-[#F7FAFD] dark:hover:text-[#7CC8FF] [&::-webkit-details-marker]:hidden">
                <span className="relative size-6 shrink-0 text-[#0277CF] dark:text-[#7CC8FF]" aria-hidden>
                  <Plus className={`${IKON} group-open:rotate-180 group-open:opacity-0`} />
                  <Minus className={`${IKON} opacity-0 group-open:rotate-180 group-open:opacity-100`} />
                </span>
                {it.q}
              </summary>

              <div className="grid gap-6 pt-1 pl-14 md:grid-cols-2 md:gap-x-16 md:pt-4 md:pl-16">
                <p className="max-w-[520px] pr-4 text-[15px] leading-[24px] text-[#4A5A6B] md:pb-10 dark:text-[#C9D8EA]">
                  {it.a}
                </p>
                <div className="flex flex-col justify-between gap-6">
                  <div className="pr-4 text-[13.5px] leading-[21px] md:pr-6">
                    <p className="font-semibold text-[#123B70] dark:text-[#F7FAFD]">{topik.label}</p>
                    <p className="mt-1 text-[#4A5A6B] dark:text-[#C9D8EA]">{topik.terkait}</p>
                  </div>
                  <Link
                    href={aksi.href}
                    className="inline-flex min-h-14 items-center justify-center gap-2.5 self-end rounded-tl-[14px] bg-[#0277CF] px-6 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#0266B0] focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white md:px-8"
                  >
                    {aksi.label}
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </div>
              </div>
            </details>
          );
        })}
      </div>
    </div>
  );
}
