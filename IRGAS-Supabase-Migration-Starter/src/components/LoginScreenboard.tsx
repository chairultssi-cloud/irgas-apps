import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { IrgasLogo } from './IrgasLogo';
import { InstallPromptModal } from './InstallPromptModal';
import { usePWAInstall } from '../utils/usePWAInstall';
import { UserRole } from '../types';
import { 
  Shield, 
  LogIn, 
  UserPlus, 
  Upload, 
  Key, 
  Mail, 
  Phone, 
  Eye, 
  EyeOff, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  HelpCircle,
  Users,
  Smartphone,
  Download
} from 'lucide-react';
import { processImageFile } from '../utils/imageUpload';

export const LoginScreenboard: React.FC = () => {
  const { 
    loginWithCredentials, 
    registerNewUser, 
    loginWithGoogle, 
    settings, 
    updateClubLogo
  } = useApp();

  const { isInstalled, isIOS, install } = usePWAInstall();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [showLogoUploader, setShowLogoUploader] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  // Open install modal with 2 platform choices (Android & iOS)
  const handleOpenInstall = () => {
    setShowInstallModal(true);
  };

  // Auto-open install modal if link has ?install=1 or ?pwa=1
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('install') === '1' || params.get('pwa') === '1') {
        setShowInstallModal(true);
      }
    }
  }, []);

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginFeedback, setLoginFeedback] = useState<{ type: 'error' | 'pending' | 'success'; text: string } | null>(null);

  // Register form state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regRole, setRegRole] = useState<UserRole>('player');
  const [regTeam, setRegTeam] = useState<'irgas_a' | 'irgas_b'>('irgas_a');
  const [regPosition, setRegPosition] = useState('FW');
  const [regJersey, setRegJersey] = useState<number | ''>('');
  const [regManagementPos, setRegManagementPos] = useState('Management');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirmPassword, setShowRegConfirmPassword] = useState(false);
  const [regNotes, setRegNotes] = useState('');
  const [regPhoto, setRegPhoto] = useState('');
  const [regLoading, setRegLoading] = useState(false);
  const [regSuccessMessage, setRegSuccessMessage] = useState<string | null>(null);
  const [regErrorMessage, setRegErrorMessage] = useState<string | null>(null);

  // Logo upload from screenboard
  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadingLogo(true);
      const base64 = await processImageFile(file, 1200, 1200, 0.94);
      await updateClubLogo(base64);
      setShowLogoUploader(false);
      alert('Logo resmi IRGAS FC berhasil diperbarui di database Firebase!');
    } catch (err: any) {
      alert(`Gagal mengupload logo: ${err?.message || 'Silakan coba lagi.'}`);
    } finally {
      setUploadingLogo(false);
    }
  };

  // Register Photo upload
  const handleRegPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const base64 = await processImageFile(file, 1200, 1200, 0.94);
      setRegPhoto(base64);
    } catch {
      alert('Gagal memproses foto profil.');
    }
  };

  // Handle Login submission
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginFeedback(null);
    setLoginLoading(true);

    try {
      const res = await loginWithCredentials(loginEmail, loginPassword);
      if (!res.success) {
        if (res.message.includes('PENDING')) {
          setLoginFeedback({ type: 'pending', text: res.message });
        } else {
          setLoginFeedback({ type: 'error', text: res.message });
        }
      }
    } catch (err: any) {
      setLoginFeedback({ type: 'error', text: err?.message || 'Gagal masuk. Periksa koneksi Anda.' });
    } finally {
      setLoginLoading(false);
    }
  };

  // Handle Register submission
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegErrorMessage(null);
    setRegSuccessMessage(null);

    if (!regName.trim() || !regEmail.trim() || !regPassword.trim() || !regPhone.trim()) {
      setRegErrorMessage('Harap lengkapi semua kolom wajib bertanda bintang (*).');
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setRegErrorMessage('Konfirmasi password tidak cocok dengan password.');
      return;
    }

    setRegLoading(true);
    try {
      const res = await registerNewUser({
        name: regName,
        email: regEmail,
        password: regPassword,
        phone: regPhone,
        requestedRole: regRole,
        team: regRole === 'player' ? regTeam : regRole === 'management' ? 'management' : 'member',
        jerseyNumber: regRole === 'player' && regJersey !== '' ? Number(regJersey) : undefined,
        position: regRole === 'player' ? regPosition : undefined,
        managementPosition: regRole === 'management' ? regManagementPos : undefined,
        notes: regNotes,
        photoUrl: regPhoto
      });

      if (res.success) {
        setRegSuccessMessage(res.message);
        // Reset form
        setRegName('');
        setRegEmail('');
        setRegPassword('');
        setRegConfirmPassword('');
        setRegPhone('');
        setRegNotes('');
        setRegPhoto('');
      } else {
        setRegErrorMessage(res.message);
      }
    } catch (err: any) {
      setRegErrorMessage(err?.message || 'Gagal mendaftar. Silakan coba kembali.');
    } finally {
      setRegLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-gradient-to-b from-[#06091F] via-[#0A0F33] to-[#040615] text-white flex flex-col items-center justify-between p-4 sm:p-6 overflow-x-hidden select-none">
      {/* Dynamic Background Lighting Effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[700px] bg-gradient-to-b from-[#10174B]/50 via-[#182570]/20 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 right-0 w-80 h-80 bg-[#DABA6A]/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Welcome Bar: Single 'Install di HP' button per user request */}
      <div className="relative z-10 w-full max-w-md pt-[max(env(safe-area-inset-top),1rem)] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 bg-[#0A0F33]/90 border border-[#DABA6A]/30 px-3 py-1.5 rounded-full text-xs text-[#F0DC9E] backdrop-blur-md">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span className="font-semibold tracking-wide">Aplikasi Resmi IRGAS FC</span>
        </div>

        {!isInstalled && (
          <button
            type="button"
            onClick={handleOpenInstall}
            className="text-xs text-[#06091F] bg-gold-btn px-3.5 py-1.5 rounded-full font-black flex items-center gap-1.5 shadow-lg hover:brightness-110 active:scale-95 transition-all cursor-pointer"
            title="Install Aplikasi IRGAS FC di HP (Android & iOS)"
          >
            <Smartphone className="w-3.5 h-3.5 text-[#06091F]" />
            <span>Install di HP</span>
          </button>
        )}
      </div>

      {/* Screenboard Main Crest Display */}
      <div className="relative z-10 flex flex-col items-center text-center my-4 py-1">
        <div className="relative group">
          <div className="absolute -inset-4 bg-gradient-to-r from-[#182570]/40 via-[#DABA6A]/20 to-[#10174B]/40 rounded-full blur-2xl opacity-75 group-hover:opacity-100 transition duration-1000" />
          <IrgasLogo
            size="xl"
            customLogoUrl={settings.logoUrl || null}
            className="transform hover:scale-105 transition-transform duration-300"
          />
        </div>

        <h1 className="mt-3 font-['Teko'] text-3xl sm:text-4xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-white via-[#F5E5B8] to-[#DABA6A] uppercase leading-none drop-shadow-md">
          IRGAS FOOTBALL CLUB
        </h1>

        <div className="mt-1 flex items-center gap-2">
          <span className="h-[1px] w-6 bg-[#DABA6A]/50" />
          <p className="text-xs font-bold tracking-[0.2em] text-[#DABA6A] uppercase">
            DADAP GG ASSOY • EST 2011
          </p>
          <span className="h-[1px] w-6 bg-[#DABA6A]/50" />
        </div>
      </div>

      {/* Main Card: Switchable Login & Registration */}
      <div className="relative z-10 w-full max-w-md bg-[#0A0F33]/95 border border-[#DABA6A]/30 rounded-3xl p-5 sm:p-6 backdrop-blur-2xl shadow-2xl my-2">

        {/* Tab Switcher: Login vs Daftar Baru */}
        <div className="flex bg-[#06091F]/90 p-1 rounded-2xl border border-[#162060] mb-5">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setLoginFeedback(null);
            }}
            className={`flex-1 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
              mode === 'login'
                ? 'bg-gradient-to-r from-[#182570] to-[#10174B] text-[#FFF5D6] border border-[#DABA6A]/40 shadow-lg'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <LogIn className="w-4 h-4" />
            <span>Masuk (Login)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('register');
              setRegErrorMessage(null);
              setRegSuccessMessage(null);
            }}
            className={`flex-1 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
              mode === 'register'
                ? 'bg-gold-btn text-[#06091F] font-black shadow-lg'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            <span>Daftar Akun Baru</span>
          </button>
        </div>

        {/* --- FORM 1: LOGIN --- */}
        {mode === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-3.5">
            <div className="p-2 rounded-xl bg-[#06091F]/90 border border-[#162060] text-[11px] text-slate-300 text-center">
              Seluruh pengguna (Pemain, Pengurus, serta Tamu/Member) wajib mendaftar akun terlebih dahulu.
            </div>

            {loginFeedback && (
              <div
                className={`p-3 rounded-xl text-xs flex items-start gap-2.5 border ${
                  loginFeedback.type === 'pending'
                    ? 'bg-amber-500/15 border-amber-500/40 text-amber-200'
                    : loginFeedback.type === 'success'
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                    : 'bg-rose-500/15 border-rose-500/40 text-rose-200'
                }`}
              >
                {loginFeedback.type === 'pending' ? (
                  <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                ) : loginFeedback.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                )}
                <div className="leading-relaxed">{loginFeedback.text}</div>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                Alamat Email Terdaftar:
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="Masukkan alamat email terdaftar Anda"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-700/80 focus:border-sky-400 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 outline-none pl-10"
                />
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[11px] font-bold text-slate-300">
                  Password:
                </label>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Masukkan password Anda"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-700/80 focus:border-sky-400 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 outline-none pl-10 pr-10"
                />
                <Key className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-2.5 text-slate-500 hover:text-slate-300 p-0.5"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-3 px-4 rounded-xl bg-gold-btn text-[#06091F] font-black text-xs uppercase tracking-wider shadow-lg shadow-[#DABA6A]/20 active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <LogIn className="w-4 h-4 text-[#06091F]" />
              <span>{loginLoading ? 'Memverifikasi Akun...' : 'Masuk ke Aplikasi'}</span>
            </button>

            {/* Google Login Alternative */}
            <div className="relative my-3 flex items-center justify-center">
              <span className="w-full border-t border-[#162060]" />
              <span className="bg-[#0A0F33] px-3 text-[10px] uppercase font-bold text-slate-400">
                Atau
              </span>
              <span className="w-full border-t border-[#162060]" />
            </div>

            <button
              type="button"
              onClick={loginWithGoogle}
              className="w-full py-2.5 px-4 rounded-xl bg-[#06091F] border border-[#DABA6A]/30 hover:border-[#DABA6A] text-slate-200 hover:text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Masuk dengan Akun Google</span>
            </button>

          </form>
        )}

        {/* --- FORM 2: PENDAFTARAN AKUN BARU (MEMERLUKAN ACC ADMIN) --- */}
        {mode === 'register' && (
          <form onSubmit={handleRegisterSubmit} className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] flex items-start gap-2">
              <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                Pendaftaran akun baru (Pemain, Management, maupun <strong>Tamu/Member</strong>) wajib mendaftar dan memerlukan <strong>Persetujuan (ACC) dari Admin</strong> sebelum dapat masuk.
              </span>
            </div>

            {regErrorMessage && (
              <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{regErrorMessage}</span>
              </div>
            )}

            {regSuccessMessage && (
              <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs space-y-1">
                <div className="flex items-center gap-2 font-bold text-emerald-400">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Pendaftaran Berhasil Dikirim!</span>
                </div>
                <p className="text-[11px] text-slate-200 leading-relaxed">
                  Data Anda telah tersimpan di Firebase. Akun Anda sedang menunggu persetujuan (ACC) dari Admin IRGAS FC. Silakan cek berkala atau hubungi Admin.
                </p>
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="mt-2 px-3 py-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[11px] rounded-lg"
                >
                  Kembali ke Halaman Login
                </button>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-0.5">
                Nama Lengkap *:
              </label>
              <input
                type="text"
                required
                placeholder="contoh: Elung"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                className="w-full bg-slate-950/80 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-400"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-0.5">
                  Alamat Email Aktif *:
                </label>
                <input
                  type="email"
                  required
                  placeholder="email@anda.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-0.5">
                  No. WhatsApp / HP *:
                </label>
                <input
                  type="tel"
                  required
                  placeholder="0812-xxxx-xxxx"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-0.5">
                  Password *:
                </label>
                <div className="relative">
                  <input
                    type={showRegPassword ? 'text' : 'password'}
                    required
                    placeholder="Minimal 6 karakter"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full bg-slate-950/80 border border-slate-700/80 rounded-xl px-3 py-2 pr-9 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPassword(!showRegPassword)}
                    className="absolute right-2.5 top-2 text-slate-500 hover:text-slate-300 p-0.5 cursor-pointer"
                    title={showRegPassword ? 'Sembunyikan password' : 'Lihat password'}
                  >
                    {showRegPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-0.5">
                  Ulangi Password *:
                </label>
                <div className="relative">
                  <input
                    type={showRegConfirmPassword ? 'text' : 'password'}
                    required
                    placeholder="Ketik ulang password"
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    className="w-full bg-slate-950/80 border border-slate-700/80 rounded-xl px-3 py-2 pr-9 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegConfirmPassword(!showRegConfirmPassword)}
                    className="absolute right-2.5 top-2 text-slate-500 hover:text-slate-300 p-0.5 cursor-pointer"
                    title={showRegConfirmPassword ? 'Sembunyikan password' : 'Lihat password'}
                  >
                    {showRegConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Pilihan Peran Pendaftaran */}
            <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800 space-y-2">
              <label className="block text-[11px] font-bold text-amber-400">
                Mendaftar Sebagai (Diajukan untuk ACC):
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'player', label: 'Pemain Tim' },
                  { id: 'management', label: 'Management' },
                  { id: 'member', label: 'Tamu / Member' }
                ].map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRegRole(r.id as UserRole)}
                    className={`py-2 px-1 rounded-xl text-[11px] font-bold transition-all text-center ${
                      regRole === r.id
                        ? 'bg-amber-500 text-slate-950 font-black shadow-md'
                        : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>

              {/* Detail jika Pemain */}
              {regRole === 'player' && (
                <div className="pt-2 grid grid-cols-3 gap-2 border-t border-slate-800/80">
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-0.5">Pilihan Tim:</label>
                    <select
                      value={regTeam}
                      onChange={(e) => setRegTeam(e.target.value as any)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-1.5 text-xs text-white"
                    >
                      <option value="irgas_a">IRGAS A</option>
                      <option value="irgas_b">IRGAS B</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 mb-0.5">Posisi:</label>
                    <select
                      value={regPosition}
                      onChange={(e) => setRegPosition(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-1.5 text-xs text-white"
                    >
                      <option value="GK">Kiper (GK)</option>
                      <option value="DF">Bek (DF)</option>
                      <option value="MF">Gelandang (MF)</option>
                      <option value="FW">Penyerang (FW)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 mb-0.5">No. Punggung:</label>
                    <input
                      type="number"
                      placeholder="contoh: 10"
                      value={regJersey}
                      onChange={(e) => setRegJersey(e.target.value === '' ? '' : Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-1.5 text-xs text-white"
                    />
                  </div>
                </div>
              )}

              {/* Detail jika Management */}
              {regRole === 'management' && (
                <div className="pt-2 border-t border-slate-800/80">
                  <label className="block text-[10px] text-slate-400 mb-0.5">Posisi Pengurus yang Diajukan:</label>
                  <input
                    type="text"
                    readOnly
                    value="Management"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-[#F0DC9E] font-bold outline-none cursor-default"
                  />
                </div>
              )}
            </div>

            {/* Foto Profil Upload */}
            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                Foto Profil (Upload dari HP / PC):
              </label>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-slate-950 border border-slate-700 overflow-hidden shrink-0 flex items-center justify-center">
                  {regPhoto ? (
                    <img src={regPhoto} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <Users className="w-6 h-6 text-slate-600" />
                  )}
                </div>
                <label className="flex-1 py-2 px-3 rounded-xl bg-[#06091F] border border-[#DABA6A]/40 hover:border-[#DABA6A] text-[#F0DC9E] font-bold text-xs cursor-pointer flex items-center justify-center gap-2">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{regPhoto ? 'Ganti Foto' : 'Pilih Foto dari Galeri'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleRegPhotoUpload}
                  />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-0.5">
                Catatan / Alasan Mendaftar:
              </label>
              <textarea
                rows={2}
                placeholder="Tuliskan alasan atau pengalaman sepak bola Anda..."
                value={regNotes}
                onChange={(e) => setRegNotes(e.target.value)}
                className="w-full bg-[#06091F]/90 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-[#DABA6A]"
              />
            </div>

            <button
              type="submit"
              disabled={regLoading}
              className="w-full py-3 px-4 rounded-xl bg-gold-btn text-[#06091F] font-black text-xs uppercase tracking-wider shadow-lg shadow-[#DABA6A]/20 active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <UserPlus className="w-4 h-4 text-[#06091F]" />
              <span>{regLoading ? 'Mengirim Pendaftaran...' : 'Kirim Pendaftaran (Menunggu ACC)'}</span>
            </button>
          </form>
        )}
      </div>

      {/* Footer Info per Request 3: Cukup sampai Dadap Gg Assoy */}
      <div className="relative z-10 w-full max-w-md text-center pt-3 pb-2">
        <p className="text-[11px] text-[#DABA6A]/90 font-bold tracking-widest uppercase">
          © 2011 - 2026 IRGAS FC • DADAP GG ASSOY
        </p>
      </div>

      {/* PWA Install Modal on Login Screen */}
      <InstallPromptModal
        isOpen={showInstallModal}
        onClose={() => setShowInstallModal(false)}
      />
    </div>
  );
};
