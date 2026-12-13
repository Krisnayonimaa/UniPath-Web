import ProdiExplorer from '@/components/publik/ProdiExplorer';

export const metadata = {
  title: 'Data Prodi dan Sumber · UniPath',
  description:
    'Data publik 133 program studi UNUD, Undiksha, dan PNB dari SNPMB dan laman resmi PTN. Bisa dibuka tanpa akun.',
};

export default function ProdiPublikPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col gap-6 px-4 pt-10 pb-12 md:px-10 lg:px-8">
      <div className="space-y-2">
        <h1 className="font-heading text-[30px] leading-tight text-[#123B70]">
          Data prodi dan <span className="text-[#028DEE]">sumber</span>
        </h1>
        <p className="text-[15px] leading-[22px] text-[#6B6B6B]">
          Data publik dari SNPMB dan laman resmi PTN. Bisa dibuka tanpa akun.
        </p>
      </div>

      <ProdiExplorer />
    </div>
  );
}
