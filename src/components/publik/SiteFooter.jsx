import FooterPanel from './FooterPanel';

// Footer ringkas untuk ruang kerja siswa, admin, dan halaman orang tua
export default function SiteFooter() {
  return (
    <footer className="mt-auto bg-[#F7FAFD] dark:bg-[#0B192E]">
      <FooterPanel ringkas />
    </footer>
  );
}
