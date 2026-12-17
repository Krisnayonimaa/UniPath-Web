import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

// Dirender sekali saat build menjadi PNG statis; tidak masuk bundle JavaScript halaman.
export const alt = 'UniPath, pemandu jalur masuk PTN di Bali';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

async function svgDataUri(relPath) {
  const svg = await readFile(join(process.cwd(), 'public', relPath));
  return `data:image/svg+xml;base64,${svg.toString('base64')}`;
}

// Dibaca di tingkat modul (pola docs Next) agar route ini tetap statis di bawah cacheComponents.
const [logo, pathy] = await Promise.all([
  svgDataUri('images/logo-unipath3.svg'),
  svgDataUri('images/pathy/pathy-bawa-peta.svg'),
]);

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '72px 88px',
          background: '#F7FAFD',
          borderBottom: '16px solid #0277CF',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', width: 700 }}>
          <img src={logo} width={290} height={90} alt="" />
          <div
            style={{
              marginTop: 44,
              fontSize: 60,
              fontWeight: 700,
              lineHeight: 1.12,
              color: '#123B70',
              display: 'flex',
              flexWrap: 'wrap',
            }}
          >
            Pilih jalur masuk PTN dengan lebih tenang
          </div>
          <div style={{ marginTop: 28, fontSize: 30, lineHeight: 1.35, color: '#475569' }}>
            SNBP, SNBT, dan Mandiri untuk 133 prodi di UNUD, Undiksha, dan PNB.
          </div>
        </div>
        <img src={pathy} width={330} height={341} alt="" />
      </div>
    ),
    size
  );
}
