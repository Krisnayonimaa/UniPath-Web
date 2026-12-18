#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import nextEnv from "@next/env";
import {
  generateHiggsfield,
  isHiggsfieldConfigured,
} from "../src/lib/higgsfield/index.mjs";

const help = `Pemakaian:
  npm run higgsfield -- --check
  npm run higgsfield -- --model <endpoint> --input <berkas.json>
  npm run higgsfield -- --model <endpoint> --input <berkas.json> --no-wait

--check    Memeriksa format kredensial tanpa akses API (bawaan tanpa argumen).
--no-wait  Mengirim permintaan dan mengembalikan request_id tanpa menunggu hasil.
--help     Menampilkan bantuan.

Perintah --model mengirim permintaan berbayar sesuai tarif model.`;

async function main() {
  const { values } = parseArgs({
    options: {
      check: { type: "boolean" },
      help: { type: "boolean" },
      model: { type: "string" },
      input: { type: "string" },
      "no-wait": { type: "boolean" },
    },
  });
  if (values.help) {
    console.log(help);
    return;
  }

  // Memakai urutan .env yang sama dengan Next.js, termasuk .env.local.
  nextEnv.loadEnvConfig(process.cwd(), process.env.NODE_ENV !== "production");
  if (values.check || Object.keys(values).length === 0) {
    if (values.model || values.input || values["no-wait"]) {
      throw new Error("Gunakan --check terpisah dari argumen generasi.");
    }
    const configured = isHiggsfieldConfigured();
    console.log(
      configured
        ? "Higgsfield: format kredensial siap. Akses akun belum diuji; tidak ada panggilan API."
        : "Higgsfield: isi HF_CREDENTIALS=key-id:key-secret di .env.local. Tidak ada panggilan API.",
    );
    process.exitCode = configured ? 0 : 1;
    return;
  }
  if (!values.model || !values.input) {
    throw new Error("Gunakan --model <endpoint> dan --input <berkas.json>. Lihat --help.");
  }

  const input = JSON.parse(await readFile(values.input, "utf8"));
  const result = await generateHiggsfield({
    model: values.model,
    input,
    withPolling: !values["no-wait"],
  });
  console.log(JSON.stringify(result, null, 2));
  if (["failed", "nsfw"].includes(result.status)) process.exitCode = 1;
}

main().catch((error) => {
  // Jangan mencetak objek error SDK/Axios yang bisa memuat header Authorization.
  const credentials = process.env.HF_CREDENTIALS?.trim();
  let message = error instanceof Error ? error.message : "Permintaan gagal.";
  for (const secret of [credentials, ...(credentials?.split(":") || [])]) {
    if (secret) message = message.replaceAll(secret, "[disamarkan]");
  }
  console.error(`Higgsfield: ${message}`);
  process.exitCode = 1;
});
