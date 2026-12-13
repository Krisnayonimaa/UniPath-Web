import './globals.css';

export const metadata = {
  title: 'Unipath',
  description: 'Mulai Perjalananmu Menuju PTN impian',
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      style={{
        '--font-inter': "'Inter', ui-sans-serif, system-ui, sans-serif",
        '--font-fredoka': "'Fredoka', ui-sans-serif, system-ui, sans-serif",
      }}
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-[family-name:var(--font-inter)] antialiased">
        {children}
      </body>
    </html>
  );
}
