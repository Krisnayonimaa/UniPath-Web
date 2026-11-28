'use client';

import { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock, Mail } from 'lucide-react';

export default function HalamanLoginUnipath() {
  const [halamanAktif, setHalamanAktif] = useState('welcome');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [lihatPassword, setLihatPassword] = useState(false);
  const [ingatSaya, setIngatSaya] = useState(false);

  function handleSubmitLogin(e) {
    e.preventDefault();
  }

  if (halamanAktif === 'signin') {
    return (
      <main className="flex min-h-dvh justify-center bg-[#8e8e8e]">
        <div className="flex min-h-dvh w-full max-w-[420px] flex-col bg-white shadow-md">
          <header className="relative flex h-44 items-center justify-center bg-gradient-to-b from-[#04409A] to-[#1498EA] px-6 pb-8">
            <button
              type="button"
              onClick={() => setHalamanAktif('welcome')}
              className="absolute top-4 left-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/25"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali</span>
            </button>

            <img
              src="/images/logo-unipath.svg"
              alt="Unipath Logo"
              className="h-11 w-auto object-contain"
            />
          </header>

          <section className="-mt-7 flex-1 rounded-t-[36px] bg-white px-7 pt-8 pb-10">
            <div className="text-center">
              <h1 className="text-2xl font-bold text-[#1E1E1E]">Login</h1>
              <p className="mt-1 text-[14px] leading-[22px] text-[#1E1E1E]/80">
                Welcome to Unipath! login your account
              </p>
            </div>

            <form onSubmit={handleSubmitLogin} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-semibold text-[#1E1E1E]"
                >
                  Email
                </label>
                <div className="mt-1.5 flex items-center gap-3 rounded-xl bg-[#f1f3f6] px-4 py-3">
                  <Mail className="h-4 w-4 shrink-0 text-slate-500" />
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="w-full bg-transparent text-xs text-[#1E1E1E] placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-xs font-semibold text-[#1E1E1E]"
                >
                  Password
                </label>
                <div className="mt-1.5 flex items-center gap-3 rounded-xl bg-[#f1f3f6] px-4 py-3">
                  <Lock className="h-4 w-4 shrink-0 text-slate-500" />
                  <input
                    id="password"
                    type={lihatPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full bg-transparent text-xs text-[#1E1E1E] placeholder:text-slate-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setLihatPassword(!lihatPassword)}
                    className="cursor-pointer text-slate-600 transition hover:text-[#1E1E1E]"
                  >
                    {lihatPassword ? (
                      <Eye className="h-4 w-4" />
                    ) : (
                      <EyeOff className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="flex cursor-pointer items-center gap-2 text-[#1E1E1E]/80">
                  <input
                    type="checkbox"
                    checked={ingatSaya}
                    onChange={(e) => setIngatSaya(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-slate-300 accent-[#028DEE]"
                  />
                  <span>Remember me</span>
                </label>

                <button
                  type="button"
                  className="cursor-pointer font-medium text-[#1E1E1E] hover:underline"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                className="mt-2 w-full cursor-pointer rounded-full bg-[#028DEE] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#04409A]"
              >
                Log In
              </button>
            </form>

            <div className="my-5 text-center text-xs font-medium text-slate-500">
              Or
            </div>

            <div className="flex items-center justify-center gap-5">
              <button
                type="button"
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#f1f3f6] text-sm font-bold text-[#028DEE] transition hover:bg-slate-200"
              >
                G
              </button>
              <button
                type="button"
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#f1f3f6] text-sm font-bold text-[#04409A] transition hover:bg-slate-200"
              >
                f
              </button>
              <button
                type="button"
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#f1f3f6] text-sm font-bold text-[#1E1E1E] transition hover:bg-slate-200"
              >
                
              </button>
            </div>

            <p className="mt-6 text-center text-xs text-[#1E1E1E]/80">
              Don&apos;t have an account?{' '}
              <button
                type="button"
                className="cursor-pointer font-bold text-[#1E1E1E] hover:underline"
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