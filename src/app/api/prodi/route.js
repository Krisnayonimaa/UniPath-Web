import { handleRouteError, jsonOk } from "@/lib/http";
import { getCachedProdiList } from "@/lib/prodi-data";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const ptn = searchParams.get("ptn")?.trim();
    const jenjang = searchParams.get("jenjang")?.trim();
    const rumpun = searchParams.get("rumpun")?.trim();
    const q = searchParams.get("q")?.trim().toLowerCase();
    const includeRoadmap = searchParams.get("roadmap") === "1";

    const cached = await getCachedProdiList();
    // RoadmapView hanya membaca roadmap; jangan ikut kirim 133 prodi.
    if (includeRoadmap) {
      return jsonOk({ roadmap: cached.roadmap });
    }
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
    });
  } catch (err) {
    return handleRouteError(
      "[API /prodi GET]",
      err,
      "Gagal memuat daftar prodi. Silakan coba lagi."
    );
  }
}
