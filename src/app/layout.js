import { Google_Sans } from "next/font/google";
import "./globals.css";

// Google Sans di-host sendiri oleh next/font (diunduh saat build, tanpa blokir render)
const googleSans = Google_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata = {
  title: "UniPath",
  description: "Pemandu jalur masuk PTN (SNBP, SNBT, Mandiri) dan prodi di Bali untuk siswa kelas XII.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      style={{
        "--font-inter": `${googleSans.style.fontFamily}, ui-sans-serif, system-ui, sans-serif`,
        "--font-geist-mono": "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
      }}
      className="h-full antialiased"
      suppressHydrationWarning
    >
      <head>
        {/* Pasang mode gelap sebelum cat pertama supaya semua halaman (siswa, admin, orang tua) ikut,
            bukan hanya yang memuat SiteHeader. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.getItem('unipath-theme')==='dark')document.documentElement.classList.add('dark')}catch(e){}",
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
