'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Bot, Camera, FileText, Link2, Paperclip, RotateCcw, Send, Sparkles, X } from 'lucide-react';
import { useSiswaData } from '@/components/siswa/SiswaDataProvider';
import { cn } from '@/lib/utils';

const QUICK_PROMPTS = [
  'Mengapa mapel TKA pilihanku kurang sinkron dengan prodi ini?',
  'Apakah lebih aman mengejar SNBT karena kuotanya lebih banyak?',
  'Bagaimana strategi Rencana B jika aku takut terkunci di SNBP?',
];

const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024;

function formatBytes(bytes) {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      try {
        const maxDim = 1280;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.max(1, Math.round(width * ratio));
          height = Math.max(1, Math.round(height * ratio));
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas tidak tersedia.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
        resolve(dataUrl);
      } catch (err) {
        reject(err);
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Gagal membaca gambar.'));
    };
    img.src = objectUrl;
  });
}

async function prepareAttachment(file) {
  if (!file) return null;
  if (file.size > MAX_ATTACHMENT_BYTES) {
    throw new Error('Ukuran lampiran maksimal 5 MB agar tetap cepat diproses.');
  }
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const nama = file.name || 'lampiran';
  const tipe = file.type || 'application/octet-stream';

  if (tipe.startsWith('image/')) {
    const dataUrl = await compressImageFile(file);
    return {
      id,
      nama,
      tipe: 'image/jpeg',
      ukuran: file.size,
      is_image: true,
      data_url: dataUrl,
    };
  }

  const isTextLike =
    tipe.startsWith('text/') || /\.(txt|csv|md|json|log)$/i.test(nama);
  if (isTextLike) {
    const rawText = await file.text();
    return {
      id,
      nama,
      tipe: tipe || 'text/plain',
      ukuran: file.size,
      is_image: false,
      teks_ekstrak: rawText.slice(0, 3500),
    };
  }

  return {
    id,
    nama,
    tipe,
    ukuran: file.size,
    is_image: false,
    teks_ekstrak: `Dokumen "${nama}" (${formatBytes(file.size)}) dilampirkan di memori sementara. Jika dokumen berisi tabel/foto nilai, kamu juga dapat memfotonya langsung dengan tombol kamera.`,
  };
}

function renderInlineMarkdown(line, keyPrefix) {
  const parts = String(line).split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={`${keyPrefix}-b-${idx}`}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={`${keyPrefix}-i-${idx}`}>{part.slice(1, -1)}</em>;
    }
    // Bintang tanpa pasangan adalah sisa markdown, bukan isi jawaban.
    return <span key={`${keyPrefix}-t-${idx}`}>{part.replace(/\*/g, '')}</span>;
  });
}

function renderFormattedText(text) {
  const lines = String(text || '').split('\n');
  return (
    <div className="space-y-1.5">
      {lines.map((rawLine, idx) => {
        const trimmed = rawLine.trim().replace(/^#{1,6}\s+/, '');
        if (!trimmed) {
          return <div key={`sp-${idx}`} className="h-1" />;
        }
        const bulletMatch = trimmed.match(/^[-*]\s+(.*)$/);
        if (bulletMatch) {
          return (
            <div key={`li-${idx}`} className="flex items-start gap-2 pl-1">
              <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#0277CF]" />
              <span className="flex-1">{renderInlineMarkdown(bulletMatch[1], `li-${idx}`)}</span>
            </div>
          );
        }
        return (
          <p key={`p-${idx}`} className="leading-[19px]">
            {renderInlineMarkdown(trimmed, `p-${idx}`)}
          </p>
        );
      })}
    </div>
  );
}

// Fungsi tetap di luar komponen agar hanya menggulir sekali, saat gelembung muncul.
function gulirKeTampak(el) {
  el?.scrollIntoView({ block: 'nearest' });
}

const TAHAP_BERPIKIR = [
  'Pathy sedang mengecek data prodi & Juknis 2027…',
  'Membandingkan zona dan keketatan pilihanmu…',
  'Menyusun analisis untukmu…',
];
const JEDA_TAHAP_MS = 1800;

function GelembungMengetik() {
  const [tahap, setTahap] = useState(0);

  // Teks status maju bertahap lalu berhenti di tahap terakhir; timer dibersihkan saat jawaban tiba (unmount).
  useEffect(() => {
    if (tahap >= TAHAP_BERPIKIR.length - 1) return undefined;
    const id = setTimeout(() => setTahap((t) => t + 1), JEDA_TAHAP_MS);
    return () => clearTimeout(id);
  }, [tahap]);

  return (
    <div
      ref={gulirKeTampak}
      role="status"
      aria-live="polite"
      className="flex items-center gap-3 rounded-[12px] border border-[#CFE6FA] bg-[#E8F4FF] px-3.5 py-2.5 text-[13px] leading-[19px] text-[#123B70] dark:border-[#2B5480] dark:bg-[#173659] dark:text-[#E6F1FC]"
    >
      <span className="relative shrink-0">
        <Image
          src="/images/pathy/ikon-halo.svg"
          alt=""
          width={236}
          height={228}
          unoptimized
          className="pathy-berpikir h-8 w-auto"
        />
        <Sparkles
          aria-hidden
          className="pathy-kilau absolute -top-1 -right-1.5 size-3.5 text-[#0277CF] dark:text-[#7CC4FF]"
        />
      </span>
      <span key={tahap} className="ux-fade-up min-w-0 flex-1">
        {TAHAP_BERPIKIR[tahap]}
      </span>
      <span aria-hidden className="flex shrink-0 items-center gap-1">
        {[0, 150, 300].map((jeda) => (
          <span
            key={jeda}
            className="size-1.5 animate-bounce rounded-full bg-[#0277CF] motion-reduce:animate-none dark:bg-[#7CC4FF]"
            style={{ animationDelay: `${jeda}ms` }}
          />
        ))}
      </span>
    </div>
  );
}

export default function BotKonsulDrawer({ inline = false }) {
  const pathname = usePathname();
  const router = useRouter();
  const { portfolio } = useSiswaData();
  const [terbuka, setTerbuka] = useState(inline);
  const [input, setInput] = useState('');
  const [kirim, setKirim] = useState(false);
  const [pesan, setPesan] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [lampiran, setLampiran] = useState(null);
  const [membacaFile, setMembacaFile] = useState(false);
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const uploadRequestIdRef = useRef(0);

  // Konteks (jalur, prodi, zona) hanya ditampilkan di halaman penuh /konsul
  const konteks = useMemo(() => {
    if (!inline || !portfolio) return null;
    const jalur = ['snbp', 'snbt', 'mandiri'].find((j) => portfolio[`pilihan_${j}`]?.length > 0);
    if (!jalur) return null;
    const prodi = portfolio[`pilihan_${jalur}`][0];
    const zona = portfolio.hasil_zona?.hasil?.[jalur]?.[0];
    return {
      jalur: jalur === 'mandiri' ? 'Mandiri' : jalur.toUpperCase(),
      prodi: `${prodi.nama_prodi} · ${prodi.ptn}`,
      zona: zona?.zona || zona?.status_jalur || '',
    };
  }, [inline, portfolio]);

  if (!inline && pathname === '/konsul') {
    return null;
  }

  async function handlePilihFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const reqId = ++uploadRequestIdRef.current;
    setErrorMsg('');
    setLampiran(null);
    setMembacaFile(true);
    try {
      const prepared = await prepareAttachment(file);
      if (reqId === uploadRequestIdRef.current && prepared) {
        setLampiran(prepared);
      }
    } catch (err) {
      if (reqId === uploadRequestIdRef.current) {
        setErrorMsg(err?.message || 'Gagal menyiapkan lampiran.');
      }
    } finally {
      if (reqId === uploadRequestIdRef.current) {
        setMembacaFile(false);
      }
    }
  }

  async function kirimPertanyaan(teks) {
    const rawQ = teks.trim();
    const lampiranAktif = lampiran;
    const q =
      rawQ.length >= 2
        ? rawQ
        : lampiranAktif
          ? 'Bantu analisis lampiran ini terkait strategi jalur masuk PTN.'
          : '';

    if (q.length < 2 || kirim || membacaFile) {
      if (q.length < 2) setErrorMsg('Tulis pertanyaan minimal 2 karakter atau lampirkan file.');
      return;
    }
    const riwayatSingkat = pesan
      .slice(-6)
      .map((m) => ({
        role: m.role === 'user' ? 'user' : 'assistant',
        content: String(m.text || '').trim().slice(0, 600),
      }))
      .filter((m) => m.content.length > 0);

    const payloadLampiran = lampiranAktif
      ? {
          nama: lampiranAktif.nama,
          tipe: lampiranAktif.tipe,
          ukuran: lampiranAktif.ukuran,
          is_image: Boolean(lampiranAktif.is_image),
          ...(lampiranAktif.teks_ekstrak ? { teks_ekstrak: lampiranAktif.teks_ekstrak } : {}),
        }
      : null;

    uploadRequestIdRef.current += 1;
    setMembacaFile(false);
    setErrorMsg('');
    setInput('');
    setLampiran(null);
    setPesan((prev) => [
      ...prev,
      {
        id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        role: 'user',
        text: q,
        attachment: lampiranAktif
          ? {
              id: lampiranAktif.id,
              nama: lampiranAktif.nama,
              isImage: lampiranAktif.is_image,
              dataUrl: lampiranAktif.data_url || '',
              ukuran: lampiranAktif.ukuran,
            }
          : null,
      },
    ]);
    setKirim(true);

    try {
      const res = await fetch('/api/ai/konsul', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pertanyaan: q,
          riwayat: riwayatSingkat,
          ...(payloadLampiran ? { lampiran: payloadLampiran } : {}),
        }),
      });

      if (res.status === 401) {
        router.push(`/masuk?next=${encodeURIComponent(pathname || '/konsul')}`);
        return;
      }

      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(json?.error || 'Gagal memproses pertanyaan.');
        return;
      }

      setPesan((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          role: 'bot',
          text: json.jawaban,
          badge: json.badge || 'Mode Panduan Cepat Terverifikasi',
          isFallback: Boolean(json.is_fallback),
          sisa: json.sisa_pesan,
          batasPerJam: json.batas_per_jam || 25,
          sumber: json.sumber,
        },
      ]);
    } catch {
      setErrorMsg('Koneksi bermasalah. Coba kirim ulang sebentar lagi.');
    } finally {
      setKirim(false);
    }
  }

  const isiPanel = (
    <div className="flex h-full flex-col gap-3">
      {/* Greeting Pathy bubble */}
      <div className="flex items-start gap-3 rounded-[12px] bg-[#E8F4FF] p-3.5">
        <Image
          src="/images/pathy/ikon-halo.svg"
          alt="Pathy"
          width={236}
          height={228}
          unoptimized
          className="h-10 w-auto shrink-0"
        />
        <p className="text-[13px] leading-[19px] text-[#123B70]">
          Halo! Aku membantu menjelaskan jalur dan aturan SNPMB 2027 untuk pilihanmu. Zona peluang dihitung sistem, bukan aku. Pilih pertanyaan cepat atau tulis sendiri.
        </p>
      </div>

      {/* Quick Prompts */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[12px] font-semibold text-[#0266B0]">Pertanyaan cepat</p>
          {pesan.length > 0 && (
            <button
              type="button"
              disabled={kirim}
              onClick={() => {
                uploadRequestIdRef.current += 1;
                setMembacaFile(false);
                setLampiran(null);
                setPesan([]);
                setErrorMsg('');
              }}
              className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-[#0277CF] hover:underline disabled:opacity-50"
            >
              <RotateCcw className="size-3" aria-hidden />
              <span>Chat baru</span>
            </button>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              disabled={kirim}
              onClick={() => kirimPertanyaan(q)}
              className="cursor-pointer rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-4 py-2.5 text-left text-[15px] font-medium text-[#0277CF] transition-colors hover:bg-[#E8F4FF] disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Riwayat Chat */}
      <div
        className={cn(
          'flex-1 space-y-3 overflow-y-auto rounded-[10px] border border-[#D5DEE9] bg-[#F7FAFD] p-3.5',
          inline ? 'min-h-[220px]' : 'min-h-[180px]'
        )}
      >
        {pesan.length === 0 ? (
          <p className="text-[12px] leading-relaxed text-[#6B6B6B]">
            Riwayat percakapan akan tampil di sini. Nama, email, NISN, dan asal sekolahmu tidak dikirim ke layanan AI.
          </p>
        ) : (
          pesan.map((m, idx) => (
            <div
              key={m.id || idx}
              className={cn(
                'ux-fade-up rounded-[12px] px-3.5 py-2.5 text-[13px] leading-[19px]',
                m.role === 'user'
                  ? 'ml-auto max-w-[85%] bg-[#0277CF] text-white'
                  : 'flex items-start gap-2.5 bg-[#E8F4FF] text-[#123B70]'
              )}
            >
              {m.role === 'bot' && (
                <Image
                  src="/images/pathy/ikon-halo.svg"
                  alt=""
                  width={236}
                  height={228}
                  unoptimized
                  className="mt-0.5 h-8 w-auto shrink-0"
                />
              )}
              <div className="min-w-0 flex-1">
                {m.role === 'bot' && (
                  <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-[#0266B0]">
                      <Sparkles className="size-3" aria-hidden />
                      {m.badge}
                    </span>
                    {typeof m.sisa === 'number' && (
                      <span className="text-[10px] text-[#6B6B6B]">
                        Sisa: {m.sisa}/{m.batasPerJam || 25} per jam
                      </span>
                    )}
                  </div>
                )}
                {m.role === 'bot' ? (
                  renderFormattedText(m.text)
                ) : (
                  <div className="space-y-1.5">
                    {m.attachment && (
                      <div className="flex items-center gap-2 rounded-[8px] bg-white/15 px-2 py-1.5 text-[11px]">
                        {m.attachment.isImage && m.attachment.dataUrl ? (
                          <Image
                            src={m.attachment.dataUrl}
                            alt={m.attachment.nama}
                            width={32}
                            height={32}
                            unoptimized
                            className="size-8 shrink-0 rounded object-cover"
                          />
                        ) : (
                          <FileText className="size-4 shrink-0" aria-hidden />
                        )}
                        <span className="truncate font-medium">{m.attachment.nama}</span>
                      </div>
                    )}
                    <p className="whitespace-pre-line">{m.text}</p>
                  </div>
                )}
                {m.sumber && (
                  <p className="mt-1.5 text-[11px] text-[#6B6B6B]">
                    Sumber: {m.sumber} · Perkiraan
                  </p>
                )}
              </div>
            </div>
          ))
        )}
        {kirim && <GelembungMengetik />}
      </div>

      {errorMsg && (
        <p role="alert" className="rounded-[8px] bg-danger px-3 py-2 text-[12px] text-danger-foreground">
          {errorMsg}
        </p>
      )}

      {membacaFile ? (
        <div className="flex items-center justify-between gap-2 rounded-[10px] border border-[#BDE0FE] bg-[#E8F4FF] px-3 py-2 text-[12px] text-[#123B70]">
          <span className="font-medium">Memproses lampiran di memori…</span>
        </div>
      ) : lampiran ? (
        <div
          key={lampiran.id}
          className="flex items-center justify-between gap-2 rounded-[10px] border border-[#BDE0FE] bg-[#E8F4FF] px-3 py-2 text-[12px] text-[#123B70]"
        >
          <div className="flex min-w-0 items-center gap-2">
            {lampiran.is_image && lampiran.data_url ? (
              <Image
                key={lampiran.id}
                src={lampiran.data_url}
                alt={lampiran.nama}
                width={32}
                height={32}
                unoptimized
                className="size-8 shrink-0 rounded object-cover"
              />
            ) : (
              <FileText className="size-4 shrink-0 text-[#0277CF]" aria-hidden />
            )}
            <div className="min-w-0">
              <p className="truncate font-semibold">{lampiran.nama}</p>
              <p className="text-[11px] text-[#6B6B6B]">
                {lampiran.is_image ? 'Gambar tidak dibaca AI demi privasi' : 'Dokumen sementara'} · {formatBytes(lampiran.ukuran)}
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Hapus lampiran"
            onClick={() => {
              uploadRequestIdRef.current += 1;
              setMembacaFile(false);
              setLampiran(null);
            }}
            className="cursor-pointer rounded p-1 text-[#6B6B6B] hover:bg-white hover:text-[#123B70]"
          >
            <X className="size-3.5" aria-hidden />
          </button>
        </div>
      ) : null}

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          kirimPertanyaan(input);
        }}
        className="flex items-center gap-2"
      >
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handlePilihFile}
          className="hidden"
          aria-hidden="true"
        />
        <input
          ref={fileInputRef}
          type="file"
          onChange={handlePilihFile}
          className="hidden"
          aria-hidden="true"
        />
        <button
          type="button"
          disabled={kirim || membacaFile}
          onClick={() => cameraInputRef.current?.click()}
          title="Foto dengan kamera HP (tidak dibaca AI)"
          aria-label="Foto dengan kamera HP untuk dianalisis AI"
          className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-[10px] border border-[#D5DEE9] bg-white text-[#0277CF] transition-colors hover:bg-[#E8F4FF] disabled:opacity-50"
        >
          <Camera className="size-4" aria-hidden />
        </button>
        <button
          type="button"
          disabled={kirim || membacaFile}
          onClick={() => fileInputRef.current?.click()}
          title="Lampirkan gambar atau dokumen"
          aria-label="Lampirkan gambar atau dokumen"
          className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-[10px] border border-[#D5DEE9] bg-white text-[#0277CF] transition-colors hover:bg-[#E8F4FF] disabled:opacity-50"
        >
          <Paperclip className="size-4" aria-hidden />
        </button>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={lampiran ? 'Tambah catatan atau langsung kirim…' : 'Tulis pertanyaanmu…'}
          maxLength={500}
          className="h-11 min-w-0 flex-1 rounded-[10px] border border-[#8E8E8E] bg-white px-3.5 text-[14px] text-[#123B70] placeholder:text-[#6B6B6B] focus:border-[#028DEE] focus:outline-none"
        />
        <button
          type="submit"
          disabled={kirim || membacaFile}
          className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-[10px] bg-[#0277CF] px-4 font-sans text-[14px] font-semibold tracking-[-0.01em] text-white transition-colors hover:bg-[#0266B0] disabled:opacity-60"
        >
          <span>{kirim || membacaFile ? '…' : 'Kirim'}</span>
          <Send className="size-3.5" aria-hidden />
        </button>
      </form>
      <p className="text-[11px] text-[#6B6B6B]">
        Lampiran diproses sementara di memori AI (tidak disimpan ke server/project). Jangan kirim nama, NISN, atau data sensitif.
      </p>
    </div>
  );

  if (inline) {
    return (
      <section className="ux-fade-up mx-auto flex w-full max-w-[1120px] flex-col gap-6 px-4 pt-10 pb-12 md:px-8 xl:px-0">
        <div className="space-y-6">
          <h1 className="font-heading text-[32px] leading-tight text-[#123B70] md:text-[36px]">
            Tanya <span className="text-[#028DEE]">Bot Konsul</span>
          </h1>
          <p className="text-[15px] leading-[22px] text-[#6B6B6B]">
            Tanya strategi jalur dan prodi. Zona dihitung sistem, bot hanya menjelaskan aturan resmi SNPMB 2027.
          </p>
          {konteks && (
            <div className="flex flex-wrap gap-2 text-[13px]" aria-label="Konteks percakapan">
              <span className="rounded-full bg-[#E4F3F6] px-3 py-1 text-[#0A5C73]">Jalur: {konteks.jalur}</span>
              {konteks.zona && (
                <span className="rounded-full bg-[#EAF0FD] px-3 py-1 text-[#2456D3]">Zona: {konteks.zona}</span>
              )}
              <span className="rounded-full bg-[#ECEEF2] px-3 py-1 text-[#555D6B]">{konteks.prodi}</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_320px]">
          <div className="rounded-[12px] border border-[#D5DEE9] bg-white p-5">
            <p className="mb-3 text-[12px] font-medium text-[#6B6B6B]">Bot Konsul · AI</p>
            {isiPanel}
          </div>

          <aside className="flex flex-col gap-4">
            <div className="flex flex-col gap-2.5 rounded-[10px] border border-[#D5DEE9] bg-white p-5 text-[13px] text-[#123B70]">
              <h2 className="text-[16px] font-bold">Konteks yang dikirim ke AI</h2>
              {konteks && (
                <dl className="flex flex-col gap-2">
                  {[
                    ['Jalur aktif', konteks.jalur],
                    ['Prodi target', konteks.prodi],
                    ['Zona dari sistem', konteks.zona],
                    ['Aturan lockout', 'Aktif'],
                  ]
                    .filter(([, v]) => v)
                    .map(([k, v]) => (
                      <div key={k}>
                        <dt className="text-[12px] text-[#6B6B6B]">{k}</dt>
                        <dd className="text-[15px] font-bold">{v}</dd>
                      </div>
                    ))}
                </dl>
              )}
              <span className="w-fit rounded-full bg-[#ECEEF2] px-2.5 py-0.5 text-[11px] font-medium text-[#555D6B]">
                Privasi: data anonim
              </span>
              <p className="leading-[19px] text-[#6B6B6B]">
                Juga dikirim: semua pilihan prodi dan zonanya, kategori pita nilai, status eligible SNBP, kecocokan mapel TKA, dan Rencana B. Tidak dikirim: nama, email, NISN, nama sekolah, angka rapor, dan skor UTBK. Jika kuota AI habis, bot beralih otomatis ke FAQ berbasis aturan resmi.
              </p>
            </div>

            <div className="flex flex-col gap-3 rounded-[10px] border border-[#D5DEE9] bg-[#E8F4FF] p-5 text-[#123B70]">
              <h2 className="text-[16px] font-bold">Terasa berat memilih?</h2>
              <p className="text-[13px] leading-[19px] text-[#6B6B6B]">
                Bicarakan dengan Guru BK atau orang tua. Kamu bisa membuat tautan Halaman Orang Tua (hanya-baca) dari Pengaturan.
              </p>
              <Link
                href="/halaman-orang-tua"
                className="flex w-full items-center justify-center gap-2 rounded-[10px] border-[1.5px] border-[#028DEE] bg-white px-4 py-2.5 font-sans text-[14px] font-semibold tracking-[-0.01em] text-[#0277CF] hover:bg-[#F7FAFD]"
              >
                <Link2 className="size-4" aria-hidden />
                <span>Buat tautan orang tua</span>
              </Link>
            </div>
          </aside>
        </div>
      </section>
    );
  }

  return (
    <>
      {/* Sticky setinggi nol: tombol melayang di ruang bawah <main> (pb-20) dan berhenti di atas footer. */}
      <div className="pointer-events-none sticky bottom-0 z-30 h-0">
        <button
          type="button"
          aria-label="Tanya Bot Konsul"
          onClick={() => setTerbuka(true)}
          className="ux-hover-lift pointer-events-auto absolute right-4 bottom-4 inline-flex h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0277CF] font-sans text-[13px] font-semibold tracking-[-0.01em] text-white shadow-lg transition-colors hover:bg-[#0266B0] md:right-6 md:bottom-6 md:px-4"
        >
          <Bot className="size-5 md:size-4" aria-hidden />
          <span className="hidden md:inline">Tanya Bot Konsul</span>
        </button>
      </div>

      {terbuka && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Bot Konsul Strategi AI"
          className="fixed inset-0 z-40 flex justify-end bg-[#123B70]/30 backdrop-blur-[1px]"
        >
          <div className="ux-drawer-in flex h-full w-full max-w-md flex-col border-l border-[#D5DEE9] bg-white p-5 shadow-2xl">
            <div className="mb-3 flex items-center justify-between border-b border-[#D5DEE9] pb-3">
              <div className="flex items-center gap-2">
                <Bot className="size-5 text-[#0277CF]" aria-hidden />
                <h2 className="font-sans text-[17px] font-semibold tracking-[-0.01em] text-[#123B70]">
                  Bot Konsul AI
                </h2>
              </div>
              <button
                type="button"
                aria-label="Tutup Bot Konsul AI"
                onClick={() => setTerbuka(false)}
                className="cursor-pointer rounded-md p-1.5 text-[#6B6B6B] hover:bg-[#E8F4FF] hover:text-[#123B70]"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
            <div className="min-h-0 flex-1">{isiPanel}</div>
          </div>
        </div>
      )}
    </>
  );
}
