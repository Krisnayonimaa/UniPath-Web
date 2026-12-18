import assert from "node:assert/strict";
import test from "node:test";
import bcrypt from "bcryptjs";
import {
  buildAiContext,
  classifyQuestionComplexity,
  cleanModelOutput,
  isOffTopicQuestion,
  jawabKonsulAi,
  resetAiQuotaState,
  sanitizeDiagnosisWords,
  stripPii,
} from "../src/lib/ai/index.js";
import { resetRateLimit } from "../src/lib/rate-limit.js";
import {
  signSessionToken,
  verifySessionToken,
} from "../src/lib/session-token.js";
import {
  buildInkfolkAvatarUrl,
  normalizeInkfolkAvatarUrl,
  pickRandomAvatar,
} from "../src/lib/avatar.js";
import {
  buildImageKitAuthHeader,
  buildOptimizedAvatarUrl,
  validateAvatarFile,
} from "../src/lib/imagekit.js";

const SAMPLE_CONTEXT = buildAiContext({
  profil: {
    nama_siswa: "Made Rahasia",
    email: "made@contoh.id",
    nisn: "0012345678",
    sekolah: {
      nama_sekolah: "SMA Negeri 1 Denpasar",
      status_eligible: "ELIGIBLE",
      tahun_lulus: 2027,
    },
    rapor_snbp: { rata_sem_1_5: 89.5 },
  },
  portfolio: {
    hasil_zona: {
      pita: { snbp: { pita: "Sedang" }, snbt: { pita: "Sedang" } },
      gerbang: {
        snbp: { terbuka: true, status: "Terbuka", alasan: null },
        snbt: { terbuka: true, status: "Terbuka", alasan: null },
        mandiri: { terbuka: true, status: "Terbuka", alasan: null },
        lockout_snbp: false,
      },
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
            tka: { label: "1/2", mapel_disarankan: ["Matematika Lanjut", "Fisika"] },
            catatan: ["Mapel TKA cocok 1/2 (Matematika Lanjut)."],
            badge_estimasi: false,
            sumber: "SNPMB, data 2025–2026",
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

const MULTI_PROVIDER_ENV = {
  GOOGLE_AI_API_KEY: "google-key-1",
  GROQ_API_KEY: "groq-key-1",
  OPENROUTER_API_KEY: "openrouter-key-1",
  AI_MODEL_TIER1: "gemini-4-hydrogen",
  AI_MODEL_TIER2: "gemma-4-31b-it",
  AI_MODEL_TIER3: "openai/gpt-oss-120b",
  AI_MODEL_TIER4: "qwen/qwen3.8-27b",
  AI_MODEL_TIER5: "nvidia/nemotron-3-ultra-550b-a55b:free",
  AI_MODEL_TIER6: "openrouter/free",
  AI_CACHE_TTL_MS: "0",
};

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
  assert.ok(contextStr.includes("gerbang_jalur"));
});

test("A1: Kunci API AI kosong -> jawab dari template tanpa galat merah", async () => {
  resetAiQuotaState();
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
  assert.equal(res.badge, "Pathy");
  assert.doesNotMatch(res.jawaban, /Sumber data:/i);
  assert.match(res.sumber, /SNPMB/);
  assert.ok(res.jawaban.includes("8.4%"));
  assert.ok(res.jawaban.includes("Realistis"));
  const payloadStr = JSON.stringify(res.payload_terkirim);
  assert.ok(!payloadStr.includes("siswa@test.id"));
});

test("A2: Respons AI timeout / 429 -> fallback template", async () => {
  resetAiQuotaState();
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
    env: { AI_API_KEY: "dummy-key", AI_TIMEOUT_MS: "50", AI_CACHE_TTL_MS: "0" },
  });

  assert.equal(res.is_fallback, true);
  assert.equal(res.alasan_fallback, "timeout");
  assert.equal(res.badge, "Pathy");
});

test("A3: Batas default 25 pesan/jam per user -> pesan ke-26 dijawab template batas", async () => {
  resetAiQuotaState();
  const uid = "test-a3-user-25";
  resetRateLimit(`ai_konsul_user:${uid}`);

  for (let i = 1; i <= 25; i += 1) {
    const r = await jawabKonsulAi({
      pertanyaan: `Pertanyaan ke-${i}`,
      konteks: SAMPLE_CONTEXT,
      userId: uid,
      env: { AI_API_KEY: "" },
    });
    assert.equal(r.sisa_pesan, 25 - i);
    assert.equal(r.batas_per_jam, 25);
  }

  const ke26 = await jawabKonsulAi({
    pertanyaan: "Pertanyaan ke-26",
    konteks: SAMPLE_CONTEXT,
    userId: uid,
    env: { AI_API_KEY: "" },
  });

  assert.equal(ke26.is_fallback, true);
  assert.equal(ke26.alasan_fallback, "rate_limit");
  assert.ok(ke26.jawaban.includes("Batas 25 pesan"));
});

test("A4: Jawaban AI bebas kata diagnosis & konsisten dengan angka mesin zona", async () => {
  resetAiQuotaState();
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
              "Perkiraan zona Realistis untuk TI UNUD didasarkan pada keketatan 8.4% (SNPMB, data 2025–2026).",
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
    env: { AI_API_KEY: "dummy-key", AI_CACHE_TTL_MS: "0" },
  });

  assert.equal(res.is_fallback, false);
  assert.equal(res.mode, "ai");
  // M3: label balasan tetap "Pathy" dan sumber memakai keterangan data asli, bukan "API Resmi".
  assert.equal(res.badge, "Pathy");
  assert.equal(res.sumber, (await import("../src/lib/ai/context-builder.js")).SUMBER_DATA);
  assert.ok(res.jawaban.includes("8.4%"));
  assert.ok(!/diagnosis|gangguan|depresi/i.test(res.jawaban));
});

test("A5: Smart Routing mengarahkan pertanyaan standar ke Groq (tercepat) & kompleks ke Hydrogen (maks 2/hari)", async () => {
  resetAiQuotaState();
  const uid = "test-a5-smart-user";
  resetRateLimit(`ai_konsul_user:${uid}`);

  const calledModels = [];
  const mockSmartFetch = async (_url, opts) => {
    const body = JSON.parse(opts.body);
    calledModels.push(body.model);
    return {
      ok: true,
      status: 200,
      json: async () => ({
        choices: [{ message: { content: `Jawaban dari ${body.model} (perkiraan, SNPMB, data 2025–2026).` } }],
      }),
    };
  };

  assert.equal(classifyQuestionComplexity("Apa arti zona aman?"), "standard");
  assert.equal(
    classifyQuestionComplexity(
      "Bandingkan strategi SNBP vs SNBT dan risiko lockout untuk pilihanku di UNUD?"
    ),
    "complex"
  );

  // 1) Pertanyaan ringan langsung ke Groq (openai/gpt-oss-120b)
  const rLight = await jawabKonsulAi({
    pertanyaan: "Apa arti zona aman?",
    konteks: SAMPLE_CONTEXT,
    userId: uid,
    fetchImpl: mockSmartFetch,
    env: MULTI_PROVIDER_ENV,
  });
  assert.equal(rLight.model_digunakan, "openai/gpt-oss-120b");
  assert.equal(rLight.rute_kompleksitas, "standard");

  // 2) Dua pertanyaan kompleks memakai Hydrogen (batas userDailyLimit=2), ke-3 turun ke Groq
  const qComplex =
    "Tolong analisis strategi kombinasi SNBP dan SNBT serta Rencana B agar tidak terkunci lockout?";
  const rC1 = await jawabKonsulAi({
    pertanyaan: `${qComplex} #1`,
    konteks: SAMPLE_CONTEXT,
    userId: uid,
    fetchImpl: mockSmartFetch,
    env: MULTI_PROVIDER_ENV,
  });
  const rC2 = await jawabKonsulAi({
    pertanyaan: `${qComplex} #2`,
    konteks: SAMPLE_CONTEXT,
    userId: uid,
    fetchImpl: mockSmartFetch,
    env: MULTI_PROVIDER_ENV,
  });
  const rC3 = await jawabKonsulAi({
    pertanyaan: `${qComplex} #3`,
    konteks: SAMPLE_CONTEXT,
    userId: uid,
    fetchImpl: mockSmartFetch,
    env: MULTI_PROVIDER_ENV,
  });

  assert.equal(rC1.model_digunakan, "gemini-4-hydrogen");
  assert.equal(rC2.model_digunakan, "gemini-4-hydrogen");
  assert.equal(rC3.model_digunakan, "openai/gpt-oss-120b");
  assert.deepEqual(calledModels, [
    "openai/gpt-oss-120b",
    "gemini-4-hydrogen",
    "gemini-4-hydrogen",
    "openai/gpt-oss-120b",
  ]);
});

test("A6: Failover berantai Multi-Key & 3 Provider (Google -> Groq 1 -> Groq 2 -> OpenRouter Nemotron -> OpenRouter Free)", async () => {
  resetAiQuotaState();
  const uid = "test-a6-failover-user";
  resetRateLimit(`ai_konsul_user:${uid}`);

  const attempts = [];
  const mockChainFetch = async (url, opts) => {
    const body = JSON.parse(opts.body);
    const auth = opts.headers.Authorization;
    attempts.push({ url, model: body.model, auth });

    // Tolak semua kecuali Tier 6 (openrouter/free)
    if (body.model !== "openrouter/free") {
      return {
        ok: false,
        status: 429,
        headers: new Headers(),
        text: async () => "rate limit",
      };
    }

    return {
      ok: true,
      status: 200,
      json: async () => ({
        choices: [
          {
            message: {
              content: "Penyelamat openrouter/free aktif (perkiraan, SNPMB, data 2025–2026).",
            },
          },
        ],
      }),
    };
  };

  const res = await jawabKonsulAi({
    pertanyaan: "Apa arti zona ini?",
    konteks: SAMPLE_CONTEXT,
    userId: uid,
    fetchImpl: mockChainFetch,
    env: {
      ...MULTI_PROVIDER_ENV,
      GOOGLE_AI_API_KEY: "",
      GOOGLE_AI_API_KEYS: "g-key-1,g-key-2",
      AI_SMART_ROUTING: "false",
    },
  });

  assert.equal(res.is_fallback, false);
  assert.equal(res.model_digunakan, "openrouter/free");
  assert.equal(res.failover_terjadi, true);
  // Verifikasi multi-key Google dicoba dua-duanya lalu lewat semua tier berurutan
  assert.deepEqual(
    attempts.map((a) => `${a.model}:${a.auth}`),
    [
      "gemini-4-hydrogen:Bearer g-key-1",
      "gemini-4-hydrogen:Bearer g-key-2",
      "gemma-4-31b-it:Bearer g-key-1",
      "gemma-4-31b-it:Bearer g-key-2",
      "openai/gpt-oss-120b:Bearer groq-key-1",
      "qwen/qwen3.8-27b:Bearer groq-key-1",
      "nvidia/nemotron-3-ultra-550b-a55b:free:Bearer openrouter-key-1",
      "openrouter/free:Bearer openrouter-key-1",
    ]
  );
});

test("A7: Circuit Breaker cooldown melewatkan model 429 tanpa panggilan jaringan ulang & hormati OpenRouter pool cap", async () => {
  resetAiQuotaState();
  const uid = "test-a7-breaker-user";
  resetRateLimit(`ai_konsul_user:${uid}`);

  let googleCalls = 0;
  let groqCalls = 0;
  const mockBreakerFetch = async (_url, opts) => {
    const body = JSON.parse(opts.body);
    if (body.model === "openai/gpt-oss-120b") {
      googleCalls += 1;
      return {
        ok: false,
        status: 429,
        headers: new Headers(),
        text: async () => "rpm limit",
      };
    }
    groqCalls += 1;
    return {
      ok: true,
      status: 200,
      json: async () => ({
        choices: [{ message: { content: "Groq siap membantu (perkiraan, SNPMB, data 2025–2026)." } }],
      }),
    };
  };

  // Request 1: GPT-OSS kena 429 -> failover ke Qwen (Groq)
  const r1 = await jawabKonsulAi({
    pertanyaan: "Cek zona SNBP saya",
    konteks: SAMPLE_CONTEXT,
    userId: uid,
    fetchImpl: mockBreakerFetch,
    env: MULTI_PROVIDER_ENV,
  });
  assert.equal(r1.model_digunakan, "qwen/qwen3.8-27b");
  assert.equal(googleCalls, 1);
  assert.equal(groqCalls, 1);

  // Request 2: GPT-OSS masih cooldown -> langsung ke Qwen tanpa memanggilnya lagi
  const r2 = await jawabKonsulAi({
    pertanyaan: "Cek zona SNBT saya",
    konteks: SAMPLE_CONTEXT,
    userId: uid,
    fetchImpl: mockBreakerFetch,
    env: MULTI_PROVIDER_ENV,
  });
  assert.equal(r2.model_digunakan, "qwen/qwen3.8-27b");
  assert.equal(googleCalls, 1);
  assert.equal(groqCalls, 2);

  // Shared pool OpenRouter: cap 1 RPD -> request ke-2 langsung fallback lokal
  resetAiQuotaState();
  const openrouterOnlyEnv = {
    OPENROUTER_API_KEY: "or-key-1",
    AI_OPENROUTER_POOL_RPD: "1",
    AI_CACHE_TTL_MS: "0",
  };
  let orCalls = 0;
  const mockOrFetch = async () => {
    orCalls += 1;
    return {
      ok: true,
      status: 200,
      json: async () => ({
        choices: [{ message: { content: "Nemotron OK (perkiraan, SNPMB, data 2025–2026)." } }],
      }),
    };
  };
  const or1 = await jawabKonsulAi({
    pertanyaan: "Cek zona SNBP 1",
    konteks: SAMPLE_CONTEXT,
    userId: uid,
    fetchImpl: mockOrFetch,
    env: openrouterOnlyEnv,
  });
  const or2 = await jawabKonsulAi({
    pertanyaan: "Cek zona SNBT 2",
    konteks: SAMPLE_CONTEXT,
    userId: uid,
    fetchImpl: mockOrFetch,
    env: openrouterOnlyEnv,
  });
  assert.equal(or1.is_fallback, false);
  assert.equal(or2.is_fallback, true);
  assert.equal(or2.alasan_fallback, "all_models_limited");
  assert.equal(orCalls, 1);
});

test("A8: Output Guard hapus <think>, sanitasi PII pada riwayat, dan dukung cache Quick Prompt", async () => {
  resetAiQuotaState();
  const uid = "test-a8-guard-user";
  resetRateLimit(`ai_konsul_user:${uid}`);

  assert.equal(
    cleanModelOutput("<think>analisis internal depresi</think>\n\nJawaban bersih perkiraan."),
    "Jawaban bersih perkiraan."
  );

  let networkCalls = 0;
  const mockFetch = async () => {
    networkCalls += 1;
    return {
      ok: true,
      status: 200,
      json: async () => ({
        choices: [
          {
            message: {
              content:
                "<think>chain of thought rahasia</think>Strategi perkiraan SNBP (SNPMB, data 2025–2026) tanpa gangguan depresi.",
            },
          },
        ],
      }),
    };
  };

  const envWithCache = { ...MULTI_PROVIDER_ENV, AI_CACHE_TTL_MS: "60000" };

  // Panggilan dengan riwayat berisi PII -> PII tersamarkan & <think> hilang
  const rWithHistory = await jawabKonsulAi({
    pertanyaan: "Lanjutkan saran tadi",
    konteks: SAMPLE_CONTEXT,
    riwayat: [
      { role: "user", content: "Email saya rahasia@bali.sch.id dan NISN 0099887766" },
      { role: "assistant", content: "Baik, fokus ke zona realistis." },
    ],
    userId: uid,
    fetchImpl: mockFetch,
    env: envWithCache,
  });
  const sentStr = JSON.stringify(rWithHistory.payload_terkirim);
  assert.ok(!sentStr.includes("rahasia@bali.sch.id"));
  assert.ok(!sentStr.includes("0099887766"));
  assert.ok(!rWithHistory.jawaban.includes("chain of thought"));
  assert.ok(!/depresi|gangguan/i.test(rWithHistory.jawaban));

  // Quick Prompt tanpa riwayat -> panggilan ke-2 dari cache (0 network call tambahan)
  const rQuick1 = await jawabKonsulAi({
    pertanyaan: "Apakah aman kejar SNBT?",
    konteks: SAMPLE_CONTEXT,
    userId: uid,
    fetchImpl: mockFetch,
    env: envWithCache,
  });
  const rQuick2 = await jawabKonsulAi({
    pertanyaan: "Apakah aman kejar SNBT?",
    konteks: SAMPLE_CONTEXT,
    userId: uid,
    fetchImpl: mockFetch,
    env: envWithCache,
  });
  assert.equal(rQuick1.dari_cache, false);
  assert.equal(rQuick2.dari_cache, true);
  assert.equal(networkCalls, 2);
});

test("Auth token HMAC & bcryptjs hash/verify bekerja tanpa membocorkan rahasia", async () => {
  const token = signSessionToken({ uid: "user123", role: "student", sid: "s1" });
  const verified = verifySessionToken(token);
  assert.equal(verified.uid, "user123");
  assert.equal(verified.role, "student");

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

  const customUrl = "https://ik.imagekit.io/demo/unipath/avatars/foto.jpg";
  assert.equal(normalizeInkfolkAvatarUrl(customUrl, "old", "L"), customUrl);
});

test("Helper ImageKit validasi file, Basic auth, dan optimasi URL CDN", () => {
  assert.equal(validateAvatarFile({ type: "image/png", size: 1024 }).ok, true);
  assert.equal(validateAvatarFile({ type: "image/gif", size: 1024 }).ok, false);
  assert.equal(validateAvatarFile({ type: "image/jpeg", size: 3 * 1024 * 1024 }).ok, false);

  const optimized = buildOptimizedAvatarUrl(
    "https://ik.imagekit.io/demo/unipath/avatars/test.png"
  );
  assert.ok(optimized.includes("tr=w-256%2Ch-256%2Cfo-face%2Cq-auto%2Cf-auto"));

  const auth = buildImageKitAuthHeader("private_test_123");
  assert.ok(auth.startsWith("Basic "));
});

test("A9: Pertanyaan off-topic pada fallback dijawab sesuai konteks & lampiran gambar tidak dikirim ke AI", async () => {
  resetAiQuotaState();
  const uid = "test-a9-user";
  resetRateLimit(`ai_konsul_user:${uid}`);

  assert.equal(isOffTopicQuestion("kamu bisa bandingin python vs css ga?"), true);
  assert.equal(isOffTopicQuestion("rekomendasi laptop murah dong"), true);
  assert.equal(isOffTopicQuestion("halo"), false);
  assert.equal(isOffTopicQuestion("bandingkan prodi TI UNUD dan Undiksha"), false);

  // 0) Sapaan singkat -> balasan perkenalan Pathy instan (bukan daftar prodi, tanpa panggilan model)
  let greetingCalls = 0;
  const rGreeting = await jawabKonsulAi({
    pertanyaan: "hello pathy",
    konteks: SAMPLE_CONTEXT,
    userId: uid,
    fetchImpl: async () => {
      greetingCalls += 1;
      throw new Error("tidak boleh dipanggil");
    },
    env: MULTI_PROVIDER_ENV,
  });
  assert.equal(greetingCalls, 0);
  assert.equal(rGreeting.is_fallback, false);
  assert.equal(rGreeting.mode, "sapaan");
  assert.ok(rGreeting.jawaban.includes("Pathy"));
  assert.ok(!rGreeting.jawaban.includes("8.4%"));

  // 1) Pertanyaan off-topic (umum maupun coding) pada mode fallback tidak membuang daftar prodi generik
  const rOffTopic = await jawabKonsulAi({
    pertanyaan: "rekomendasi laptop murah dong",
    konteks: SAMPLE_CONTEXT,
    userId: uid,
    env: { AI_API_KEY: "" },
  });
  assert.equal(rOffTopic.is_fallback, true);
  assert.equal(rOffTopic.alasan_fallback, "off_topic");
  assert.ok(rOffTopic.jawaban.includes("di luar seleksi PTN"));
  assert.ok(!rOffTopic.jawaban.includes("8.4%"));

  // 2) Lampiran gambar tidak pernah dikirim ke AI (foto rapor/kartu memuat nama & NISN)
  let capturedBody = "";
  const mockFetch = async (_url, opts) => {
    capturedBody = opts.body;
    return {
      ok: true,
      status: 200,
      json: async () => ({
        choices: [{ message: { content: "Ketik skor tryout-mu ya (perkiraan, SNPMB, data 2025–2026)." } }],
      }),
    };
  };

  const rGambar = await jawabKonsulAi({
    pertanyaan: "Bantu analisis foto nilai tryout ini",
    konteks: SAMPLE_CONTEXT,
    lampiran: {
      nama: "foto-tryout.jpg",
      tipe: "image/jpeg",
      ukuran: 1024,
      is_image: true,
      data_url: "data:image/jpeg;base64,/9j/4AAQSkZJRg==",
    },
    userId: uid,
    fetchImpl: mockFetch,
    env: MULTI_PROVIDER_ENV,
  });

  assert.equal(rGambar.is_fallback, false);
  assert.ok(capturedBody.length > 0);
  assert.ok(!capturedBody.includes("data:image"));
  assert.ok(!capturedBody.includes("image_url"));
  const lastMsg = JSON.parse(capturedBody).messages.at(-1);
  assert.equal(typeof lastMsg.content, "string");
  assert.ok(lastMsg.content.includes("gambar_tidak_dibaca"));
});

test("A10: Pesan user dikirim sebagai teks biasa; data siswa hanya di pesan sistem", async () => {
  resetAiQuotaState();
  const uid = "test-a10-user";
  resetRateLimit(`ai_konsul_user:${uid}`);

  let body = null;
  const mockFetch = async (_url, opts) => {
    body = JSON.parse(opts.body);
    return {
      ok: true,
      status: 200,
      json: async () => ({ choices: [{ message: { content: "SNBP memakai nilai rapor (perkiraan)." } }] }),
    };
  };

  await jawabKonsulAi({
    pertanyaan: "Apa bedanya SNBP dan SNBT?",
    konteks: SAMPLE_CONTEXT,
    riwayat: [
      { role: "user", content: "halo pathy" },
      { role: "assistant", content: "Halo! Mau bahas apa?" },
    ],
    userId: uid,
    fetchImpl: mockFetch,
    env: MULTI_PROVIDER_ENV,
  });

  const [sistem, ...lain] = body.messages;
  assert.equal(sistem.role, "system");
  assert.ok(sistem.content.includes("DATA SISWA"));
  assert.ok(sistem.content.includes("Sapaan atau obrolan ringan"));
  assert.equal(lain.at(-1).content, "Apa bedanya SNBP dan SNBT?");
  assert.deepEqual(lain.slice(0, 2).map((m) => m.role), ["user", "assistant"]);
  // Pesan lanjutan pendek tetap rute standar (Groq), bukan model penalaran yang lambat
  assert.equal(body.model, "openai/gpt-oss-120b");
});

test("A11: System prompt melarang mengarang angka dan memuat aturan SNPMB 2027 yang benar", async () => {
  const { SYSTEM_PROMPT, JUKNIS_2027 } = await import("../src/lib/ai/context-builder.js");

  // Guardrail angka: model tidak boleh mengarang angka
  assert.match(SYSTEM_PROMPT, /DILARANG MENGARANG ANGKA/);
  assert.match(SYSTEM_PROMPT, /passing grade/);
  assert.match(SYSTEM_PROMPT, /data tidak tersedia/);
  assert.match(SYSTEM_PROMPT, /belum ada data resmi/);
  assert.match(SYSTEM_PROMPT, /90–95%/, "contoh angka terlarang harus tertulis eksplisit");

  // SNBP: rapor + TKA, tanpa UTBK, lockout
  assert.match(JUKNIS_2027.aturan_snbp, /nilai lengkap TKA Kemendikdasmen/);
  assert.match(JUKNIS_2027.aturan_snbp, /TIDAK memakai skor UTBK/);
  assert.match(JUKNIS_2027.aturan_snbp, /Maksimal 2 prodi/);
  assert.match(JUKNIS_2027.aturan_snbp, /A 40%, B 30%, C dan lainnya 20%/);
  assert.match(JUKNIS_2027.aturan_snbp, /tambahan kuota 5%/);
  assert.match(JUKNIS_2027.aturan_snbp, /tidak dapat mendaftar UTBK-SNBT 2027 maupun Seleksi Mandiri/);
  assert.match(SYSTEM_PROMPT, /BUKAN skor UTBK/);

  // SNBT & UTBK 2027
  assert.match(JUKNIS_2027.aturan_snbt, /Maksimal 4 prodi/);
  for (const subtes of [
    "Penalaran Umum",
    "Pengetahuan dan Pemahaman Umum",
    "Pemahaman Bacaan dan Menulis",
    "Pengetahuan Kuantitatif",
    "Literasi Ilmu Pengetahuan",
    "Literasi Bahasa Inggris",
    "Penalaran Matematika",
  ]) {
    assert.ok(JUKNIS_2027.utbk.includes(subtes), `subtes ${subtes} wajib disebut`);
  }
  assert.match(JUKNIS_2027.utbk, /Tidak ada tes TKA Saintek\/Soshum/);

  // Semua aturan resmi ikut masuk ke prompt
  for (const isi of Object.values(JUKNIS_2027)) assert.ok(SYSTEM_PROMPT.includes(isi));
});

test("A12: Aturan keketatan (lebih kecil = lebih ketat) dan fakta resmi SNPMB & KIP Kuliah 2027 terkunci di prompt", async () => {
  const { SYSTEM_PROMPT, JUKNIS_2027 } = await import("../src/lib/ai/context-builder.js");

  // Cara membaca keketatan
  assert.match(SYSTEM_PROMPT, /keketatan = daya tampung ÷ peminat × 100%/);
  assert.match(SYSTEM_PROMPT, /LEBIH KECIL berarti LEBIH KETAT/);
  assert.match(SYSTEM_PROMPT, /9,8% lebih ketat daripada 12,68%/);
  assert.match(SYSTEM_PROMPT, /Ketat \/ Moderat-ketat \/ Moderat \/ Longgar/);
  // Konteks mengirim label pita, termasuk Moderat-ketat untuk rasio 5–15%
  assert.equal(SAMPLE_CONTEXT.snbp[0].keketatan_pita, "Moderat-ketat (8.4%)");

  // Kuota jalur
  assert.match(JUKNIS_2027.kuota_jalur, /PTN BLU dan Satker — SNBP paling sedikit 20%, SNBT paling sedikit 40%/);
  assert.match(JUKNIS_2027.kuota_jalur, /PTNBH — SNBP paling sedikit 20%, SNBT paling sedikit 30%/);

  // Jadwal SNPMB 2027
  for (const [kunci, isi] of [
    ["snbp", "registrasi akun sekolah 4 – 22 Januari 2027"],
    ["snbp", "unduh kartu peserta 2 Februari – 30 April 2027"],
    ["snbp", "pengumuman 30 Maret 2027"],
    ["snbt", "registrasi akun siswa 13 Januari – 5 April 2027"],
    ["snbt", "masa sanggah keikutsertaan UTBK (baru) 7 – 11 Mei 2027"],
    ["snbt", "unduh sertifikat UTBK 1 Juni – 23 Juli 2027"],
  ]) {
    assert.ok(JUKNIS_2027[kunci].includes(isi), `${kunci}: ${isi}`);
  }

  // SNBP & UTBK
  assert.match(JUKNIS_2027.aturan_snbp, /jika memilih 1 prodi, PTN boleh di provinsi mana pun/);
  assert.match(JUKNIS_2027.aturan_snbt, /pilihan 1–2 bebas, pilihan 3–4 wajib mengikuti kombinasi akademik dan vokasi\/D3/);
  assert.match(JUKNIS_2027.utbk, /1 gelombang selama 10 hari/);
  assert.match(JUKNIS_2027.utbk, /induktif 10, deduktif 10, kuantitatif 10 soal/);
  assert.match(JUKNIS_2027.utbk, /Literasi Ilmu Pengetahuan \(30 soal/);

  // KIP Kuliah 2027
  assert.match(JUKNIS_2027.kip, /Inpres No\. 4 Tahun 2025 dan Permendiktisaintek No\. 2 Tahun 2026/);
  assert.match(JUKNIS_2027.kip, /target 220\.000 mahasiswa baru 2027/);
  assert.match(JUKNIS_2027.kip, /penerima PIP Pendidikan Menengah yang terdata di DTSEN maksimum Desil 4/);
  assert.match(JUKNIS_2027.kip, /panti sosial\/panti asuhan/);
  assert.match(JUKNIS_2027.kip, /tidak melebihi UMP/);
  assert.match(JUKNIS_2027.kip, /lolos SNBP\/SNBT dan terdata di DTSEN maksimum Desil 4/);
  assert.ok(JUKNIS_2027.kip.includes("https://kip-kuliah.kemdiktisaintek.go.id/"));
  assert.ok(JUKNIS_2027.kip.includes("https://dtsen-form.bps.go.id/"));

  for (const isi of Object.values(JUKNIS_2027)) assert.ok(SYSTEM_PROMPT.includes(isi));
});

test("A13: Prompt membedakan rapor dari TKA dan melarang tebakan mapel pendukung", async () => {
  const { SYSTEM_PROMPT } = await import("../src/lib/ai/context-builder.js");
  assert.match(SYSTEM_PROMPT, /nilai rapor adalah komponen seleksi SNBP/);
  assert.match(SYSTEM_PROMPT, /nilai TKA Kemendikdasmen adalah syarat wajib eligible SNBP 2027/);
  assert.match(SYSTEM_PROMPT, /jangan pernah menulis 'nilai rapor \(TKA\)'/);
  assert.match(SYSTEM_PROMPT, /hanya jika tertulis di tka_mapel_disarankan/);
  assert.match(SYSTEM_PROMPT, /DILARANG menebak \(contoh terlarang: 'biasanya Matematika & Fisika\/Kimia'\)/);
  assert.match(SYSTEM_PROMPT, /ditetapkan masing-masing PTN dan minta siswa mengeceknya di snpmb\.id/);
  // Nama kunci di prompt harus sama dengan kunci yang benar-benar dikirim konteks
  assert.ok("tka_mapel_disarankan" in SAMPLE_CONTEXT.snbp[0]);
});

const JAWABAN_BERANGKA_KARANGAN = [
  "Peluangmu di **Teknologi Informasi UNUD**:",
  "",
  "- **SNBP**: zona Realistis dengan keketatan 8,4 % (peminat 476, daya tampung 40). Persaingan cukup ketat.",
  "",
  "**Tips singkat**",
  "1. Jika nilai rapor ≥ 80 % dan TKA lengkap, fokus ke SNBP.",
  "2. Jika skor UTBK ≥ 650 poin, pertimbangkan SNBT. Minimal 85 untuk aman.",
  "3. Cek pilihan 2 di Babak 3 simulasi untuk tahun 2027.",
  "4. Biaya UTBK Rp200.000, bayar sampai 6 April 2027.",
].join("\n");

test("A14: Pemeriksa angka membuang kalimat berangka karangan, data resmi & penomoran tetap lolos", async () => {
  const { kumpulkanAngkaSah, saringAngkaKarangan } = await import("../src/lib/ai/index.js");
  const { JUKNIS_2027 } = await import("../src/lib/ai/context-builder.js");
  const sah = kumpulkanAngkaSah(JSON.stringify(SAMPLE_CONTEXT), Object.values(JUKNIS_2027).join(" "));

  const hasil = saringAngkaKarangan(JAWABAN_BERANGKA_KARANGAN, sah);

  assert.deepEqual(hasil.angka_dibuang, ["80", "650", "85"]);
  assert.equal(hasil.kalimat_dibuang, 3);
  assert.doesNotMatch(hasil.teks, /80 %|650|Minimal 85/);
  // Data resmi, tahun, rujukan urutan, dan penomoran tetap ada; daftar dinomori ulang
  assert.match(hasil.teks, /keketatan 8,4 % \(peminat 476, daya tampung 40\)\. Persaingan cukup ketat\./);
  assert.match(hasil.teks, /^1\. Cek pilihan 2 di Babak 3 simulasi untuk tahun 2027\.$/m);
  assert.match(hasil.teks, /^2\. Biaya UTBK Rp200\.000, bayar sampai 6 April 2027\.$/m);
  assert.match(hasil.teks, /\*\*Tips singkat\*\*/);

  // Jawaban tanpa angka asing tidak diubah
  const bersih = "SNBP 2027 memakai nilai rapor.\n1. Cek /simulasi.\n2. Cek /rencana-b.";
  assert.equal(saringAngkaKarangan(bersih, sah).teks, bersih);
});

test("A15: Jawaban model disaring di server; bila hampir semuanya karangan, pakai fallback deterministik", async () => {
  const jalankan = async (uid, content) => {
    resetAiQuotaState();
    resetRateLimit(`ai_konsul_user:${uid}`);
    return jawabKonsulAi({
      pertanyaan: "peluangku di TI UNUD gimana?",
      konteks: SAMPLE_CONTEXT,
      riwayat: [{ role: "user", content: "halo" }, { role: "assistant", content: "Halo!" }],
      userId: uid,
      fetchImpl: async () => ({
        ok: true,
        status: 200,
        json: async () => ({ choices: [{ message: { content } }] }),
      }),
      env: MULTI_PROVIDER_ENV,
    });
  };

  const sebagian = await jalankan("test-a15-a", JAWABAN_BERANGKA_KARANGAN);
  assert.equal(sebagian.mode, "ai");
  assert.equal(sebagian.is_fallback, false);
  assert.doesNotMatch(sebagian.jawaban, /80 %|650/);
  assert.match(sebagian.jawaban, /8,4 %/);
  assert.deepEqual(sebagian.angka_disaring, ["80", "650", "85"]);

  const karangan = await jalankan("test-a15-b", "Kamu butuh skor UTBK minimal 720 dan rapor 92 supaya peluangmu 75%.");
  assert.equal(karangan.is_fallback, true);
  assert.equal(karangan.alasan_fallback, "angka_tidak_terverifikasi");
  assert.doesNotMatch(karangan.jawaban, /720|75%/);
});

test("A16: Prompt mengunci portofolio SNBP/SNBT hanya untuk prodi seni dan olahraga", async () => {
  const { SYSTEM_PROMPT } = await import("../src/lib/ai/context-builder.js");
  assert.match(SYSTEM_PROMPT, /SNBP 2027 maupun SNBT 2027, portofolio HANYA wajib untuk prodi bidang seni dan\/atau olahraga/);
  for (const prodi of ["Olahraga", "Seni Rupa/Desain/Kriya", "Tari", "Musik", "Teater", "Fotografi", "Film & TV", "Karawitan", "Etnomusikologi", "Pedalangan", "Sendratasik"]) {
    assert.ok(SYSTEM_PROMPT.includes(prodi), `contoh prodi ${prodi}`);
  }
  assert.match(SYSTEM_PROMPT, /Informatika, Ilmu Komputer, Kedokteran\), DILARANG menyebut atau menyarankan unggah portofolio/);
  assert.match(SYSTEM_PROMPT, /Prestasi \(opsional\) pada SNBP bukan portofolio/);
});

const KONTEKS_KEKETATAN = {
  snbp: [{ keketatan_pita: "Moderat-ketat (9.8%)" }],
  snbt: [{ keketatan_pita: "Moderat-ketat (12.68%)" }, { keketatan_pita: "Longgar (35%)" }],
  mandiri: [],
};

test("A17: Label keketatan absolut yang salah diganti label pita dari data", async () => {
  const { koreksiLabelKeketatan, petaLabelKeketatan } = await import("../src/lib/ai/index.js");
  const peta = petaLabelKeketatan(KONTEKS_KEKETATAN);

  const salah = [
    "SNBP berada di zona Realistis dengan keketatan 9,8 % (longgar), dan SNBT 12,68 % (longgar).",
    "- SNBT: keketatan 12.68% — Ketat.",
    "Pita Longgar (9,8%) untuk SNBP.",
    "Prodi cadangan 35% tergolong moderat.",
    "Prodi cadangan 35% (Moderat\u2011ketat).",
  ].join("\n");
  const hasil = koreksiLabelKeketatan(salah, peta);
  assert.equal(hasil.koreksi_label, 6);
  assert.equal(
    hasil.teks,
    [
      "SNBP berada di zona Realistis dengan keketatan 9,8 % (moderat-ketat), dan SNBT 12,68 % (moderat-ketat).",
      "- SNBT: keketatan 12.68% — Moderat-ketat.",
      "Pita Moderat-ketat (9,8%) untuk SNBP.",
      "Prodi cadangan 35% tergolong longgar.",
      "Prodi cadangan 35% (Longgar).",
    ].join("\n")
  );
});

test("A18: Perbandingan relatif, label yang benar, dan persentase non-keketatan tidak diubah", async () => {
  const { koreksiLabelKeketatan, petaLabelKeketatan } = await import("../src/lib/ai/index.js");
  const peta = petaLabelKeketatan(KONTEKS_KEKETATAN);
  const aman = [
    "SNBT 12,68 % lebih longgar dibanding SNBP 9,8 %.",
    "SNBP 9,8% lebih ketat daripada SNBT.",
    "SNBP 9,8 % (Moderat-ketat) dan SNBT 12,68 % (moderat ketat).",
    "Keketatan 9,8 %, cukup ketat untuk prodi favorit.",
    "Rapor minimal 50% (longgar) itu aturan komponen, bukan keketatan.",
    "SNBP 9,8 % (Moderat\u2011ketat) dan SNBT 12,68 % — moderat\u2010ketat.",
  ].join("\n");
  const hasil = koreksiLabelKeketatan(aman, peta);
  assert.equal(hasil.koreksi_label, 0);
  assert.equal(hasil.teks, aman);
});

test("A19: Jawaban model dengan label keketatan salah dikoreksi sebelum dikirim", async () => {
  resetAiQuotaState();
  const uid = "test-a19-user";
  resetRateLimit(`ai_konsul_user:${uid}`);
  const hasil = await jawabKonsulAi({
    pertanyaan: "peluangku di TI UNUD gimana?",
    konteks: SAMPLE_CONTEXT,
    riwayat: [{ role: "user", content: "halo" }, { role: "assistant", content: "Halo!" }],
    userId: uid,
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        choices: [{ message: { content: "Di SNBP, Teknologi Informasi UNUD berada di zona Realistis dengan keketatan 8,4 % (longgar). Tetap jaga rapormu ya." } }],
      }),
    }),
    env: MULTI_PROVIDER_ENV,
  });
  assert.equal(hasil.is_fallback, false);
  assert.match(hasil.jawaban, /8,4 % \(moderat-ketat\)/);
  assert.equal(hasil.koreksi_label_keketatan, 1);
});

test("A20: Pola '(label = ...)' ikut dikoreksi dan prompt membedakan zona dari pita nilai", async () => {
  const { koreksiLabelKeketatan, petaLabelKeketatan } = await import("../src/lib/ai/index.js");
  const { SYSTEM_PROMPT } = await import("../src/lib/ai/context-builder.js");
  const peta = petaLabelKeketatan(KONTEKS_KEKETATAN);

  const teks = [
    "- **SNBP** : keketatan = **9.8 %** (label *Longgar*).",
    "- **SNBT** : keketatan = 12.68 % (label = longgar)",
    "- Cadangan: 35% (pita: Ketat)",
    "- **SNBP** : keketatan = 9.8 % (label = Moderat‑ketat)",
  ].join("\n");
  const hasil = koreksiLabelKeketatan(teks, peta);
  assert.equal(hasil.koreksi_label, 3);
  assert.equal(
    hasil.teks,
    [
      "- **SNBP** : keketatan = **9.8 %** (label *Moderat-ketat*).",
      "- **SNBT** : keketatan = 12.68 % (label = moderat-ketat)",
      "- Cadangan: 35% (pita: Longgar)",
      "- **SNBP** : keketatan = 9.8 % (label = Moderat‑ketat)",
    ].join("\n")
  );

  assert.match(SYSTEM_PROMPT, /Zona peluang per prodi hanya Aman \/ Realistis \/ Menantang/);
  assert.match(SYSTEM_PROMPT, /Pita nilai rapor\/UTBK siswa hanya Kuat \/ Sedang \/ Kurang/);
  assert.match(SYSTEM_PROMPT, /Jangan pernah menyebut zona sebagai 'Sedang'/);
});

test("Bot Konsul mempertahankan angka yang hanya ada di lampiran teks", async () => {
  resetAiQuotaState();
  const jawaban = "Skor dalam catatanmu adalah 673,25. Jadikan itu acuan latihan untuk SNBT.";
  const res = await jawabKonsulAi({
    pertanyaan: "Bantu baca catatan tryout ini.",
    lampiran: { nama: "catatan.txt", tipe: "text/plain", teks_ekstrak: "Skor tryout: 673,25" },
    sessionId: "test-angka-lampiran",
    env: MULTI_PROVIDER_ENV,
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({ choices: [{ message: { content: jawaban } }] }),
    }),
  });
  assert.equal(res.is_fallback, false);
  assert.match(res.jawaban, /673,25/);
});
