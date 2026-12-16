'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Eye,
  EyeOff,
  Mail,
  X,
} from 'lucide-react';
import SplashScreen from '@/components/SplashScreen';
import { BlurText, FadeContent } from '@/components/ui/reactbits';

const DAFTAR_SEKOLAH_BALI = [
  'SMAN 1 Denpasar', 'SMAN 2 Denpasar', 'SMAN 3 Denpasar', 'SMAN 4 Denpasar',
  'SMAN 5 Denpasar', 'SMAN 6 Denpasar', 'SMAN 7 Denpasar', 'SMAN 8 Denpasar',
  'SMAN 9 Denpasar', 'SMAN 10 Denpasar', 'SMAN 11 Denpasar',
  'SMKN 1 Denpasar', 'SMKN 2 Denpasar', 'SMKN 3 Denpasar', 'SMKN 4 Denpasar', 'SMKN 5 Denpasar',
  'SMK TI Bali Global Denpasar', 'SMAK Santo Yoseph Denpasar', 'SMAS Kristen Harapan Denpasar',
  'SMAS Saraswati 1 Denpasar', 'SMAS Dwijendra Denpasar', 'SMAS PGRI 2 Denpasar',
  'SMAS Muhammadiyah 1 Denpasar', 'SMAS Albanna Denpasar', 'SMAS Tunas Daud Denpasar',
  'SMK PGRI 1 Denpasar', 'SMK PGRI 2 Denpasar', 'SMK PGRI 3 Denpasar',
  'SMK Saraswati 1 Denpasar', 'SMK Kesehatan Bali Medika Denpasar', 'SMK Pariwisata Triatma Jaya Denpasar',
  'SMAN 1 Kuta', 'SMAN 2 Kuta', 'SMAN 1 Kuta Selatan', 'SMAN 2 Kuta Selatan',
  'SMAN 1 Kuta Utara', 'SMAN 2 Kuta Utara', 'SMAN 1 Mengwi', 'SMAN 2 Mengwi',
  'SMAN 1 Abiansemal', 'SMAN 2 Abiansemal', 'SMAN 1 Petang',
  'SMKN 1 Kuta Selatan', 'SMKN 1 Petang', 'SMK TI Bali Global Jimbaran',
  'SMK TI Bali Global Badung', 'SMK Pariwisata Dalung',
  'SMAS Katolik Thomas Aquino Padangtawang', 'SMAS Jembatan Budaya Kuta',
  'SMAN 1 Gianyar', 'SMAN 2 Gianyar', 'SMAN 1 Sukawati', 'SMAN 2 Sukawati',
  'SMAN 1 Ubud', 'SMAN 1 Blahbatuh', 'SMAN 1 Tampaksiring',
  'SMAN 1 Tegallalang', 'SMAN 1 Payangan', 'SMKN 1 Gianyar', 'SMKN 1 Sukawati',
  'SMKN 1 Tampaksiring', 'SMKN 1 Tegallalang', 'SMKN 2 Tegallalang', 'SMK PGRI Blahbatuh',
  'SMAN 1 Tabanan', 'SMAN 2 Tabanan', 'SMAN 1 Kediri Tabanan', 'SMAN 1 Kerambitan',
  'SMAN 1 Marga', 'SMAN 1 Penebel', 'SMAN 1 Baturiti', 'SMAN 1 Pupuan', 'SMAN 1 Selemadeg',
  'SMKN 1 Tabanan', 'SMKN 2 Tabanan', 'SMKN 3 Tabanan', 'SMK Saraswati 1 Tabanan',
  'SMAN 1 Singaraja', 'SMAN 2 Singaraja', 'SMAN 3 Singaraja', 'SMAN 4 Singaraja',
  'SMAN 1 Seririt', 'SMAN 1 Banjar', 'SMAN 1 Sukasada', 'SMAN 1 Sawan',
  'SMAN 1 Kubutambahan', 'SMAN 1 Tejakula', 'SMAN 1 Busungbiu', 'SMAN 1 Gerokgak',
  'SMKN 1 Singaraja', 'SMKN 2 Singaraja', 'SMKN 3 Singaraja', 'SMKN 1 Seririt',
  'SMKN 1 Sukasada', 'SMKN 1 Kubutambahan', 'SMK TI Bali Global Singaraja',
  'SMAN 1 Amlapura', 'SMAN 2 Amlapura', 'SMAN 3 Amlapura', 'SMAN 1 Bebandem',
  'SMAN 1 Selat', 'SMAN 1 Rendang', 'SMAN 1 Sidemen', 'SMAN 1 Manggis',
  'SMAN 1 Abang', 'SMAN 1 Kubu', 'SMKN 1 Amlapura', 'SMKN 1 Abang', 'SMKN 1 Kubu', 'SMKN 1 Manggis',
  'SMAN 1 Semarapura', 'SMAN 2 Semarapura', 'SMAN 1 Banjarangkan', 'SMAN 1 Dawan',
  'SMAN 1 Nusa Penida', 'SMKN 1 Klungkung', 'SMKN 1 Nusa Penida',
  'SMAN 1 Bangli', 'SMAN 2 Bangli', 'SMAN 1 Susut', 'SMAN 1 Tembuku', 'SMAN 1 Kintamani',
  'SMKN 1 Bangli', 'SMKN 2 Bangli', 'SMKN 3 Bangli', 'SMKN 1 Susut', 'SMKN 1 Tembuku', 'SMKN 1 Kintamani',
  'SMAN 1 Negara', 'SMAN 2 Negara', 'SMAN 3 Negara', 'SMAN 1 Mendoyo', 'SMAN 1 Pekutatan', 'SMAN 1 Melaya',
  'SMKN 1 Negara', 'SMKN 2 Negara', 'SMKN 3 Negara', 'SMKN 4 Negara',
];

export default function KrisnaAuthView({ initialMode = 'login', showSplash = false }) {
  const router = useRouter();
  const [tampilkanSplash, setTampilkanSplash] = useState(showSplash);
  const [modeHalaman, setModeHalaman] = useState(initialMode);
  const [sedangTransisiHalaman, setSedangTransisiHalaman] = useState(false);

  const [emailLogin, setEmailLogin] = useState('');
  const [passwordLogin, setPasswordLogin] = useState('');
  const [lihatPasswordLogin, setLihatPasswordLogin] = useState(false);
  const [ingatSaya, setIngatSaya] = useState(false);

  const [namaLengkap, setNamaLengkap] = useState('');
  const [jenisKelamin, setJenisKelamin] = useState('L');
  const [emailDaftar, setEmailDaftar] = useState('');
  const [asalSekolah, setAsalSekolah] = useState('');
  const [dropdownSekolahTerbuka, setDropdownSekolahTerbuka] = useState(false);
  const [passwordDaftar, setPasswordDaftar] = useState('');
  const [lihatPasswordDaftar, setLihatPasswordDaftar] = useState(false);
  const [ulangiPassword, setUlangiPassword] = useState('');
  const [lihatUlangiPassword, setLihatUlangiPassword] = useState(false);
  const [setujuKebijakan, setSetujuKebijakan] = useState(true);

  const [emailReset, setEmailReset] = useState('');
  const [tampilkanAlertEmail, setTampilkanAlertEmail] = useState(false);
  const [pesanError, setPesanError] = useState('');
  const [pesanInfo, setPesanInfo] = useState('');
  const [sedangKirim, setSedangKirim] = useState(false);

  const containerSekolahRef = useRef(null);
  const inputSekolahRef = useRef(null);

  const sekolahTerfilter = DAFTAR_SEKOLAH_BALI.filter((sekolah) =>
    sekolah.toLowerCase().includes(asalSekolah.trim().toLowerCase())
  );

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const qEmail = new URLSearchParams(window.location.search).get('email');
      if (qEmail) {
        setEmailDaftar((prev) => prev || qEmail.trim());
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    function handleKlikLuarDropdown(e) {
      if (containerSekolahRef.current && !containerSekolahRef.current.contains(e.target)) {
        setDropdownSekolahTerbuka(false);
      }
    }
    document.addEventListener('mousedown', handleKlikLuarDropdown);
    return () => document.removeEventListener('mousedown', handleKlikLuarDropdown);
  }, []);

  function gantiModeHalaman(tujuan) {
    if (tujuan === modeHalaman || sedangTransisiHalaman) return;
    setDropdownSekolahTerbuka(false);
    setTampilkanAlertEmail(false);
    setPesanError('');
    setPesanInfo('');
    setSedangTransisiHalaman(true);
    setTimeout(() => {
      setModeHalaman(tujuan);
      window.scrollTo({ top: 0, behavior: 'instant' });
      requestAnimationFrame(() => setSedangTransisiHalaman(false));
    }, 180);
  }

  async function handleSubmitMasuk(e) {
    e.preventDefault();
    setPesanError('');
    setPesanInfo('');
    const emailBersih = emailLogin.trim();
    if (!emailBersih || !passwordLogin) {
      setPesanError('Email dan kata sandi wajib diisi.');
      return;
    }

    setSedangKirim(true);
    try {
      const res = await fetch('/api/auth/masuk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailBersih, password: passwordLogin }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPesanError(data?.error || 'Email atau kata sandi belum cocok.');
        return;
      }
      const params = new URLSearchParams(window.location.search);
      const rawNext = params.get('next');
      const safeNext =
        rawNext && rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '';
      const tujuan =
        data?.user?.role === 'admin'
          ? '/admin'
          : safeNext || data?.next_step || '/dashboard';
      router.push(tujuan);
    } catch {
      setPesanError('Gagal menghubungi server. Coba lagi beberapa saat.');
    } finally {
      setSedangKirim(false);
    }
  }

  async function handleSubmitDaftar(e) {
    e.preventDefault();
    setPesanError('');
    setPesanInfo('');
    const namaBersih = namaLengkap.trim();
    const emailBersih = emailDaftar.trim();

    if (namaBersih.length < 2) {
      setPesanError('Nama lengkap minimal 2 karakter.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailBersih)) {
      setPesanError('Format email belum tepat.');
      return;
    }
    if (passwordDaftar.length < 8) {
      setPesanError('Kata sandi minimal 8 karakter.');
      return;
    }
    if (passwordDaftar !== ulangiPassword) {
      setPesanError('Konfirmasi kata sandi tidak sama.');
      return;
    }
    if (!setujuKebijakan) {
      setPesanError('Setujui kebijakan privasi UniPath terlebih dahulu.');
      return;
    }

    setSedangKirim(true);
    try {
      const res = await fetch('/api/auth/daftar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: namaBersih,
          email: emailBersih,
          password: passwordDaftar,
          jenis_kelamin: jenisKelamin,
          setuju_f7: setujuKebijakan,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPesanError(data?.error || 'Pendaftaran belum berhasil. Periksa kembali data kamu.');
        return;
      }
      router.push('/persetujuan');
      router.refresh();
    } catch {
      setPesanError('Gagal menghubungi server. Coba lagi beberapa saat.');
    } finally {
      setSedangKirim(false);
    }
  }

  function handleSubmitLupaSandi(e) {
    e.preventDefault();
    setPesanError('');
    setPesanInfo('');
    if (!emailReset.trim()) {
      setPesanError('Masukkan email akunmu terlebih dahulu.');
      return;
    }
    setTampilkanAlertEmail(true);
  }

  if (tampilkanSplash) {
    return (
      <SplashScreen
        durasiMs={2400}
        durasiKeluarMs={400}
        onSelesai={() => setTampilkanSplash(false)}
      />
    );
  }

  const adalahDaftar = modeHalaman === 'register';
  const adalahLupaSandi = modeHalaman === 'forgot-password';

  return (
    <div
      className={`ux-fade-up flex w-full flex-1 flex-col transition-all duration-300 ease-out ${
        sedangTransisiHalaman ? 'translate-y-1.5 opacity-0' : 'translate-y-0 opacity-100'
      }`}
    >
      {adalahLupaSandi ? (
        <div className="mx-auto my-auto flex w-full max-w-[1140px] flex-col items-center justify-center px-4 py-10 md:px-10 md:py-16">
          <section className="flex w-full max-w-[380px] flex-col items-center text-center md:max-w-[480px]">
            <Image
              src="/images/ilustrasi-lupa-sandi.svg"
              alt="Siswi berhijab duduk berpikir di samping Pathy"
              width={329}
              height={300}
              unoptimized
              className="h-[124px] w-auto object-contain md:h-[164px]"
            />
            <h1 className="mt-7 font-heading text-[28px] leading-none font-bold tracking-[-0.02em] text-[#123B70] md:mt-8 md:text-[32px]">
              <BlurText text="Lupa kata" stepMs={45} />{' '}
              <BlurText text="sandi?" delay={90} stepMs={45} className="text-[#028DEE]" />
            </h1>
            <p className="mt-6 max-w-[340px] text-[14px] leading-[22px] text-[#6B6B6B] md:max-w-[390px] md:text-[15px]">
              Masukkan email akunmu. Catatan: reset sandi lewat email belum aktif.
            </p>

            <form onSubmit={handleSubmitLupaSandi} className="mt-6 w-full space-y-5 text-left">
              <div>
                <label htmlFor="email-reset" className="block text-[13px] font-medium text-[#123B70]">
                  Email
                </label>
                <input
                  id="email-reset"
                  type="email"
                  value={emailReset}
                  onChange={(e) => setEmailReset(e.target.value)}
                  placeholder="nama@email.com"
                  className="mt-2 w-full rounded-[10px] border border-[#8E8E8E] bg-white px-4 py-3 text-[15px] text-[#123B70] placeholder:text-[#6B6B6B] transition focus:border-[#028DEE] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={sedangKirim}
                className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#0277CF] px-5 py-3 font-sans text-[15px] font-semibold tracking-[-0.01em] text-white transition hover:bg-[#0266B0] disabled:opacity-60"
              >
                <span>Minta bantuan masuk</span>
                <ArrowRight className="h-4 w-4 stroke-[2.5]" />
              </button>

              {pesanError && (
                <p role="alert" className="rounded-[10px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] text-red-700">
                  {pesanError}
                </p>
              )}
            </form>

            <div className="mt-6">
              <button
                type="button"
                onClick={() => gantiModeHalaman('login')}
                className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-medium text-[#0266B0] underline underline-offset-2 hover:opacity-80"
              >
                <ArrowLeft className="h-3.5 w-3.5 stroke-[2.2]" />
                <span>Kembali ke Masuk</span>
              </button>
            </div>
          </section>
        </div>
      ) : (
        <div className="mx-auto my-auto w-full max-w-[1020px] px-4 pt-8 pb-12 md:px-8 md:pt-10 xl:px-0 lg:pt-12">
          <div className="grid w-full grid-cols-1 gap-8 lg:grid-cols-[minmax(0,640px)_340px] lg:items-start lg:justify-between">
            <FadeContent y={12} duration={420} className="w-full">
            <section className="w-full">
              {adalahDaftar ? (
                <>
                  <h1 className="font-heading text-[28px] leading-none font-bold tracking-[-0.02em] text-[#123B70] md:text-[36px]">
                    <BlurText text="Buat" stepMs={45} />{' '}
                    <BlurText text="akun" delay={60} stepMs={45} className="text-[#028DEE]" />
                  </h1>
                  <p className="mt-6 text-[15px] leading-[22px] text-[#6B6B6B]">
                    Gratis. Profil dan pilihan prodimu tersimpan, jadi tidak perlu mengisi ulang.
                  </p>

                  <form onSubmit={handleSubmitDaftar} className="mt-7 space-y-5">
                    <div>
                      <label htmlFor="nama-lengkap" className="block text-[13px] font-medium text-[#123B70]">
                        Nama lengkap
                      </label>
                      <input
                        id="nama-lengkap"
                        type="text"
                        value={namaLengkap}
                        onChange={(e) => setNamaLengkap(e.target.value)}
                        placeholder="Contoh: Ni Luh Ayu Lestari"
                        className="mt-2 w-full rounded-[10px] border border-[#8E8E8E] bg-white px-4 py-3 text-[15px] text-[#123B70] placeholder:text-[#6B6B6B] transition focus:border-[#028DEE] focus:outline-none"
                      />
                    </div>

                    <div>
                      <span className="block text-[13px] font-medium text-[#123B70]">
                        Jenis kelamin (untuk avatar profil)
                      </span>
                      <div role="radiogroup" aria-label="Pilih jenis kelamin" className="mt-2 grid grid-cols-2 gap-2.5">
                        {[
                          { value: 'L', label: 'Laki-laki' },
                          { value: 'P', label: 'Perempuan' },
                        ].map((opsi) => {
                          const aktif = jenisKelamin === opsi.value;
                          return (
                            <button
                              key={opsi.value}
                              type="button"
                              role="radio"
                              aria-checked={aktif}
                              onClick={() => setJenisKelamin(opsi.value)}
                              className={`cursor-pointer rounded-[10px] border px-4 py-2.5 text-[14px] font-medium transition ${
                                aktif
                                  ? 'border-[#0277CF] bg-[#E8F4FF] text-[#0266B0]'
                                  : 'border-[#8E8E8E] bg-white text-[#123B70] hover:bg-[#F7FAFD]'
                              }`}
                            >
                              {opsi.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="email-daftar" className="block text-[13px] font-medium text-[#123B70]">
                        Email
                      </label>
                      <input
                        id="email-daftar"
                        type="email"
                        value={emailDaftar}
                        onChange={(e) => setEmailDaftar(e.target.value)}
                        placeholder="nama@email.com"
                        className="mt-2 w-full rounded-[10px] border border-[#8E8E8E] bg-white px-4 py-3 text-[15px] text-[#123B70] placeholder:text-[#6B6B6B] transition focus:border-[#028DEE] focus:outline-none"
                      />
                    </div>

                    <div ref={containerSekolahRef} className="relative">
                      <label htmlFor="asal-sekolah" className="block text-[13px] font-medium text-[#123B70]">
                        Asal sekolah
                      </label>
                      <div className="mt-2 flex items-center rounded-[10px] border border-[#8E8E8E] bg-white px-4 py-3 focus-within:border-[#028DEE]">
                        <input
                          ref={inputSekolahRef}
                          id="asal-sekolah"
                          type="text"
                          autoComplete="off"
                          value={asalSekolah}
                          onFocus={() => setDropdownSekolahTerbuka(true)}
                          onChange={(e) => {
                            setAsalSekolah(e.target.value);
                            setDropdownSekolahTerbuka(true);
                          }}
                          placeholder="Cari nama sekolah"
                          className="w-full bg-transparent pr-2 text-[15px] text-[#123B70] placeholder:text-[#6B6B6B] focus:outline-none"
                        />
                        <button
                          type="button"
                          aria-label="Buka atau tutup daftar asal sekolah"
                          onClick={() => {
                            const next = !dropdownSekolahTerbuka;
                            setDropdownSekolahTerbuka(next);
                            if (next && inputSekolahRef.current) inputSekolahRef.current.focus();
                          }}
                          className="ml-1 flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-[#123B70] hover:bg-[#E8F4FF]"
                        >
                          <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${dropdownSekolahTerbuka ? 'rotate-180' : ''}`} />
                        </button>
                      </div>

                      {dropdownSekolahTerbuka && (
                        <ul role="listbox" aria-label="Daftar SMA dan SMK di Bali" className="absolute z-30 mt-1.5 max-h-56 w-full overflow-y-auto rounded-[10px] border border-[#D5DEE9] bg-white py-1.5 shadow-lg">
                          {sekolahTerfilter.length > 0 ? (
                            sekolahTerfilter.map((sekolah) => (
                              <li key={sekolah}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setAsalSekolah(sekolah);
                                    setDropdownSekolahTerbuka(false);
                                  }}
                                  className={`flex w-full cursor-pointer items-center px-4 py-2.5 text-left text-[14px] ${
                                    asalSekolah === sekolah ? 'bg-[#E8F4FF] font-semibold text-[#0266B0]' : 'text-[#123B70] hover:bg-[#F3F8FF]'
                                  }`}
                                >
                                  {sekolah}
                                </button>
                              </li>
                            ))
                          ) : (
                            <li className="px-4 py-2.5 text-[13px] text-[#6B6B6B]">
                              Sekolah tidak ditemukan di daftar. Kamu tetap bisa mengetiknya secara manual.
                            </li>
                          )}
                        </ul>
                      )}
                    </div>

                    <div>
                      <label htmlFor="password-daftar" className="block text-[13px] font-medium text-[#123B70]">
                        Kata sandi
                      </label>
                      <div className="mt-2 flex items-center rounded-[10px] border border-[#8E8E8E] bg-white px-4 py-3 focus-within:border-[#028DEE]">
                        <input
                          id="password-daftar"
                          type={lihatPasswordDaftar ? 'text' : 'password'}
                          value={passwordDaftar}
                          onChange={(e) => setPasswordDaftar(e.target.value)}
                          placeholder="Minimal 8 karakter, huruf dan angka"
                          className="w-full bg-transparent text-[15px] text-[#123B70] placeholder:text-[#6B6B6B] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setLihatPasswordDaftar(!lihatPasswordDaftar)}
                          aria-label={lihatPasswordDaftar ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                          className="ml-2 cursor-pointer text-[#123B70] hover:opacity-75"
                        >
                          {lihatPasswordDaftar ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="ulangi-password" className="block text-[13px] font-medium text-[#123B70]">
                        Ulangi kata sandi
                      </label>
                      <div className="mt-2 flex items-center rounded-[10px] border border-[#8E8E8E] bg-white px-4 py-3 focus-within:border-[#028DEE]">
                        <input
                          id="ulangi-password"
                          type={lihatUlangiPassword ? 'text' : 'password'}
                          value={ulangiPassword}
                          onChange={(e) => setUlangiPassword(e.target.value)}
                          placeholder="Ketik ulang kata sandi"
                          className="w-full bg-transparent text-[15px] text-[#123B70] placeholder:text-[#6B6B6B] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setLihatUlangiPassword(!lihatUlangiPassword)}
                          aria-label={lihatUlangiPassword ? 'Sembunyikan ulangi kata sandi' : 'Tampilkan ulangi kata sandi'}
                          className="ml-2 cursor-pointer text-[#123B70] hover:opacity-75"
                        >
                          {lihatUlangiPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                      </div>
                    </div>

                    <label className="flex cursor-pointer items-center gap-2 pt-0.5 text-[12px] text-[#6B6B6B]">
                      <input
                        type="checkbox"
                        checked={setujuKebijakan}
                        onChange={(e) => setSetujuKebijakan(e.target.checked)}
                        className="h-4 w-4 cursor-pointer rounded-[4px] border border-[#0277CF] accent-[#0277CF]"
                      />
                      <span>Saya setuju dengan kebijakan privasi UniPath.</span>
                    </label>

                    {pesanError && (
                      <p role="alert" className="rounded-[10px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] text-red-700">
                        {pesanError}
                      </p>
                    )}
                    {pesanInfo && (
                      <p role="status" className="rounded-[10px] border border-[#BFDDFB] bg-[#E8F4FF] px-3.5 py-2.5 text-[13px] text-[#123B70]">
                        {pesanInfo}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={sedangKirim}
                      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#0277CF] px-5 py-3 font-sans text-[15px] font-semibold tracking-[-0.01em] text-white transition hover:bg-[#0266B0] disabled:opacity-60"
                    >
                      <span>{sedangKirim ? 'Memproses...' : 'Daftar'}</span>
                      <ArrowRight className="h-4 w-4 stroke-[2.5]" />
                    </button>
                  </form>

                  <div className="my-6 flex items-center gap-3">
                    <span className="h-px flex-1 bg-[#E6ECF5]" />
                    <span className="text-[13px] text-[#6B6B6B]">atau</span>
                    <span className="h-px flex-1 bg-[#E6ECF5]" />
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setPesanError('');
                      setPesanInfo('Masuk dengan Google sedang disiapkan. Gunakan email dan kata sandi untuk saat ini.');
                    }}
                    className="flex w-full cursor-pointer items-center justify-center rounded-[10px] border border-[#028DEE] bg-white px-5 py-3 font-sans text-[15px] font-semibold tracking-[-0.01em] text-[#0266B0] transition hover:bg-[#E8F4FF]"
                  >
                    Daftar dengan Google
                  </button>

                  <p className="mt-5 text-center text-[13px] text-[#6B6B6B]">
                    Sudah punya akun?{' '}
                    <button
                      type="button"
                      onClick={() => gantiModeHalaman('login')}
                      className="cursor-pointer font-medium text-[#0266B0] underline underline-offset-2 hover:opacity-80"
                    >
                      Masuk
                    </button>
                  </p>
                </>
              ) : (
                <>
                  <h1 className="font-heading text-[28px] leading-none font-bold tracking-[-0.02em] text-[#123B70] md:text-[36px]">
                    <BlurText text="Masuk ke" stepMs={45} />{' '}
                    <BlurText text="akunmu" delay={90} stepMs={45} className="text-[#028DEE]" />
                  </h1>
                  <p className="mt-6 text-[15px] leading-[22px] text-[#6B6B6B]">
                    Senang bertemu lagi. Masuk untuk melihat zona peluang dan rencana jalurmu.
                  </p>

                  <form onSubmit={handleSubmitMasuk} className="mt-7 space-y-5">
                    <div>
                      <label htmlFor="email" className="block text-[13px] font-medium text-[#123B70]">
                        Email
                      </label>
                      <input
                        id="email"
                        type="email"
                        value={emailLogin}
                        onChange={(e) => setEmailLogin(e.target.value)}
                        placeholder="nama@email.com"
                        className="mt-2 w-full rounded-[10px] border border-[#8E8E8E] bg-white px-4 py-3 text-[15px] text-[#123B70] placeholder:text-[#6B6B6B] transition focus:border-[#028DEE] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="password" className="block text-[13px] font-medium text-[#123B70]">
                        Kata sandi
                      </label>
                      <div className="mt-2 flex items-center rounded-[10px] border border-[#8E8E8E] bg-white px-4 py-3 focus-within:border-[#028DEE]">
                        <input
                          id="password"
                          type={lihatPasswordLogin ? 'text' : 'password'}
                          value={passwordLogin}
                          onChange={(e) => setPasswordLogin(e.target.value)}
                          placeholder="Minimal 8 karakter"
                          className="w-full bg-transparent text-[15px] text-[#123B70] placeholder:text-[#6B6B6B] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setLihatPasswordLogin(!lihatPasswordLogin)}
                          aria-label={lihatPasswordLogin ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                          className="ml-2 cursor-pointer text-[#123B70] hover:opacity-75"
                        >
                          {lihatPasswordLogin ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1 text-[13px]">
                      <label className="flex cursor-pointer items-center gap-2 text-[#123B70]">
                        <input
                          type="checkbox"
                          checked={ingatSaya}
                          onChange={(e) => setIngatSaya(e.target.checked)}
                          className="h-4 w-4 cursor-pointer rounded-[4px] border border-[#D5DEE9] accent-[#0277CF]"
                        />
                        <span>Ingat saya</span>
                      </label>

                      <button
                        type="button"
                        onClick={() => gantiModeHalaman('forgot-password')}
                        className="cursor-pointer text-[#0266B0] underline underline-offset-2 hover:opacity-80"
                      >
                        Lupa kata sandi?
                      </button>
                    </div>

                    {pesanError && (
                      <p role="alert" className="rounded-[10px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] text-red-700">
                        {pesanError}
                      </p>
                    )}
                    {pesanInfo && (
                      <p role="status" className="rounded-[10px] border border-[#BFDDFB] bg-[#E8F4FF] px-3.5 py-2.5 text-[13px] text-[#123B70]">
                        {pesanInfo}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={sedangKirim}
                      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#0277CF] px-5 py-3 font-sans text-[15px] font-semibold tracking-[-0.01em] text-white transition hover:bg-[#0266B0] disabled:opacity-60"
                    >
                      <span>{sedangKirim ? 'Memproses...' : 'Masuk'}</span>
                      <ArrowRight className="h-4 w-4 stroke-[2.5]" />
                    </button>
                  </form>

                  <div className="my-6 flex items-center gap-3">
                    <span className="h-px flex-1 bg-[#E6ECF5]" />
                    <span className="text-[13px] text-[#6B6B6B]">atau</span>
                    <span className="h-px flex-1 bg-[#E6ECF5]" />
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setPesanError('');
                      setPesanInfo('Masuk dengan Google sedang disiapkan. Gunakan email dan kata sandi untuk saat ini.');
                    }}
                    className="flex w-full cursor-pointer items-center justify-center rounded-[10px] border border-[#028DEE] bg-white px-5 py-3 font-sans text-[15px] font-semibold tracking-[-0.01em] text-[#0266B0] transition hover:bg-[#E8F4FF]"
                  >
                    Masuk dengan Google
                  </button>

                  <p className="mt-5 text-center text-[13px] text-[#6B6B6B]">
                    Belum punya akun?{' '}
                    <button
                      type="button"
                      onClick={() => gantiModeHalaman('register')}
                      className="cursor-pointer font-medium text-[#0266B0] underline underline-offset-2 hover:opacity-80"
                    >
                      Daftar
                    </button>
                  </p>
                  <p className="mt-6 text-left text-[13px] leading-[18px] text-[#6B6B6B]">
                    Dengan masuk, kamu menyetujui kebijakan privasi.
                  </p>
                </>
              )}
            </section>
            </FadeContent>

            <FadeContent delay={120} y={14} duration={460} className="mt-2 w-full lg:mt-0">
            <aside className="w-full">
              <div className="ux-hover-lift flex flex-col rounded-[10px] border border-[#D5DEE9] bg-[#E8F4FF] p-4 md:p-5">
                <h2 className="text-[17px] leading-[24px] font-bold text-[#123B70]">Kenapa perlu akun?</h2>
                <p className="mt-2 text-[15px] leading-[22px] text-[#123B70]">
                  Profil dan pilihan prodimu tersimpan, jadi kamu tidak perlu mengisi ulang. Siswa lama dengan profil lengkap langsung ke dashboard.
                </p>
                <div className="mt-6 flex justify-center pt-2 pb-1">
                  <Image
                    src={adalahDaftar ? '/images/ilustrasi-daftar.svg' : '/images/pathy/ikon-halo.svg'}
                    alt={adalahDaftar ? 'Siswa SMA melambai di samping Pathy' : 'Maskot UniPath'}
                    width={adalahDaftar ? 347 : 236}
                    height={adalahDaftar ? 300 : 228}
                    unoptimized
                    className="h-32 w-auto object-contain transition-transform duration-500 hover:-translate-y-1 md:h-36"
                  />
                </div>
              </div>
            </aside>
            </FadeContent>
          </div>
        </div>
      )}

      {tampilkanAlertEmail && (
        <div role="dialog" aria-modal="true" aria-labelledby="judul-alert-email" className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 px-4 backdrop-blur-[1px]">
          <div className="ux-scale-in w-full max-w-[360px] rounded-[16px] border border-[#D5DEE9] bg-white p-5 shadow-xl">
            <div className="flex items-start justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#E8F4FF] text-[#123B70]">
                <Mail className="h-4 w-4 stroke-[2.2]" />
              </span>
              <button
                type="button"
                aria-label="Tutup notifikasi"
                onClick={() => setTampilkanAlertEmail(false)}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[#123B70] hover:bg-[#E8F4FF]"
              >
                <X className="h-4 w-4 stroke-[2.2]" />
              </button>
            </div>
            <h2 id="judul-alert-email" className="mt-5 font-heading text-[20px] font-bold tracking-[-0.02em] text-[#123B70]">
              Reset sandi belum tersedia
            </h2>
            <p className="mt-2 text-[13px] leading-[20px] text-[#123B70]">
              Fitur reset kata sandi lewat email belum aktif. Hubungi guru BK atau
              admin sekolah untuk bantuan masuk akunmu.
            </p>
            <button
              type="button"
              onClick={() => setTampilkanAlertEmail(false)}
              className="mt-6 flex w-full cursor-pointer items-center justify-center rounded-[10px] bg-[#0277CF] px-4 py-3 font-sans text-[14px] font-semibold tracking-[-0.01em] text-white transition hover:bg-[#0266B0]"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
