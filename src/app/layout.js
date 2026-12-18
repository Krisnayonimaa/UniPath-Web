import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/site-url";

// Plus Jakarta Sans (SIL OFL 1.1) di-host sendiri oleh next/font (diunduh saat build, tanpa blokir render)
const plusJakartaSans = Plus_Jakarta_Sans({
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
        "--font-plus-jakarta": `${plusJakartaSans.style.fontFamily}, ui-sans-serif, system-ui, sans-serif`,
        "--font-geist-mono": "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
      }}
      className="h-full antialiased"
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(() => {
              const key = 'unipath-theme';
              const root = document.documentElement;
              const normalize = value => value === 'dark' ? 'dark' : 'light';
              function apply(value) {
                root.classList.toggle('dark', normalize(value) === 'dark');
                window.dispatchEvent(new Event('unipath-theme-change'));
              }
              function sync() {
                let value = null;
                try { value = localStorage.getItem(key); } catch {}
                apply(value);
              }
              window.toggleUniPathTheme = () => {
                const next = root.classList.contains('dark') ? 'light' : 'dark';
                try { localStorage.setItem(key, next); } catch {}
                apply(next);
              };
              window.addEventListener('storage', event => {
                if (event.key === key || event.key === null) sync();
              });
              window.addEventListener('pageshow', event => {
                if (event.persisted) sync();
              });
              sync();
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
