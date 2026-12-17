'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { bacaLocalArray, KUNCI_SELESAI } from './roadmap-progress';

const SiswaDataContext = createContext(null);

async function fetchSiswaSnapshot() {
  const [profRes, ciRes] = await Promise.all([
    fetch('/api/profile'),
    fetch('/api/checkin'),
  ]);

  if (profRes.status === 401) {
    return { unauthorized: true };
  }

  const profJson = await profRes.json().catch(() => null);
  if (!profRes.ok) {
    return { error: profJson?.error || 'Gagal memuat data siswa.' };
  }

  const ciJson = ciRes.ok ? await ciRes.json().catch(() => null) : null;
  return {
    unauthorized: false,
    error: '',
    user: profJson?.user || null,
    profile: profJson?.profile || null,
    portfolio: profJson?.portfolio || null,
    checkins: Array.isArray(ciJson?.data) ? ciJson.data : null,
  };
}

/** Ambil JSON dengan batas waktu dan satu kali coba ulang singkat. */
async function ambilDenganUlang(url) {
  const ambil = async () => {
    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  };
  try {
    return await ambil();
  } catch {
    await new Promise((lanjut) => setTimeout(lanjut, 800));
    return ambil();
  }
}

async function simpanRoadmapSelesai(daftar) {
  const res = await fetch('/api/profile', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ roadmap_selesai: daftar }),
  });
  if (!res.ok) {
    const json = await res.json().catch(() => null);
    throw new Error(json?.error || 'Progres roadmap belum tersimpan. Coba lagi ya.');
  }
}

/**
 * Cache bersama sesi siswa untuk menghindari fetch ulang /api/profile dan /api/checkin tiap pindah tab.
 */
export function SiswaDataProvider({ children }) {
  const [loading, setLoading] = useState(true);
  const [unauthorized, setUnauthorized] = useState(false);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [portfolio, setPortfolio] = useState(null);
  const [checkins, setCheckins] = useState([]);
  const [roadmapSteps, setRoadmapSteps] = useState([]);
  const [roadmapLoaded, setRoadmapLoaded] = useState(false);
  const [roadmapGagal, setRoadmapGagal] = useState(false);

  const [roadmapSelesai, setRoadmapSelesai] = useState([]);
  const [roadmapError, setRoadmapError] = useState('');
  const roadmapSelesaiRef = useRef([]);
  const antreanRoadmapRef = useRef(Promise.resolve());
  const sudahMigrasiRef = useRef(false);

  const roadmapPromiseRef = useRef(null);

  const terapkanRoadmapSelesai = useCallback((daftar) => {
    roadmapSelesaiRef.current = daftar;
    setRoadmapSelesai(daftar);
  }, []);

  // Simpan berurutan supaya centang cepat tidak saling menimpa di server.
  const antreSimpanRoadmap = useCallback(() => {
    const simpan = antreanRoadmapRef.current.then(() =>
      simpanRoadmapSelesai(roadmapSelesaiRef.current)
    );
    antreanRoadmapRef.current = simpan.catch(() => {});
    return simpan;
  }, []);

  const toggleRoadmapSelesai = useCallback(
    (id) => {
      const balik = () => {
        const kini = roadmapSelesaiRef.current;
        terapkanRoadmapSelesai(kini.includes(id) ? kini.filter((x) => x !== id) : [...kini, id]);
      };
      setRoadmapError('');
      balik();
      antreSimpanRoadmap().catch((err) => {
        balik();
        setRoadmapError(
          err instanceof TypeError
            ? 'Koneksi bermasalah. Progres roadmap belum tersimpan.'
            : err.message
        );
      });
    },
    [antreSimpanRoadmap, terapkanRoadmapSelesai]
  );

  const applySnapshot = useCallback((res) => {
    if (!res) return;
    if (res.unauthorized) {
      setUnauthorized(true);
      setError('');
      return;
    }
    if (res.error) {
      setError(res.error);
      return;
    }
    setUnauthorized(false);
    setError('');
    setUser(res.user);
    setProfile(res.profile);
    setPortfolio(res.portfolio);

    const dariAkun = res.profile?.roadmap_selesai || [];
    // Sekali saja: pindahkan progres lama dari localStorage ke akun.
    const dariPerangkat = sudahMigrasiRef.current ? [] : bacaLocalArray(KUNCI_SELESAI);
    sudahMigrasiRef.current = true;
    terapkanRoadmapSelesai([...new Set([...dariAkun, ...dariPerangkat])]);
    if (dariPerangkat.length > 0) {
      antreSimpanRoadmap()
        .then(() => window.localStorage.removeItem(KUNCI_SELESAI))
        .catch(() => {}); // data lokal tetap ada dan dicoba lagi saat muat berikutnya
    }
    if (Array.isArray(res.checkins)) {
      setCheckins(res.checkins);
    }
  }, [antreSimpanRoadmap, terapkanRoadmapSelesai]);

  const refresh = useCallback(async () => {
    try {
      const res = await fetchSiswaSnapshot();
      applySnapshot(res);
    } catch {
      setError('Koneksi bermasalah saat memuat data siswa.');
    } finally {
      setLoading(false);
    }
  }, [applySnapshot]);

  useEffect(() => {
    let aktif = true;
    fetchSiswaSnapshot()
      .then((res) => {
        if (aktif) applySnapshot(res);
      })
      .catch(() => {
        if (aktif) setError('Koneksi bermasalah saat memuat data siswa.');
      })
      .finally(() => {
        if (aktif) setLoading(false);
      });
    return () => {
      aktif = false;
    };
  }, [applySnapshot]);

  const addCheckin = useCallback((checkin) => {
    if (!checkin) return;
    setCheckins((prev) => [checkin, ...prev]);
  }, []);

  const ensureRoadmap = useCallback(() => {
    if (roadmapLoaded) return Promise.resolve(roadmapSteps);
    if (!roadmapPromiseRef.current) {
      roadmapPromiseRef.current = ambilDenganUlang('/api/prodi?roadmap=1')
        .then((json) => {
          const list = Array.isArray(json?.roadmap) ? json.roadmap : [];
          setRoadmapSteps(list);
          setRoadmapLoaded(true);
          return list;
        })
        .catch(() => {
          roadmapPromiseRef.current = null;
          setRoadmapGagal(true);
          return [];
        });
    }
    return roadmapPromiseRef.current;
  }, [roadmapLoaded, roadmapSteps]);

  const value = {
    loading,
    unauthorized,
    error,
    user,
    profile,
    portfolio,
    checkins,
    roadmapSteps,
    roadmapLoading: !roadmapLoaded && !roadmapGagal,
    roadmapSelesai,
    roadmapError,
    toggleRoadmapSelesai,
    refresh,
    setUser,
    setProfile,
    setPortfolio,
    addCheckin,
    ensureRoadmap,
  };

  return (
    <SiswaDataContext.Provider value={value}>
      {children}
      {roadmapGagal && (
        <div
          role="alert"
          className="ux-fade-up fixed inset-x-4 bottom-4 z-30 mx-auto flex max-w-[440px] items-center justify-between gap-3 rounded-[12px] border border-[#D5DEE9] bg-white p-3.5 shadow-lg"
        >
          <p className="text-[13px] leading-[19px] text-[#123B70]">Langkah roadmap belum berhasil dimuat.</p>
          <button
            type="button"
            onClick={() => {
              setRoadmapGagal(false);
              ensureRoadmap();
            }}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-[10px] bg-[#0277CF] px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-[#0266B0]"
          >
            <RotateCcw className="size-3.5" aria-hidden />
            Muat ulang data
          </button>
        </div>
      )}
    </SiswaDataContext.Provider>
  );
}

export function useSiswaData() {
  const ctx = useContext(SiswaDataContext);
  if (!ctx) {
    throw new Error('useSiswaData harus dipakai di dalam SiswaDataProvider.');
  }
  return ctx;
}
