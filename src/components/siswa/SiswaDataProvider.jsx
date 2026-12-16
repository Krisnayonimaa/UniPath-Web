'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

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

  const [prodiList, setProdiList] = useState([]);
  const [prodiLoading, setProdiLoading] = useState(true);

  const roadmapPromiseRef = useRef(null);
  const prodiPromiseRef = useRef(null);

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
    if (Array.isArray(res.checkins)) {
      setCheckins(res.checkins);
    }
  }, []);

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
