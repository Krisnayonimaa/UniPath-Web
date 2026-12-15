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
  assert.match(page, /getCachedProdiList/);
  assert.ok(!explorer.includes("fetch('/api/prodi')"), "ProdiExplorer masih fetch di browser");
});

test("?roadmap=1 hanya mengirim roadmap, bukan seluruh prodi", () => {
  const route = readFileSync("src/app/api/prodi/route.js", "utf8");
  assert.match(route, /jsonOk\(\{ roadmap: cached\.roadmap \}\)/);
});
