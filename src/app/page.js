'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, Eye, EyeOff } from 'lucide-react';
import SplashScreen from '@/components/SplashScreen';

const DAFTAR_SEKOLAH_BALI = [
  // Kota Denpasar
  'SMAN 1 Denpasar',
  'SMAN 2 Denpasar',
  'SMAN 3 Denpasar',
  'SMAN 4 Denpasar',
  'SMAN 5 Denpasar',
  'SMAN 6 Denpasar',
  'SMAN 7 Denpasar',
  'SMAN 8 Denpasar',
  'SMAN 9 Denpasar',
  'SMAN 10 Denpasar',
  'SMAN 11 Denpasar',
  'SMKN 1 Denpasar',
  'SMKN 2 Denpasar',
  'SMKN 3 Denpasar',
  'SMKN 4 Denpasar',
  'SMKN 5 Denpasar',
  'SMK TI Bali Global Denpasar',
  'SMAK Santo Yoseph Denpasar',
  'SMAS Kristen Harapan Denpasar',
  'SMAS Saraswati 1 Denpasar',
  'SMAS Dwijendra Denpasar',
  'SMAS PGRI 2 Denpasar',
  'SMAS Muhammadiyah 1 Denpasar',
  'SMAS Albanna Denpasar',
  'SMAS Tunas Daud Denpasar',
  'SMK PGRI 1 Denpasar',
  'SMK PGRI 2 Denpasar',
  'SMK PGRI 3 Denpasar',
  'SMK Saraswati 1 Denpasar',
  'SMK Kesehatan Bali Medika Denpasar',
  'SMK Pariwisata Triatma Jaya Denpasar',

  // Kabupaten Badung
  'SMAN 1 Kuta',
  'SMAN 2 Kuta',
  'SMAN 1 Kuta Selatan',
  'SMAN 2 Kuta Selatan',
  'SMAN 1 Kuta Utara',
  'SMAN 2 Kuta Utara',
  'SMAN 1 Mengwi',
  'SMAN 2 Mengwi',
  'SMAN 1 Abiansemal',
  'SMAN 2 Abiansemal',
  'SMAN 1 Petang',
  'SMKN 1 Kuta Selatan',
  'SMKN 1 Petang',
  'SMK TI Bali Global Jimbaran',
  'SMK TI Bali Global Badung',
  'SMK Pariwisata Dalung',
  'SMAS Katolik Thomas Aquino Padangtawang',
  'SMAS Jembatan Budaya Kuta',

  // Kabupaten Gianyar
  'SMAN 1 Gianyar',
  'SMAN 2 Gianyar',
  'SMAN 1 Sukawati',
  'SMAN 2 Sukawati',
  'SMAN 1 Ubud',
  'SMAN 1 Blahbatuh',
  'SMAN 1 Tampaksiring',
  'SMAN 1 Tegallalang',
  'SMAN 1 Payangan',
  'SMKN 1 Gianyar',
  'SMKN 1 Sukawati',
  'SMKN 1 Tampaksiring',
  'SMKN 1 Tegallalang',
  'SMKN 2 Tegallalang',
  'SMK PGRI Blahbatuh',

  // Kabupaten Tabanan
  'SMAN 1 Tabanan',
  'SMAN 2 Tabanan',
  'SMAN 1 Kediri Tabanan',
  'SMAN 1 Kerambitan',
  'SMAN 1 Marga',
  'SMAN 1 Penebel',
  'SMAN 1 Baturiti',
  'SMAN 1 Pupuan',
  'SMAN 1 Selemadeg',
  'SMKN 1 Tabanan',
  'SMKN 2 Tabanan',
  'SMKN 3 Tabanan',
  'SMK Saraswati 1 Tabanan',

  // Kabupaten Buleleng
  'SMAN 1 Singaraja',
  'SMAN 2 Singaraja',
  'SMAN 3 Singaraja',
  'SMAN 4 Singaraja',
  'SMAN 1 Seririt',
  'SMAN 1 Banjar',
  'SMAN 1 Sukasada',
  'SMAN 1 Sawan',
  'SMAN 1 Kubutambahan',
  'SMAN 1 Tejakula',
  'SMAN 1 Busungbiu',
  'SMAN 1 Gerokgak',
  'SMKN 1 Singaraja',
  'SMKN 2 Singaraja',
  'SMKN 3 Singaraja',
  'SMKN 1 Seririt',
  'SMKN 1 Sukasada',
  'SMKN 1 Kubutambahan',
  'SMK TI Bali Global Singaraja',

  // Kabupaten Karangasem
  'SMAN 1 Amlapura',
  'SMAN 2 Amlapura',
  'SMAN 3 Amlapura',
  'SMAN 1 Bebandem',
  'SMAN 1 Selat',
  'SMAN 1 Rendang',
  'SMAN 1 Sidemen',
  'SMAN 1 Manggis',
  'SMAN 1 Abang',
  'SMAN 1 Kubu',
  'SMKN 1 Amlapura',
  'SMKN 1 Abang',
  'SMKN 1 Kubu',
  'SMKN 1 Manggis',

  // Kabupaten Klungkung
  'SMAN 1 Semarapura',
  'SMAN 2 Semarapura',
  'SMAN 1 Banjarangkan',
  'SMAN 1 Dawan',
  'SMAN 1 Nusa Penida',
  'SMKN 1 Klungkung',
  'SMKN 1 Nusa Penida',

  // Kabupaten Bangli
  'SMAN 1 Bangli',
  'SMAN 2 Bangli',
  'SMAN 1 Susut',
  'SMAN 1 Tembuku',
  'SMAN 1 Kintamani',
  'SMKN 1 Bangli',
  'SMKN 2 Bangli',
  'SMKN 3 Bangli',
  'SMKN 1 Susut',
  'SMKN 1 Tembuku',
  'SMKN 1 Kintamani',

  // Kabupaten Jembrana
  'SMAN 1 Negara',
  'SMAN 2 Negara',
  'SMAN 3 Negara',
  'SMAN 1 Mendoyo',
  'SMAN 1 Pekutatan',
  'SMAN 1 Melaya',
  'SMKN 1 Negara',
  'SMKN 2 Negara',
  'SMKN 3 Negara',
  'SMKN 4 Negara',
];

export default function HalamanAuthUnipath() {
  const [tampilkanSplash, setTampilkanSplash] = useState(true);
  const [modeHalaman, setModeHalaman] = useState('login'); // 'login' | 'register'
  const [sedangTransisiHalaman, setSedangTransisiHalaman] = useState(false);

  // State Halaman Masuk
  const [emailLogin, setEmailLogin] = useState('');
  const [passwordLogin, setPasswordLogin] = useState('');
  const [lihatPasswordLogin, setLihatPasswordLogin] = useState(false);
  const [ingatSaya, setIngatSaya] = useState(false);

  // State Halaman Buat Akun
  const [namaLengkap, setNamaLengkap] = useState('');
  const [emailDaftar, setEmailDaftar] = useState('');
  const [asalSekolah, setAsalSekolah] = useState('');
  const [dropdownSekolahTerbuka, setDropdownSekolahTerbuka] = useState(false);
  const [passwordDaftar, setPasswordDaftar] = useState('');
  const [lihatPasswordDaftar, setLihatPasswordDaftar] = useState(false);
  const [ulangiPassword, setUlangiPassword] = useState('');
  const [lihatUlangiPassword, setLihatUlangiPassword] = useState(false);
  const [setujuKebijakan, setSetujuKebijakan] = useState(true);

  const containerSekolahRef = useRef(null);
  const inputSekolahRef = useRef(null);

  const sekolahTerfilter = DAFTAR_SEKOLAH_BALI.filter((sekolah) =>
    sekolah.toLowerCase().includes(asalSekolah.trim().toLowerCase())
  );

  useEffect(() => {
    if (!tampilkanSplash) {
      const frame = requestAnimationFrame(() => {
        setSedangTransisiHalaman(false);
      });
      return () => cancelAnimationFrame(frame);
    }
  }, [tampilkanSplash]);

  useEffect(() => {
    function handleKlikLuarDropdown(e) {
      if (
        containerSekolahRef.current &&
        !containerSekolahRef.current.contains(e.target)
      ) {
        setDropdownSekolahTerbuka(false);
      }
    }

    document.addEventListener('mousedown', handleKlikLuarDropdown);
    return () => {
      document.removeEventListener('mousedown', handleKlikLuarDropdown);
    };
  }, []);

  function gantiModeHalaman(tujuan) {
    if (tujuan === modeHalaman || sedangTransisiHalaman) return;
    setDropdownSekolahTerbuka(false);
    setSedangTransisiHalaman(true);
    setTimeout(() => {
      setModeHalaman(tujuan);
      window.scrollTo({ top: 0, behavior: 'instant' });
      requestAnimationFrame(() => {
        setSedangTransisiHalaman(false);
      });
    }, 200);
  }

  function handleSubmitMasuk(e) {
    e.preventDefault();
  }

  function handleSubmitDaftar(e) {
    e.preventDefault();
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

  return (
    <div
      className={`flex min-h-dvh flex-col bg-white transition-all duration-300 ease-out ${
        sedangTransisiHalaman
          ? 'translate-y-1.5 opacity-0'
          : 'translate-y-0 opacity-100'
      }`}
    >
      {/* Header: Logo UniPath di pojok kiri atas tanpa hamburger menu */}
      <header className="w-full border-b border-[#E6ECF5] bg-white">
        <div className="mx-auto flex w-full max-w-[1140px] items-center px-5 py-4 md:px-10 lg:max-w-none lg:px-8">
          <img
            src="/images/logo-unipath3.svg"
            alt="UniPath Logo"
            className="h-8 w-auto object-contain md:h-9"
          />
        </div>
      </header>

      {/* Konten Utama: 1 kolom di Mobile & Tablet, 2 kolom sejajar atas di Desktop */}
      <main className="mx-auto flex w-full max-w-[1140px] flex-1 items-start px-5 pt-7 pb-11 md:px-10 md:pt-10 md:pb-14 lg:items-start lg:px-12 lg:pt-12 lg:pb-14">
        <div className="grid w-full grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* Kolom Kiri: Heading, Form & Tautan */}
          <section className="w-full lg:col-span-7 lg:max-w-[540px]">
            {adalahDaftar ? (
              <>
                <h1 className="font-[family-name:var(--font-fredoka)] text-[28px] leading-none font-bold tracking-normal text-[#123B70] md:text-[32px]">
                  Buat{' '}
                  <span className="font-bold text-[#028DEE]">akun</span>
                </h1>

                <p className="mt-4 font-[family-name:var(--font-inter)] text-[15px] leading-[22px] font-normal text-[#6B6B6B]">
                  Gratis. Profil dan pilihan prodimu tersimpan, jadi tidak perlu mengisi ulang.
                </p>

                <form onSubmit={handleSubmitDaftar} className="mt-7 space-y-5">
                  {/* Nama lengkap */}
                  <div>
                    <label
                      htmlFor="nama-lengkap"
                      className="block font-[family-name:var(--font-inter)] text-[13px] leading-[18px] font-medium text-[#123B70]"
                    >
                      Nama lengkap
                    </label>
                    <input
                      id="nama-lengkap"
                      type="text"
                      value={namaLengkap}
                      onChange={(e) => setNamaLengkap(e.target.value)}
                      placeholder="Contoh: Ni Luh Ayu Lestari"
                      className="mt-2 w-full rounded-[10px] border border-[#D5DEE9] bg-white px-4 py-3 font-[family-name:var(--font-inter)] text-[15px] leading-[22px] font-normal text-[#123B70] placeholder:text-[#6B6B6B] transition focus:border-[#028DEE] focus:outline-none"
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label
                      htmlFor="email-daftar"
                      className="block font-[family-name:var(--font-inter)] text-[13px] leading-[18px] font-medium text-[#123B70]"
                    >
                      Email
                    </label>
                    <input
                      id="email-daftar"
                      type="email"
                      value={emailDaftar}
                      onChange={(e) => setEmailDaftar(e.target.value)}
                      placeholder="nama@email.com"
                      className="mt-2 w-full rounded-[10px] border border-[#D5DEE9] bg-white px-4 py-3 font-[family-name:var(--font-inter)] text-[15px] leading-[22px] font-normal text-[#123B70] placeholder:text-[#6B6B6B] transition focus:border-[#028DEE] focus:outline-none"
                    />
                  </div>

                  {/* Asal sekolah: 1 ikon ChevronDown yang bisa diklik + pencarian */}
                  <div ref={containerSekolahRef} className="relative">
                    <label
                      htmlFor="asal-sekolah"
                      className="block font-[family-name:var(--font-inter)] text-[13px] leading-[18px] font-medium text-[#123B70]"
                    >
                      Asal sekolah
                    </label>
                    <div className="mt-2 flex items-center rounded-[10px] border border-[#D5DEE9] bg-white px-4 py-3 transition focus-within:border-[#028DEE]">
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
                        className="w-full bg-transparent pr-2 font-[family-name:var(--font-inter)] text-[15px] leading-[22px] font-normal text-[#123B70] placeholder:text-[#6B6B6B] focus:outline-none"
                      />
                      <button
                        type="button"
                        aria-label="Buka atau tutup daftar asal sekolah"
                        onClick={() => {
                          const kondisiBaru = !dropdownSekolahTerbuka;
                          setDropdownSekolahTerbuka(kondisiBaru);
                          if (kondisiBaru && inputSekolahRef.current) {
                            inputSekolahRef.current.focus();
                          }
                        }}
                        className="ml-1 flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-[#123B70] transition hover:bg-[#E8F4FF]"
                      >
                        <ChevronDown
                          className={`h-4 w-4 transition-transform duration-200 ${
                            dropdownSekolahTerbuka ? 'rotate-180' : 'rotate-0'
                          }`}
                        />
                      </button>
                    </div>

                    {dropdownSekolahTerbuka && (
                      <ul
                        role="listbox"
                        aria-label="Daftar SMA dan SMK di Bali"
                        className="absolute z-30 mt-1.5 max-h-56 w-full overflow-y-auto rounded-[10px] border border-[#D5DEE9] bg-white py-1.5 shadow-lg"
                      >
                        {sekolahTerfilter.length > 0 ? (
                          sekolahTerfilter.map((sekolah) => (
                            <li key={sekolah}>
                              <button
                                type="button"
                                onClick={() => {
                                  setAsalSekolah(sekolah);
                                  setDropdownSekolahTerbuka(false);
                                }}
                                className={`flex w-full cursor-pointer items-center px-4 py-2.5 text-left font-[family-name:var(--font-inter)] text-[14px] leading-[20px] transition ${
                                  asalSekolah === sekolah
                                    ? 'bg-[#E8F4FF] font-semibold text-[#0266B0]'
                                    : 'font-normal text-[#123B70] hover:bg-[#F3F8FF]'
                                }`}
                              >
                                {sekolah}
                              </button>
                            </li>
                          ))
                        ) : (
                          <li className="px-4 py-2.5 font-[family-name:var(--font-inter)] text-[13px] text-[#6B6B6B]">
                            Sekolah tidak ditemukan di daftar. Kamu tetap bisa mengetiknya secara manual.
                          </li>
                        )}
                      </ul>
                    )}
                  </div>

                  {/* Kata sandi */}
                  <div>
                    <label
                      htmlFor="password-daftar"
                      className="block font-[family-name:var(--font-inter)] text-[13px] leading-[18px] font-medium text-[#123B70]"
                    >
                      Kata sandi
                    </label>
                    <div className="mt-2 flex items-center rounded-[10px] border border-[#D5DEE9] bg-white px-4 py-3 transition focus-within:border-[#028DEE]">
                      <input
                        id="password-daftar"
                        type={lihatPasswordDaftar ? 'text' : 'password'}
                        value={passwordDaftar}
                        onChange={(e) => setPasswordDaftar(e.target.value)}
                        placeholder="Minimal 8 karakter, huruf dan angka"
                        className="w-full bg-transparent font-[family-name:var(--font-inter)] text-[15px] leading-[22px] font-normal text-[#123B70] placeholder:text-[#6B6B6B] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setLihatPasswordDaftar(!lihatPasswordDaftar)
                        }
                        aria-label={
                          lihatPasswordDaftar
                            ? 'Sembunyikan kata sandi'
                            : 'Tampilkan kata sandi'
                        }
                        className="ml-2 cursor-pointer text-[#123B70] transition hover:opacity-75"
                      >
                        {lihatPasswordDaftar ? (
                          <Eye className="h-5 w-5" />
                        ) : (
                          <EyeOff className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Ulangi kata sandi */}
                  <div>
                    <label
                      htmlFor="ulangi-password"
                      className="block font-[family-name:var(--font-inter)] text-[13px] leading-[18px] font-medium text-[#123B70]"
                    >
                      Ulangi kata sandi
                    </label>
                    <div className="mt-2 flex items-center rounded-[10px] border border-[#D5DEE9] bg-white px-4 py-3 transition focus-within:border-[#028DEE]">
                      <input
                        id="ulangi-password"
                        type={lihatUlangiPassword ? 'text' : 'password'}
                        value={ulangiPassword}
                        onChange={(e) => setUlangiPassword(e.target.value)}
                        placeholder="Ketik ulang kata sandi"
                        className="w-full bg-transparent font-[family-name:var(--font-inter)] text-[15px] leading-[22px] font-normal text-[#123B70] placeholder:text-[#6B6B6B] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setLihatUlangiPassword(!lihatUlangiPassword)
                        }
                        aria-label={
                          lihatUlangiPassword
                            ? 'Sembunyikan ulangi kata sandi'
                            : 'Tampilkan ulangi kata sandi'
                        }
                        className="ml-2 cursor-pointer text-[#123B70] transition hover:opacity-75"
                      >
                        {lihatUlangiPassword ? (
                          <Eye className="h-5 w-5" />
                        ) : (
                          <EyeOff className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Checkbox persetujuan #0277CF */}
                  <div className="pt-0.5 font-[family-name:var(--font-inter)] text-[12px] leading-[18px]">
                    <label className="flex cursor-pointer items-center gap-2 font-normal text-[#6B6B6B]">
                      <input
                        type="checkbox"
                        checked={setujuKebijakan}
                        onChange={(e) => setSetujuKebijakan(e.target.checked)}
                        className="h-4 w-4 cursor-pointer rounded-[4px] border border-[#0277CF] accent-[#0277CF]"
                      />
                      <span>Saya setuju dengan kebijakan privasi UniPath.</span>
                    </label>
                  </div>

                  {/* Tombol Daftar */}
                  <button
                    type="submit"
                    className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#0277CF] px-5 py-3 font-[family-name:var(--font-fredoka)] text-[15px] leading-none font-bold text-white transition hover:bg-[#0266B0]"
                  >
                    <span>Daftar</span>
                    <ArrowRight className="h-4 w-4 stroke-[2.5]" />
                  </button>
                </form>

                {/* Pemisah Horizontal "atau" */}
                <div className="my-6 flex items-center gap-3">
                  <span className="h-px flex-1 bg-[#E6ECF5]" />
                  <span className="font-[family-name:var(--font-inter)] text-[13px] leading-[18px] font-normal text-[#6B6B6B]">
                    atau
                  </span>
                  <span className="h-px flex-1 bg-[#E6ECF5]" />
                </div>

                {/* Tombol Daftar dengan Google */}
                <button
                  type="button"
                  className="flex w-full cursor-pointer items-center justify-center rounded-[10px] border border-[#028DEE] bg-white px-5 py-3 font-[family-name:var(--font-fredoka)] text-[15px] leading-none font-bold text-[#0266B0] transition hover:bg-[#E8F4FF]"
                >
                  Daftar dengan Google
                </button>

                {/* Tautan ke Halaman Masuk */}
                <p className="mt-5 mb-2 text-center font-[family-name:var(--font-inter)] text-[13px] leading-[18px] font-normal text-[#6B6B6B] lg:mb-0">
                  Sudah punya akun?{' '}
                  <button
                    type="button"
                    onClick={() => gantiModeHalaman('login')}
                    className="cursor-pointer font-medium text-[#0266B0] underline underline-offset-2 transition hover:opacity-80"
                  >
                    Masuk
                  </button>
                </p>
              </>
            ) : (
              <>
                <h1 className="font-[family-name:var(--font-fredoka)] text-[28px] leading-none font-bold tracking-normal text-[#123B70] md:text-[32px]">
                  Masuk ke{' '}
                  <span className="font-bold text-[#028DEE]">akunmu</span>
                </h1>

                <p className="mt-4 font-[family-name:var(--font-inter)] text-[15px] leading-[22px] font-normal text-[#6B6B6B]">
                  Senang bertemu lagi. Masuk untuk melihat zona peluang dan rencana jalurmu.
                </p>

                <form onSubmit={handleSubmitMasuk} className="mt-7 space-y-5">
                  {/* Input Email */}
                  <div>
                    <label
                      htmlFor="email"
                      className="block font-[family-name:var(--font-inter)] text-[13px] leading-[18px] font-medium text-[#123B70]"
                    >
                      Email
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={emailLogin}
                      onChange={(e) => setEmailLogin(e.target.value)}
                      placeholder="nama@email.com"
                      className="mt-2 w-full rounded-[10px] border border-[#D5DEE9] bg-white px-4 py-3 font-[family-name:var(--font-inter)] text-[15px] leading-[22px] font-normal text-[#123B70] placeholder:text-[#6B6B6B] transition focus:border-[#028DEE] focus:outline-none"
                    />
                  </div>

                  {/* Input Kata Sandi */}
                  <div>
                    <label
                      htmlFor="password"
                      className="block font-[family-name:var(--font-inter)] text-[13px] leading-[18px] font-medium text-[#123B70]"
                    >
                      Kata sandi
                    </label>
                    <div className="mt-2 flex items-center rounded-[10px] border border-[#D5DEE9] bg-white px-4 py-3 transition focus-within:border-[#028DEE]">
                      <input
                        id="password"
                        type={lihatPasswordLogin ? 'text' : 'password'}
                        value={passwordLogin}
                        onChange={(e) => setPasswordLogin(e.target.value)}
                        placeholder="Minimal 8 karakter"
                        className="w-full bg-transparent font-[family-name:var(--font-inter)] text-[15px] leading-[22px] font-normal text-[#123B70] placeholder:text-[#6B6B6B] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setLihatPasswordLogin(!lihatPasswordLogin)}
                        aria-label={
                          lihatPasswordLogin
                            ? 'Sembunyikan kata sandi'
                            : 'Tampilkan kata sandi'
                        }
                        className="ml-2 cursor-pointer text-[#123B70] transition hover:opacity-75"
                      >
                        {lihatPasswordLogin ? (
                          <Eye className="h-5 w-5" />
                        ) : (
                          <EyeOff className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Baris Ingat Saya & Lupa Kata Sandi */}
                  <div className="flex items-center justify-between pt-1 font-[family-name:var(--font-inter)] text-[13px] leading-[18px]">
                    <label className="flex cursor-pointer items-center gap-2 font-normal text-[#123B70]">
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
                      className="cursor-pointer font-normal text-[#0266B0] underline underline-offset-2 transition hover:opacity-80"
                    >
                      Lupa kata sandi?
                    </button>
                  </div>

                  {/* Tombol Masuk */}
                  <button
                    type="submit"
                    className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#0277CF] px-5 py-3 font-[family-name:var(--font-fredoka)] text-[15px] leading-none font-bold text-white transition hover:bg-[#0266B0]"
                  >
                    <span>Masuk</span>
                    <ArrowRight className="h-4 w-4 stroke-[2.5]" />
                  </button>
                </form>

                {/* Pemisah Horizontal "atau" */}
                <div className="my-6 flex items-center gap-3">
                  <span className="h-px flex-1 bg-[#E6ECF5]" />
                  <span className="font-[family-name:var(--font-inter)] text-[13px] leading-[18px] font-normal text-[#6B6B6B]">
                    atau
                  </span>
                  <span className="h-px flex-1 bg-[#E6ECF5]" />
                </div>

                {/* Tombol Masuk dengan Google */}
                <button
                  type="button"
                  className="flex w-full cursor-pointer items-center justify-center rounded-[10px] border border-[#028DEE] bg-white px-5 py-3 font-[family-name:var(--font-fredoka)] text-[15px] leading-none font-bold text-[#0266B0] transition hover:bg-[#E8F4FF]"
                >
                  Masuk dengan Google
                </button>

                {/* Tautan ke Halaman Daftar */}
                <p className="mt-5 text-center font-[family-name:var(--font-inter)] text-[13px] leading-[18px] font-normal text-[#6B6B6B]">
                  Belum punya akun?{' '}
                  <button
                    type="button"
                    onClick={() => gantiModeHalaman('register')}
                    className="cursor-pointer font-medium text-[#0266B0] underline underline-offset-2 transition hover:opacity-80"
                  >
                    Daftar
                  </button>
                </p>

                {/* Kebijakan privasi */}
                <p className="mt-6 mb-2 text-center font-[family-name:var(--font-inter)] text-[12px] leading-[18px] font-normal text-[#6B6B6B] lg:mb-0 lg:text-left">
                  Dengan masuk, kamu menyetujui kebijakan privasi.
                </p>
              </>
            )}
          </section>

          {/* Kolom Kanan (Desktop) sejajar top dengan Heading / Bawah (Mobile & Tablet) */}
          <aside className="mt-2 w-full lg:col-span-5 lg:mt-0">
            <div className="flex flex-col rounded-[10px] border border-[#D5DEE9] bg-[#E8F4FF] p-4 md:p-5">
              <h2 className="font-[family-name:var(--font-inter)] text-[15px] leading-[22px] font-bold text-[#123B70]">
                Kenapa perlu akun?
              </h2>
              <p className="mt-2 font-[family-name:var(--font-inter)] text-[13px] leading-[20px] font-normal text-[#123B70]">
                Profil dan pilihan prodimu tersimpan, jadi kamu tidak perlu mengisi ulang. Siswa lama dengan profil lengkap langsung ke dashboard.
              </p>

              <div className="mt-6 flex justify-center pt-2 pb-1">
                <img
                  src={
                    adalahDaftar
                      ? '/images/ilustrasi-daftar.svg'
                      : '/images/maskot-burung.svg'
                  }
                  alt={
                    adalahDaftar
                      ? 'Ilustrasi Buat Akun UniPath'
                      : 'Maskot UniPath'
                  }
                  className="h-32 w-auto object-contain md:h-36"
                />
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* Footer Biru Tua */}
      <footer className="w-full bg-[#123B70]">
        <div className="mx-auto flex w-full max-w-[1140px] flex-col gap-2.5 px-5 py-5 font-[family-name:var(--font-inter)] text-[12px] leading-[18px] md:flex-row md:items-center md:justify-between md:px-10 lg:px-12">
          <p className="font-normal text-[#C9D9EE]">
            © 2026 UniPath · Data: SNPMB 2026 · referensi seleksi 2026
          </p>

          <nav
            aria-label="Tautan Footer"
            className="flex flex-wrap items-center gap-4 font-medium text-white"
          >
            <a
              href="#kebijakan-privasi"
              className="underline underline-offset-2 hover:opacity-80"
            >
              Kebijakan privasi
            </a>
            <a href="#faq" className="underline underline-offset-2 hover:opacity-80">
              FAQ
            </a>
            <a
              href="#tentang-kami"
              className="underline underline-offset-2 hover:opacity-80"
            >
              Tentang kami
            </a>
            <a
              href="#sumber-data"
              className="underline underline-offset-2 hover:opacity-80"
            >
              Sumber data
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}