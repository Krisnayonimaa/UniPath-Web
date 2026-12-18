import { timingSafeEqual } from "node:crypto";

const PESAN_MAINTENANCE = "UniPath sedang dalam pemeliharaan. Silakan coba lagi sebentar.";
const HEADER_MAINTENANCE = {
  "Retry-After": "300",
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex",
  "X-Content-Type-Options": "nosniff",
};

export function isMaintenanceAsset(pathname) {
  return pathname.startsWith("/_next/static/") ||
    pathname.startsWith("/images/") ||
    ["/favicon.ico", "/icon.png", "/apple-icon.png"].includes(pathname);
}

export function hasMaintenanceBypass(request) {
  const secret = process.env.MAINTENANCE_BYPASS_TOKEN;
  if (!secret || secret.length < 32) return false;

  const expected = Buffer.from(secret);
  const matches = (value) => {
    if (!value) return false;
    const supplied = Buffer.from(value);
    return supplied.length === expected.length && timingSafeEqual(supplied, expected);
  };
  return matches(request.headers.get("x-unipath-maintenance-bypass")) ||
    matches(request.cookies.get("unipath_maintenance_bypass")?.value);
}

export function maintenanceResponse(pathname) {
  if (pathname === "/api" || pathname.startsWith("/api/")) {
    return Response.json(
      { error: PESAN_MAINTENANCE, code: "MAINTENANCE_MODE" },
      { status: 503, headers: HEADER_MAINTENANCE }
    );
  }

  return new Response(`<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Dalam pemeliharaan · UniPath</title>
  <link rel="icon" href="/icon.png">
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px;
      background: #eef6fd; color: #123b70; font: 1rem/1.6 system-ui, sans-serif; }
    main { width: min(100%, 36rem); padding: clamp(24px, 6vw, 48px); border-radius: 20px;
      border: 1px solid #d5e2ef; background: white; box-shadow: 0 12px 48px #123b7014; }
    img { display: block; width: 140px; height: auto; margin-bottom: 32px; }
    h1 { margin: 0 0 12px; font-size: clamp(1.75rem, 5vw, 2.375rem); line-height: 1.15; }
    p { margin: 0 0 24px; color: #47586a; }
    a { display: inline-block; padding: 10px 18px; border-radius: 8px;
      color: white; background: #0266b0; font-weight: 650; text-decoration: none; }
    a:focus-visible { outline: 3px solid #123b70; outline-offset: 4px; }
  </style>
</head>
<body>
  <main>
    <img src="/images/logo-unipath3.svg" alt="UniPath">
    <h1>UniPath sedang dalam pemeliharaan</h1>
    <p>Kami sedang melakukan pemeliharaan layanan. Silakan kembali beberapa menit lagi.</p>
    <a href="/">Coba lagi</a>
  </main>
</body>
</html>`, {
    status: 503,
    headers: {
      ...HEADER_MAINTENANCE,
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",
    },
  });
}
