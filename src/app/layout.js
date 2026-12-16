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
      suppressHydrationWarning
      style={{
        "--font-inter": `${googleSans.style.fontFamily}, ui-sans-serif, system-ui, sans-serif`,
        "--font-geist-mono": "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
      }}
      className="h-full antialiased"
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try {
              document.documentElement.classList.toggle('dark', localStorage.getItem('unipath-theme') === 'dark');
              if (sessionStorage.getItem('unipath-splash-dilihat') === '1') document.documentElement.dataset.splash = 'selesai';
            } catch {}`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
