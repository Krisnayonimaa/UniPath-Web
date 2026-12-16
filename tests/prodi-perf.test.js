import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("data prodi di-cache sekali dan /prodi dirender dari server", () => {
  const helper = readFileSync("src/lib/prodi-data.js", "utf8");
  const route = readFileSync("src/app/api/prodi/route.js", "utf8");
  const page = readFileSync("src/app/(publik)/prodi/page.js", "utf8");
  const explorer = readFileSync("src/components/publik/ProdiExplorer.jsx", "utf8");

  assert.match(helper, /"use cache"/);
  assert.match(helper, /cacheTag\("prodi"\)/);
  assert.match(route, /getCachedProdiList/);
  assert.match(page, /ambilProdiSaatRequest/);
  assert.ok(!explorer.includes("fetch('/api/prodi')"), "ProdiExplorer masih fetch di browser");
});

test("?roadmap=1 hanya mengirim roadmap, bukan seluruh prodi", () => {
  const route = readFileSync("src/app/api/prodi/route.js", "utf8");
  assert.match(route, /jsonOk\(\{ roadmap: await getCachedRoadmap\(\) \}\)/);
});

test("pilih-prodi & bandingkan menerima prodi dari server, bukan fetch di browser", () => {
  for (const page of ["src/app/(siswa)/pilih-prodi/page.js", "src/app/(siswa)/bandingkan/page.js"]) {
    assert.match(readFileSync(page, "utf8"), /ambilProdiSaatRequest/);
  }
  const provider = readFileSync("src/components/siswa/SiswaDataProvider.jsx", "utf8");
  assert.ok(!provider.includes("ensureProdi"), "SiswaDataProvider masih fetch daftar prodi");
});
