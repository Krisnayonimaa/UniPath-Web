'use client';

/*
 * Panggung hero beranda: kerumunan siswa berjalan, satu siswa disorot,
 * UniPath menulis perkiraan zona, kartu terbang di lengkung, lalu balasan kembali.
 * Diadaptasi dari komponen referensi "cold-email-crowd-hero",
 * dipindah ke JavaScript dan palet UniPath (docs/system_Design.md).
 * Semua isi bersifat ilustrasi, bukan data siswa sungguhan.
 */
import { useEffect, useRef, useState } from 'react';
import { animate } from 'motion';
import './hero-kerumunan.css';

// Dua puluh pose asli, empat jenis pakaian bergantian. Versi URL memutus cache aset lama.
const SISWA = Array.from({ length: 20 }, (_, i) => `/images/siswa-v2/siswa-${String(i + 1).padStart(2, '0')}.svg?v=kultur-20261217`);

// Tiap entri satu percakapan: pertanyaan siswa (signal) → jawaban UniPath (line) → zona (rtag) → balasan siswa (reply).
// Balasan harus cocok dengan zona. tc/rc: warna pil mengikuti ZoneBadge (aman, realistis, menantang) atau netral.
export const DATA_CONTOH = [
  { tag: 'SNBP', tc: 'netral', signal: 'Rapor 86, peluang UNUD Hukum?', lab: 'UniPath · Perkiraan', line: 'Zona Realistis untuk SNBP —', rtag: 'Realistis', rc: 'realistis', reply: 'Oke, aku siapkan berkas rapor.' },
  { tag: 'SNBP', tc: 'netral', signal: 'Rapor 78, boleh coba UNUD Kedokteran?', lab: 'UniPath · Perkiraan', line: 'Zona Menantang untuk SNBP —', rtag: 'Menantang', rc: 'menantang', reply: 'Aku siapkan prodi cadangan.' },
  { tag: 'SNBT', tc: 'netral', signal: 'Skor UTBK 640, Undiksha PGSD?', lab: 'UniPath · Perkiraan', line: 'Peluang SNBT tergolong Aman —', rtag: 'Aman', rc: 'aman', reply: 'Lega, lanjut latihan soal.' },
  { tag: 'SNBT', tc: 'netral', signal: 'Skor UTBK 560, PNB Akuntansi bisa?', lab: 'UniPath · Perkiraan', line: 'Zona Realistis untuk SNBT —', rtag: 'Realistis', rc: 'realistis', reply: 'Siap, tambah latihan soal.' },
  { tag: 'Mandiri', tc: 'netral', signal: 'Ingin PNB Teknik Sipil lewat Mandiri?', lab: 'UniPath · Skema biaya', line: 'Cek skema Mandiri dulu —', rtag: 'Menantang', rc: 'menantang', reply: 'Siapkan Rencana B dulu.' },
  { tag: 'Rencana B', tc: 'netral', signal: 'Pilihan utama terasa menantang, ada cadangan?', lab: 'UniPath · Cadangan', line: 'Ada 3 prodi serupa yang lebih longgar —', rtag: 'Aman', rc: 'aman', reply: 'Aku lihat cadangannya.' },
];

// titik tengah kotak Pathy; harus sama dengan top + setengah tinggi .beacon di CSS
const BEACON_Y = 50;

// Parameter kepadatan kerumunan. Terasa menumpuk: kecilkan min/maks atau lebar, besarkan jarak.
const KEPADATAN = {
  desktop: { min: 20, maks: 25 }, // jumlah siswa di panggung, acak di rentang ini
  ponsel: { min: 8, maks: 11 },
  lebar: 130, // lebar siswa baris belakang (px, sebelum skala layar)
  tambahan: 40, // tambahan lebar untuk baris depan
  jarak: 0.85, // jarak minimum antar-siswa satu baris, kelipatan lebar siswa
  baris: [0.1, 0.55, 1], // kedalaman tiap baris: 0 paling belakang, 1 paling depan
};

export default function HeroKerumunan({ data = DATA_CONTOH, className = '' }) {
  const ref = useRef(null);
  const [reduceMotion, setReduceMotion] = useState(null);

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduceMotion(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const root = ref.current;
    if (!root || reduceMotion === null) return undefined;
    const $ = (s) => root.querySelector(s);
    const hero = root.closest('[data-hero]');
    const frozen =
      !!navigator.webdriver || reduceMotion;
    root.classList.toggle('rch-static', frozen);
    const A = frozen ? null : animate;
    let seed = frozen ? 11 : (Math.random() * 1e9) | 0;
    const rnd = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

    const fx = $('.fx');
    const g = fx.getContext('2d');
    const dpr = Math.min(devicePixelRatio || 1, 2);
    let W = root.clientWidth;
    let H = root.clientHeight;
    let u = Math.max(0.68, Math.min(1, W / 1100));
    const size = () => {
      W = root.clientWidth;
      H = root.clientHeight;
      u = Math.max(0.68, Math.min(1, W / 1100));
      fx.width = W * dpr;
      fx.height = H * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(root);

    const AC = getComputedStyle(root).getPropertyValue('--ac').trim() || '2,119,207';
    const COL = `rgb(${AC})`;
    const al = (o) => `rgba(${AC},${o})`;

    // kerumunan: siswa yang tidak disorot dibuat pudar, makin jauh makin ringan
    const crowd = $('.crowd');
    const P = [];
    let giliran = (rnd() * SISWA.length) | 0;
    crowd.innerHTML = '';
    const fade = (p) =>
      `blur(${Math.max(0, (74 - p.t) * 0.03).toFixed(2)}px) contrast(${(0.55 + 0.35 * p.depth).toFixed(2)}) brightness(${(1.24 - 0.2 * p.depth).toFixed(2)})`;
    // Mengembalikan false bila tak ada ruang di barisnya (siswa tetap menunggu di luar layar).
    function place(p, anywhere) {
      const depth = Math.max(0, Math.min(1, KEPADATAN.baris[p.lane] + (rnd() - 0.5) * 0.1));
      const w = (KEPADATAN.lebar + depth * KEPADATAN.tambahan) * u;
      const dir = rnd() < 0.5 ? 1 : -1;
      let x = null;
      for (let k = 0; k < (anywhere ? 12 : 1) && x === null; k++) {
        const c = anywhere ? -4 + rnd() * 108 : dir > 0 ? -10 : 110;
        const lega = P.every(
          (q) => q === p || q.state === 'off' || q.lane !== p.lane || (Math.abs(q.x - c) / 100) * W >= KEPADATAN.jarak * w
        );
        if (lega) x = c;
      }
      if (x === null) return false;
      p.depth = depth;
      p.t = 31 + depth * 54;
      p.w = w;
      p.h = w * 1.35;
      // dasar gambar menempel tepi bawah panggung, tidak melayang
      p.cy = H + 1 - p.h / 2;
      p.dir = dir;
      p.speed = 108 / (12 + rnd() * 26);
      p.x = x;
      p.v = 1;
      p.state = 'walk';
      p.reached = false;
      p.ph = rnd() * 6.283;
      p.f = 1.5 + p.speed * 0.22;
      p.bob = 0;
      p.px = (p.x / 100) * W;
      p.el.className = 'pw';
      p.el.style.cssText = `top:${p.cy.toFixed(1)}px;width:${p.w.toFixed(1)}px;height:${p.h.toFixed(1)}px;z-index:${p.t | 0}`;
      // digilir, bukan diacak, supaya wajah yang sama tidak berdampingan
      // Utamakan pose yang belum tampil; jika 20 pose terpakai, jauhkan kembarannya.
      let pilihan = giliran % SISWA.length;
      let jarakTerbaik = -1;
      for (let i = 0; i < SISWA.length; i++) {
        const kandidat = (giliran + i) % SISWA.length;
        const kembar = P.filter((q) => q !== p && q.state !== 'off' && q.asset === kandidat);
        const jarak = kembar.length ? Math.min(...kembar.map((q) => Math.abs(q.x - p.x))) : Infinity;
        if (jarak > jarakTerbaik) {
          pilihan = kandidat;
          jarakTerbaik = jarak;
        }
        if (!kembar.length) break;
      }
      giliran = pilihan + 1;
      p.asset = pilihan;
      p.img.src = SISWA[pilihan];
      p.img.style.filter = fade(p);
      p.img.style.transform = `scaleX(${p.dir})`;
      return true;
    }
    // jumlah siswa di panggung acak min..maks; sisanya menunggu di luar layar
    const kfg = W < 640 ? KEPADATAN.ponsel : KEPADATAN.desktop;
    const maks = kfg.maks;
    const targetBaru = () => (frozen ? maks : kfg.min + ((rnd() * (maks - kfg.min + 1)) | 0));
    let target = targetBaru();
    let targetAt = 4;
    const sembunyi = (p) => {
      p.state = 'off';
      p.wait = rnd() * 4;
      p.el.style.display = 'none';
    };
    for (let i = 0; i < maks; i++) {
      const el = document.createElement('div');
      el.innerHTML =
        '<div class="pe"><div class="hp"><div class="student-hover"><div class="student-idle motion-reduce:animate-none"><img alt="" draggable="false" decoding="async"></div></div><i class="ok"><svg viewBox="0 0 24 24"><path fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" d="M5 12.5l4.5 4.5L19 7.5"/></svg></i></div></div>';
      const idle = el.querySelector('.student-idle');
      idle.style.animationDelay = `${-(i * 0.37).toFixed(2)}s`;
      idle.style.animationDuration = `${3.8 + (i % 4) * 0.4}s`;
      crowd.appendChild(el);
      const p = {
        el,
        pe: el.firstChild,
        hp: el.firstChild.firstChild,
        img: el.querySelector('img'),
        lane: i % KEPADATAN.baris.length,
      };
      if (i >= target || !place(p, true)) sembunyi(p);
      P.push(p);
    }
    const head = (p) => [p.px, p.cy - p.h * 0.2 + p.bob];

    // tiga siswa bisa disorot sekaligus
    const S = [0, 1, 2].map(() => {
      const tip = document.createElement('div');
      tip.className = 'tip';
      tip.innerHTML = '<div class="cen"><div class="tbox"></div></div>';
      root.appendChild(tip);
      return { tip, box: tip.querySelector('.tbox'), p: null };
    });
    const btile = $('.btile');
    const cbox = $('.cbox');
    const clab = $('.cbox .lab');
    const ctxt = $('.cbox .txt');
    let comp = null;
    const pop = (el, on) => {
      if (A) {
        A(
          el,
          { scale: on ? [0, 1] : [1, 0], opacity: on ? [0, 1] : [1, 0] },
          on ? { type: 'spring', stiffness: 420, damping: 22 } : { duration: 0.2 }
        );
      } else {
        el.style.transform = `scale(${on ? 1 : 0})`;
        el.style.opacity = on ? '1' : '0';
      }
    };
    const flip = (s) => {
      const d = s.d;
      const set = () => {
        s.box.className = 'tbox reply';
        s.box.innerHTML = `<span class="tg ${d.rc}">${d.rtag}</span>“${d.reply}”`;
      };
      if (A) {
        A(s.box, { rotateX: [0, 90] }, { duration: 0.14, ease: 'easeIn' }).then(() => {
          set();
          A(s.box, { rotateX: [-90, 0] }, { type: 'spring', stiffness: 480, damping: 20 });
        });
      } else set();
    };
    const hop = (p) => {
      if (A) A(p.hp, { y: [0, -26 * u, 0], scale: [1, 1.06, 1] }, { duration: 0.6, ease: [0.3, 0, 0.3, 1] });
    };
    const bump = (k) => {
      if (A) A(btile, { scale: [1, k, 1] }, { duration: 0.45, ease: [0.3, 0, 0.2, 1] });
    };
    // kata "jalur PTN" dan "kepala dingin." di judul menyala saat kartu terbang / balasan tiba
    const hit = (c) => {
      if (frozen || !hero) return;
      const e = hero.querySelector('.' + c);
      if (!e) return;
      e.classList.remove('hit');
      void e.offsetWidth;
      e.classList.add('hit');
    };

    // tanya-jawab diacak tanpa pengulangan sampai semua entri terpakai
    let kantong = [];
    const ambilData = () => {
      if (!kantong.length) {
        kantong = data.map((_, k) => k);
        for (let k = kantong.length - 1; k > 0; k--) {
          const j = (rnd() * (k + 1)) | 0;
          [kantong[k], kantong[j]] = [kantong[j], kantong[k]];
        }
      }
      return data[kantong.pop()];
    };

    let side = 1;
    let nextAt = 0.6;
    function pick() {
      const act = S.filter((s) => s.p).map((s) => s.p.px);
      const cx = W / 2;
      const ok = (p) => {
        if (p.state !== 'walk' || p.reached || p.t < 47) return false;
        const f = p.px + ((p.dir * p.speed) / 100) * W * 2.4;
        return (
          p.px > W * 0.13 &&
          p.px < W * 0.87 &&
          f > W * 0.1 &&
          f < W * 0.9 &&
          Math.abs(p.px - cx) > 120 * u &&
          act.every((a) => Math.abs(a - p.px) > 400 * u)
        );
      };
      let c = P.filter(ok);
      const pref = c.filter((p) => (p.px - cx) * side > 0);
      if (pref.length) c = pref;
      if (!c.length) return null;
      side = -side;
      return c[(rnd() * c.length) | 0];
    }
    function start(now) {
      const s = S.find((x) => !x.p);
      // layar ponsel hanya muat satu balon
      if (!s || (W < 640 && S.some((x) => x.p))) {
        nextAt = now + 0.2;
        return;
      }
      const p = pick();
      if (!p) {
        nextAt = now + 0.3;
        return;
      }
      s.p = p;
      s.d = ambilData();
      s.t0 = now;
      s.st = 0;
      s.ly = 0;
      nextAt = now + 2.4;
      p.state = 'locked';
      p.el.style.zIndex = 200;
      p.img.style.filter = 'none';
      p.img.style.transform = `scaleX(${p.dir}) scale(1.07)`;
    }
    const envelope = (x, y, rot, sc) => {
      g.save();
      g.translate(x, y);
      g.rotate(rot);
      g.scale(sc, sc);
      g.globalAlpha = 1;
      g.setLineDash([]);
      g.shadowColor = al(0.55);
      g.shadowBlur = 16;
      g.fillStyle = '#fff';
      g.strokeStyle = COL;
      g.lineWidth = 2;
      g.lineJoin = 'round';
      g.beginPath();
      g.roundRect(-15, -10.5, 30, 21, 4);
      g.fill();
      g.shadowBlur = 0;
      g.stroke();
      g.beginPath();
      g.moveTo(-12.5, -7.5);
      g.lineTo(0, 2.5);
      g.lineTo(12.5, -7.5);
      g.stroke();
      g.restore();
    };

    function drawReach(s, a, now, hx, hy) {
      const p = s.p;
      const P0 = [W / 2, BEACON_Y];
      const P1 = [(P0[0] + hx) / 2, Math.min(BEACON_Y, hy) - (26 + Math.abs(hx - P0[0]) * 0.07)];
      const B = (t) => {
        const v = 1 - t;
        return [v * v * P0[0] + 2 * v * t * P1[0] + t * t * hx, v * v * P0[1] + 2 * v * t * P1[1] + t * t * hy];
      };
      const seg = (u0, u1, n) => {
        g.beginPath();
        for (let i = 0; i <= n; i++) {
          const q = B(u0 + ((u1 - u0) * i) / n);
          if (i) g.lineTo(q[0], q[1]);
          else g.moveTo(q[0], q[1]);
        }
        g.stroke();
      };
      g.strokeStyle = COL;
      g.lineCap = 'round';
      if (a < 3.75) {
        // cincin bidik mengunci kepala
        const R = p.w * 0.27;
        const k = Math.min(1, a / 0.5);
        const e = 1 - Math.pow(1 - k, 3);
        g.save();
        g.translate(hx, hy);
        g.rotate(now * 1.2);
        g.globalAlpha = 0.9 * k;
        g.lineWidth = 2;
        g.setLineDash([R * 0.5, R * 0.285]);
        g.beginPath();
        g.arc(0, 0, R * (2.2 - 1.2 * e), 0, 6.2832);
        g.stroke();
        g.restore();
      }
      if (a < 6.2) {
        // benang: putus-putus saat membidik, penuh saat balasan datang
        g.save();
        g.lineWidth = 1.2;
        if (a < 3.75) {
          g.globalAlpha = 0.55;
          g.setLineDash([3, 6]);
          g.lineDashOffset = -now * 24;
          seg(0, Math.min(1, a / 0.6), 28);
        } else {
          g.globalAlpha = 0.35 * Math.min(1, (6.2 - a) / 0.4);
          seg(0, 1, 28);
        }
        g.restore();
      }
      if (a >= 2.9 && a < 3.75) {
        // kartu dilempar di lengkung
        const t = ease((a - 2.9) / 0.85);
        g.save();
        g.shadowColor = al(0.8);
        g.shadowBlur = 14;
        for (let i = 0; i < 14; i++) {
          const u1 = t - (0.46 * i) / 14;
          const u0 = t - (0.46 * (i + 1)) / 14;
          if (u1 <= 0) break;
          const f = 1 - i / 14;
          g.globalAlpha = f * 0.22;
          g.lineWidth = 16 * f;
          seg(Math.max(0, u0), u1, 3);
          g.globalAlpha = f * 0.95;
          g.lineWidth = 6 * f + 1;
          seg(Math.max(0, u0), u1, 3);
        }
        g.restore();
        const q = B(t);
        const q2 = B(Math.min(1, t + 0.02));
        const dx = q2[0] - q[0];
        envelope(q[0], q[1], Math.atan2(q2[1] - q[1], Math.abs(dx) || 1e-6) * (dx >= 0 ? 1 : -1) * 0.6, Math.min(1, (a - 2.9) / 0.15));
      }
      if (a >= 3.75 && a < 4.4) {
        // mendarat
        const k = (a - 3.75) / 0.65;
        const e = 1 - Math.pow(1 - k, 3);
        g.save();
        g.globalAlpha = 1 - k;
        g.lineWidth = 2.5;
        g.beginPath();
        g.arc(hx, hy, p.w * 0.2 + e * p.w * 0.32, 0, 6.2832);
        g.stroke();
        g.lineWidth = 2;
        for (let i = 0; i < 10; i++) {
          const an = (i / 10) * 6.2832 + s.t0;
          const r0 = p.w * 0.3 + e * p.w * 0.22;
          const r1 = r0 + 12 * (1 - k);
          g.beginPath();
          g.moveTo(hx + Math.cos(an) * r0, hy + Math.sin(an) * r0);
          g.lineTo(hx + Math.cos(an) * r1, hy + Math.sin(an) * r1);
          g.stroke();
        }
        g.restore();
      }
      if (a >= 5.3 && a < 6) {
        // balasan kembali ke UniPath
        const t = 1 - ease((a - 5.3) / 0.7);
        g.save();
        for (let i = 0; i < 8; i++) {
          const u0 = t + (0.22 * i) / 8;
          const u1 = t + (0.22 * (i + 1)) / 8;
          if (u0 >= 1) break;
          g.globalAlpha = (1 - i / 8) * 0.7;
          g.lineWidth = 3 * (1 - i / 10);
          seg(u0, Math.min(1, u1), 3);
        }
        const q = B(t);
        g.globalAlpha = 1;
        g.shadowColor = al(0.8);
        g.shadowBlur = 12;
        g.fillStyle = COL;
        g.beginPath();
        g.arc(q[0], q[1], 6, 0, 6.2832);
        g.fill();
        g.shadowBlur = 0;
        g.fillStyle = '#fff';
        g.beginPath();
        g.arc(q[0], q[1], 2.4, 0, 6.2832);
        g.fill();
        g.restore();
      }
    }

    let mx = 0;
    let tmx = 0;
    const onMove = (e) => {
      tmx = (e.clientX - root.getBoundingClientRect().left) / W - 0.5;
    };
    addEventListener('pointermove', onMove, { passive: true });
    function tick(now, dt, draw) {
      mx += (tmx - mx) * Math.min(1, dt * 4);
      if (now >= targetAt) {
        target = targetBaru();
        targetAt = now + 4 + rnd() * 4;
      }
      let aktif = P.filter((q) => q.state !== 'off').length;
      for (const p of P) {
        if (p.state === 'off') {
          p.wait -= dt;
          if (p.wait <= 0 && aktif < target) {
            if (place(p, false)) aktif++;
            else p.wait = 0.3 + rnd();
          }
          continue;
        }
        const tv = p.state === 'walk' ? 1 : p.state === 'locked' ? 0.45 : 0;
        p.v += (tv - p.v) * Math.min(1, dt * 5);
        p.x += p.dir * p.speed * p.v * dt;
        if ((p.x > 111 || p.x < -11) && p.state === 'walk') {
          sembunyi(p);
          aktif--;
          continue;
        }
        const s = Math.sin(now * Math.PI * p.f + p.ph);
        p.bob = -Math.abs(s) * (1.5 + 2.5 * p.depth) * p.v;
        p.px = (p.x / 100) * W - mx * p.depth * W * 0.02;
        if (draw) {
          p.pe.style.transform = `translate3d(${(p.px - p.w / 2).toFixed(1)}px,${(-p.h / 2 + p.bob).toFixed(1)}px,0) rotate(${(s * 0.7 * p.v).toFixed(2)}deg)`;
        }
      }
      if (now >= nextAt) start(now);
      if (draw) g.clearRect(0, 0, W, H);
      for (const s of S) {
        if (!s.p) continue;
        const a = now - s.t0;
        const p = s.p;
        const d = s.d;
        if (s.st < 1 && a >= 0.9) {
          s.st = 1;
          s.box.className = 'tbox';
          s.box.innerHTML = `<span class="tg ${d.tc}">${d.tag}</span>${d.signal}`;
          pop(s.box, true);
        }
        if (s.st < 2 && a >= 1.8) {
          s.st = 2;
          comp = { d, t0: now, n: -1 };
          clab.textContent = d.lab;
          ctxt.textContent = '';
          pop(cbox, true);
        }
        if (s.st < 3 && a >= 2.9) {
          s.st = 3;
          if (comp && comp.d === d) {
            pop(cbox, false);
            comp = null;
          }
          bump(1.16);
          hit('hero-ph-1');
        }
        if (s.st < 4 && a >= 3.75) {
          s.st = 4;
          p.state = 'read';
          p.reached = true;
          p.img.style.filter = `drop-shadow(0 0 14px ${al(0.6)})`;
          hop(p);
        }
        if (s.st < 5 && a >= 4.45) {
          s.st = 5;
          flip(s);
          hit('hero-ph-2');
        }
        if (s.st < 6 && a >= 6) {
          s.st = 6;
          bump(1.1);
          p.el.classList.add('done');
        }
        if (s.st < 7 && a >= 6.7) {
          s.st = 7;
          pop(s.box, false);
          p.state = 'walk';
          p.el.style.zIndex = p.t | 0;
          p.img.style.transform = `scaleX(${p.dir})`;
          p.img.style.filter = `drop-shadow(0 0 8px ${al(0.45)})`;
        }
        if (a >= 7.1) {
          s.p = null;
          continue;
        }
        if (draw) {
          const [hx, hy] = head(p);
          s.hx = hx;
          s.ty = hy - p.h * 0.21 - 14;
          let lift = 0;
          for (const o of S) {
            if (o !== s && o.p && o.t0 < s.t0 && Math.abs(o.hx - hx) < 350 * u && Math.abs(o.ty - s.ty) < 46) lift = -46;
          }
          s.ly += (lift - s.ly) * Math.min(1, dt * 8);
          const bw = s.box.offsetWidth / 2 + 8;
          const tx = Math.max(bw, Math.min(W - bw, hx));
          s.tip.style.transform = `translate(${tx.toFixed(1)}px,${(s.ty + s.ly).toFixed(1)}px)`;
          drawReach(s, a, now, hx, hy);
        }
      }
      if (comp) {
        const L = comp.d.line;
        const n = Math.ceil(Math.min(1, (now - comp.t0) / 0.8) * L.length);
        if (n !== comp.n) {
          comp.n = n;
          ctxt.textContent = L.slice(0, n);
        }
      }
    }

    let raf = 0;
    let tampak = true;
    const io = new IntersectionObserver(([e]) => {
      tampak = e.isIntersecting;
      root.classList.toggle('is-paused', !tampak);
    });
    io.observe(root);
    if (frozen) {
      // gerak dikurangi: jalankan sampai satu kartu di udara, lalu tahan bingkai itu
      let i = 0;
      for (; i < 1500; i++) {
        tick(i / 60, 1 / 60, false);
        if (i > 420 && S.filter((s) => s.p).length > 1 && S.some((s) => s.p && i / 60 - s.t0 > 3.32 && i / 60 - s.t0 < 3.4)) break;
      }
      tick(i / 60, 0, true);
      hero?.querySelector('.hero-ph-1')?.classList.add('lit');
    } else {
      animate(btile, { scale: [0, 1] }, { type: 'spring', stiffness: 300, damping: 16, delay: 0.3 });
      animate(crowd, { opacity: [0, 1] }, { duration: 0.9 });
      let last = performance.now();
      let now = 0;
      const loop = (ms) => {
        const dt = Math.min(0.25, Math.max(0, (ms - last) / 1000));
        last = ms;
        if (tampak) {
          now += dt;
          tick(now, dt, true);
        }
        raf = requestAnimationFrame(loop);
      };
      loop(last);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      removeEventListener('pointermove', onMove);
      root.classList.remove('rch-static', 'is-paused');
      S.forEach((s) => s.tip.remove());
      crowd.innerHTML = '';
    };
  }, [data, reduceMotion]);

  return (
    <div ref={ref} className={`rch ${className}`} aria-hidden="true">
      <div className="crowd" />
      <canvas className="fx" />
      <div className="beacon">
        <div className="btile">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/pathy/ikon-halo.svg" alt="" width={46} height={44} />
        </div>
      </div>
      <div className="compose">
        <div className="cen">
          <div className="cbox">
            <span className="lab" />
            <span className="txt" />
            <i className="caret" />
          </div>
        </div>
      </div>
    </div>
  );
}
