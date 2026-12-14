import assert from "node:assert/strict";
import test from "node:test";
import bcrypt from "bcryptjs";
import {
  buildAiContext,
  jawabKonsulAi,
  sanitizeDiagnosisWords,
  stripPii,
} from "../src/lib/ai/index.js";
import { resetRateLimit } from "../src/lib/rate-limit.js";
import {
  buildInkfolkAvatarUrl,
  normalizeInkfolkAvatarUrl,
  pickRandomAvatar,
} from "../src/lib/avatar.js";
import {
  buildOptimizedAvatarUrl,
  signCloudinaryParams,
  validateAvatarFile,
} from "../src/lib/cloudinary.js";
import {
  signSessionToken,
  verifySessionToken,
} from "../src/lib/session-token.js";

const SAMPLE_CONTEXT = buildAiContext({
  profil: {
    nama_siswa: "Made Rahasia",
    email: "made@contoh.id",
    nisn: "0012345678",
    sekolah: {
      nama_sekolah: "SMA Negeri 1 Denpasar",
      status_eligible: "ELIGIBLE",
      tahun_lulus: 2026,
    },
    rapor_snbp: { rata_sem_1_5: 89.5 },
  },
  portfolio: {
    hasil_zona: {
      pita: { snbp: { pita: "Sedang" }, snbt: { pita: "Sedang" } },
      hasil: {
        snbp: [
          {
            ptn: "UNUD",
            nama_prodi: "Teknologi Informasi",
            jenjang: "S1",
            jalur: "SNBP",
            status_jalur: "Terbuka",
            zona: "Realistis",
            label: "Perkiraan",
            pita: "Sedang",
            keketatan: {
              kategori: "Moderat",
              rasio: 8.4,
              daya_tampung_2026: 40,
              peminat_2025: 476,
            },
            tka: { label: "1/2" },
            badge_estimasi: false,
            sumber: "API Resmi SNPMB 2026",
            tahun_data: 2026,
          },
        ],
        snbt: [],
        mandiri: [],
      },
      rencana_b: [
        { ptn: "Undiksha", nama_prodi: "Sistem Informasi", jenjang: "S1", zona: "Aman" },
      ],
    },
  },
});

test("P5: Filter PII menghapus identitas, alamat, IP, NISN, dan angka rapor mentah", () => {
  const dirty = {
    nama_siswa: "Ni Putu",
    email: "putu@sekolah.sch.id",
    nisn: "1234567890",
    nama_sekolah: "SMAN 1 Denpasar",
    alamat: "Jl. Raya Puputan",
    ip_address: "192.168.1.10",
    rata_sem_1_5: 91.2,
    zona: "Realistis",
  };

  const cleaned = stripPii(dirty);
  assert.equal(cleaned.nama_siswa, undefined);
  assert.equal(cleaned.email, undefined);
  assert.equal(cleaned.nisn, undefined);
  assert.equal(cleaned.nama_sekolah, undefined);
  assert.equal(cleaned.alamat, undefined);
  assert.equal(cleaned.ip_address, undefined);
  assert.equal(cleaned.rata_sem_1_5, undefined);
  assert.equal(cleaned.zona, "Realistis");

  const contextStr = JSON.stringify(SAMPLE_CONTEXT);
  assert.ok(!contextStr.includes("Made Rahasia"));
  assert.ok(!contextStr.includes("made@contoh.id"));
  assert.ok(!contextStr.includes("0012345678"));
  assert.ok(!contextStr.includes("SMA Negeri 1 Denpasar"));
});

test("A1: Kunci API AI kosong -> jawab dari template tanpa galat merah", async () => {
  const sid = "test-a1-session";
  resetRateLimit(`ai_konsul:${sid}`);

  const res = await jawabKonsulAi({
    pertanyaan: "Kenapa TI UNUD masuk zona realistis? Email saya siswa@test.id",
    konteks: SAMPLE_CONTEXT,
    sessionId: sid,
    env: { AI_API_KEY: "" },
  });

  assert.equal(res.is_fallback, true);
  assert.equal(res.mode, "panduan_cepat");
  assert.equal(res.badge, "Mode panduan cepat");
  assert.ok(res.jawaban.includes("8.4%"));
  assert.ok(res.jawaban.includes("Realistis"));
  // PII di pertanyaan tersamarkan sebelum masuk payload
  const payloadStr = JSON.stringify(res.payload_terkirim);
  assert.ok(!payloadStr.includes("siswa@test.id"));
});

test("A2: Respons AI timeout / 429 -> fallback template", async () => {
  const sid = "test-a2-session";
  resetRateLimit(`ai_konsul:${sid}`);

  const slowFetch = () =>
    new Promise((_resolve, reject) => {
      const err = new Error("Request timed out");
      err.name = "TimeoutError";
      reject(err);
    });

  const res = await jawabKonsulAi({
    pertanyaan: "Apa arti zona ini?",
    konteks: SAMPLE_CONTEXT,
    sessionId: sid,
    fetchImpl: slowFetch,
    env: { AI_API_KEY: "dummy-key", AI_TIMEOUT_MS: "50" },
  });

  assert.equal(res.is_fallback, true);
  assert.equal(res.alasan_fallback, "timeout");
  assert.equal(res.badge, "Mode panduan cepat");
});

test("A3: Pesan ke-26 dalam satu jam per user -> jawaban template dengan pesan batas", async () => {
  const sid = "test-a3-session";
  resetRateLimit(`ai_konsul:${sid}`);

  for (let i = 1; i <= 25; i += 1) {
    const r = await jawabKonsulAi({
      pertanyaan: `Pertanyaan ke-${i}`,
      konteks: SAMPLE_CONTEXT,
      sessionId: sid,
      env: { AI_API_KEY: "" },
    });
    assert.equal(r.sisa_pesan, 25 - i);
  }

  const ke26 = await jawabKonsulAi({
    pertanyaan: "Pertanyaan ke-26",
    konteks: SAMPLE_CONTEXT,
    sessionId: sid,
    env: { AI_API_KEY: "" },
  });

  assert.equal(ke26.is_fallback, true);
  assert.equal(ke26.alasan_fallback, "rate_limit");
  assert.ok(ke26.jawaban.includes("Batas 25 pesan"));
});

test("A5: Submodel fallback 3-provider berpindah saat model pertama kena 429", async () => {
  const sid = "test-a5-chain";
  resetRateLimit(`ai_konsul:${sid}`);

  const calledModels = [];
  const chainFetch = async (_url, init) => {
    const body = JSON.parse(init.body);
    calledModels.push(body.model);
    if (body.model === "gemma-4-31b-it") {
      return { ok: false, status: 429 };
    }
    return {
      ok: true,
      status: 200,
      json: async () => ({
        choices: [{ message: { content: "Jawaban dari Groq cadangan (perkiraan SNPMB 2026)." } }],
      }),
    };
  };

  const res = await jawabKonsulAi({
    pertanyaan: "Bagaimana strategiku?",
    konteks: SAMPLE_CONTEXT,
    sessionId: sid,
    fetchImpl: chainFetch,
    env: {
      GOOGLE_AI_API_KEY: "g-key",
      GROQ_API_KEY: "groq-key",
      OPENROUTER_API_KEY: "or-key",
    },
  });

  assert.deepEqual(calledModels, ["gemma-4-31b-it", "openai/gpt-oss-120b"]);
  assert.equal(res.is_fallback, false);
  assert.equal(res.model_digunakan, "openai/gpt-oss-120b");
  assert.ok(res.jawaban.includes("Groq cadangan"));
});

test("A4: Jawaban AI bebas kata diagnosis & konsisten dengan angka mesin zona", async () => {
  const sanitized = sanitizeDiagnosisWords(
    "Kamu mengalami gangguan mental dan depresi, butuh diagnosis."
  );
  assert.ok(!/diagnosis|gangguan|depresi/i.test(sanitized));

  const sid = "test-a4-session";
  resetRateLimit(`ai_konsul:${sid}`);

  const mockOkFetch = async () => ({
    ok: true,
    status: 200,
    json: async () => ({
      choices: [
        {
          message: {
            content:
              "Perkiraan zona Realistis untuk TI UNUD didasarkan pada keketatan 8.4% (API Resmi SNPMB 2026).",
          },
        },
      ],
    }),
  });

  const res = await jawabKonsulAi({
    pertanyaan: "Jelaskan peluangku dengan tenang",
    konteks: SAMPLE_CONTEXT,
    sessionId: sid,
    fetchImpl: mockOkFetch,
    env: { AI_API_KEY: "dummy-key" },
  });

  assert.equal(res.is_fallback, false);
  assert.equal(res.mode, "ai");
  assert.ok(res.jawaban.includes("8.4%"));
  assert.ok(!/diagnosis|gangguan|depresi/i.test(res.jawaban));
});

test("Auth token HMAC & bcryptjs hash/verify bekerja tanpa membocorkan rahasia", async () => {
  const token = signSessionToken({ uid: "user123", role: "student", sid: "s1" });
  const verified = verifySessionToken(token);
  assert.equal(verified.uid, "user123");
  assert.equal(verified.role, "student");

  // Token diubah -> gagal verifikasi
  assert.equal(verifySessionToken(`${token}tampered`), null);

  const hash = await bcrypt.hash("Rahasia123!", 4);
  assert.equal(await bcrypt.compare("Rahasia123!", hash), true);
  assert.equal(await bcrypt.compare("Salah", hash), false);
});

test("Avatar Inkfolk acak memakai mode Folk, latar #F7FAFD, dan gender L/P", () => {
  const cowok = pickRandomAvatar("L", "Arya");
  assert.ok(cowok.avatar_url.startsWith("https://ink-folk.vercel.app/api/v1/folk/svg?"));
  assert.ok(cowok.avatar_url.includes("style=folk"));
  assert.ok(cowok.avatar_url.includes("background=F7FAFD"));
  assert.ok(cowok.avatar_url.includes("gender=masculine"));
  assert.ok(cowok.avatar_url.includes("shape=circle"));

  const cewek = pickRandomAvatar("P", "Ayu");
  assert.ok(cewek.avatar_url.includes("gender=feminine"));
  assert.ok(cewek.avatar_url.includes("style=folk"));
  assert.notEqual(cowok.avatar_seed, cewek.avatar_seed);

  const netral = buildInkfolkAvatarUrl("test-seed", "");
  assert.ok(!netral.includes("gender="));

  const legacyUrl = "https://ink-folk.vercel.app/api/v1/folk/svg?seed=old&shape=circle&gender=masculine";
  const upgraded = normalizeInkfolkAvatarUrl(legacyUrl, "old", "L");
  assert.ok(upgraded.includes("style=folk"));
  assert.ok(upgraded.includes("background=F7FAFD"));

  const customUrl = "https://res.cloudinary.com/demo/image/upload/v1/unipath/avatars/foto.jpg";
  assert.equal(normalizeInkfolkAvatarUrl(customUrl, "old", "L"), customUrl);
});

test("Helper Cloudinary validasi file, signature SHA-1, dan optimasi URL CDN", () => {
  assert.equal(validateAvatarFile({ type: "image/png", size: 1024 }).ok, true);
  assert.equal(validateAvatarFile({ type: "image/gif", size: 1024 }).ok, false);
  assert.equal(validateAvatarFile({ type: "image/jpeg", size: 3 * 1024 * 1024 }).ok, false);

  const optimized = buildOptimizedAvatarUrl(
    "https://res.cloudinary.com/demo/image/upload/v1700000000/unipath/avatars/test.png"
  );
  assert.ok(optimized.includes("/image/upload/c_fill,g_face,w_256,h_256,q_auto,f_auto/"));

  const sig = signCloudinaryParams({ folder: "unipath/avatars", timestamp: 1700000000 }, "secret");
  assert.equal(sig.length, 40);
});
