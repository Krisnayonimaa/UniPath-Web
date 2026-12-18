import assert from "node:assert/strict";
import { createServer } from "node:http";
import test from "node:test";
import {
  generateHiggsfield,
  getHiggsfieldClient,
  isHiggsfieldConfigured,
} from "../src/lib/higgsfield/index.mjs";

const env = { HF_CREDENTIALS: "test-id:test-secret" };

async function withApi(handler, run) {
  const server = createServer(handler);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    await run({
      env,
      sdkOptions: {
        baseURL: `http://127.0.0.1:${server.address().port}`,
        pollInterval: 1,
        maxPollTime: 1000,
        timeout: 1000,
      },
    });
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

function respond(res, data, status = 200) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

test("kredensial opsional saat impor, format diperiksa tanpa jaringan", () => {
  for (const value of ["", "id", "id:", ":secret", "id:secret:extra", "id:two words"]) {
    assert.equal(isHiggsfieldConfigured({ HF_CREDENTIALS: value }), false);
    assert.throws(() => getHiggsfieldClient({ HF_CREDENTIALS: value }), /HF_CREDENTIALS/);
  }
  assert.equal(isHiggsfieldConfigured(env), true);
  assert.equal(isHiggsfieldConfigured({ HF_CREDENTIALS: " id:secret " }), true);
});

test("endpoint model baru dan semua parameter diteruskan tanpa daftar tetap", async () => {
  const calls = [];
  await withApi(async (req, res) => {
    let body = "";
    for await (const chunk of req) body += chunk;
    calls.push({ url: req.url, method: req.method, auth: req.headers.authorization, body });
    respond(res, { status: "queued", request_id: "new-job", future_output: { value: 42 } });
  }, async (options) => {
    const input = { prompt: "Uji", video_url: "https://example.com/a.mp4", custom: { steps: 4 } };
    const result = await generateHiggsfield({
      model: "future-provider/new-model/v9/video-to-video",
      input,
      withPolling: false,
    }, options);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, "/future-provider/new-model/v9/video-to-video");
    assert.equal(calls[0].method, "POST");
    assert.equal(calls[0].auth, "Key test-id:test-secret");
    assert.deepEqual(JSON.parse(calls[0].body), input);
    assert.deepEqual(result.future_output, { value: 42 });
    assert.equal(result.request_id, "new-job");
  });
});

test("polling SDK menunggu completed dan mempertahankan keluaran model", async () => {
  const paths = [];
  let polls = 0;
  await withApi((req, res) => {
    paths.push(req.url);
    if (req.method === "POST") {
      respond(res, { status: "queued", request_id: "job-1" });
    } else {
      polls += 1;
      respond(res, polls === 1
        ? { status: "in_progress", request_id: "job-1" }
        : { status: "completed", request_id: "job-1", images: [{ url: "https://example.com/result.png" }] });
    }
  }, async (options) => {
    const result = await generateHiggsfield({ model: "/provider/model", input: {} }, options);
    assert.equal(result.status, "completed");
    assert.equal(result.images[0].url, "https://example.com/result.png");
    assert.deepEqual(paths, ["/provider/model", "/requests/job-1/status", "/requests/job-1/status"]);
  });
});

test("status gagal dikembalikan dan pengiriman tidak diulang otomatis", async () => {
  let posts = 0;
  await withApi((req, res) => {
    posts += 1;
    respond(res, { detail: "Gangguan server" }, 503);
  }, async (options) => {
    await assert.rejects(generateHiggsfield({ model: "provider/model", input: {} }, options));
    assert.equal(posts, 1);
  });
  await withApi((req, res) => {
    respond(res, { status: "failed", request_id: "failed-job" });
  }, async (options) => {
    const result = await generateHiggsfield({ model: "provider/model", input: {} }, options);
    assert.equal(result.status, "failed");
  });
});

test("URL eksternal dan input selain objek ditolak sebelum jaringan", async () => {
  for (const model of ["https://evil.test/model", "//evil.test/model", "../model", "provider/../model", "provider/model?url=x", ""]) {
    await assert.rejects(generateHiggsfield({ model, input: {} }, { env: {} }), /path endpoint/);
  }
  for (const input of [null, [], "prompt"]) {
    await assert.rejects(generateHiggsfield({ model: "provider/model", input }, { env: {} }), /objek JSON/);
  }
});
