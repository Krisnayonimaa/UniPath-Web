import assert from "node:assert/strict";
import test from "node:test";
import { resolveAiRuntimeConfig } from "../src/lib/ai/config.js";

test("batas total Bot Konsul default 12 detik dan tetap bisa dioverride", () => {
  const bawaan = resolveAiRuntimeConfig({ GOOGLE_AI_API_KEY: "uji" });
  assert.equal(bawaan.totalTimeoutMs, 12000);

  const override = resolveAiRuntimeConfig({ AI_TOTAL_TIMEOUT_MS: "18000" });
  assert.equal(override.totalTimeoutMs, 18000);
});
