'use client';

import { useState } from 'react';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import SplashScreen from '@/components/SplashScreen';

export default function HalamanLoginUnipath() {
  const [tampilkanSplash, setTampilkanSplash] = useState(true);
  const [halamanAktif, setHalamanAktif] = useState('welcome');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [lihatPassword, setLihatPassword] = useState(false);
  const [ingatSaya, setIngatSaya] = useState(false);

  function handleSubmitLogin(e) {
    e.preventDefault();
  }

  if (tampilkanSplash) {
    return (
      <SplashScreen
        durasiMs={2400}
        onSelesai={() => setTampilkanSplash(false)}
      />
    );
  }

  if (halamanAktif === 'signin') {
    return (
      <main className="flex min-h-dvh justify-center bg-[#8e8e8e]">
        <div className="flex min-h-dvh w-full max-w-[420px] flex-col bg-white shadow-md">
          <header className="relative w-full">
            <img
              src="/images/wave2.svg"
              alt=""
              className="block h-auto w-full"
            />

            <div className="absolute inset-x-0 top-9 z-10 flex justify-center px-6">
              <img
                src="/images/logo-unipath.svg"
                alt="Unipath Logo"
                className="h-11 w-auto object-contain"
              />
            </div>
          </header>

          <section className="relative z-10 -mt-14 flex-1 rounded-t-[36px] bg-white px-7 pt-8 pb-9">
            <div className="text-center">
              <h1 className="font-[family-name:var(--font-fredoka)] text-[24px] font-bold text-[#2B2B2B]">
                Login
              </h1>
              <p className="mt-1 text-[14px] leading-[22px] font-normal text-[#2B2B2B]">
                Welcome to Unipath! login your account
              </p>
            </div>

            <form onSubmit={handleSubmitLogin} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="block text-[14px] leading-[22px] font-medium text-[#2B2B2B]"
                >
                  Email
                </label>
                <div className="mt-1.5 flex items-center gap-3 rounded-2xl bg-[#EFEFEF] px-4 py-3.5">
                  <Mail className="h-5 w-5 shrink-0 text-[#2B2B2B]" />
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="w-full bg-transparent text-[14px] leading-[22px] font-medium text-[#2B2B2B] placeholder:text-[#2B2B2B]/60 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-[14px] leading-[22px] font-medium text-[#2B2B2B]"
                >
                  Password
                </label>
                <div className="mt-1.5 flex items-center gap-3 rounded-2xl bg-[#EFEFEF] px-4 py-3.5">
                  <Lock className="h-5 w-5 shrink-0 text-[#2B2B2B]" />
                  <input
                    id="password"
                    type={lihatPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full bg-transparent text-[14px] leading-[22px] font-medium text-[#2B2B2B] placeholder:text-[#2B2B2B]/60 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setLihatPassword(!lihatPassword)}
                    aria-label={
                      lihatPassword
                        ? 'Sembunyikan kata sandi'
                        : 'Tampilkan kata sandi'
                    }
                    className="cursor-pointer text-[#2B2B2B] transition hover:opacity-75"
                  >
                    {lihatPassword ? (
                      <Eye className="h-5 w-5" />
                    ) : (
                      <EyeOff className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-0.5 text-[14px] leading-[22px]">
                <label className="flex cursor-pointer items-center gap-2 font-normal text-[#2B2B2B]">
                  <input
                    type="checkbox"
                    checked={ingatSaya}
                    onChange={(e) => setIngatSaya(e.target.checked)}
                    className="h-[18px] w-[18px] cursor-pointer rounded-[6px] border border-[#2B2B2B] accent-[#028DEE]"
                  />
                  <span>Remember me</span>
                </label>

                <button
                  type="button"
                  className="cursor-pointer font-normal text-[#2B2B2B] hover:underline"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                className="mt-2 w-full cursor-pointer rounded-full bg-[#028DEE] py-3.5 text-[16px] font-semibold text-white shadow-sm transition hover:bg-[#04409A]"
              >
                Log In
              </button>
            </form>

            <div className="my-5 text-center text-[14px] leading-[22px] font-normal text-[#2B2B2B]">
              Or
            </div>

            <div className="flex items-center justify-center gap-5">
              <button
                type="button"
                aria-label="Login dengan Google"
                className="flex h-[50px] w-[50px] cursor-pointer items-center justify-center rounded-[25px] bg-[#EFEFEF] transition hover:brightness-95"
              >
                <img
                  src="/images/googleicon.svg"
                  alt="Google"
                  className="h-6 w-6 object-contain"
                />
              </button>

              <button
                type="button"
                aria-label="Login dengan Facebook"
                className="flex h-[50px] w-[50px] cursor-pointer items-center justify-center rounded-[25px] bg-[#EFEFEF] transition hover:brightness-95"
              >
                <img
                  src="/images/facebookicon.svg"
                  alt="Facebook"
                  className="h-6 w-6 object-contain"
                />
              </button>

              <button
                type="button"
                aria-label="Login dengan Apple"
                className="flex h-[50px] w-[50px] cursor-pointer items-center justify-center rounded-[25px] bg-[#EFEFEF] transition hover:brightness-95"
              >
                <img
                  src="/images/appleicon.svg"
                  alt="Apple"
                  className="h-6 w-6 object-contain"
                />
              </button>
            </div>

            <p className="mt-6 text-center text-[14px] leading-[22px] font-normal text-[#2B2B2B]">
              Don&apos;t have an account?{' '}
              <button
                type="button"
                className="cursor-pointer font-semibold text-[#2B2B2B] hover:underline"
              >
                Create an account
              </button>
            </p>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-dvh justify-center bg-[#8e8e8e]">
      <div className="flex min-h-dvh w-full max-w-[420px] flex-col justify-between bg-[#f4f5f7] shadow-md">
        <div>
          <header className="relative w-full">
            <img
              src="/images/wave.svg"
              alt=""
              className="block h-auto w-full"
            />
            <div className="absolute inset-0 flex items-center justify-center pb-5">
              <img
                src="/images/logo-unipath.svg"
                alt="Unipath Logo"
                className="h-11 w-auto object-contain"
              />
            </div>
          </header>

          <section className="mt-6 px-6 text-center">
            <div className="mx-auto max-w-[355px]">
              <h1 className="font-[family-name:var(--font-fredoka)] text-[32px] leading-[1.15] font-bold text-[#042B60] sm:text-[36px]">
                Mulai Perjalananmu
                <span className="block font-bold">
                  Menuju{' '}
                  <span className="font-extrabold text-[#028DEE]">
                    PTN impian
                  </span>
                </span>
              </h1>
              <p className="mx-auto mt-3 max-w-[330px] text-[14px] leading-[22px] font-normal text-[#1E1E1E]/80">
                Jelajahi pilihan kampus, pahami jalur masuk, dan rencanakan langkah terbaik untuk masa depanmu.
              </p>
            </div>

            <div className="mt-7 flex w-full justify-center">
              <img
                src="/images/kampus.svg"
                alt="Ilustrasi Kampus Unipath"
                className="h-48 w-auto object-contain"
              />
            </div>
          </section>
        </div>

        <div className="w-full space-y-3 px-6 pt-4 pb-8">
          <button
            type="button"
            onClick={() => setHalamanAktif('signin')}
            className="w-full cursor-pointer rounded-xl bg-[#028DEE] py-3.5 text-xs font-bold tracking-wider text-white uppercase shadow-sm transition hover:bg-[#04409A]"
          >
            SIGN IN
          </button>

          <button
            type="button"
            className="w-full cursor-pointer rounded-xl border-[1.5px] border-[#028DEE] bg-white py-3.5 text-xs font-bold tracking-wider text-[#028DEE] uppercase transition hover:bg-sky-50"
          >
            REGISTER NOW
          </button>
        </div>
      </div>
    </main>
  );
}