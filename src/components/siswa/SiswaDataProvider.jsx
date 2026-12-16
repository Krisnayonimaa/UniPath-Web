'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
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

  const [roadmapSelesai, setRoadmapSelesai] = useState([]);
  const [roadmapError, setRoadmapError] = useState('');
  const roadmapSelesaiRef = useRef([]);
  const antreanRoadmapRef = useRef(Promise.resolve());
  const sudahMigrasiRef = useRef(false);

  const [prodiList, setProdiList] = useState([]);
  const [prodiLoading, setProdiLoading] = useState(true);

  const roadmapPromiseRef = useRef(null);
  const prodiPromiseRef = useRef(null);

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
      roadmapPromiseRef.current = fetch('/api/prodi?roadmap=1')
        .then((res) => (res.ok ? res.json().catch(() => null) : null))
        .then((json) => {
          const list = Array.isArray(json?.roadmap) ? json.roadmap : [];
          setRoadmapSteps(list);
          setRoadmapLoaded(true);
          return list;
        })
        .catch(() => {
          roadmapPromiseRef.current = null;
          return [];
        });
    }
    return roadmapPromiseRef.current;
  }, [roadmapLoaded, roadmapSteps]);

  const ensureProdi = useCallback(() => {
    if (!prodiPromiseRef.current) {
      prodiPromiseRef.current = fetch('/api/prodi')
        .then((res) => {
          if (!res.ok) throw new Error('Gagal memuat daftar prodi.');
          return res.json();
        })
        .then((json) => {
          const list = Array.isArray(json?.data) ? json.data : [];
          setProdiList(list);
          return list;
        })
        .catch(() => {
          prodiPromiseRef.current = null;
          setError('Daftar prodi belum bisa dimuat. Muat ulang halaman untuk mencoba lagi.');
          return [];
        })
        .finally(() => setProdiLoading(false));
    }
    return prodiPromiseRef.current;
  }, []);

  const value = {
    loading,
    unauthorized,
    error,
    user,
    profile,
    portfolio,
    checkins,
    roadmapSteps,
    roadmapLoading: !roadmapLoaded,
    roadmapSelesai,
    roadmapError,
    toggleRoadmapSelesai,
    prodiList,
    prodiLoading,
    refresh,
    setUser,
    setProfile,
    setPortfolio,
    addCheckin,
    ensureRoadmap,
    ensureProdi,
  };

  return <SiswaDataContext.Provider value={value}>{children}</SiswaDataContext.Provider>;
}

export function useSiswaData() {
  const ctx = useContext(SiswaDataContext);
  if (!ctx) {
    throw new Error('useSiswaData harus dipakai di dalam SiswaDataProvider.');
  }
  return ctx;
}
