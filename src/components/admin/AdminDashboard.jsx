'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  BarChart3,
  Bot,
  Calculator,
  Database,
  Info,
  ListChecks,
  LogOut,
  Menu,
  Pencil,
  ShieldAlert,
  Users,
  X,
} from 'lucide-react';
import { Wordmark } from '@/components/publik/SiteHeader';
import SiteFooter from '@/components/publik/SiteFooter';
import { cn } from '@/lib/utils';

export default function AdminDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [waktuMuat, setWaktuMuat] = useState(null);
  const [error, setError] = useState('');
  const [tabAktif, setTabAktif] = useState('agregat');
  const [menuTerbuka, setMenuTerbuka] = useState(false);

  // Form update ambang aturan_jalur
  const [raporKuat, setRaporKuat] = useState(90);
  const [raporSedang, setRaporSedang] = useState(85);
  const [utbkKuat, setUtbkKuat] = useState(650);
  const [utbkSedang, setUtbkSedang] = useState(550);
  const [savingRule, setSavingRule] = useState(false);
  const [ruleMsg, setRuleMsg] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/admin/aggregates')
      .then(async (res) => {
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(json?.error || 'Akses khusus admin.');
        }
        return json;
      })
      .then((json) => {
        if (active) {
          setData(json);
          setWaktuMuat(new Date());
        }
      })
      .catch((err) => {
        if (active) {
          setError(err?.message || 'Halaman ini hanya dapat diakses oleh admin.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function simpanAturan(e) {
    e.preventDefault();
    setSavingRule(true);
    setRuleMsg('');
    try {
      const res = await fetch('/api/admin/public-data', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipe: 'aturan_jalur',
          data: {
            kode: 'default_2026',
            pita_rapor: { kuat_min: Number(raporKuat), sedang_min: Number(raporSedang) },
            pita_utbk: { kuat_min: Number(utbkKuat), sedang_min: Number(utbkSedang) },
          },
        }),
      });
      const json = await res.json().catch(() => ({}));
      setRuleMsg(
        res.ok
          ? 'Aturan ambang jalur diperbarui di database (tanpa ubah kode).'
          : json?.error || 'Gagal memperbarui aturan.'
      );
    } finally {
      setSavingRule(false);
    }
  }

  async function handleKeluar() {
    await fetch('/api/auth/keluar', { method: 'POST' });
    router.push('/masuk');
    router.refresh();
  }

  const u = data?.pengguna || {};
  const ci = data?.checkin_agregat || {};
  const ai = data?.pemakaian_ai_dan_fitur || {};

  const harian = ai.harian || [];
  const tanggalAwal = harian.at(-1)?.tanggal;
  const tanggalAkhir = harian[0]?.tanggal;
  const bars = [
    { label: 'SNBP', val: ai.simulasi_snbp ?? 0 },
    { label: 'SNBT', val: ai.simulasi_snbt ?? 0 },
    { label: 'Mandiri', val: ai.simulasi_mandiri ?? 0 },
    { label: 'Strategi', val: ai.simulasi_f3 ?? 0 },
    { label: 'Konsul AI', val: ai.panggilan_ai ?? 0, active: true },
  ];
  const totalSimulasi = bars.slice(0, 4).reduce((total, item) => total + item.val, 0);
  const maxBar = Math.max(1, ...bars.map((b) => b.val));

  const NAV_ITEMS = [
    { id: 'agregat', label: 'Dashboard agregat', Icon: BarChart3, type: 'tab' },
    { id: 'aturan', label: 'Aturan jalur', Icon: ListChecks, type: 'tab' },
    { id: 'prodi', label: 'Lihat katalog prodi', Icon: Database, type: 'link', href: '/prodi' },
  ];

  function renderSidebarNav(onSelect) {
    return (
      <>
        {NAV_ITEMS.map((item) => {
          const { Icon } = item;
          if (item.type === 'link') {
            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={onSelect}
                className="flex w-full items-center gap-3 rounded-[8px] px-3 py-2 text-[15px] leading-[22px] text-[#C9D9EE] transition-colors hover:bg-white/10 hover:text-white"
              >
                <Icon className="size-5 shrink-0" aria-hidden />
                <span>{item.label}</span>
              </Link>
            );
          }
          const aktif = tabAktif === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTabAktif(item.id);
                onSelect?.();
              }}
              className={cn(
                'flex w-full cursor-pointer items-center gap-3 rounded-[8px] px-3 py-2 text-left text-[15px] leading-[22px] transition-colors',
                aktif
                  ? 'bg-[#0277CF] font-semibold text-white'
                  : 'font-normal text-[#C9D9EE] hover:bg-white/10 hover:text-white'
              )}
            >
              <Icon className="size-5 shrink-0" aria-hidden />
              <span>{item.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={handleKeluar}
          className="flex w-full cursor-pointer items-center gap-3 rounded-[8px] px-3 py-2 text-left text-[15px] leading-[22px] text-[#C9D9EE] transition-colors hover:bg-white/10 hover:text-white"
        >
          <LogOut className="size-5 shrink-0" aria-hidden />
          <span>Keluar</span>
        </button>
      </>
    );
  }

  return (
    <div className="flex min-h-dvh flex-1 flex-col bg-[#F7FAFD] lg:h-dvh lg:min-h-0 lg:flex-none lg:overflow-hidden">
      {/* Mobile / Tablet Topbar */}
      <header className="sticky top-0 z-20 border-b border-[#D5DEE9] bg-[#F7FAFD]/95 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3 md:px-6">
          <div className="flex items-center gap-2">
            <Wordmark href="/admin" imgClassName="h-9" />
            <span className="rounded-full bg-[#123B70] px-2.5 py-0.5 text-[11px] font-medium text-white">
              Admin
            </span>
          </div>
          <button
            type="button"
            aria-expanded={menuTerbuka}
            aria-label={menuTerbuka ? 'Tutup menu admin' : 'Buka menu admin'}
            onClick={() => setMenuTerbuka((v) => !v)}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-4 font-sans text-[15px] font-semibold tracking-[-0.01em] text-[#0277CF]"
          >
            {menuTerbuka ? <X className="size-4" aria-hidden /> : <Menu className="size-4" aria-hidden />}
            <span>Menu</span>
          </button>
        </div>

        {menuTerbuka && (
          <div className="ux-drawer-in border-t border-[#123B70]/20 bg-[#123B70] px-4 py-4 shadow-lg">
            <nav aria-label="Navigasi admin mobile" className="grid gap-1">
              {renderSidebarNav(() => setMenuTerbuka(false))}
            </nav>
          </div>
        )}
      </header>

      {/* Desktop persistent Admin Sidebar + Main */}
      <div className="flex flex-1 lg:h-full lg:min-h-0 lg:overflow-hidden">
        <aside
          aria-label="Sidebar admin"
          className="hidden w-[240px] shrink-0 flex-col gap-1 bg-[#123B70] px-4 py-6 lg:flex lg:h-full lg:overflow-y-auto"
        >
          <div className="mb-5 flex items-center gap-2 px-2 py-1">
            <Wordmark href="/admin" variant="dark" imgClassName="h-[33px]" />
            <span className="rounded-full bg-white px-2 py-0.5 text-[12px] font-medium text-[#123B70]">
              Admin
            </span>
          </div>
          <nav aria-label="Navigasi admin" className="flex flex-col gap-1">
            {renderSidebarNav()}
          </nav>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col bg-[#F7FAFD] lg:h-full lg:overflow-y-auto">
          <main id="konten" className="flex flex-1 flex-col">
            <section className="ux-fade-up mx-auto flex w-full max-w-[1120px] flex-col gap-6 px-4 pt-10 pb-12 md:px-8 xl:px-0">
            <div className="space-y-6">
              <h1 className="font-heading text-[30px] leading-tight text-[#123B70] md:text-[34px]">
                Dashboard <span className="text-[#028DEE]">admin</span>
              </h1>
              <p className="text-[13px] leading-[18px] text-[#6B6B6B]">
                Pantau penggunaan UniPath dan kelola aturan jalur.
              </p>
            </div>

            {loading ? (
              <div className="h-56 animate-pulse rounded-[10px] border border-[#D5DEE9] bg-white" aria-busy="true" />
            ) : error || !data ? (
              <div role="alert" className="rounded-[10px] border border-danger-foreground/25 bg-danger p-6 text-danger-foreground">
                <div className="flex items-center gap-2 font-heading font-semibold">
                  <ShieldAlert className="size-5" aria-hidden />
                  <span>Akses Admin Diperlukan</span>
                </div>
                <p className="mt-1 text-sm">{error}</p>
                <Link
                  href="/masuk"
                  className="mt-4 inline-flex items-center rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-4 py-2 font-sans text-sm font-semibold tracking-[-0.01em] text-[#0277CF]"
                >
                  Masuk dengan akun admin
                </Link>
              </div>
            ) : (
              <>
                {/* Slate Privacy Banner */}
                <div className="flex items-start gap-3 rounded-[10px] bg-[#D5DEE9] px-3 py-2 text-[13px] leading-[18px] text-[#123B70]">
                  <Info className="mt-0.5 size-4 shrink-0 text-[#0277CF]" aria-hidden />
                  <span>
                    {data.privasi || 'Data agregat saja. Admin tidak pernah melihat nilai, biodata, atau check-in per siswa.'}
                  </span>
                </div>

                {tabAktif === 'agregat' ? (
                  <>
                    <section aria-labelledby="ringkasan-agregat" className="space-y-3">
                      <div className="space-y-1 text-[13px] text-[#475569]">
                        {waktuMuat && (
                          <p>
                            Dimuat pada{' '}
                            <time dateTime={waktuMuat.toISOString()}>
                              {waktuMuat.toLocaleString('id-ID', {
                                dateStyle: 'medium',
                                timeStyle: 'short',
                                timeZone: 'Asia/Makassar',
                              })} WITA
                            </time>
                          </p>
                        )}
                        <p>Sumber data UniPath · pengguna, portofolio, dan check-in dari seluruh data tercatat.</p>
                        <p>
                          {tanggalAwal && tanggalAkhir
                            ? `Pemakaian fitur dan AI tercatat dari ${tanggalAwal} sampai ${tanggalAkhir} (WITA).`
                            : 'Pemakaian fitur dan AI belum tercatat.'}
                        </p>
                      </div>
                      <h2 id="ringkasan-agregat" className="text-[16px] font-bold text-[#123B70]">
                        Ringkasan agregat
                      </h2>
                      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                        <div className="flex flex-col gap-2 rounded-[10px] border border-[#D5DEE9] bg-white p-5">
                          <div className="flex items-center gap-2 text-[13px] font-medium text-[#6B6B6B]">
                            <Users className="size-4 text-[#0277CF]" aria-hidden />
                            <span>Pengguna</span>
                          </div>
                          <p className="font-heading text-[28px] leading-none text-[#123B70] tabular-nums">
                            {u.total_siswa ?? 0}
                          </p>
                          <p className="text-[13px] text-[#6B6B6B]">
                            {u.total_consent_f7 ?? 0} setuju privasi F7
                          </p>
                        </div>

                        <div className="flex flex-col gap-2 rounded-[10px] border border-[#D5DEE9] bg-white p-5">
                          <div className="flex items-center gap-2 text-[13px] font-medium text-[#6B6B6B]">
                            <Calculator className="size-4 text-[#0277CF]" aria-hidden />
                            <span>Simulasi</span>
                          </div>
                          <p className="font-heading text-[28px] leading-none text-[#123B70] tabular-nums">
                            {harian.length ? totalSimulasi : '—'}
                          </p>
                          <p className="text-[13px] text-[#6B6B6B]">
                            simulasi zona dan strategi
                          </p>
                        </div>

                        <div className="flex flex-col gap-2 rounded-[10px] border border-[#D5DEE9] bg-white p-5">
                          <div className="flex items-center gap-2 text-[13px] font-medium text-[#6B6B6B]">
                            <Database className="size-4 text-[#0277CF]" aria-hidden />
                            <span>Portofolio</span>
                          </div>
                          <p className="font-heading text-[28px] leading-none text-[#123B70] tabular-nums">
                            {u.total_portofolio ?? 0}
                          </p>
                          <p className="text-[13px] text-[#6B6B6B]">
                            {u.tautan_orang_tua_aktif ?? 0} tautan ortu aktif
                          </p>
                        </div>

                        <div className="flex flex-col gap-2 rounded-[10px] border border-[#D5DEE9] bg-white p-5">
                          <div className="flex items-center gap-2 text-[13px] font-medium text-[#6B6B6B]">
                            <Bot className="size-4 text-[#0277CF]" aria-hidden />
                            <span>Panggilan AI</span>
                          </div>
                          <p className="font-heading text-[28px] leading-none text-[#123B70] tabular-nums">
                            {harian.length ? ai.panggilan_ai : '—'}
                          </p>
                          <p className="text-[13px] text-[#6B6B6B]">
                            {ai.panggilan_ai > 0
                              ? `${ai.fallback_count} fallback · rata-rata ${ai.rata_latensi_ms} ms`
                              : 'Latensi belum tersedia'}
                          </p>
                        </div>
                      </div>
                    </section>

                    <div className="grid gap-4 lg:grid-cols-2">
                      <section className="flex flex-col gap-3 rounded-[10px] border border-[#D5DEE9] bg-white p-5">
                        <h2 className="text-[16px] font-bold text-[#123B70]">
                          Perbandingan check-in kelompok
                        </h2>
                        <p className="text-[13px] text-[#6B6B6B]">
                          Rata-rata, skala 1–5 (Sebelum {ci.sebelum?.jumlah ?? 0} · Sesudah {ci.sesudah?.jumlah ?? 0})
                        </p>
                        <div className="space-y-1.5 text-[14px] leading-[22px] text-[#123B70]">
                          <p>
                            Kejelasan arah: {ci.sebelum?.avg_kejelasan_arah ?? 'Data terbatas'} →{' '}
                            <strong>{ci.sesudah?.avg_kejelasan_arah ?? 'Data terbatas'}</strong>
                          </p>
                          <p>
                            Tekanan pilihan: {ci.sebelum?.avg_tekanan_lingkungan ?? 'Data terbatas'} →{' '}
                            <strong>{ci.sesudah?.avg_tekanan_lingkungan ?? 'Data terbatas'}</strong>
                          </p>
                          <p>
                            Yakin langkah berikutnya: {ci.sebelum?.avg_kesiapan_memutuskan ?? 'Data terbatas'} →{' '}
                            <strong>{ci.sesudah?.avg_kesiapan_memutuskan ?? 'Data terbatas'}</strong>
                          </p>
                        </div>
                        {ci.delta && (
                          <div className="mt-auto rounded-[8px] bg-[#E4F3EA] px-3 py-2 text-[12px] font-semibold text-[#1D7347]">
                            Delta kesiapan: {ci.delta.kesiapan_memutuskan >= 0 ? `+${ci.delta.kesiapan_memutuskan}` : ci.delta.kesiapan_memutuskan}
                          </div>
                        )}
                      </section>
                      <section className="flex flex-col gap-4 rounded-[10px] border border-[#D5DEE9] bg-white p-5">
                        <div className="flex items-center gap-2 text-[#123B70]">
                          <BarChart3 className="size-4 text-[#0277CF]" aria-hidden />
                          <h2 className="text-[16px] font-bold">Pemakaian fitur dan AI</h2>
                        </div>
                        {harian.length === 0 ? (
                          <p className="text-[13px] text-[#475569]">Data pemakaian terbatas.</p>
                        ) : (
                          <div className="flex h-40 items-end justify-between gap-2 pt-2">
                            {bars.map((b) => {
                              const pct = Math.round((b.val / maxBar) * 100);
                              return (
                                <div key={b.label} className="flex flex-1 flex-col items-center gap-1.5">
                                  <span className="text-[11px] font-medium text-[#6B6B6B] tabular-nums">
                                    {b.val}
                                  </span>
                                  <div className="flex h-28 w-full items-end">
                                    <div
                                      className={cn(
                                        'w-full rounded-t-[6px] transition-all',
                                        b.active ? 'bg-[#0277CF]' : 'bg-[#BDE0FE]'
                                      )}
                                    style={{ height: `${pct}%` }}
                                  />
                                </div>
                                <span className="text-[11px] text-[#6B6B6B]">{b.label}</span>
                              </div>
                            );
                          })}
                        </div>
                        )}
                      </section>
                    </div>

                    {/* Kelola data publik bar */}
                    <div className="flex flex-wrap items-center justify-between gap-4 rounded-[10px] border border-[#D5DEE9] bg-white p-5">
                      <div>
                        <div className="flex items-center gap-2 text-[#123B70]">
                          <Database className="size-4 text-[#0277CF]" aria-hidden />
                          <h2 className="text-[16px] font-bold">Aturan dan referensi publik</h2>
                        </div>
                        <p className="mt-0.5 text-[13px] text-[#6B6B6B]">
                          Ubah ambang seleksi atau buka katalog publik.
                        </p>
                      </div>
                      <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
                        <button
                          type="button"
                          onClick={() => setTabAktif('aturan')}
                          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-4 py-2.5 font-sans text-[14px] font-semibold tracking-[-0.01em] text-[#0277CF] hover:bg-[#E8F4FF] sm:w-auto"
                        >
                          <Pencil className="size-4" aria-hidden />
                          <span>Ubah aturan jalur</span>
                        </button>
                        <Link
                          href="/prodi"
                          className="inline-flex w-full items-center justify-center rounded-[10px] bg-[#0277CF] px-4 py-2.5 font-sans text-[14px] font-semibold tracking-[-0.01em] text-white hover:bg-[#0266B0] sm:w-auto"
                        >
                          Lihat katalog prodi
                        </Link>
                      </div>
                    </div>
                  </>
                ) : (
                  /* Tab Aturan Jalur Editor */
                  <section className="rounded-[10px] border border-[#D5DEE9] bg-white p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-[17px] font-bold text-[#123B70]">
                        Kelola ambang aturan jalur (default_2026)
                      </h2>
                      <button
                        type="button"
                        onClick={() => setTabAktif('agregat')}
                        className="cursor-pointer text-[13px] font-medium text-[#0277CF] hover:underline"
                      >
                        Kembali ke ringkasan agregat
                      </button>
                    </div>
                    <form onSubmit={simpanAturan} className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      <label className="flex flex-col gap-1.5 text-[13px] font-medium text-[#123B70]">
                        <span>Rapor pita Kuat ≥</span>
                        <input
                          type="number"
                          value={raporKuat}
                          onChange={(e) => setRaporKuat(e.target.value)}
                          className="rounded-[10px] border border-[#8E8E8E] bg-white px-3 py-2.5 text-[14px]"
                        />
                      </label>
                      <label className="flex flex-col gap-1.5 text-[13px] font-medium text-[#123B70]">
                        <span>Rapor pita Sedang ≥</span>
                        <input
                          type="number"
                          value={raporSedang}
                          onChange={(e) => setRaporSedang(e.target.value)}
                          className="rounded-[10px] border border-[#8E8E8E] bg-white px-3 py-2.5 text-[14px]"
                        />
                      </label>
                      <label className="flex flex-col gap-1.5 text-[13px] font-medium text-[#123B70]">
                        <span>UTBK pita Kuat ≥</span>
                        <input
                          type="number"
                          value={utbkKuat}
                          onChange={(e) => setUtbkKuat(e.target.value)}
                          className="rounded-[10px] border border-[#8E8E8E] bg-white px-3 py-2.5 text-[14px]"
                        />
                      </label>
                      <label className="flex flex-col gap-1.5 text-[13px] font-medium text-[#123B70]">
                        <span>UTBK pita Sedang ≥</span>
                        <input
                          type="number"
                          value={utbkSedang}
                          onChange={(e) => setUtbkSedang(e.target.value)}
                          className="rounded-[10px] border border-[#8E8E8E] bg-white px-3 py-2.5 text-[14px]"
                        />
                      </label>
                      <div className="sm:col-span-2 lg:col-span-4">
                        {ruleMsg && <p className="mb-3 text-[13px] font-medium text-[#0266B0]">{ruleMsg}</p>}
                        <button
                          type="submit"
                          disabled={savingRule}
                          className="cursor-pointer rounded-[10px] bg-[#0277CF] px-5 py-2.5 font-sans text-[14px] font-semibold tracking-[-0.01em] text-white hover:bg-[#0266B0] disabled:opacity-60"
                        >
                          {savingRule ? 'Menyimpan…' : 'Simpan aturan jalur'}
                        </button>
                      </div>
                    </form>
                  </section>
                )}
              </>
            )}
            </section>
          </main>
          <SiteFooter variant="dashboard" />
        </div>
      </div>
    </div>
  );
}
