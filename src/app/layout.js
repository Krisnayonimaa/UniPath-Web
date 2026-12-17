import { Google_Sans } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/site-url";

// Google Sans di-host sendiri oleh next/font (diunduh saat build, tanpa blokir render)
const googleSans = Google_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const DESKRIPSI = "Pemandu jalur masuk PTN (SNBP, SNBT, Mandiri) dan prodi di Bali untuk siswa kelas XII.";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: "UniPath",
  description: DESKRIPSI,
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "UniPath",
    title: "UniPath",
    description: DESKRIPSI,
  },
  twitter: { card: "summary_large_image" },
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
            __html: `(() => {
              let theme = 'light';
              try {
                if (localStorage.getItem('unipath-theme') === 'dark') theme = 'dark';
              } catch {}
              document.documentElement.classList.toggle('dark', theme === 'dark');
            })();
            try {
              if (sessionStorage.getItem('unipath-splash-dilihat') === '1') document.documentElement.dataset.splash = 'selesai';
            } catch {}`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
