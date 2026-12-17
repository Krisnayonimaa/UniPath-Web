import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { getHeroPage } from '../src/lib/hero-roster.js';
import { HERO_STUDENTS } from '../src/components/ui/hero-student-assets.js';
const sharp = createRequire(import.meta.url)('sharp');

test('seluruh siswa tampil sekali dalam paginasi desktop maupun ponsel', () => {
  assert.equal(HERO_STUDENTS.length, 20);
  for (const count of [3, 6]) {
    const ids = [];
    const pages = getHeroPage(HERO_STUDENTS, 0, count).pages;
    for (let page = 0; page < pages; page++) {
      const items = getHeroPage(HERO_STUDENTS, page, count).items;
      assert.ok(items.length <= count);
      assert.equal(new Set(items.map(s => s.id)).size, items.length);
      ids.push(...items.map(s => s.id));
    }
    assert.equal(ids.length, 20);
    assert.equal(new Set(ids).size, 20);
  }
});

test('setiap SVG memiliki satu rig per bagian, aset berbeda, dan telapak tepat di batas bawah', async () => {
  const geometries = new Set();
  for (const student of HERO_STUDENTS) {
    const svg = await readFile(new URL(`../public${student.src}`, import.meta.url), 'utf8');
    assert.match(svg, /viewBox="0 0 240 527\.6943359375"/);
    for (const role of ['head', 'eyes', 'torso', 'arm-left', 'arm-right', 'legs', 'shoes']) {
      assert.equal((svg.match(new RegExp(`data-rig="${role}"`, 'g')) || []).length, 1, `${student.id}: ${role}`);
    }
    assert.doesNotMatch(svg, /<script|<image|<foreignObject|\bonload=|\bonerror=|scaleX\(-1\)/i);
    const geometry = [...svg.matchAll(/\bd="([^"]+)"/g)].map(m => m[1]).join('|');
    assert.ok(!geometries.has(geometry), `${student.id} merupakan clone`);
    geometries.add(geometry);
    const { data, info } = await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const alphaAt = (x, y) => data[(y * info.width + x) * 4 + 3];
    assert.ok(Array.from({ length: info.width }, (_, x) => alphaAt(x, info.height - 1)).some(Boolean), `${student.id}: sepatu mengambang`);
    assert.ok(Array.from({ length: info.width }, (_, x) => alphaAt(x, 0)).every(v => v === 0), `${student.id}: kepala terpotong`);
  }
});

test('semua karakter memiliki dua mata yang benar-benar tergambar', async () => {
  for (const student of HERO_STUDENTS) {
    const svg = await readFile(new URL(`../public${student.src}`, import.meta.url), 'utf8');
    const eyes = svg.match(/<g\b[^>]*data-rig="eyes"[^>]*>([\s\S]*?)<\/g>/)?.[1];
    assert.ok(eyes, student.id);
    const isolated = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="528" viewBox="0 0 240 527.6943359375">${eyes}</svg>`;
    const { data, info } = await sharp(Buffer.from(isolated)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const pixels = new Set();
    for (let i = 0; i < info.width * info.height; i++) if (data[i * 4 + 3] > 20) pixels.add(i);
    let components = 0;
    while (pixels.size) {
      components++;
      const queue = [pixels.values().next().value]; pixels.delete(queue[0]);
      for (let q = 0; q < queue.length; q++) {
        const x = queue[q] % info.width, y = Math.floor(queue[q] / info.width);
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const a = x + dx, b = y + dy, key = b * info.width + a;
          if (a >= 0 && a < info.width && b >= 0 && b < info.height && pixels.delete(key)) queue.push(key);
        }
      }
    }
    assert.equal(components, 2, `${student.id}: bukan sepasang mata`);
  }
});
