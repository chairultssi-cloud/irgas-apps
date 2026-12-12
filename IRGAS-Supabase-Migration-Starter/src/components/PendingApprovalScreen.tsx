import React, { useState, useEffect } from 'react';
import { AppUser } from '../types';
import { IrgasLogo } from './IrgasLogo';
import { Clock, ShieldAlert, LogOut, RefreshCw, MessageCircle, CheckCircle2 } from 'lucide-react';
import { doc, getDoc, onSnapshot, db } from '../firebase';

interface PendingApprovalScreenProps {
  user: AppUser;
  onLogout: () => void;
  onRefreshUser?: () => void;
}

export const PendingApprovalScreen: React.FC<PendingApprovalScreenProps> = ({
  user,
  onLogout,
  onRefreshUser
}) => {
  const [checking, setChecking] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Realtime Firestore observer for instantaneous approval without manual click
  useEffect(() => {
    if (!user?.uid) return;
    const unsub = onSnapshot(doc(db, 'users', user.uid), (snap) => {
      if (snap.exists()) {
        const fresh = snap.data() as AppUser;
        if (fresh.status === 'approved') {
          setStatusMessage('Selamat! Akun Anda telah disetujui Admin IRGAS FC. Memuat aplikasi...');
          if (onRefreshUser) onRefreshUser();
          setTimeout(() => {
            window.location.reload();
          }, 800);
        }
      }
    }, (err) => {
      console.warn('Realtime approval observer warning:', err);
    });

    return () => unsub();
  }, [user?.uid, onRefreshUser]);

  const handleManualCheck = async () => {
    setChecking(true);
    setStatusMessage(null);
    try {
      const snap = await getDoc(doc(db, 'users', user.uid));
      if (snap.exists()) {
        const fresh = snap.data() as AppUser;
        if (fresh.status === 'approved') {
          setStatusMessage('Selamat! Akun Anda telah disetujui. Memuat aplikasi...');
          if (onRefreshUser) onRefreshUser();
          setTimeout(() => {
            window.location.reload();
          }, 1000);
          return;
        }
      }
      setStatusMessage('Akun Anda masih dalam antrean persetujuan Admin.');
    } catch {
      setStatusMessage('Gagal memeriksa status. Pastikan koneksi internet stabil.');
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-gradient-to-b from-[#06091F] via-[#0A0F33] to-[#040615] text-white flex flex-col items-center justify-between p-4 sm:p-6 overflow-x-hidden select-none">
      {/* Background Lighting */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-gradient-to-b from-[#182570]/30 via-[#10174B]/20 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 right-0 w-80 h-80 bg-[#DABA6A]/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Bar */}
      <div className="relative z-10 w-full max-w-md pt-4 flex items-center justify-between">
        <div className="flex items-center gap-2 bg-[#0A0F33]/90 border border-[#DABA6A]/30 px-3 py-1 rounded-full text-xs text-[#F0DC9E] backdrop-blur-md">
          <span className="w-2 h-2 rounded-full bg-[#DABA6A] animate-ping" />
          <span className="font-semibold tracking-wide">Pendaftaran IRGAS FC</span>
        </div>
        <button
          onClick={onLogout}
          className="text-xs text-rose-300 hover:text-white flex items-center gap-1.5 bg-[#06091F]/80 border border-slate-700/60 px-3 py-1 rounded-lg transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Keluar</span>
        </button>
      </div>

      {/* Main Card */}
      <div className="relative z-10 w-full max-w-md my-auto bg-[#0A0F33]/95 border border-[#DABA6A]/40 rounded-3xl p-6 sm:p-7 backdrop-blur-2xl shadow-2xl text-center space-y-5">
        <div className="flex justify-center">
          <IrgasLogo size="lg" />
        </div>

        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#10174B] border border-[#DABA6A]/40 text-[#F0DC9E] text-xs font-bold mb-2">
            <Clock className="w-3.5 h-3.5 animate-spin text-[#DABA6A]" />
            <span>Menunggu Persetujuan Admin (ACC)</span>
          </div>
          <h2 className="font-['Teko'] text-3xl font-bold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-[#FDF8E2] via-[#F0DC9E] to-[#DABA6A] uppercase leading-none">
            Pendaftaran Sedang Ditinjau
          </h2>
          <p className="text-xs text-slate-300 mt-2 leading-relaxed">
            Terima kasih telah mendaftar di <strong>IRGAS FC Dadap Gg Assoy</strong>. Demi keamanan dan ketertiban data klub, akun Anda harus disetujui terlebih dahulu oleh Admin sebelum dapat mengakses fitur aplikasi.
          </p>
        </div>

        {/* User Info Snippet */}
        <div className="bg-[#06091F]/90 border border-[#162060] rounded-2xl p-4 text-left space-y-2 text-xs">
          <div className="flex items-center gap-3 pb-2 border-b border-[#162060]">
            {user.photoUrl ? (
              <img
                src={user.photoUrl}
                alt={user.displayName}
                className="w-10 h-10 rounded-full object-cover border border-[#DABA6A]/60"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-[#10174B] border border-[#DABA6A]/40 flex items-center justify-center font-bold text-[#DABA6A]">
                {user.displayName.charAt(0)}
              </div>
            )}
            <div className="truncate">
              <div className="font-bold text-white text-sm truncate">{user.displayName}</div>
              <div className="text-[11px] text-slate-400 truncate">{user.email}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
            <div>
              <span className="text-slate-400 block">Status:</span>
              <span className="font-bold text-[#DABA6A]">Menunggu ACC Admin</span>
            </div>
            <div>
              <span className="text-slate-400 block">Metode Masuk:</span>
              <span className="font-bold text-[#F0DC9E]">
                {user.email.includes('@gmail.com') ? 'Akun Google' : 'Email & Password'}
              </span>
            </div>
          </div>
        </div>

        {statusMessage && (
          <div className="p-3 rounded-xl bg-[#10174B]/90 border border-[#DABA6A]/40 text-xs text-[#F0DC9E] animate-in fade-in">
            {statusMessage}
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-2 pt-1">
          <button
            onClick={handleManualCheck}
            disabled={checking}
            className="w-full py-3 px-4 rounded-xl bg-gold-btn text-[#06091F] font-black text-xs uppercase tracking-wider shadow-lg shadow-[#DABA6A]/20 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`} />
            <span>{checking ? 'Memeriksa...' : 'Periksa Status Persetujuan'}</span>
          </button>

          <a
            href="https://wa.me/6281298765432?text=Halo%20Admin%20IRGAS%20FC,%20saya%20sudah%20mendaftar%20di%20aplikasi%20IRGAS%20FC%20dan%20menunggu%20ACC%20persetujuan%20akun."
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2.5 px-4 rounded-xl bg-emerald-600/30 hover:bg-emerald-600/40 border border-emerald-500/50 text-emerald-300 font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <MessageCircle className="w-4 h-4 text-emerald-400" />
            <span>Konfirmasi ke Admin via WhatsApp</span>
          </a>

          <button
            onClick={onLogout}
            className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-700 text-xs text-slate-300 hover:text-white font-semibold transition-colors cursor-pointer"
          >
            Gunakan Akun Lain / Keluar (Logout)
          </button>
        </div>
      </div>

      {/* Footer */}
      <div className="relative z-10 w-full max-w-md text-center pt-3 pb-2">
        <p className="text-[11px] text-[#DABA6A]/70 font-bold tracking-widest uppercase">
          © 2011 - 2026 IRGAS FC • DADAP GG ASSOY
        </p>
      </div>
    </div>
  );
};
