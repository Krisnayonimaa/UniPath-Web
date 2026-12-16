import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

test("data publik zona di-cache sekali dan dipakai preview + calculate", () => {
  assert.ok(existsSync("src/lib/zone-data.js"), "helper cache belum dibuat");
  const helper = readFileSync("src/lib/zone-data.js", "utf8");
  const preview = readFileSync("src/app/api/zone/preview/route.js", "utf8");
  const calculate = readFileSync("src/app/api/zone/calculate/route.js", "utf8");

  assert.match(helper, /"use cache"/);
  assert.match(helper, /cacheTag\("prodi"\)/);
  assert.match(preview, /getCachedZoneData/);
  assert.match(calculate, /getCachedZoneData/);
  assert.ok(!preview.includes("Prodi.find({})"));
  assert.ok(!calculate.includes("Prodi.find({})"));
  assert.ok(!calculate.includes("AturanJalur.findOne"));
});
