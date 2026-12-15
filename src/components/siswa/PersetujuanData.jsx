'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Info } from 'lucide-react';

export default function PersetujuanData() {
  const [ditolak, setDitolak] = useState(false);

  return (
    <section className="ux-fade-up mx-auto w-full px-4 py-10 md:px-8 md:py-12 xl:max-w-[720px] xl:px-0">
      <div className="space-y-6">
        <div className="space-y-6">
          <h1 className="font-heading text-[30px] leading-tight text-[#123B70] md:text-[36px]">
            Sebelum mulai, soal <span className="text-[#028DEE]">datamu</span>
          </h1>
          <p className="text-[15px] leading-[22px] text-[#6B6B6B]">
            Baca sebentar. Kalau berubah pikiran, kamu bisa menghapus akun dan semua datamu kapan saja.
          </p>
        </div>

        <div className="ux-stagger grid gap-4 md:grid-cols-2">
          <div className="rounded-[10px] border border-[#D5DEE9] bg-white p-5">
            <h2 className="text-[17px] leading-[24px] font-bold text-[#123B70]">
              Yang kami simpan
            </h2>
            <ul className="mt-2 space-y-1 text-[15px] leading-[22px] text-[#123B70]">
              <li>• Nilai rapor, TKA, dan estimasi UTBK</li>
              <li>• Prodi yang kamu pilih</li>
              <li>• Jawaban check-in (skala 1–5)</li>
            </ul>
          </div>

          <div className="rounded-[10px] border border-[#D5DEE9] bg-white p-5">
            <h2 className="text-[17px] leading-[24px] font-bold text-[#123B70]">
              Siapa yang melihat
            </h2>
            <ul className="mt-2 space-y-1 text-[15px] leading-[22px] text-[#123B70]">
              <li>• Hanya kamu</li>
              <li>• Orang tua, kalau kamu membagikan tautan (bisa dicabut)</li>
              <li>• Admin hanya melihat angka gabungan tanpa nama</li>
            </ul>
          </div>
        </div>

        <p className="text-[13px] leading-[18px] text-[#6B6B6B]">
          Kamu bisa menghapus akun dan semua data kapan saja dari Pengaturan. Saat memakai Bot Konsul AI, nama, email, dan sekolahmu tidak ikut dikirim.
        </p>

        {ditolak ? (
          <div className="ux-scale-in rounded-[10px] border border-[#D5DEE9] bg-[#E8F4FF] p-5 text-[#123B70]">
            <div className="flex items-start gap-3">
              <Info className="mt-0.5 size-5 shrink-0 text-[#0277CF]" aria-hidden />
              <div>
                <p className="text-[17px] font-bold">Akunmu sudah dibuat</p>
                <p className="mt-1 text-[14px] leading-[21px]">
                  Tidak masalah. Kalau tidak ingin datamu disimpan, hapus akun di Pengaturan. Data daya tampung 133 prodi resmi SNPMB 2026 tetap bisa dilihat tanpa akun.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link
                    href="/pengaturan"
                    className="inline-flex items-center justify-center rounded-[10px] bg-[#0277CF] px-5 py-2.5 font-sans text-[15px] font-semibold tracking-[-0.01em] text-white transition-colors hover:bg-[#0266B0]"
                  >
                    Hapus akun di Pengaturan
                  </Link>
                  <Link
                    href="/prodi"
                    className="inline-flex items-center justify-center rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-5 py-2.5 font-sans text-[15px] font-semibold tracking-[-0.01em] text-[#0277CF] transition-colors hover:bg-[#E8F4FF]"
                  >
                    Lihat data prodi
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Link
              href="/check-in"
              className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#0277CF] px-5 py-3 font-sans text-[15px] font-semibold tracking-[-0.01em] text-white transition-colors hover:bg-[#0266B0] sm:w-auto"
            >
              <span>Setuju dan lanjut</span>
              <ArrowRight className="size-4 stroke-[2.2]" aria-hidden />
            </Link>
            <button
              type="button"
              onClick={() => setDitolak(true)}
              className="inline-flex w-full cursor-pointer items-center justify-center rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-5 py-3 font-sans text-[15px] font-semibold tracking-[-0.01em] text-[#0277CF] transition-colors hover:bg-[#E8F4FF] sm:w-auto"
            >
              Tidak sekarang
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
