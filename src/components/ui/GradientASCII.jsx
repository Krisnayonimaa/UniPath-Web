'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import './GradientASCII.css';
import { FIELD, HALO, BLUR, COMPOSITE } from './gradient-ascii-shaders';
import { clamp, toLab, link, resolve, createTarget, sizeTarget, buildAtlas } from './gradient-ascii-gl';

const MAX_COLORS = 8;
const MAX_CLICKS = 4;
const MAX_TRAIL = 24;
const CLICK_LIFE = 1.2;
const TRAIL_LIFE = 0.7;
const TRAIL_STEP = 0.015;
const INTRO_SECONDS = 2.4;
const ATLAS_CELL_W = 60;
const ATLAS_CELL_H = 100;
const ATLAS_COLUMNS = 16;
const FONT_SCALE = 0.78;
const DEFAULT_COLORS = ['#123B70', '#0277CF', '#028DEE', '#D2A24E'];
const DEFAULT_CHARACTERS = ' =+xX0S8#@';
const DEFAULT_FONT = '"Geist Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
const SHAPES = { horizon: 0, pinch: 1, rise: 2, eclipse: 3 };
const CLICK_EFFECTS = { none: 0, wave: 1, burst: 2 };

export const GradientASCII = ({
  colors = DEFAULT_COLORS,
  shape = 'horizon',
  characters = DEFAULT_CHARACTERS,
  cellSize = 18,
  density = 0.8,
  glyphOpacity = 0.85,
  glow = 0.2,
  depthOfField = 0,
  flicker = 0.2,
  softness = 0.5,
  scale = 1,
  flow = 0.5,
  speed = 1,
  gradientOpacity = 0.9,
  grain = 0.08,
  variation = 0,
  mouseInteraction = true,
  scrambleRadius = 0.1,
  clickEffect = 'wave',
  intro = true,
  lightMode = false,
  fontFamily = DEFAULT_FONT,
  dpr,
  idleAfterMs = 3000,
  autoStart = false,
  fps = 30,
  maxDpr = 1.5,
  className = '',
  style,
  ...rest
}) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const wakeRef = useRef(null);
  const palette = (Array.isArray(colors) && colors.length ? colors : DEFAULT_COLORS).slice(0, MAX_COLORS);
  const settings = {
    colors: palette.length > 1 ? palette : [palette[0], palette[0]],
    shape: SHAPES[shape] ?? 0,
    characters: characters || DEFAULT_CHARACTERS,
    cellSize: clamp(cellSize, 6, 64),
    density: clamp(density, 0, 1),
    glyphOpacity: clamp(glyphOpacity, 0, 1),
    glow: clamp(glow, 0, 2),
    depthOfField: clamp(depthOfField, 0, 1),
    flicker: clamp(flicker, 0, 1),
    softness: clamp(softness, 0, 1),
    scale: clamp(scale, 0.4, 2.5),
    flow: clamp(flow, 0, 2),
    speed: Math.max(0, speed),
    gradientOpacity: clamp(gradientOpacity, 0, 1),
    grain: clamp(grain, 0, 0.4),
    variation: Math.max(0, variation),
    mouseInteraction,
    scrambleRadius: clamp(scrambleRadius, 0.02, 0.4),
    clickEffect: CLICK_EFFECTS[clickEffect] ?? 1,
    intro,
    lightMode,
    fontFamily: fontFamily || DEFAULT_FONT,
    dpr,
    idleAfterMs: Math.max(0, idleAfterMs),
    fps: clamp(fps, 1, 60),
    maxDpr: clamp(maxDpr, 1, 2)
  };
  const settingsRef = useRef(settings);

  // Hanya canvas yang benar-benar terlihat yang menginisialisasi WebGL. Varian yang
  // disembunyikan lewat CSS (mis. `hidden dark:block`) berukuran 0, jadi dilewati:
  // shader tidak dikompilasi dan tidak ada context GL kedua yang membebani main thread.
  const [punyaUkuran, setPunyaUkuran] = useState(false);
  const [modeStatis, setModeStatis] = useState(false);
  // Animasi tidak pernah berjalan otomatis saat halaman dibuka: biaya per frame pada
  // perangkat tanpa GPU menjadi long task yang menurunkan TBT. Canvas baru dihidupkan
  // saat pointer benar-benar masuk area hero; sisanya poster statis yang sama.
  const [aktif, setAktif] = useState(autoStart);
  const posterSaja = modeStatis || !aktif;

  // Perangkat lemah (layar kecil, CPU sedikit) dan preferensi reduced-motion memakai
  // poster hasil render frame asli, bukan WebGL: tampilan sama, biaya main thread nol.
  useEffect(() => {
    const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mqKecil = window.matchMedia('(max-width: 768px)');
    const intiSedikit = (navigator.hardwareConcurrency || 8) <= 4;
    const perbarui = () => setModeStatis(mqReduce.matches || mqKecil.matches || intiSedikit);
    perbarui();
    mqReduce.addEventListener('change', perbarui);
    mqKecil.addEventListener('change', perbarui);
    return () => {
      mqReduce.removeEventListener('change', perbarui);
      mqKecil.removeEventListener('change', perbarui);
    };
  }, []);

  // Listener aktivasi harus berdiri sendiri: kalau dipasang di efek WebGL, ia ikut
  // nonaktif saat poster tampil sehingga canvas tidak pernah bisa dibangunkan.
  useEffect(() => {
    if (aktif) return undefined;
    const el = containerRef.current;
    if (!el) return undefined;
    const aktifkan = event => {
      const r = el.getBoundingClientRect();
      const diDalam =
        event.clientX >= r.left && event.clientX <= r.right &&
        event.clientY >= r.top && event.clientY <= r.bottom;
      if (diDalam && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setAktif(true);
      }
    };
    window.addEventListener('pointermove', aktifkan, { passive: true });
    window.addEventListener('pointerdown', aktifkan, { passive: true });
    return () => {
      window.removeEventListener('pointermove', aktifkan);
      window.removeEventListener('pointerdown', aktifkan);
    };
  }, [aktif]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || posterSaja) return undefined;
    const ukur = () => setPunyaUkuran(el.clientWidth > 0 && el.clientHeight > 0);
    ukur();
    const observer = new ResizeObserver(ukur);
    observer.observe(el);
    return () => observer.disconnect();
  }, [posterSaja]);

  const [siapRender, setSiapRender] = useState(false);

  // Inisialisasi WebGL ditunda ke waktu idle: kompilasi shader adalah long task ratusan
  // ms, jadi tidak boleh berada di jalur kritis LCP. Latar section tetap tampil dari CSS.
  useEffect(() => {
    if (!punyaUkuran || posterSaja) return undefined;
    if (typeof window.requestIdleCallback !== 'function') {
      const id = window.setTimeout(() => setSiapRender(true), 600);
      return () => window.clearTimeout(id);
    }
    const id = window.requestIdleCallback(() => setSiapRender(true), { timeout: 1200 });
    return () => window.cancelIdleCallback(id);
  }, [punyaUkuran, posterSaja]);

  useEffect(() => {
    if (!punyaUkuran || !siapRender || posterSaja) return undefined;
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const gl = canvas?.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false
    });
    if (!container || !canvas || !gl) return undefined;

    const parallel = gl.getExtension('KHR_parallel_shader_compile');
    const field = link(gl, FIELD);
    const halo = link(gl, HALO);
    const blur = link(gl, BLUR);
    const composite = link(gl, COMPOSITE);
    if (!field || !halo || !blur || !composite) return undefined;
    const programs = [field, halo, blur, composite];
    if (!parallel && !programs.every(item => resolve(gl, item))) {
      programs.forEach(item => gl.deleteProgram(item.program));
      return undefined;
    }
    const vao = gl.createVertexArray();
    const fieldTarget = createTarget(gl, 2);
    const haloA = createTarget(gl, 1);
    const haloB = createTarget(gl, 1);

    const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const colorCache = new Map();
    const parse = value => {
      const key = String(value);
      const cached = colorCache.get(key);
      if (cached) return cached;
      let rgb = [0, 0, 0];
      if (probe) {
        probe.clearRect(0, 0, 1, 1);
        probe.fillStyle = '#000000';
        probe.fillStyle = key;
        probe.fillRect(0, 0, 1, 1);
        const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
        rgb = [r / 255, g / 255, b / 255];
      }
      colorCache.set(key, rgb);
      return rgb;
    };

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    // Layar kecil dan CPU sedikit cukup mendapat satu frame statis: tampilan tetap sama,
    // tetapi tidak ada loop render yang terus membebani main thread dan baterai.
    const layarKecil = window.matchMedia?.('(max-width: 768px)').matches ?? false;
    const intiSedikit = (navigator.hardwareConcurrency || 8) <= 4;
    const hematDaya = reduce || layarKecil || intiSedikit;
    const view = { width: 1, height: 1, ratio: 1 };
    const ramp = new Float32Array(MAX_COLORS * 3);
    const clickData = new Float32Array(MAX_CLICKS * 4);
    const clicks = [];
    const trailData = new Float32Array(MAX_TRAIL * 4);
    const trail = [];
    const pointer = { x: 0, y: 0, inside: false };
    let atlas = null;
    let atlasKey = '';
    let paletteKey = '';
    let time = 0;
    let glyphTime = 0;
    let introClock = settingsRef.current.intro && !hematDaya ? 0 : 1;
    let frameSeed = 0;
    let grainClock = 0;
    let raf = 0;
    let last = 0;
    let idleMs = 0;
    let visible = true;
    let disposed = false;
    let ready = !parallel;

    const linked = () =>
      !parallel || programs.every(item => gl.getProgramParameter(item.program, parallel.COMPLETION_STATUS_KHR));

    const release = () => {
      if (gl.isContextLost()) return;
      if (!ready && !linked()) {
        requestAnimationFrame(release);
        return;
      }
      programs.forEach(item => gl.deleteProgram(item.program));
    };

    const syncAtlas = () => {
      const s = settingsRef.current;
      const key = `${s.fontFamily}|${s.characters}`;
      if (key === atlasKey && atlas) return;
      atlasKey = key;
      if (atlas) gl.deleteTexture(atlas.texture);
      atlas = buildAtlas(gl, s.characters, s.fontFamily);
      document.fonts?.load?.(`300 64px ${s.fontFamily}`, s.characters).then(
        () => {
          if (disposed || atlasKey !== key) return;
          if (atlas) gl.deleteTexture(atlas.texture);
          atlas = buildAtlas(gl, s.characters, s.fontFamily);
          draw();
        },
        () => {}
      );
    };

    const syncPalette = () => {
      const s = settingsRef.current;
      const key = s.colors.join(',');
      if (key === paletteKey) return;
      paletteKey = key;
      s.colors.forEach((color, i) => ramp.set(toLab(parse(color)), i * 3));
    };

    const bindGlyphs = (program, width, height) => {
      if (!atlas) return;
      const s = settingsRef.current;
      const u = program.uniforms;
      // Sel sedikit lebih besar di layar kecil: jumlah glyph turun, biaya per frame ikut turun.
      const cellH = s.cellSize * (view.width < 768 ? 1.25 : 1) * view.ratio;
      const cellW = cellH * (ATLAS_CELL_W / ATLAS_CELL_H);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, fieldTarget.textures[0]);
      gl.uniform1i(u.uField, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, fieldTarget.textures[1]);
      gl.uniform1i(u.uAux, 1);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, atlas.texture);
      gl.uniform1i(u.uAtlas, 2);
      gl.uniform2f(u.uResolution, width, height);
      gl.uniform2f(u.uCell, cellW, cellH);
      gl.uniform2f(
        u.uOffset,
        (width - Math.ceil(width / cellW) * cellW) / 2,
        (height - Math.ceil(height / cellH) * cellH) / 2
      );
      gl.uniform2f(u.uAtlasGrid, atlas.grid[0], atlas.grid[1]);
      gl.uniform1f(u.uCount, atlas.count);
      gl.uniform1f(u.uDensity, s.density);
      gl.uniform1f(u.uOpacity, s.glyphOpacity);
      gl.uniform1f(u.uFlicker, reduce ? 0 : s.flicker);
      gl.uniform1f(u.uDepth, s.depthOfField);
      gl.uniform1f(u.uGlyphTime, glyphTime);
      gl.uniform1f(u.uSeedValue, s.variation);
      gl.uniform1f(u.uLight, s.lightMode ? 1 : 0);
    };

    const draw = () => {
      if (!ready) return;
      const s = settingsRef.current;
      const aspect = view.width / view.height;
      syncAtlas();
      syncPalette();
      gl.bindVertexArray(vao);
      gl.disable(gl.BLEND);

      gl.bindFramebuffer(gl.FRAMEBUFFER, fieldTarget.framebuffer);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
      gl.viewport(0, 0, fieldTarget.width, fieldTarget.height);
      gl.useProgram(field.program);
      const fu = field.uniforms;
      gl.uniform1f(fu.uAspect, aspect);
      gl.uniform1f(fu.uTime, time);
      gl.uniform1i(fu.uShape, s.shape);
      gl.uniform3fv(fu.uRamp, ramp);
      gl.uniform1i(fu.uCount, s.colors.length);
      gl.uniform1f(fu.uScale, s.scale);
      gl.uniform1f(fu.uSoftness, s.softness);
      gl.uniform1f(fu.uFlow, s.flow);
      gl.uniform2f(fu.uSeed, s.variation * 3.17, s.variation * 1.91);
      gl.uniform4fv(fu.uTrail, trailData);
      gl.uniform1f(fu.uRadius, s.scrambleRadius);
      gl.uniform4fv(fu.uClicks, clickData);
      gl.uniform1i(fu.uClickEffect, s.clickEffect);
      gl.uniform1f(fu.uIntro, introClock);
      gl.uniform1f(fu.uFrame, frameSeed);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      const glowing = s.glow > 0.001;
      if (glowing) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, haloA.framebuffer);
        gl.drawBuffers([gl.COLOR_ATTACHMENT0]);
        gl.viewport(0, 0, haloA.width, haloA.height);
        gl.useProgram(halo.program);
        bindGlyphs(halo, canvas.width, canvas.height);
        gl.uniform1f(halo.uniforms.uDownscale, canvas.width / haloA.width);
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        gl.useProgram(blur.program);
        gl.activeTexture(gl.TEXTURE0);
        gl.uniform1i(blur.uniforms.uSource, 0);
        gl.bindFramebuffer(gl.FRAMEBUFFER, haloB.framebuffer);
        gl.bindTexture(gl.TEXTURE_2D, haloA.textures[0]);
        gl.uniform2f(blur.uniforms.uStep, 1 / haloA.width, 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindFramebuffer(gl.FRAMEBUFFER, haloA.framebuffer);
        gl.bindTexture(gl.TEXTURE_2D, haloB.textures[0]);
        gl.uniform2f(blur.uniforms.uStep, 0, 1 / haloA.height);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(composite.program);
      bindGlyphs(composite, canvas.width, canvas.height);
      const cu = composite.uniforms;
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, haloA.textures[0]);
      gl.uniform1i(cu.uHalo, 3);
      gl.uniform1f(cu.uGlow, glowing ? s.glow : 0);
      gl.uniform1f(cu.uGradient, s.gradientOpacity);
      gl.uniform1f(cu.uGrain, s.grain);
      gl.uniform1f(cu.uFrame, frameSeed);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!container.hasAttribute('data-ascii-ready') && !gl.isContextLost()) {
        container.setAttribute('data-ascii-ready', '');
      }
    };

    const resize = () => {
      const s = settingsRef.current;
      view.width = Math.max(1, container.clientWidth);
      view.height = Math.max(1, container.clientHeight);
      view.ratio = Math.min(s.dpr || window.devicePixelRatio || 1, s.maxDpr);
      canvas.width = Math.max(1, Math.round(view.width * view.ratio));
      canvas.height = Math.max(1, Math.round(view.height * view.ratio));
      sizeTarget(
        gl,
        fieldTarget,
        Math.max(1, Math.round(canvas.width / 2)),
        Math.max(1, Math.round(canvas.height / 2))
      );
      const haloWidth = Math.max(1, Math.round(canvas.width / 4));
      const haloHeight = Math.max(1, Math.round(canvas.height / 4));
      sizeTarget(gl, haloA, haloWidth, haloHeight);
      sizeTarget(gl, haloB, haloWidth, haloHeight);
      draw();
      wake();
    };

    const updateInput = dt => {
      trail.forEach(point => {
        point.age += dt;
      });
      while (trail.length && trail[trail.length - 1].age > TRAIL_LIFE) trail.pop();
      for (let i = 0; i < MAX_TRAIL; i++) {
        const point = trail[i];
        if (!point) {
          trailData[i * 4 + 2] = 0;
          continue;
        }
        const k = 1 - point.age / TRAIL_LIFE;
        trailData.set([point.x, point.y, k * k, 0], i * 4);
      }
      clicks.forEach(click => {
        click.age += dt;
      });
      while (clicks.length && clicks[clicks.length - 1].age > CLICK_LIFE) clicks.pop();
      for (let i = 0; i < MAX_CLICKS; i++) {
        const click = clicks[i];
        if (!click) {
          clickData[i * 4 + 3] = 0;
          continue;
        }
        const k = click.age / CLICK_LIFE;
        const envelope = Math.min(1, click.age / 0.08) * (1 - k) * (1 - k);
        clickData.set([click.x, click.y, click.age, envelope], i * 4);
      }
    };

    const frame = now => {
      raf = 0;
      if (disposed || !visible || document.hidden) return;
      if (!ready) {
        if (!gl.isContextLost() && !linked()) {
          raf = requestAnimationFrame(frame);
          return;
        }
        if (!programs.every(item => resolve(gl, item))) {
          dispose();
          return;
        }
        ready = true;
      }
      const s = settingsRef.current;
      // Batasi jumlah draw per detik. Callback rAF tetap murah; yang dihemat adalah
      // pekerjaan GPU/raster yang pada perangkat tanpa GPU menjadi long task.
      if (last && now - last < 1000 / s.fps) {
        raf = requestAnimationFrame(frame);
        return;
      }
      const dt = last ? clamp((now - last) / 1000, 0.001, 0.05) : 1 / 60;
      last = now;
      if (!hematDaya) {
        time += dt * s.speed * 0.5;
        glyphTime += dt * Math.max(s.speed, 0.15);
      }
      if (introClock < 1) introClock = Math.min(1, introClock + dt / INTRO_SECONDS);
      grainClock += dt;
      if (!hematDaya && grainClock > 1 / 24) {
        grainClock = 0;
        frameSeed = (frameSeed + 1) % 97;
      }
      updateInput(dt);
      draw();
      // Loop berhenti total setelah intro selesai dan tidak ada interaksi selama
      // `idleAfterMs`. Sebelumnya `!reduce` membuat loop berjalan selamanya.
      const interaksi = clicks.length > 0 || trail.length > 0;
      idleMs = interaksi ? 0 : idleMs + dt * 1000;
      const busy = !hematDaya && (introClock < 1 || interaksi || idleMs < s.idleAfterMs);
      if (busy) raf = requestAnimationFrame(frame);
      else last = 0;
    };

    function wake() {
      if (!raf && !disposed && visible && !document.hidden) raf = requestAnimationFrame(frame);
    }

    const locate = event => {
      const rect = container.getBoundingClientRect();
      const x = (event.clientX - rect.left) / Math.max(1, rect.width);
      const y = 1 - (event.clientY - rect.top) / Math.max(1, rect.height);
      const aspect = rect.width / Math.max(1, rect.height);
      pointer.inside = x >= 0 && x <= 1 && y >= 0 && y <= 1;
      pointer.x = (x - 0.5) * aspect;
      pointer.y = y - 0.5;
    };

    const onPointerMove = event => {
      locate(event);
      const s = settingsRef.current;
      if (!pointer.inside) return;
      if (!reduce) setAktif(true);
      if (!s.mouseInteraction || reduce) return;
      const head = trail[0];
      const gap = head ? Math.hypot(pointer.x - head.x, pointer.y - head.y) : Infinity;
      if (gap < TRAIL_STEP) return;
      if (head && head.age < 0.1) {
        const steps = Math.min(6, Math.floor(gap / (TRAIL_STEP * 2)));
        for (let i = 1; i <= steps; i++) {
          const k = i / (steps + 1);
          trail.unshift({ x: head.x + (pointer.x - head.x) * k, y: head.y + (pointer.y - head.y) * k, age: 0 });
        }
      }
      trail.unshift({ x: pointer.x, y: pointer.y, age: 0 });
      trail.length = Math.min(trail.length, MAX_TRAIL);
      wake();
    };

    const onPointerDown = event => {
      locate(event);
      const s = settingsRef.current;
      if (!pointer.inside || !s.clickEffect || reduce) return;
      clicks.unshift({ x: pointer.x, y: pointer.y, age: 0 });
      if (clicks.length > MAX_CLICKS) clicks.pop();
      wake();
    };

    const onVisibility = () => {
      last = 0;
      wake();
    };

    const tampilkanPoster = () => container.removeAttribute('data-ascii-ready');

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    const intersection = new IntersectionObserver(entries => {
      visible = entries.some(entry => entry.isIntersecting);
      if (visible) {
        last = 0;
        wake();
      }
    });
    intersection.observe(container);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    canvas.addEventListener('webglcontextlost', tampilkanPoster);
    resize();
    wakeRef.current = wake;

    const dispose = () => {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(raf);
      wakeRef.current = null;
      resizeObserver.disconnect();
      intersection.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('webglcontextlost', tampilkanPoster);
      tampilkanPoster();
      [fieldTarget, haloA, haloB].forEach(target => {
        target.textures.forEach(texture => gl.deleteTexture(texture));
        gl.deleteFramebuffer(target.framebuffer);
      });
      if (atlas) gl.deleteTexture(atlas.texture);
      gl.deleteVertexArray(vao);
      if (canvas.isConnected) {
        release();
      } else {
        programs.forEach(item => gl.deleteProgram(item.program));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
    };

    return dispose;
  }, [punyaUkuran, siapRender, posterSaja]);

  useEffect(() => {
    settingsRef.current = settings;
    wakeRef.current?.();
  });

  return (
    <div
      ref={containerRef}
      className={`gradient-ascii-container${posterSaja ? ' mode-statis' : ''}${className ? ` ${className}` : ''}`}
      style={style}
      {...rest}
    >
      <Image
        src={lightMode ? '/images/hero/ascii-poster-light-small.jpg' : '/images/hero/ascii-poster-dark-small.jpg'}
        alt=""
        fill
        preload
        unoptimized
        fetchPriority="high"
        sizes="100vw"
        aria-hidden="true"
        className="gradient-ascii-canvas gradient-ascii-poster object-cover"
      />
      <canvas ref={canvasRef} className="gradient-ascii-canvas gradient-ascii-live" aria-hidden="true" />
    </div>
  );
};

export default GradientASCII;
