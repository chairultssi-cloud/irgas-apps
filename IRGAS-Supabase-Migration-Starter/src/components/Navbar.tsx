import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../context/AppContext';
import { IrgasLogo } from './IrgasLogo';
import { 
  Bell, 
  Upload, 
  Smartphone, 
  LogOut, 
  UserCheck, 
  ShieldAlert, 
  CheckCheck,
  ChevronDown,
  Image as ImageIcon
} from 'lucide-react';
import { UserRole } from '../types';
import { processImageFile } from '../utils/imageUpload';

export const Navbar: React.FC<{ 
  onOpenInstallModal: () => void;
  onOpenAdminPanel?: () => void;
}> = ({ onOpenInstallModal, onOpenAdminPanel }) => {
  const { 
    user, 
    isAdmin, 
    isManagement, 
    allUsers,
    logout, 
    settings, 
    notifications,
    clearNotifications,
    unreadChatCount,
    updateUserProfile,
    onlineCount,
    notificationPermission,
    enableNotifications
  } = useApp();

  const pendingUsersCount = Array.isArray(allUsers) ? allUsers.filter((u) => u && u.status === 'pending').length : 0;

  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifMenu, setShowNotifMenu] = useState(false);

  // User & Admin Profile Editing States per Request 1 & 2
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [editDisplayName, setEditDisplayName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editPhotoUrl, setEditPhotoUrl] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [uploadingProfilePhoto, setUploadingProfilePhoto] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (showEditProfileModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [showEditProfileModal]);

  const handleOpenEditProfile = () => {
    if (!user) return;
    setEditDisplayName(user.displayName || '');
    setEditEmail(user.email || '');
    setEditPhone(user.phone || '');
    setEditPhotoUrl(user.photoUrl || '');
    setEditPassword(user.password || '');
    setShowEditProfileModal(true);
    setShowProfileMenu(false);
  };

  const handleProfilePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadingProfilePhoto(true);
      const base64 = await processImageFile(file, 1200, 1200, 0.94);
      setEditPhotoUrl(base64);
    } catch (err: any) {
      alert(`Gagal memproses foto: ${err?.message || 'Format tidak didukung'}`);
    } finally {
      setUploadingProfilePhoto(false);
      e.target.value = '';
    }
  };

  const handleSaveProfile = async () => {
    if (!user) return;
    if (!editDisplayName.trim()) {
      alert('Nama lengkap tidak boleh kosong');
      return;
    }
    setSavingProfile(true);
    try {
      await updateUserProfile({
        uid: user.uid,
        displayName: editDisplayName.trim(),
        email: editEmail.trim(),
        phone: editPhone.trim(),
        photoUrl: editPhotoUrl,
        password: editPassword.trim() || user.password
      });
      setShowEditProfileModal(false);
      alert('Profil & foto Anda berhasil diperbarui dan tersimpan realtime di Firebase!');
    } catch (err: any) {
      alert(`Gagal menyimpan profil: ${err?.message || 'Periksa koneksi Anda.'}`);
    } finally {
      setSavingProfile(false);
    }
  };

  const getRoleBadge = (role?: UserRole) => {
    switch (role) {
      case 'admin':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-gradient-to-r from-[#F0DC9E] to-[#DABA6A] text-[#0A0F33] uppercase tracking-wider shadow-sm">
            Admin
          </span>
        );
      case 'management':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#141F61] text-[#F0DC9E] border border-[#DABA6A]/40 uppercase tracking-wider">
            Management
          </span>
        );
      case 'player':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 uppercase tracking-wider">
            Pemain
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#10174B] text-slate-300 border border-[#DABA6A]/20 uppercase tracking-wider">
            Member
          </span>
        );
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-gradient-to-r from-[#06091F]/98 via-[#10174B]/98 to-[#06091F]/98 backdrop-blur-xl border-b border-[#DABA6A]/25 px-3 sm:px-6 pt-[max(env(safe-area-inset-top),0.625rem)] pb-2.5 shadow-xl transition-all">
      <div className="max-w-5xl mx-auto flex items-center justify-between">
        {/* Club Logo & Brand Header - Static Non-editable per Request 2 */}
        <div className="flex items-center gap-2.5">
          <div className="relative shrink-0" title="IRGAS FC Logo">
            <IrgasLogo size="sm" customLogoUrl={settings?.logoUrl || '/assets/logo.png'} />
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-['Teko'] text-2xl font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-[#FFF5D6] via-[#DABA6A] to-[#C5A04D] leading-none">
                {settings?.clubName || 'IRGAS FC'}
              </span>
              {getRoleBadge(user?.role)}
            </div>
            <span className="text-[10px] text-[#DABA6A]/90 font-bold tracking-widest leading-none mt-0.5">
              {settings?.subTitle || 'DADAP GG ASSOY 2011'}
            </span>
          </div>
        </div>

        {/* Right Action Icons: Clean & Precise per Request 6 */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Admin Live Online Pill for Super Admin */}
          {isAdmin && onOpenAdminPanel && (
            <button
              onClick={onOpenAdminPanel}
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 text-[11px] font-bold hover:bg-emerald-900/50 transition-colors shadow-sm cursor-pointer"
              title="Klik untuk membuka daftar user online di Admin Panel"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>{onlineCount} Online</span>
            </button>
          )}

          {/* Push Notifications Bell */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotifMenu(!showNotifMenu);
                setShowProfileMenu(false);
              }}
              className="relative p-2 rounded-xl bg-[#0D1442]/80 border border-[#DABA6A]/25 text-slate-300 hover:text-[#DABA6A] transition-colors"
              title="Notifikasi"
            >
              <Bell className="w-4 h-4" />
              {(notifications.length > 0 || unreadChatCount > 0) && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center animate-bounce">
                  {notifications.length + unreadChatCount}
                </span>
              )}
            </button>

            {/* Notifications Dropdown */}
            {showNotifMenu && (
              <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-[#0A0F33]/98 border border-[#DABA6A]/30 rounded-2xl p-3 shadow-2xl backdrop-blur-xl z-50 animate-in fade-in zoom-in-95">
                <div className="flex items-center justify-between border-b border-[#DABA6A]/20 pb-2 mb-2">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Bell className="w-3.5 h-3.5 text-[#DABA6A]" /> Notifikasi Terbaru
                  </span>
                  {(notifications.length > 0 || unreadChatCount > 0) && (
                    <button
                      onClick={clearNotifications}
                      className="text-[10px] text-[#DABA6A] hover:text-[#F0DC9E] font-semibold"
                    >
                      Hapus Semua
                    </button>
                  )}
                </div>

                {/* 1-Tap Browser Notification Permission Enable */}
                {notificationPermission !== 'granted' && (
                  <div className="p-2.5 mb-2.5 rounded-xl bg-gradient-to-r from-amber-950/60 to-emerald-950/60 border border-amber-500/30 text-slate-200 text-center">
                    <p className="text-[10.5px] text-amber-200 mb-1.5 leading-snug">
                      Dering suara & getar WhatsApp belum aktif di HP ini.
                    </p>
                    <button
                      onClick={async () => {
                        await enableNotifications();
                      }}
                      className="w-full py-1.5 px-2 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black text-[10.5px] uppercase shadow hover:brightness-110 transition cursor-pointer"
                    >
                      🔔 Aktifkan Dering & Push Notif
                    </button>
                  </div>
                )}

                {notifications.length === 0 && unreadChatCount === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-400">
                    <CheckCheck className="w-6 h-6 mx-auto mb-1 text-slate-500" />
                    Belum ada notifikasi baru
                  </div>
                ) : (
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1 text-xs">
                    {unreadChatCount > 0 && (
                      <div className="p-2.5 rounded-xl bg-[#10174B]/70 border border-[#DABA6A]/30 text-amber-100">
                        <div className="font-bold text-[#DABA6A] flex items-center justify-between">
                          <span>Live Chat IRGAS FC</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#DABA6A] text-[#06091F] font-black">
                            {unreadChatCount} Baru
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-300 mt-0.5">
                          Ada pesan baru dari pemain atau manajemen di ruang obrolan!
                        </p>
                      </div>
                    )}
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className="p-2.5 rounded-xl bg-slate-800/60 border border-slate-700 text-slate-200"
                      >
                        <div className="font-semibold text-amber-400 text-[11px]">{n.title}</div>
                        <p className="text-[11px] text-slate-300 mt-0.5">{n.body}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* User Profile & Role Switcher */}
          <div className="relative">
            <button
              onClick={() => {
                setShowProfileMenu(!showProfileMenu);
                setShowNotifMenu(false);
              }}
              className="flex items-center gap-1.5 p-1 sm:px-2.5 sm:py-1 rounded-xl bg-[#0D1442]/80 border border-[#DABA6A]/25 hover:border-[#DABA6A]/60 transition-all"
            >
              <img
                src={user?.photoUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'}
                alt={user?.displayName}
                className="w-7 h-7 rounded-full object-cover border-2 border-[#DABA6A]"
              />
              <span className="hidden sm:inline text-xs font-bold text-slate-200 max-w-[90px] truncate">
                {user?.displayName?.split(' ')[0]}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {/* Profile Dropdown */}
            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-64 bg-[#0A0F33]/98 border border-[#DABA6A]/35 rounded-2xl p-3 shadow-2xl backdrop-blur-xl z-50 animate-in fade-in zoom-in-95">
                <div className="border-b border-[#DABA6A]/20 pb-2 mb-2">
                  <div className="text-xs font-bold text-white truncate">{user?.displayName}</div>
                  <div className="text-[10px] text-slate-400 truncate">{user?.email || 'Login Aktif'}</div>
                  <div className="mt-1.5">{getRoleBadge(user?.role)}</div>
                </div>

                {/* User Role & Status Display */}
                <div className="mb-2 p-2 rounded-xl bg-[#06091F]/90 border border-[#162060] text-[11px] space-y-1">
                  <div className="flex justify-between items-center text-slate-400">
                    <span>Role Akun:</span>
                    <span className="font-bold text-white capitalize">{user?.role}</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-400">
                    <span>Status Verifikasi:</span>
                    <span className="font-bold text-emerald-400">✅ Disetujui (ACC)</span>
                  </div>
                  {user?.team && (
                    <div className="flex justify-between items-center text-slate-400">
                      <span>Tim/Divisi:</span>
                      <span className="font-bold text-[#F0DC9E]">
                        {user.team === 'irgas_a' ? 'IRGAS A' : user.team === 'irgas_b' ? 'IRGAS B' : user.team}
                      </span>
                    </div>
                  )}
                </div>

                <button
                  onClick={handleOpenEditProfile}
                  className="w-full flex items-center gap-2 p-2 rounded-xl text-xs text-[#F0DC9E] hover:bg-[#10174B] transition-colors mb-1 font-bold"
                >
                  <UserCheck className="w-3.5 h-3.5 text-[#DABA6A]" />
                  <span>Edit Profil Saya (Foto, Email, Password)</span>
                </button>

                <button
                  onClick={() => { onOpenInstallModal(); setShowProfileMenu(false); }}
                  className="w-full flex items-center gap-2 p-2 rounded-xl text-xs text-emerald-300 hover:bg-[#10174B] transition-colors mb-1 font-semibold"
                >
                  <Smartphone className="w-3.5 h-3.5 text-emerald-400" /> Install Aplikasi di HP
                </button>

                <button
                  onClick={() => { logout(); setShowProfileMenu(false); }}
                  className="w-full flex items-center gap-2 p-2 rounded-xl text-xs text-rose-400 hover:bg-rose-500/10 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" /> Keluar (Logout)
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* User & Admin Profile Edit Modal per Request 1 & 2 */}
      {showEditProfileModal && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-md my-auto bg-gradient-to-b from-[#10174B] via-[#0A0F33] to-[#06091F] border border-[#DABA6A]/40 rounded-3xl p-5 sm:p-6 shadow-2xl text-white space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-[#DABA6A]/20">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-[#DABA6A]/15 text-[#DABA6A]">
                  <UserCheck className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="font-['Teko'] text-2xl font-bold text-[#DABA6A] uppercase leading-none">
                    Edit Profil & Akun Anda
                  </h3>
                  <p className="text-xs text-slate-400">
                    Ganti foto profil, nama, email, no HP, dan password
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowEditProfileModal(false)}
                className="text-slate-400 hover:text-white p-1 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Photo Avatar Preview & Upload */}
            <div className="flex flex-col items-center justify-center gap-2.5 pt-1">
              <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-[#DABA6A] shadow-[0_0_15px_rgba(218,186,106,0.35)] bg-[#05081C]">
                <img
                  src={editPhotoUrl || user?.photoUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'}
                  alt="Avatar Preview"
                  className="w-full h-full object-cover"
                />
                {uploadingProfilePhoto && (
                  <div className="absolute inset-0 bg-black/75 flex items-center justify-center text-[10px] text-amber-400 font-bold">
                    Memproses...
                  </div>
                )}
              </div>

              {/* Upload Button from HP/PC */}
              <label className="px-3.5 py-1.5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 text-slate-950 font-black text-xs rounded-xl cursor-pointer shadow-md flex items-center gap-1.5 transition-all">
                <Upload className="w-3.5 h-3.5 text-slate-950" />
                <span>{uploadingProfilePhoto ? 'Mengunggah Foto...' : 'Pilih Foto dari Galeri HP / PC'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleProfilePhotoUpload}
                  disabled={uploadingProfilePhoto}
                />
              </label>

              {/* Preset Sporty Avatar Choices */}
              <div className="w-full pt-1">
                <span className="text-[10px] text-slate-400 block text-center mb-1 font-semibold">Atau pilih avatar siap pakai:</span>
                <div className="flex items-center justify-center gap-2">
                  {[
                    { label: 'Pemain', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80' },
                    { label: 'Striker', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80' },
                    { label: 'Kapten', url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80' },
                    { label: 'Kiper', url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80' },
                    { label: 'Coach', url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&q=80' }
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setEditPhotoUrl(preset.url)}
                      className={`relative w-8 h-8 rounded-full overflow-hidden border transition-all ${
                        editPhotoUrl === preset.url ? 'border-amber-400 ring-2 ring-amber-400/50 scale-110' : 'border-slate-700 opacity-70 hover:opacity-100'
                      }`}
                      title={preset.label}
                    >
                      <img src={preset.url} alt={preset.label} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Direct Image URL input */}
              <div className="w-full">
                <input
                  type="text"
                  value={editPhotoUrl}
                  onChange={(e) => setEditPhotoUrl(e.target.value)}
                  placeholder="Atau tempel link / URL foto gambar di sini..."
                  className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-[11px] text-white placeholder-slate-500"
                />
              </div>
            </div>

            {/* Input Fields */}
            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Nama Lengkap (Display Name):</label>
                <input
                  type="text"
                  value={editDisplayName}
                  onChange={(e) => setEditDisplayName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-bold"
                  placeholder="Nama Lengkap Anda"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Email Akun:</label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white"
                  placeholder="email@example.com"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Nomor WhatsApp / HP:</label>
                <input
                  type="tel"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white"
                  placeholder="0812xxxx"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Password Baru (Opsional):</label>
                <input
                  type="text"
                  value={editPassword}
                  onChange={(e) => setEditPassword(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-amber-300 font-mono"
                  placeholder="Biarkan jika tidak ingin ganti password"
                />
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={handleSaveProfile}
                disabled={savingProfile || uploadingProfilePhoto}
                className="flex-1 py-3 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 text-slate-950 font-black rounded-xl text-xs shadow-lg active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <CheckCheck className="w-4 h-4" />
                <span>{savingProfile ? 'Menyimpan ke Firebase...' : 'Simpan Perubahan Profil'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowEditProfileModal(false)}
                className="px-4 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs cursor-pointer"
              >
                Batal
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </header>
  );
};
