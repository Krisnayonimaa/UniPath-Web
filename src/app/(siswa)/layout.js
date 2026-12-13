import SiteFooter from '@/components/publik/SiteFooter';
import SiswaNav from '@/components/siswa/SiswaNav';

export default function SiswaLayout({ children }) {
  return (
    <>
      <SiswaNav />
      <main id="konten" className="flex flex-1 flex-col">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
