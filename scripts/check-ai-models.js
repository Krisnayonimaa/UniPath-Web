#!/usr/bin/env node
/**
 * Skrip pengecekan konfigurasi & konektivitas 6 model Bot Konsul AI UniPath.
 * Pemakaian:
 *   node scripts/check-ai-models.js        -> cek konfigurasi .env tanpa menyentuh jaringan
 *   node scripts/check-ai-models.js --ping -> kirim 1 uji singkat ke tiap tier terkonfigurasi
 *
 * Skrip ini TIDAK PERNAH mencetak nilai API key.
 */

import fs from "node:fs";
import path from "node:path";
import { getAiConfigSummary, resolveAiTiers } from "../src/lib/ai/config.js";
import { callProviderTierKey } from "../src/lib/ai/providers.js";

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return null;
  const content = fs.readFileSync(filePath, "utf8");
  const parsed = {};
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let val = trimmed.slice(eqIndex + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    parsed[key] = val;
  }
  return parsed;
}

const cwd = process.cwd();
const envLocalPath = path.join(cwd, ".env.local");
const envProdPath = path.join(cwd, ".env");
const loadedPath = fs.existsSync(envLocalPath)
  ? envLocalPath
  : fs.existsSync(envProdPath)
    ? envProdPath
    : null;

const fileEnv = loadedPath ? loadEnvFile(loadedPath) : {};
const mergedEnv = { ...fileEnv, ...process.env };
const shouldPing = process.argv.includes("--ping");

const summary = getAiConfigSummary(mergedEnv);
console.log("=== Status Konfigurasi Bot Konsul AI UniPath ===");
console.log(`Sumber env      : ${loadedPath ? path.basename(loadedPath) : "process.env saja"}`);
console.log(`Limit per user  : ${summary.user_hourly_limit} pesan/jam`);
console.log(`Budget timeout  : ${summary.total_timeout_ms} ms`);
console.log(`Smart routing   : ${summary.smart_routing ? "aktif (Opsi 2)" : "nonaktif"}`);
console.log(`Cache TTL       : ${summary.cache_ttl_ms} ms\n`);

console.table(
  summary.tiers.map((t) => ({
    Tier: t.tier,
    Provider: t.provider,
    Model: t.model,
    Peran: t.role,
    Keys: t.key_count,
    "RPM/Key": t.rpm_per_key,
    "RPD/Key": t.rpd_per_key,
    "Timeout(ms)": t.timeout_ms,
    Siap: t.configured ? "YA" : "TIDAK",
  }))
);

if (shouldPing) {
  console.log("\n=== Uji Koneksi Langsung (--ping) ===");
  const tiers = resolveAiTiers(mergedEnv);
  for (const tier of tiers) {
    if (tier.apiKeys.length === 0) {
      console.log(`[Tier ${tier.tier}] ${tier.model} -> DILEWATI (API key kosong)`);
      continue;
    }

    for (let i = 0; i < tier.apiKeys.length; i += 1) {
      const start = Date.now();
      const res = await callProviderTierKey({
        tier,
        apiKey: tier.apiKeys[i],
        messages: [{ role: "user", content: "Jawab 1 kata saja: SIAP" }],
        timeoutMs: Math.max(tier.timeoutMs, 8000),
      });
      const elapsed = Date.now() - start;
      if (res.ok) {
        const preview = res.content.replace(/\s+/g, " ").slice(0, 50);
        console.log(
          `[Tier ${tier.tier} · Key #${i + 1}] ${tier.model} -> OK (${elapsed} ms) · "${preview}"`
        );
      } else {
        console.log(
          `[Tier ${tier.tier} · Key #${i + 1}] ${tier.model} -> GAGAL (${res.reason}, HTTP ${res.status}, ${elapsed} ms)`
        );
      }
    }
  }
}
