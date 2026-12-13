import "./globals.css";

export const metadata = {
  title: "UniPath",
  description: "Pemandu jalur masuk PTN (SNBP, SNBT, Mandiri) dan prodi di Bali untuk siswa kelas XII.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      style={{
        "--font-inter": "'Inter', ui-sans-serif, system-ui, sans-serif",
        "--font-fredoka": "'Fredoka', ui-sans-serif, system-ui, sans-serif",
        "--font-geist-mono": "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
      }}
      className="h-full antialiased"
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
