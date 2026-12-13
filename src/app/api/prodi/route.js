import { cacheLife, cacheTag } from "next/cache";
import { connectDB } from "@/lib/db";
import { handleRouteError, jsonOk } from "@/lib/http";
import { Prodi, RoadmapLangkah } from "@/lib/models";

async function getCachedProdiList() {
  "use cache";
  cacheLife("hours");
  cacheTag("prodi");

  await connectDB();
  const [prodi, roadmap] = await Promise.all([
    Prodi.find({}).sort({ ptn: 1, nama_prodi: 1 }).lean(),
    RoadmapLangkah.find({}).sort({ jalur: 1, ptn: 1, urutan: 1 }).lean(),
  ]);

  return {
    prodi: prodi.map((item) => ({
      ...item,
      _id: item._id.toString(),
    })),
    roadmap: roadmap.map((item) => ({
      ...item,
      _id: item._id.toString(),
    })),
  };
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const ptn = searchParams.get("ptn")?.trim();
    const jenjang = searchParams.get("jenjang")?.trim();
    const rumpun = searchParams.get("rumpun")?.trim();
    const q = searchParams.get("q")?.trim().toLowerCase();
    const includeRoadmap = searchParams.get("roadmap") === "1";

    const cached = await getCachedProdiList();
    let list = cached.prodi;

    if (ptn) {
      list = list.filter((p) => p.ptn.toLowerCase() === ptn.toLowerCase());
    }
    if (jenjang) {
      list = list.filter(
        (p) => p.jenjang.toLowerCase() === jenjang.toLowerCase()
      );
    }
    if (rumpun) {
      list = list.filter((p) =>
        p.rumpun?.toLowerCase().includes(rumpun.toLowerCase())
      );
    }
    if (q) {
      list = list.filter(
        (p) =>
          p.nama_prodi?.toLowerCase().includes(q) ||
          p.ptn?.toLowerCase().includes(q) ||
          p.rumpun?.toLowerCase().includes(q)
      );
    }

    return jsonOk({
      total: list.length,
      sumber: "API Resmi SNPMB 2026",
      tahun: 2026,
      data: list,
      ...(includeRoadmap ? { roadmap: cached.roadmap } : {}),
    });
  } catch (err) {
    return handleRouteError(
      "[API /prodi GET]",
      err,
      "Gagal memuat daftar prodi. Silakan coba lagi."
    );
  }
}
