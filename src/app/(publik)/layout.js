import SiteHeader from '@/components/publik/SiteHeader';
import SiteFooter from '@/components/publik/SiteFooter';

export default function PublikLayout({ children }) {
  return (
    <>
      <SiteHeader />
      <main id="konten" className="flex flex-1 flex-col">{children}</main>
      <SiteFooter />
    </>
  );
}
