import React, { useState, useEffect } from 'react';
import { 
  Download, 
  X, 
  Check, 
  Share2, 
  PlusSquare, 
  MoreVertical, 
  ExternalLink,
  Smartphone,
  Apple
} from 'lucide-react';
import { usePWAInstall } from '../utils/usePWAInstall';

export const InstallPromptModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose,
}) => {
  const { isInstalled, isIOS, install } = usePWAInstall();
  // 2 Options: Android & iOS, with smart default
  const [platform, setPlatform] = useState<'android' | 'ios'>(() => isIOS ? 'ios' : 'android');
  const [installing, setInstalling] = useState(false);
  const [installSuccess, setInstallSuccess] = useState(false);
  const [installMessage, setInstallMessage] = useState<string | null>(null);
  const [iosStepActive, setIosStepActive] = useState(false);

  useEffect(() => {
    setPlatform(isIOS ? 'ios' : 'android');
  }, [isIOS]);

  const isInAppBrowser = typeof navigator !== 'undefined' && /FBAN|FBAV|Instagram|WhatsApp|Line|Telegram/i.test(navigator.userAgent);

  if (!isOpen) return null;

  const handleAndroidInstall = async () => {
    // If opened inside WhatsApp/Instagram in-app browser on Android
    if (isInAppBrowser) {
      const cleanUrl = window.location.href.replace(/^https?:\/\//, '');
      window.location.href = `intent://${cleanUrl}#Intent;scheme=https;package=com.android.chrome;end`;
      return;
    }

    setInstalling(true);
    setInstallMessage(null);
    try {
      const res = await install();
      if (res.outcome === 'accepted') {
        setInstallSuccess(true);
        setTimeout(() => {
          onClose();
        }, 1500);
      } else if (res.outcome === 'dismissed') {
        setInstallMessage('Pemasangan dibatalkan di peramban.');
      } else {
        // Native prompt could not be triggered programmatically
        setInstallMessage('Gunakan menu titik tiga (⋮) di Chrome untuk menginstal.');
      }
    } catch {
      setInstallMessage('Gunakan menu titik tiga (⋮) di Chrome untuk menginstal.');
    } finally {
      setInstalling(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-sm bg-gradient-to-b from-[#10174B] via-[#0A0F33] to-[#06091F] border border-[#DABA6A]/40 rounded-3xl p-5 shadow-2xl text-white">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-white bg-slate-900/80 transition-colors"
          title="Tutup"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex flex-col items-center text-center">
          {/* Logo Crest */}
          <div className="relative mb-2.5">
            <img 
              src="/irgas-icon-192.png" 
              alt="Logo IRGAS FC" 
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/logo.png';
              }}
              className="w-16 h-16 rounded-2xl shadow-xl border-2 border-[#DABA6A] object-contain p-1 bg-[#06091F]" 
            />
          </div>

          <h3 className="font-['Teko'] text-2xl font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-[#FFF5D6] via-[#DABA6A] to-[#C5A04D] uppercase leading-none">
            Pasang Aplikasi di HP
          </h3>
          <p className="text-[10px] text-[#DABA6A]/90 font-bold tracking-widest uppercase mt-0.5">
            DADAP GG ASSOY • EST 2011
          </p>

          {isInstalled && (
            <div className="w-full mt-2.5 py-1.5 px-3 rounded-xl bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 text-xs font-semibold flex items-center justify-center gap-1.5">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Aplikasi sudah terpasang di HP ini</span>
            </div>
          )}

          {/* 2 PILIHAN: ANDROID & IOS */}
          <div className="w-full grid grid-cols-2 gap-2 p-1 bg-[#06091F]/90 border border-[#DABA6A]/30 rounded-2xl my-3">
            <button
              type="button"
              onClick={() => setPlatform('android')}
              className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                platform === 'android'
                  ? 'bg-gradient-to-r from-[#FFF5D6] via-[#DABA6A] to-[#C5A04D] text-[#06091F] font-black shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Smartphone className="w-4 h-4" />
              <span>HP Android</span>
            </button>

            <button
              type="button"
              onClick={() => setPlatform('ios')}
              className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                platform === 'ios'
                  ? 'bg-gradient-to-r from-[#FFF5D6] via-[#DABA6A] to-[#C5A04D] text-[#06091F] font-black shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Apple className="w-4 h-4" />
              <span>iPhone / iOS</span>
            </button>
          </div>

          {/* KONTEN PILIHAN 1: ANDROID */}
          {platform === 'android' && (
            <div className="w-full space-y-3 animate-in fade-in">
              {installSuccess ? (
                <div className="w-full py-3 px-4 rounded-2xl bg-emerald-500 text-slate-950 font-black text-xs uppercase flex items-center justify-center gap-2 shadow-lg">
                  <Check className="w-4 h-4" />
                  <span>Aplikasi Berhasil Dipasang!</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleAndroidInstall}
                  disabled={installing}
                  className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-[#FFF5D6] via-[#DABA6A] to-[#C5A04D] hover:brightness-110 text-[#06091F] font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl shadow-[#DABA6A]/25 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
                >
                  <Download className="w-4 h-4 text-[#06091F]" />
                  <span>{installing ? 'Membuka Pemasangan...' : '⚡ Pasang Sekarang (1x Klik)'}</span>
                </button>
              )}

              {isInAppBrowser && (
                <button
                  type="button"
                  onClick={() => {
                    const cleanUrl = window.location.href.replace(/^https?:\/\//, '');
                    window.location.href = `intent://${cleanUrl}#Intent;scheme=https;package=com.android.chrome;end`;
                  }}
                  className="w-full py-2 px-3 rounded-xl bg-sky-950/90 hover:bg-sky-900 border border-sky-500/40 text-sky-200 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-sky-400" />
                  <span>Buka di Google Chrome (HP Android)</span>
                </button>
              )}

              {installMessage && (
                <div className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/30 p-2 rounded-xl">
                  {installMessage}
                </div>
              )}

              {/* Panduan Manual Android jika Pop-up tidak otomatis */}
              <div className="w-full p-2.5 rounded-2xl bg-[#06091F]/90 border border-[#DABA6A]/20 text-left text-xs text-slate-300 space-y-1">
                <div className="font-bold text-[#F0DC9E] flex items-center gap-1.5 text-[11px]">
                  <Smartphone className="w-3.5 h-3.5 text-[#DABA6A]" />
                  <span>Jika pop-up tidak muncul otomatis di Chrome:</span>
                </div>
                <ol className="text-[11px] text-slate-300 space-y-1 pl-4 list-decimal">
                  <li>
                    Ketuk menu <strong>Titik Tiga (<MoreVertical className="w-3 h-3 inline text-amber-400" />)</strong> di kanan atas Chrome.
                  </li>
                  <li>
                    Pilih <strong>"Instal aplikasi"</strong> atau <strong>"Tambahkan ke Layar Utama"</strong>.
                  </li>
                </ol>
              </div>
            </div>
          )}

          {/* KONTEN PILIHAN 2: IPHONE / IOS */}
          {platform === 'ios' && (
            <div className="w-full space-y-3 animate-in fade-in">
              {/* Tombol Aksi Utama untuk iOS */}
              <button
                type="button"
                onClick={() => setIosStepActive(!iosStepActive)}
                className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-[#FFF5D6] via-[#DABA6A] to-[#C5A04D] hover:brightness-110 text-[#06091F] font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl shadow-[#DABA6A]/25 active:scale-95 transition-all cursor-pointer"
              >
                <Apple className="w-4 h-4 text-[#06091F]" />
                <span>⚡ Pasang Sekarang di iPhone (iOS)</span>
              </button>

              {/* Kartu Panduan 3 Langkah Resmi Apple Safari */}
              <div className={`w-full p-3.5 rounded-2xl bg-[#06091F]/95 border transition-all text-left text-xs text-slate-200 space-y-2.5 ${
                iosStepActive ? 'border-[#DABA6A] ring-2 ring-[#DABA6A]/30' : 'border-[#DABA6A]/40'
              }`}>
                <div className="flex items-center justify-between border-b border-[#DABA6A]/20 pb-2">
                  <span className="font-bold text-[#F0DC9E] flex items-center gap-1.5 text-xs">
                    <Apple className="w-4 h-4 text-[#DABA6A]" />
                    Panduan Resmi Safari (iPhone):
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#DABA6A]/20 text-[#FFF5D6] font-semibold">
                    Apple WebKit
                  </span>
                </div>

                <div className="space-y-2 text-[11.5px]">
                  <div className="flex items-start gap-2 p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                    <span className="w-5 h-5 rounded-full bg-[#DABA6A] text-[#06091F] font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                      1
                    </span>
                    <p className="text-slate-300">
                      Buka halaman ini menggunakan browser <strong>Safari</strong> iPhone.
                    </p>
                  </div>

                  <div className="flex items-start gap-2 p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                    <span className="w-5 h-5 rounded-full bg-[#DABA6A] text-[#06091F] font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                      2
                    </span>
                    <p className="text-slate-300">
                      Ketuk ikon <strong>Bagikan / Share (<Share2 className="w-3.5 h-3.5 inline text-sky-400" />)</strong> di bilah bawah layar Safari.
                    </p>
                  </div>

                  <div className="flex items-start gap-2 p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                    <span className="w-5 h-5 rounded-full bg-[#DABA6A] text-[#06091F] font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                      3
                    </span>
                    <p className="text-slate-300">
                      Gulir lalu pilih <strong>"Tambahkan ke Layar Utama" (<PlusSquare className="w-3.5 h-3.5 inline text-emerald-400" />)</strong> ➔ ketuk <strong>Tambah</strong>.
                    </p>
                  </div>
                </div>

                <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[10.5px] text-amber-200/90 leading-relaxed">
                  💡 <em>Ketentuan Keamanan Apple: Di iOS, Apple tidak menyediakan pop-up unduh otomatis lewat tombol web; instalasi diwajibkan melalui menu Share Safari.</em>
                </div>
              </div>

              {isInAppBrowser && (
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(window.location.href);
                    alert('Tautan berhasil disalin! Silakan buka browser Safari dan tempel tautan untuk memasang aplikasi.');
                  }}
                  className="w-full py-2.5 px-3 rounded-xl bg-sky-950/90 hover:bg-sky-900 border border-sky-500/40 text-sky-200 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5 text-sky-400" />
                  <span>Salin Link & Buka di Safari (iPhone)</span>
                </button>
              )}
            </div>
          )}

          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            className="w-full mt-3 py-2 px-4 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 text-slate-300 font-bold text-xs transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
