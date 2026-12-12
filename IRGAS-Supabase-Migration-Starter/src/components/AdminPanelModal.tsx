import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  ShieldCheck, 
  ShieldAlert,
  Users, 
  Image as ImageIcon, 
  Key, 
  MessageSquare, 
  Upload, 
  Trash2, 
  Save, 
  Plus, 
  Check, 
  X,
  Sliders,
  Smartphone,
  RefreshCw,
  Database,
  CheckCircle2,
  Clock,
  ExternalLink,
  Lock,
  Mail,
  Phone,
  UserCheck,
  UserX,
  Sparkles,
  Heart
} from 'lucide-react';
import { processImageFile } from '../utils/imageUpload';
import { UserRole, UserPermissions, BannerSlide, AppUser, RolePermissionsMap, RolePermissionConfig } from '../types';
import { INITIAL_ROLE_PERMISSIONS } from '../data/initialData';
import { OnlineUsersPanel } from './OnlineUsersPanel';

interface AdminPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminPanelModal: React.FC<AdminPanelModalProps> = ({ isOpen, onClose }) => {
  const { 
    settings, 
    updateClubSettings, 
    updateClubLogo,
    allUsers, 
    updateUserRoleAndPermissions,
    approveUserRegistration,
    rejectUserRegistration,
    deleteUserAccount,
    deleteAllNonAdminAccounts,
    refreshUsersFromDb,
    cleanAllDefaultUnsplashPhotos,
    updateUserAccount,
    syncAllDataToFirebase,
    clearChatRoom,
    matches,
    players,
    management,
    finances,
    user,
    updateUserProfile,
    onlineCount
  } = useApp();

  const [activeTab, setActiveTab] = useState<'users_acc' | 'role_access' | 'database_sync' | 'branding' | 'banners' | 'moderation' | 'mobile_build' | 'online_presence'>('users_acc');

  // Role Permissions Matrix State per Request 3
  const [rolePermissions, setRolePermissions] = useState<RolePermissionsMap>(() => {
    return {
      ...INITIAL_ROLE_PERMISSIONS,
      ...(settings?.rolePermissions || {})
    };
  });
  const [selectedConfigRole, setSelectedConfigRole] = useState<UserRole>('player');
  const [savingRolePermissions, setSavingRolePermissions] = useState(false);

  useEffect(() => {
    if (settings?.rolePermissions) {
      setRolePermissions((prev) => ({
        ...INITIAL_ROLE_PERMISSIONS,
        ...prev,
        ...settings.rolePermissions
      }));
    }
  }, [settings?.rolePermissions]);

  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [logoPreview, setLogoPreview] = useState(settings?.logoUrl || '/assets/logo.png');

  // User edit profile fields per Request 1 & 2
  const [editDisplayName, setEditDisplayName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editPhotoUrl, setEditPhotoUrl] = useState('');
  const [uploadingUserPhoto, setUploadingUserPhoto] = useState(false);

  // Form state for club settings
  const [clubName, setClubName] = useState(settings?.clubName || 'IRGAS FC');
  const [subTitle, setSubTitle] = useState(settings?.subTitle || '');
  const [homeBase, setHomeBase] = useState(settings?.homeBase || '');
  const [legendSectionBadge, setLegendSectionBadge] = useState(settings?.legendSectionBadge || 'In Memoriam • Abadi di Hati');
  const [legendSectionTitle, setLegendSectionTitle] = useState(settings?.legendSectionTitle || 'Legend In Memory (In Memoriam)');
  const [legendSectionSubtitle, setLegendSectionSubtitle] = useState(settings?.legendSectionSubtitle || 'Mengenang para pendiri, sesepuh, dan pemain IRGAS FC Dadap Gg Assoy yang telah berpulang ke Rahmatullah. Jasa-jasa, perjuangan, dan dedikasi mereka begitu berarti dan abadi selamanya.');

  // Banner editing
  const [banners, setBanners] = useState<BannerSlide[]>(() => settings?.banners || []);

  useEffect(() => {
    if (settings?.banners && Array.isArray(settings.banners)) {
      setBanners(settings.banners);
    }
  }, [settings?.banners]);

  // User management / ACC state
  const [userFilter, setUserFilter] = useState<'all' | 'pending' | 'admin' | 'management' | 'player' | 'member'>('all');
  const [selectedUser, setSelectedUser] = useState<AppUser | null>(null);
  const [selectedRole, setSelectedRole] = useState<UserRole>('member');
  const [selectedTeam, setSelectedTeam] = useState<'irgas_a' | 'irgas_b' | 'irgas_legend' | 'management' | 'member'>('member');
  const [editPassword, setEditPassword] = useState('');
  const [userPermissions, setUserPermissions] = useState<UserPermissions>({});

  // Add new account modal
  const [showAddAccountModal, setShowAddAccountModal] = useState(false);
  const [newAccName, setNewAccName] = useState('');
  const [newAccEmail, setNewAccEmail] = useState('');
  const [newAccPassword, setNewAccPassword] = useState('');
  const [newAccPhone, setNewAccPhone] = useState('');
  const [newAccRole, setNewAccRole] = useState<UserRole>('player');
  const [newAccTeam, setNewAccTeam] = useState<'irgas_a' | 'irgas_b' | 'irgas_legend' | 'management' | 'member'>('irgas_a');

  // Database sync state
  const [syncingDb, setSyncingDb] = useState(false);
  const [syncResult, setSyncResult] = useState<{ success: boolean; message: string } | null>(null);
  const [refreshingUsers, setRefreshingUsers] = useState(false);
  const [purgingUsers, setPurgingUsers] = useState(false);
  const [cleaningPhotos, setCleaningPhotos] = useState(false);

  if (!isOpen) return null;

  const parseTimestamp = (val: any): number => {
    if (!val) return 0;
    if (typeof val === 'number') return val;
    if (typeof val === 'string') {
      const t = new Date(val).getTime();
      return isNaN(t) ? 0 : t;
    }
    if (val && typeof val.toMillis === 'function') return val.toMillis();
    if (val && typeof val.seconds === 'number') return val.seconds * 1000;
    return 0;
  };

  const userList = Array.isArray(allUsers) ? allUsers.filter(Boolean) : [];
  const pendingUsers = userList.filter((u) => u && u.status === 'pending');
  const filteredUsers = userList
    .filter((u) => {
      if (!u) return false;
      if (userFilter === 'pending') return u.status === 'pending';
      if (userFilter === 'all') return true;
      return u.role === userFilter;
    })
    .sort((a, b) => {
      if (!a || !b) return 0;
      // 1. Pending accounts always first
      if (a.status === 'pending' && b.status !== 'pending') return -1;
      if (a.status !== 'pending' && b.status === 'pending') return 1;
      // 2. Otherwise sort newest first safely (supports numeric timestamp, ISO string, Firestore Timestamp, etc.)
      const timeA = parseTimestamp(a.createdAt);
      const timeB = parseTimestamp(b.createdAt);
      return timeB - timeA;
    });

  const handleRefreshUsers = async () => {
    setRefreshingUsers(true);
    try {
      const refreshed = await refreshUsersFromDb();
      alert(`Berhasil menyegarkan data! Total ${refreshed.length} akun terdeteksi dari database Firebase Firestore.`);
    } catch {
      alert('Gagal menyegarkan data akun. Periksa koneksi internet Anda.');
    } finally {
      setRefreshingUsers(false);
    }
  };

  const handlePurgeAllNonAdmins = async () => {
    const confirmation = confirm(
      '⚠️ PERINGATAN PENTING:\n\n' +
      'Apakah Anda yakin ingin MENGHAPUS SEMUA AKUN di database Firebase KECUALI akun Admin (chairul.tssi@gmail.com)?\n\n' +
      'Tindakan ini akan mengosongkan seluruh akun pemain, pengurus, dan member agar semua orang dapat mendaftar ulang secara bersih.\n\n' +
      'Klik OK untuk melanjutkan penghapusan.'
    );
    if (!confirmation) return;

    setPurgingUsers(true);
    try {
      const res = await deleteAllNonAdminAccounts();
      alert(res.message);
    } catch (err: any) {
      alert('Gagal menghapus akun: ' + (err?.message || String(err)));
    } finally {
      setPurgingUsers(false);
    }
  };

  const handleSaveSettings = async () => {
    await updateClubSettings({
      clubName,
      subTitle,
      homeBase,
      banners,
      legendSectionBadge,
      legendSectionTitle,
      legendSectionSubtitle
    });
    alert('Pengaturan identitas klub IRGAS FC berhasil disimpan ke Firebase!');
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setUploadingLogo(true);
    try {
      const url = await processImageFile(f, 1200, 1200, 0.94);
      setLogoPreview(url);
      await updateClubLogo(url);
      alert('Logo resmi IRGAS FC berhasil diupload dan disimpan ke database Firebase!');
    } catch (err: any) {
      alert(`Gagal mengupload logo: ${err?.message || 'Periksa koneksi Anda.'}`);
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleBannerUpload = async (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const url = await processImageFile(f, 1920, 1080, 0.94);
      const updated = [...banners];
      updated[index] = { ...updated[index], imageUrl: url };
      setBanners(updated);
      await updateClubSettings({ banners: updated });
      alert(`Banner #${index + 1} berhasil diperbarui dan tersimpan langsung ke Firebase!`);
    } catch (err: any) {
      alert(`Gagal mengupload gambar banner: ${err?.message || 'Periksa koneksi Anda.'}`);
    }
  };

  // User Photo Upload
  const handleUserPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      setUploadingUserPhoto(true);
      const url = await processImageFile(f, 1200, 1200, 0.94);
      setEditPhotoUrl(url);
    } catch {
      alert('Gagal memproses foto.');
    } finally {
      setUploadingUserPhoto(false);
    }
  };

  // Open User Edit / ACC Modal
  const handleOpenUserPermission = (u: AppUser) => {
    setSelectedUser(u);
    setEditDisplayName(u.displayName || '');
    setEditEmail(u.email || '');
    setEditPhone(u.phone || '');
    setEditPhotoUrl(u.photoUrl || '');
    setSelectedRole(u.role);
    setSelectedTeam(u.team || (u.role === 'player' ? 'irgas_a' : 'member'));
    setEditPassword(u.password || '');
    setUserPermissions(u.permissions || {
      matches: { canView: true, canEdit: u.role === 'admin' || u.role === 'management' },
      players: { canView: true, canEdit: u.role === 'admin' || u.role === 'management' },
      attendance: { canView: true, canEdit: u.role === 'admin' || u.role === 'management' },
      finances: { canView: true, canEdit: u.role === 'admin' },
      news: { canView: true, canEdit: u.role === 'admin' || u.role === 'management' },
      legends: { canView: true, canEdit: u.role === 'admin' },
      polls: { canView: true, canEdit: u.role === 'admin' || u.role === 'management' },
      chat: { canView: true, canEdit: true }
    });
  };

  const handleSaveUserPermission = async () => {
    if (!selectedUser) return;

    const updatedUser: AppUser = {
      ...selectedUser,
      displayName: editDisplayName.trim() || selectedUser.displayName,
      email: editEmail.trim() || selectedUser.email,
      phone: editPhone.trim() || selectedUser.phone,
      photoUrl: editPhotoUrl || selectedUser.photoUrl,
      role: selectedRole,
      team: selectedTeam,
      password: editPassword.trim() || selectedUser.password,
      permissions: userPermissions,
      status: 'approved'
    };

    await updateUserAccount(updatedUser);
    if (user && user.uid === selectedUser.uid) {
      await updateUserProfile({
        uid: user.uid,
        displayName: updatedUser.displayName,
        email: updatedUser.email,
        phone: updatedUser.phone,
        photoUrl: updatedUser.photoUrl,
        password: updatedUser.password
      });
    }
    setSelectedUser(null);
    alert(`Data akun & hak akses ${updatedUser.displayName} berhasil disimpan dan diperbarui di Firebase!`);
  };

  // 1-Click Approve (ACC)
  const handleDirectApprove = async (u: AppUser) => {
    await approveUserRegistration(
      u.uid, 
      u.role || 'player', 
      u.team || (u.role === 'player' ? 'irgas_a' : 'member'), 
      u.permissions
    );
    alert(`Pendaftaran ${u.displayName} BERHASIL DI-ACC (Disetujui)! User sekarang dapat login.`);
  };

  // 1-Click Reject
  const handleDirectReject = async (u: AppUser) => {
    if (confirm(`Yakin ingin menolak pendaftaran akun ${u.displayName}?`)) {
      await rejectUserRegistration(u.uid);
      alert(`Pendaftaran ${u.displayName} telah ditolak.`);
    }
  };

  // Delete User
  const handleDeleteUser = async (u: AppUser) => {
    if (confirm(`HAPUS PERMANEN akun ${u.displayName} (${u.email}) dari database Firebase?`)) {
      await deleteUserAccount(u.uid);
      alert(`Akun ${u.displayName} telah dihapus dari Firebase.`);
    }
  };

  // Create New Account manually by Admin
  const handleCreateNewAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAccName || !newAccEmail || !newAccPassword) {
      alert('Harap isi Nama, Email, dan Password.');
      return;
    }

    const newUid = 'acc-' + Date.now();
    const newUser: AppUser = {
      uid: newUid,
      displayName: newAccName.trim(),
      email: newAccEmail.trim().toLowerCase(),
      password: newAccPassword.trim(),
      phone: newAccPhone.trim(),
      role: newAccRole,
      status: 'approved',
      team: newAccTeam,
      createdAt: new Date().toISOString(),
      approvedAt: new Date().toISOString(),
      approvedBy: 'Admin (Manual)'
    };

    await updateUserAccount(newUser);
    setShowAddAccountModal(false);
    setNewAccName('');
    setNewAccEmail('');
    setNewAccPassword('');
    setNewAccPhone('');
    alert(`Akun ${newUser.displayName} berhasil ditambahkan langsung ke Firebase!`);
  };

  // Run full database seed / sync
  const handleRunDbSync = async (force: boolean) => {
    setSyncingDb(true);
    setSyncResult(null);
    try {
      const res = await syncAllDataToFirebase(force);
      setSyncResult(res);
    } catch (err: any) {
      setSyncResult({ success: false, message: err?.message || 'Gagal sinkronisasi data.' });
    } finally {
      setSyncingDb(false);
    }
  };

  const handleCleanAllDefaultPhotos = async () => {
    if (!confirm('Bersihkan seluruh foto bawaan internet (Unsplash) pada skuad IRGAS A, IRGAS B, dan Legend serta jajaran pengurus di database Firebase Firestore? Semua pemain akan beralih ke tampilan elegan Jersey Resmi IRGAS.')) return;
    setCleaningPhotos(true);
    try {
      const res = await cleanAllDefaultUnsplashPhotos();
      alert(res.message);
    } catch (e: any) {
      alert('Gagal membersihkan foto: ' + (e?.message || String(e)));
    } finally {
      setCleaningPhotos(false);
    }
  };

  // Save Role Permissions Checklist to Firebase
  const handleSaveRolePermissions = async () => {
    setSavingRolePermissions(true);
    try {
      await updateClubSettings({ rolePermissions });
      alert('Hak akses per role berhasil disimpan ke Firebase! Seluruh pengguna dengan role ini akan langsung otomatis mengikuti izin fitur yang diceklis.');
    } catch (err: any) {
      alert(`Gagal menyimpan hak akses: ${err?.message || 'Periksa koneksi Anda.'}`);
    } finally {
      setSavingRolePermissions(false);
    }
  };

  const handleToggleModulePerm = (
    moduleKey: keyof RolePermissionConfig,
    action: string,
    val: boolean
  ) => {
    setRolePermissions((prev) => {
      const currentRoleConf = { ...(prev[selectedConfigRole] || INITIAL_ROLE_PERMISSIONS[selectedConfigRole]) };
      const currentModule = { ...((currentRoleConf as any)[moduleKey] || {}) };
      currentModule[action] = val;
      if ((action === 'canEdit' || action === 'canDelete') && val) {
        currentModule.canView = true;
      }
      return {
        ...prev,
        [selectedConfigRole]: {
          ...currentRoleConf,
          [moduleKey]: currentModule
        }
      };
    });
  };

  const handleApplyRolePreset = (preset: 'all' | 'readonly' | 'reset') => {
    setRolePermissions((prev) => {
      if (preset === 'reset') {
        return {
          ...prev,
          [selectedConfigRole]: { ...INITIAL_ROLE_PERMISSIONS[selectedConfigRole] }
        };
      }
      const isAll = preset === 'all';
      return {
        ...prev,
        [selectedConfigRole]: {
          matches: { canView: true, canEdit: isAll, canDelete: isAll },
          players: { canView: true, canEdit: isAll, canDelete: isAll },
          attendance: { canView: true, canEdit: isAll, canDelete: isAll },
          finances: { canView: isAll, canEdit: isAll, canDelete: isAll },
          news: { canView: true, canEdit: isAll, canDelete: isAll },
          legends: { canView: true, canEdit: isAll, canDelete: isAll },
          polls: { canView: true, canEdit: isAll, canDelete: isAll },
          bannerSettings: { canEdit: isAll },
          chatUmum: { canView: true, canSend: true },
          chatIrgasA: { canView: isAll, canSend: isAll },
          chatIrgasB: { canView: isAll, canSend: isAll },
          chatManagement: { canView: isAll, canSend: isAll },
          chatModeration: { canDelete: isAll }
        }
      };
    });
  };

  const renderModuleChecklistCard = (
    moduleKey: keyof RolePermissionConfig,
    title: string,
    desc: string,
    items: { key: string; label: string }[]
  ) => {
    const roleConf = 
      (rolePermissions?.[selectedConfigRole] as any)?.[moduleKey] || 
      (INITIAL_ROLE_PERMISSIONS[selectedConfigRole] as any)?.[moduleKey] || 
      {};
    return (
      <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-2xl space-y-2.5">
        <div className="flex items-center justify-between pb-1.5 border-b border-slate-800/80">
          <div>
            <span className="font-['Teko'] text-lg font-bold text-white uppercase leading-none block">
              {title}
            </span>
            <span className="text-[10px] text-slate-400">{desc}</span>
          </div>
        </div>

        <div className="space-y-1.5">
          {items.map((it) => {
            const isChecked = Boolean(roleConf[it.key]);
            return (
              <label
                key={it.key}
                className={`flex items-center justify-between p-2 rounded-xl transition-colors cursor-pointer select-none text-xs ${
                  isChecked ? 'bg-slate-900 border border-amber-500/20' : 'bg-slate-950/60 border border-slate-800/60 hover:bg-slate-900/40'
                }`}
              >
                <span className={`font-semibold ${isChecked ? 'text-white' : 'text-slate-400'}`}>
                  {it.label}
                </span>
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={(e) => handleToggleModulePerm(moduleKey, it.key, e.target.checked)}
                  className="rounded text-amber-500 focus:ring-0 bg-slate-950 border-slate-700 w-4 h-4 cursor-pointer"
                />
              </label>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-sky-500/40 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Top Header */}
        <div className="bg-gradient-to-r from-[#071330] via-slate-900 to-[#071330] p-4 border-b border-sky-500/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/50 flex items-center justify-center text-amber-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-['Teko'] text-2xl font-bold tracking-wide text-amber-400 uppercase leading-none">
                  Admin Control Panel (Super Admin)
                </h2>
                {pendingUsers.length > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white font-black text-[10px] animate-pulse">
                    {pendingUsers.length} Menunggu ACC
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400">
                Persetujuan (ACC) pendaftaran, database Firebase (14 folder), user & password, branding dan moderasi
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex bg-slate-950/80 border-b border-slate-800 px-4 pt-2 gap-1 overflow-x-auto text-xs shrink-0">
          <button
            onClick={() => setActiveTab('users_acc')}
            className={`px-3 py-2 rounded-t-xl font-bold flex items-center gap-1.5 transition-colors relative ${
              activeTab === 'users_acc'
                ? 'bg-slate-900 text-amber-400 border-t-2 border-amber-400'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>Akun & Persetujuan (ACC)</span>
            {pendingUsers.length > 0 && (
              <span className="w-2 h-2 rounded-full bg-rose-500" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('role_access')}
            className={`px-3 py-2 rounded-t-xl font-bold flex items-center gap-1.5 transition-colors ${
              activeTab === 'role_access'
                ? 'bg-slate-900 text-amber-400 border-t-2 border-amber-400'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ShieldAlert className="w-4 h-4 text-amber-400" />
            <span>Hak Akses Role (Ceklis Fitur)</span>
          </button>

          <button
            onClick={() => setActiveTab('database_sync')}
            className={`px-3 py-2 rounded-t-xl font-bold flex items-center gap-1.5 transition-colors ${
              activeTab === 'database_sync'
                ? 'bg-slate-900 text-sky-400 border-t-2 border-sky-400'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Database className="w-4 h-4" />
            <span>Database Firebase (14 Folder)</span>
          </button>

          <button
            onClick={() => setActiveTab('branding')}
            className={`px-3 py-2 rounded-t-xl font-bold flex items-center gap-1.5 transition-colors ${
              activeTab === 'branding'
                ? 'bg-slate-900 text-sky-400 border-t-2 border-sky-400'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            <span>Logo & Identitas</span>
          </button>

          <button
            onClick={() => setActiveTab('banners')}
            className={`px-3 py-2 rounded-t-xl font-bold flex items-center gap-1.5 transition-colors ${
              activeTab === 'banners'
                ? 'bg-slate-900 text-sky-400 border-t-2 border-sky-400'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>3 Slider Banner</span>
          </button>

          <button
            onClick={() => setActiveTab('moderation')}
            className={`px-3 py-2 rounded-t-xl font-bold flex items-center gap-1.5 transition-colors ${
              activeTab === 'moderation'
                ? 'bg-slate-900 text-rose-400 border-t-2 border-rose-400'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Moderasi Live Chat</span>
          </button>

          <button
            onClick={() => setActiveTab('mobile_build')}
            className={`px-3 py-2 rounded-t-xl font-bold flex items-center gap-1.5 transition-colors ${
              activeTab === 'mobile_build'
                ? 'bg-slate-900 text-emerald-400 border-t-2 border-emerald-400'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span>Android APK & iOS</span>
          </button>

          <button
            onClick={() => setActiveTab('online_presence')}
            className={`px-3 py-2 rounded-t-xl font-bold flex items-center gap-1.5 transition-colors ${
              activeTab === 'online_presence'
                ? 'bg-slate-900 text-emerald-400 border-t-2 border-emerald-400'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span>Live Online ({onlineCount})</span>
          </button>
        </div>

        {/* Modal Body Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 text-xs text-slate-200">

          {/* TAB 1: USER ACCOUNTS & ACC APPROVALS */}
          {activeTab === 'users_acc' && (
            <div className="space-y-4">
              {/* Highlight Banner if there are pending users */}
              {pendingUsers.length > 0 && (
                <div className="p-4 bg-gradient-to-r from-rose-950/90 via-[#1a0c1e] to-amber-950/70 border-2 border-rose-500/80 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xl shadow-rose-950/40">
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-500/60 flex items-center justify-center text-rose-300 shrink-0">
                      <Clock className="w-5 h-5 animate-pulse text-rose-400" />
                    </span>
                    <div>
                      <div className="font-extrabold text-white text-sm flex items-center gap-2">
                        <span>Ada {pendingUsers.length} Pendaftaran Baru Menunggu Persetujuan (ACC)!</span>
                        <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white font-black text-[10px] animate-pulse">
                          ACTION REQUIRED
                        </span>
                      </div>
                      <p className="text-xs text-rose-200/90 mt-0.5">
                        Klik tombol di samping untuk langsung melihat dan menyetujui akun yang baru mendaftar.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setUserFilter('pending')}
                    className="px-4 py-2 bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-400 hover:to-amber-400 text-slate-950 font-black rounded-xl text-xs flex items-center gap-1.5 shadow-lg active:scale-95 transition-all shrink-0 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>Lihat & ACC Akun ({pendingUsers.length})</span>
                  </button>
                </div>
              )}

              <div className="p-3.5 bg-[#10174B]/70 border border-[#DABA6A]/30 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[#F0DC9E]">
                <div>
                  <span className="font-bold block text-sm mb-0.5 text-white">
                    Daftar Akun Pengguna & Sistem Persetujuan (ACC Admin)
                  </span>
                  <p className="text-[11px] text-slate-300">
                    Akun baru yang mendaftar harus di-ACC (disetujui) oleh Admin sebelum bisa login. Data tersimpan realtime di Firebase Firestore.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    onClick={handleRefreshUsers}
                    disabled={refreshingUsers}
                    className="px-3 py-2 bg-[#0A0F33] hover:bg-[#162060] border border-[#DABA6A]/40 text-[#F0DC9E] font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                    title="Segarkan data pendaftar langsung dari Firebase Firestore"
                  >
                    <RefreshCw className={`w-4 h-4 text-[#DABA6A] ${refreshingUsers ? 'animate-spin' : ''}`} />
                    <span>{refreshingUsers ? 'Menyegarkan...' : 'Segarkan Data ACC'}</span>
                  </button>

                  <button
                    onClick={handlePurgeAllNonAdmins}
                    disabled={purgingUsers}
                    className="px-3 py-2 bg-rose-950/80 hover:bg-rose-900 border border-rose-500/50 text-rose-200 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 shadow-md shadow-rose-950/30"
                    title="Hapus SEMUA akun kecuali Admin (chairul.tssi@gmail.com) agar dapat daftar ulang"
                  >
                    <Trash2 className={`w-4 h-4 text-rose-400 ${purgingUsers ? 'animate-bounce' : ''}`} />
                    <span>{purgingUsers ? 'Menghapus Akun...' : 'Hapus Semua Akun (Kecuali Admin)'}</span>
                  </button>

                  <button
                    onClick={() => setShowAddAccountModal(true)}
                    className="px-3.5 py-2 bg-gradient-to-r from-[#F0DC9E] to-[#DABA6A] hover:brightness-110 text-[#0A0F33] font-black rounded-xl text-xs flex items-center gap-1.5 shadow-md shrink-0 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Tambah Akun Manual</span>
                  </button>
                </div>
              </div>

              {/* Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
                <span className="text-slate-400 font-semibold mr-1">Filter:</span>
                {[
                  { id: 'all', label: `Semua Akun (${userList.length})` },
                  { id: 'pending', label: `Menunggu ACC (${pendingUsers.length})` },
                  { id: 'admin', label: 'Admin (1)' },
                  { id: 'management', label: 'Management' },
                  { id: 'player', label: 'Pemain' },
                  { id: 'member', label: 'Member' }
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setUserFilter(f.id as any)}
                    className={`px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 ${
                      userFilter === f.id
                        ? f.id === 'pending'
                          ? 'bg-rose-500 text-white shadow-md'
                          : 'bg-amber-500 text-slate-950 shadow-md'
                        : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Accounts Table */}
              <div className="overflow-x-auto bg-slate-950/70 border border-slate-800 rounded-2xl">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 text-[11px] bg-slate-950">
                      <th className="py-3 px-3">Nama & Kontak</th>
                      <th className="py-3 px-3">Email & Password</th>
                      <th className="py-3 px-3">Status & Role</th>
                      <th className="py-3 px-3">Tim / Posisi</th>
                      <th className="py-3 px-3 text-right">Aksi Admin</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {filteredUsers.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-6 text-center text-slate-500 text-xs">
                          Tidak ada akun dalam kategori ini.
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map((u) => (
                        <tr key={u.uid} className="hover:bg-slate-900/40">
                          <td className="py-2.5 px-3">
                            <div className="flex items-center gap-2.5">
                              <img
                                src={u.photoUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'}
                                alt={u.displayName}
                                className="w-8 h-8 rounded-full object-cover border border-sky-400/40 shrink-0"
                              />
                              <div>
                                <span className="font-bold text-white block text-xs">{u.displayName}</span>
                                <span className="text-[10px] text-slate-400 flex items-center gap-1">
                                  <Phone className="w-3 h-3 text-emerald-400" /> {u.phone || '-'}
                                </span>
                              </div>
                            </div>
                          </td>

                          <td className="py-2.5 px-3">
                            <div className="space-y-0.5">
                              <div className="text-[11px] text-sky-300 font-mono flex items-center gap-1">
                                <Mail className="w-3 h-3 text-slate-500" /> {u.email}
                              </div>
                              <div className="text-[11px] text-slate-400 font-mono flex items-center gap-1 font-bold">
                                <Lock className="w-3 h-3 text-slate-500" /> ••••••••
                              </div>
                            </div>
                          </td>

                          <td className="py-2.5 px-3">
                            <div className="flex flex-col items-start gap-1">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                                u.status === 'pending'
                                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/50'
                                  : u.status === 'rejected'
                                  ? 'bg-red-950 text-red-400'
                                  : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                              }`}>
                                {u.status === 'pending' ? '⏳ Menunggu ACC' : u.status === 'rejected' ? '❌ Ditolak' : '✅ Disetujui'}
                              </span>

                              <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                                u.role === 'admin'
                                  ? 'bg-amber-500 text-slate-950'
                                  : u.role === 'management'
                                  ? 'bg-sky-500/20 text-sky-300'
                                  : u.role === 'player'
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : 'bg-slate-800 text-slate-400'
                              }`}>
                                Role: {u.role}
                              </span>
                            </div>
                          </td>

                          <td className="py-2.5 px-3 text-[11px] text-slate-300">
                            <div>
                              {u.team === 'irgas_a' ? 'IRGAS FC A' : u.team === 'irgas_b' ? 'IRGAS FC B' : u.team || '-'}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {u.position ? `Pos: ${u.position} #${u.jerseyNumber || ''}` : u.managementPosition || u.requestedRole || ''}
                            </div>
                          </td>

                          <td className="py-2.5 px-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {u.status === 'pending' && (
                                <>
                                  <button
                                    onClick={() => handleDirectApprove(u)}
                                    title="Setujui (ACC)"
                                    className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] flex items-center gap-1 shadow-sm"
                                  >
                                    <Check className="w-3 h-3" />
                                    <span>ACC</span>
                                  </button>
                                  <button
                                    onClick={() => handleDirectReject(u)}
                                    title="Tolak Pendaftaran"
                                    className="px-2 py-1 rounded-lg bg-rose-900/60 hover:bg-rose-700 text-rose-300 hover:text-white font-bold text-[10px] flex items-center gap-1"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </>
                              )}

                              <button
                                onClick={() => handleOpenUserPermission(u)}
                                title="Edit Role, Password & Izin"
                                className="px-2 py-1 rounded-lg bg-sky-950 border border-sky-500/40 text-sky-300 hover:text-white font-bold text-[10px] flex items-center gap-1"
                              >
                                <Key className="w-3 h-3" />
                                <span>Edit</span>
                              </button>

                              {u.role !== 'admin' && (
                                <button
                                  onClick={() => handleDeleteUser(u)}
                                  title="Hapus Akun Permanen"
                                  className="p-1 rounded-lg bg-slate-900 hover:bg-rose-900/70 text-slate-400 hover:text-rose-300 border border-slate-800"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Sub-Modal: Edit User Role, Password & Permissions */}
              {selectedUser && (
                <div className="p-4 bg-slate-950 border border-amber-500/50 rounded-2xl space-y-3 mt-4 animate-in fade-in">
                  <div className="flex items-center justify-between">
                    <h4 className="font-['Teko'] text-xl font-bold text-amber-400 uppercase">
                      Konfigurasi Akun & Hak Akses: {selectedUser.displayName}
                    </h4>
                    <button onClick={() => setSelectedUser(null)} className="text-slate-400 hover:text-white">✕</button>
                  </div>

                  {/* Photo preview & upload per Request 1 & 2 */}
                  <div className="flex items-center gap-3 p-3 bg-slate-900/60 rounded-xl border border-slate-800">
                    <div className="relative w-14 h-14 rounded-full overflow-hidden border-2 border-amber-400 bg-slate-950 shrink-0">
                      <img
                        src={editPhotoUrl || selectedUser.photoUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'}
                        alt="Avatar"
                        className="w-full h-full object-cover"
                      />
                      {uploadingUserPhoto && (
                        <div className="absolute inset-0 bg-black/70 flex items-center justify-center text-[9px] text-amber-400 font-bold">
                          ...
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-[11px] font-bold text-slate-300 block mb-1">Ganti Foto Profil Akun Ini:</span>
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs cursor-pointer shadow transition-all">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{uploadingUserPhoto ? 'Memproses...' : 'Upload Foto Baru'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleUserPhotoUpload}
                          disabled={uploadingUserPhoto}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-slate-400 block mb-1 font-semibold text-[11px]">Nama Lengkap:</label>
                      <input
                        type="text"
                        value={editDisplayName}
                        onChange={(e) => setEditDisplayName(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs font-bold"
                      />
                    </div>

                    <div>
                      <label className="text-slate-400 block mb-1 font-semibold text-[11px]">Email Akun:</label>
                      <input
                        type="email"
                        value={editEmail}
                        onChange={(e) => setEditEmail(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs"
                      />
                    </div>

                    <div>
                      <label className="text-slate-400 block mb-1 font-semibold text-[11px]">Nomor WhatsApp / HP:</label>
                      <input
                        type="tel"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-slate-400 block mb-1 font-semibold text-[11px]">Tentukan Role:</label>
                      <select
                        value={selectedRole}
                        onChange={(e) => setSelectedRole(e.target.value as UserRole)}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs"
                      >
                        {selectedUser?.email?.toLowerCase() === 'chairul.tssi@gmail.com' ? (
                          <option value="admin">Admin Utama IRGAS FC (Akses Penuh)</option>
                        ) : (
                          <>
                            <option value="management">Management (Akses Sesuai Izin)</option>
                            <option value="player">Pemain (Lihat + Absensi + Chat)</option>
                            <option value="member">Member (Lihat Saja)</option>
                          </>
                        )}
                      </select>
                    </div>

                    <div>
                      <label className="text-slate-400 block mb-1 font-semibold text-[11px]">Tim / Divisi:</label>
                      <select
                        value={selectedTeam}
                        onChange={(e) => setSelectedTeam(e.target.value as any)}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs"
                      >
                        <option value="irgas_a">IRGAS FC A</option>
                        <option value="irgas_b">IRGAS FC B</option>
                        <option value="management">Management</option>
                        <option value="member">Member Resmi</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-slate-400 block mb-1 font-semibold text-[11px]">Ubah Password User:</label>
                      <input
                        type="text"
                        value={editPassword}
                        onChange={(e) => setEditPassword(e.target.value)}
                        placeholder="Ketik password baru"
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs font-mono text-amber-300"
                      />
                    </div>

                    {/* Role & Module Access Checkboxes per Request 3 */}
                    <div className="space-y-2 sm:col-span-3 bg-slate-900/90 p-3.5 rounded-xl border border-sky-500/30">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
                        <div>
                          <span className="text-amber-400 font-bold block text-xs flex items-center gap-1.5">
                            <ShieldAlert className="w-3.5 h-3.5" />
                            Hak Akses Modul (Ceklis Akses yang Diizinkan):
                          </span>
                          <span className="text-[10px] text-slate-400">
                            Centang (ceklis) modul yang boleh dilihat atau dikelola oleh akun {selectedUser.displayName}.
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px]">
                          <button
                            type="button"
                            onClick={() => {
                              const allFull: UserPermissions = {};
                              ['matches', 'players', 'attendance', 'finances', 'news', 'legends', 'polls', 'chat'].forEach((k) => {
                                (allFull as any)[k] = { canView: true, canEdit: true };
                              });
                              setUserPermissions(allFull);
                            }}
                            className="px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 font-bold hover:bg-emerald-900"
                          >
                            ✓ Ceklis Semua
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const viewOnly: UserPermissions = {};
                              ['matches', 'players', 'attendance', 'finances', 'news', 'legends', 'polls', 'chat'].forEach((k) => {
                                (viewOnly as any)[k] = { canView: true, canEdit: false };
                              });
                              setUserPermissions(viewOnly);
                            }}
                            className="px-2 py-0.5 rounded bg-sky-950/80 border border-sky-500/40 text-sky-300 font-bold hover:bg-sky-900"
                          >
                            👁️ Hanya Lihat
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setUserPermissions({});
                            }}
                            className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 font-bold hover:bg-slate-700"
                          >
                            ✕ Kosongkan
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 pt-1">
                        {[
                          { key: 'matches', label: 'Jadwal Pertandingan', desc: 'Jadwal & Skor' },
                          { key: 'players', label: 'Skuad & Pemain', desc: 'Daftar & Kapten' },
                          { key: 'attendance', label: 'Absensi / Presensi', desc: 'Rekap Kehadiran' },
                          { key: 'finances', label: 'Keuangan / Kas', desc: 'Laporan Kas' },
                          { key: 'news', label: 'Berita Klub', desc: 'Artikel & Info' },
                          { key: 'legends', label: 'Galeri Legenda', desc: 'In Memoriam' },
                          { key: 'polls', label: 'Polling MOTM', desc: 'Voting Pemain' },
                          { key: 'chat', label: 'Live Chat', desc: 'Chat Room' }
                        ].map((mod) => {
                          const perm = (userPermissions as any)[mod.key] || { canView: true, canEdit: false };
                          return (
                            <div key={mod.key} className="p-2 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1.5">
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-[11px] text-white truncate">{mod.label}</span>
                              </div>
                              <div className="flex items-center gap-3 text-[10px]">
                                <label className="flex items-center gap-1 cursor-pointer select-none text-slate-300 hover:text-white">
                                  <input
                                    type="checkbox"
                                    checked={Boolean(perm.canView ?? true)}
                                    onChange={(e) => {
                                      setUserPermissions({
                                        ...userPermissions,
                                        [mod.key]: {
                                          ...perm,
                                          canView: e.target.checked
                                        }
                                      });
                                    }}
                                    className="rounded text-sky-500 focus:ring-0 bg-slate-900 border-slate-700 w-3.5 h-3.5"
                                  />
                                  <span>Lihat</span>
                                </label>
                                <label className="flex items-center gap-1 cursor-pointer select-none text-amber-300 hover:text-amber-200 font-semibold">
                                  <input
                                    type="checkbox"
                                    checked={Boolean(perm.canEdit)}
                                    onChange={(e) => {
                                      setUserPermissions({
                                        ...userPermissions,
                                        [mod.key]: {
                                          canView: e.target.checked ? true : perm.canView,
                                          canEdit: e.target.checked
                                        }
                                      });
                                    }}
                                    className="rounded text-amber-500 focus:ring-0 bg-slate-900 border-slate-700 w-3.5 h-3.5"
                                  />
                                  <span>Edit / Kelola</span>
                                </label>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      onClick={() => setSelectedUser(null)}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
                    >
                      Batal
                    </button>
                    <button
                      onClick={handleSaveUserPermission}
                      className="px-4 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold hover:bg-amber-400"
                    >
                      Simpan Perubahan ke Firebase
                    </button>
                  </div>
                </div>
              )}

              {/* Sub-Modal: Add New Account Manual */}
              {showAddAccountModal && (
                <div className="p-4 bg-slate-950 border border-emerald-500/50 rounded-2xl space-y-3 mt-4 animate-in fade-in">
                  <div className="flex items-center justify-between">
                    <h4 className="font-['Teko'] text-xl font-bold text-emerald-400 uppercase">
                      Tambah Akun Baru (Langsung Disetujui / Approved)
                    </h4>
                    <button onClick={() => setShowAddAccountModal(false)} className="text-slate-400 hover:text-white">✕</button>
                  </div>

                  <form onSubmit={handleCreateNewAccount} className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-slate-400 block mb-1 text-[11px] font-semibold">Nama Lengkap *:</label>
                        <input
                          type="text"
                          required
                          value={newAccName}
                          onChange={(e) => setNewAccName(e.target.value)}
                          placeholder="contoh: Hendra Setiawan"
                          className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-slate-400 block mb-1 text-[11px] font-semibold">Email *:</label>
                        <input
                          type="email"
                          required
                          value={newAccEmail}
                          onChange={(e) => setNewAccEmail(e.target.value)}
                          placeholder="hendra@irgasfc.com"
                          className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-slate-400 block mb-1 text-[11px] font-semibold">Password *:</label>
                        <input
                          type="text"
                          required
                          value={newAccPassword}
                          onChange={(e) => setNewAccPassword(e.target.value)}
                          placeholder="password123"
                          className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs font-mono text-amber-300"
                        />
                      </div>
                      <div>
                        <label className="text-slate-400 block mb-1 text-[11px] font-semibold">No. HP / WA:</label>
                        <input
                          type="tel"
                          value={newAccPhone}
                          onChange={(e) => setNewAccPhone(e.target.value)}
                          placeholder="0812-xxxx-xxxx"
                          className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-slate-400 block mb-1 text-[11px] font-semibold">Peran (Role):</label>
                        <select
                          value={newAccRole}
                          onChange={(e) => setNewAccRole(e.target.value as UserRole)}
                          className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs"
                        >
                          <option value="management">Management</option>
                          <option value="player">Pemain</option>
                          <option value="member">Member</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-slate-400 block mb-1 text-[11px] font-semibold">Tim:</label>
                        <select
                          value={newAccTeam}
                          onChange={(e) => setNewAccTeam(e.target.value as any)}
                          className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs"
                        >
                          <option value="irgas_a">IRGAS FC A</option>
                          <option value="irgas_b">IRGAS FC B</option>
                          <option value="management">Management</option>
                          <option value="member">Member</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowAddAccountModal(false)}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-bold hover:bg-emerald-400 flex items-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Simpan Akun ke Firebase</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* TAB: ROLE ACCESS & PERMISSIONS CHECKLIST per Request 3 */}
          {activeTab === 'role_access' && (
            <div className="space-y-4 animate-in fade-in">
              {/* Header Box */}
              <div className="p-4 bg-gradient-to-r from-amber-500/15 via-slate-900 to-amber-500/10 border border-amber-500/40 rounded-2xl space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-['Teko'] text-xl font-bold text-amber-400 uppercase leading-none">
                        Konfigurasi Hak Akses Role (Ceklis Izin Fitur)
                      </h3>
                      <p className="text-[11px] text-slate-300">
                        Pilih role akun, lalu centang (ceklis) fitur apa saja yang diizinkan dan hilangkan centang yang tidak perlu.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleSaveRolePermissions}
                    disabled={savingRolePermissions}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 text-slate-950 font-black text-xs shadow-lg active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Save className="w-4 h-4 text-slate-950" />
                    <span>{savingRolePermissions ? 'Menyimpan...' : 'Simpan Hak Akses ke Firebase'}</span>
                  </button>
                </div>
              </div>

              {/* Role Switcher Pills */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { role: 'admin' as UserRole, label: 'Administrator', badge: 'Super Admin' },
                  { role: 'management' as UserRole, label: 'Management', badge: 'Pengurus Klub' },
                  { role: 'player' as UserRole, label: 'Pemain (Squad)', badge: 'IRGAS A & B' },
                  { role: 'member' as UserRole, label: 'Member / Umum', badge: 'Suporter & Anggota' }
                ].map((item) => {
                  const isCurrent = selectedConfigRole === item.role;
                  return (
                    <button
                      key={item.role}
                      type="button"
                      onClick={() => setSelectedConfigRole(item.role)}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                        isCurrent
                          ? 'bg-slate-900 border-amber-400 ring-2 ring-amber-400/40 shadow-lg'
                          : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${isCurrent ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-400'}`}>
                          {item.badge}
                        </span>
                        {isCurrent && <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />}
                      </div>
                      <div className="font-['Teko'] text-xl font-bold uppercase text-white leading-none">
                        Role: {item.label}
                      </div>
                      <span className="text-[10px] text-slate-400 block mt-0.5">
                        {userList.filter((u) => u && u.role === item.role).length} Akun Terdaftar
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Preset Quick Actions */}
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs">
                <span className="text-slate-400 text-[11px] font-semibold">
                  Aksi Cepat untuk Role <span className="text-amber-400 font-bold uppercase">{selectedConfigRole}</span>:
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleApplyRolePreset('all')}
                    className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30 text-[11px] font-bold"
                  >
                    ✓ Centang Semua
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyRolePreset('readonly')}
                    className="px-2.5 py-1 rounded-lg bg-sky-500/20 text-sky-300 border border-sky-500/40 hover:bg-sky-500/30 text-[11px] font-bold"
                  >
                    👁️ Hanya Lihat
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyRolePreset('reset')}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 hover:text-white text-[11px] font-bold"
                  >
                    🔄 Reset Standar
                  </button>
                </div>
              </div>

              {/* Permissions Checklist Matrix */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* 1. Jadwal Pertandingan */}
                {renderModuleChecklistCard('matches', 'Jadwal & Pertandingan', 'Kalender Laga & Peta Google Maps', [
                  { key: 'canView', label: 'Bisa Lihat Jadwal & Lokasi Maps' },
                  { key: 'canEdit', label: 'Bisa Tambah & Edit Jadwal / Skor' },
                  { key: 'canDelete', label: 'Bisa Hapus Jadwal Pertandingan' }
                ])}

                {/* 2. Skuad & Pemain */}
                {renderModuleChecklistCard('players', 'Skuad & Data Pemain', 'Daftar Pemain IRGAS A & B, Foto & Nomor Punggung', [
                  { key: 'canView', label: 'Bisa Lihat Skuad Pemain' },
                  { key: 'canEdit', label: 'Bisa Tambah & Edit Pemain / Ganti Foto' },
                  { key: 'canDelete', label: 'Bisa Hapus Data Pemain' }
                ])}

                {/* 3. Absensi / Presensi */}
                {renderModuleChecklistCard('attendance', 'Absensi & Presensi Kehadiran', 'Rekap Hadir, Izin, Sakit, Alpa Pemain', [
                  { key: 'canView', label: 'Bisa Lihat Rekap Presensi' },
                  { key: 'canEdit', label: 'Bisa Buat Sesi & Isi Kehadiran' },
                  { key: 'canDelete', label: 'Bisa Hapus Sesi Absensi' }
                ])}

                {/* 4. Keuangan / Kas */}
                {renderModuleChecklistCard('finances', 'Laporan Keuangan & Kas Tim', 'Catatan Kas Masuk, Keluar, dan Saldo Akhir', [
                  { key: 'canView', label: 'Bisa Lihat Laporan Kas Klub' },
                  { key: 'canEdit', label: 'Bisa Catat Kas Masuk & Keluar' },
                  { key: 'canDelete', label: 'Bisa Hapus Catatan Keuangan' }
                ])}

                {/* 5. Berita Klub */}
                {renderModuleChecklistCard('news', 'Berita & Pengumuman Klub', 'Artikel, Informasi Pertandingan & Dokumentasi', [
                  { key: 'canView', label: 'Bisa Membaca Berita Klub' },
                  { key: 'canEdit', label: 'Bisa Tulis & Edit Berita Baru' },
                  { key: 'canDelete', label: 'Bisa Hapus Artikel Berita' }
                ])}

                {/* 6. Galeri Legenda (In Memoriam) */}
                {renderModuleChecklistCard('legends', 'Galeri Legenda (In Memoriam)', 'Tokoh Pendiri & Pemain Yang Telah Wafat', [
                  { key: 'canView', label: 'Bisa Lihat Galeri In Memoriam' },
                  { key: 'canEdit', label: 'Bisa Tambah & Edit Data Legenda' },
                  { key: 'canDelete', label: 'Bisa Hapus Data Legenda' }
                ])}

                {/* 7. Polling MOTM */}
                {renderModuleChecklistCard('polls', 'Polling Pemain Terbaik (MOTM)', 'Voting Man of The Match & Suara Klub', [
                  { key: 'canView', label: 'Bisa Ikut Memberi Suara (Vote)' },
                  { key: 'canEdit', label: 'Bisa Buat & Mengatur Polling' },
                  { key: 'canDelete', label: 'Bisa Hapus Polling' }
                ])}

                {/* 8. Banner & Pengaturan */}
                <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between pb-1.5 border-b border-slate-800/80">
                    <div>
                      <span className="font-['Teko'] text-lg font-bold text-amber-300 uppercase leading-none block">
                        Banner & Identitas Tim
                      </span>
                      <span className="text-[10px] text-slate-400">Pengaturan slider foto dan identitas</span>
                    </div>
                  </div>
                  <label className="flex items-center gap-2 p-2 rounded-xl bg-slate-900/60 hover:bg-slate-900 cursor-pointer select-none text-xs">
                    <input
                      type="checkbox"
                      checked={Boolean((rolePermissions?.[selectedConfigRole] as any)?.bannerSettings?.canEdit)}
                      onChange={(e) => handleToggleModulePerm('bannerSettings', 'canEdit', e.target.checked)}
                      className="rounded text-amber-500 focus:ring-0 bg-slate-950 border-slate-700 w-4 h-4 cursor-pointer"
                    />
                    <span className="text-slate-200 font-semibold">Bisa Ganti Foto Banner Tim & Kelola Identitas</span>
                  </label>
                </div>
              </div>

              {/* 9. Live Chat Room Access Matrix */}
              <div className="p-4 bg-slate-950/90 border border-sky-500/30 rounded-2xl space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-sky-400" />
                    <div>
                      <span className="font-['Teko'] text-xl font-bold text-white uppercase leading-none block">
                        Izin Akses Live Chat Rooms (per Request 4)
                      </span>
                      <span className="text-[10px] text-slate-400">
                        Atur ruang obrolan mana yang boleh diakses oleh Role {selectedConfigRole}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {/* Chat Umum */}
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white flex items-center gap-1.5">
                        <span>⚽</span> Chat Room Umum
                      </span>
                      <span className="text-[9px] text-emerald-400 font-bold px-1.5 py-0.5 rounded bg-emerald-500/20">Semua Anggota</span>
                    </div>
                    <div className="flex gap-4 text-[11px]">
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean((rolePermissions?.[selectedConfigRole] as any)?.chatUmum?.canView ?? true)}
                          onChange={(e) => handleToggleModulePerm('chatUmum', 'canView', e.target.checked)}
                          className="rounded text-sky-500 bg-slate-950 border-slate-700 w-3.5 h-3.5"
                        />
                        <span className="text-slate-300">Bisa Buka</span>
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean((rolePermissions?.[selectedConfigRole] as any)?.chatUmum?.canSend ?? true)}
                          onChange={(e) => handleToggleModulePerm('chatUmum', 'canSend', e.target.checked)}
                          className="rounded text-amber-500 bg-slate-950 border-slate-700 w-3.5 h-3.5"
                        />
                        <span className="text-amber-300 font-semibold">Bisa Kirim Chat</span>
                      </label>
                    </div>
                  </div>

                  {/* Chat IRGAS A */}
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white flex items-center gap-1.5">
                        <span>🥇</span> Chat Room IRGAS A
                      </span>
                      <span className="text-[9px] text-sky-400 font-bold px-1.5 py-0.5 rounded bg-sky-500/20">IRGAS A & Pengurus</span>
                    </div>
                    <div className="flex gap-4 text-[11px]">
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean((rolePermissions?.[selectedConfigRole] as any)?.chatIrgasA?.canView)}
                          onChange={(e) => handleToggleModulePerm('chatIrgasA', 'canView', e.target.checked)}
                          className="rounded text-sky-500 bg-slate-950 border-slate-700 w-3.5 h-3.5"
                        />
                        <span className="text-slate-300">Bisa Buka</span>
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean((rolePermissions?.[selectedConfigRole] as any)?.chatIrgasA?.canSend)}
                          onChange={(e) => handleToggleModulePerm('chatIrgasA', 'canSend', e.target.checked)}
                          className="rounded text-amber-500 bg-slate-950 border-slate-700 w-3.5 h-3.5"
                        />
                        <span className="text-amber-300 font-semibold">Bisa Kirim Chat</span>
                      </label>
                    </div>
                  </div>

                  {/* Chat IRGAS B */}
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white flex items-center gap-1.5">
                        <span>🥈</span> Chat Room IRGAS B
                      </span>
                      <span className="text-[9px] text-sky-400 font-bold px-1.5 py-0.5 rounded bg-sky-500/20">IRGAS B & Pengurus</span>
                    </div>
                    <div className="flex gap-4 text-[11px]">
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean((rolePermissions?.[selectedConfigRole] as any)?.chatIrgasB?.canView)}
                          onChange={(e) => handleToggleModulePerm('chatIrgasB', 'canView', e.target.checked)}
                          className="rounded text-sky-500 bg-slate-950 border-slate-700 w-3.5 h-3.5"
                        />
                        <span className="text-slate-300">Bisa Buka</span>
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean((rolePermissions?.[selectedConfigRole] as any)?.chatIrgasB?.canSend)}
                          onChange={(e) => handleToggleModulePerm('chatIrgasB', 'canSend', e.target.checked)}
                          className="rounded text-amber-500 bg-slate-950 border-slate-700 w-3.5 h-3.5"
                        />
                        <span className="text-amber-300 font-semibold">Bisa Kirim Chat</span>
                      </label>
                    </div>
                  </div>

                  {/* Chat Management */}
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white flex items-center gap-1.5">
                        <span>👔</span> Chat Room Management
                      </span>
                      <span className="text-[9px] text-amber-400 font-bold px-1.5 py-0.5 rounded bg-amber-500/20">Khusus Pengurus</span>
                    </div>
                    <div className="flex gap-4 text-[11px]">
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean((rolePermissions?.[selectedConfigRole] as any)?.chatManagement?.canView)}
                          onChange={(e) => handleToggleModulePerm('chatManagement', 'canView', e.target.checked)}
                          className="rounded text-sky-500 bg-slate-950 border-slate-700 w-3.5 h-3.5"
                        />
                        <span className="text-slate-300">Bisa Buka</span>
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean((rolePermissions?.[selectedConfigRole] as any)?.chatManagement?.canSend)}
                          onChange={(e) => handleToggleModulePerm('chatManagement', 'canSend', e.target.checked)}
                          className="rounded text-amber-500 bg-slate-950 border-slate-700 w-3.5 h-3.5"
                        />
                        <span className="text-amber-300 font-semibold">Bisa Kirim Chat</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Sticky Save Bar */}
              <div className="flex items-center justify-between p-3.5 bg-slate-950 rounded-2xl border border-amber-500/40">
                <span className="text-xs text-slate-300">
                  Perubahan hak akses role disimpan langsung ke dokumen <code className="text-amber-300 font-mono text-[11px]">settings/general</code> di Firebase Firestore.
                </span>
                <button
                  type="button"
                  onClick={handleSaveRolePermissions}
                  disabled={savingRolePermissions}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 text-slate-950 font-black text-xs shadow-lg active:scale-95 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-4 h-4 text-slate-950" />
                  <span>{savingRolePermissions ? 'Menyimpan ke Firebase...' : 'Simpan Hak Akses ke Firebase'}</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: DATABASE FIREBASE SYNC & 14 COLLECTIONS */}
          {activeTab === 'database_sync' && (
            <div className="space-y-4">
              <div className="p-4 bg-sky-500/10 border border-sky-500/30 rounded-2xl space-y-2 text-sky-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Database className="w-5 h-5 text-sky-400" />
                    <span className="font-bold text-sm text-white">Status Database Firebase Firestore</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold text-[10px] border border-emerald-500/40 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                    Realtime Connected
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Database Firestore ID: <code className="text-amber-300 font-mono">ai-studio-cf9961d0-7890-43f8-b095-448a8709750b</code>.
                  Semua data tersusun rapi dalam folder koleksi yang saling tersinkronisasi secara realtime.
                </p>
              </div>

              {/* Action buttons */}
              <div className="flex flex-col sm:flex-row flex-wrap items-center gap-3">
                <button
                  onClick={() => handleRunDbSync(false)}
                  disabled={syncingDb}
                  className="w-full sm:w-auto px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 text-white font-bold text-xs shadow-lg flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                  title="Simpan semua data aktif termasuk foto & profil yang sudah diupdate ke database Firebase"
                >
                  <RefreshCw className={`w-4 h-4 ${syncingDb ? 'animate-spin' : ''}`} />
                  <span>{syncingDb ? 'Menyinkronkan ke Firebase...' : '☁️ Simpan & Amankan Semua Data Saat Ini ke Firestore'}</span>
                </button>

                <button
                  onClick={() => {
                    if (window.confirm('PERINGATAN: Apakah Anda yakin ingin me-reset semua data ke contoh awal? Semua foto dan data yang Anda update akan dikembalikan ke bawaan pabrik!')) {
                      handleRunDbSync(true);
                    }
                  }}
                  disabled={syncingDb}
                  className="w-full sm:w-auto px-3.5 py-3 rounded-xl bg-rose-950/70 hover:bg-rose-900/80 border border-rose-500/40 text-rose-300 font-semibold text-xs flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  title="Kembalikan semua data ke template awal pabrik"
                >
                  <span>⚠️ Reset ke Bawaan Pabrik</span>
                </button>

                <button
                  type="button"
                  onClick={handleCleanAllDefaultPhotos}
                  disabled={cleaningPhotos}
                  className="w-full sm:w-auto px-4 py-3 rounded-xl bg-rose-950/80 hover:bg-rose-900 border border-rose-500/50 text-rose-200 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow disabled:opacity-50"
                  title="Hapus semua foto bawaan internet (Unsplash) pada Skuad A, B, Legend & Manajemen di Firestore"
                >
                  <Trash2 className="w-4 h-4 text-rose-400" />
                  <span>{cleaningPhotos ? 'Membersihkan Foto...' : 'Hapus Semua Foto Bawaan Internet (Unsplash)'}</span>
                </button>

                <a
                  href="https://console.firebase.google.com/project/gen-lang-client-0709285536/firestore/databases/ai-studio-cf9961d0-7890-43f8-b095-448a8709750b/data"
                  target="_blank"
                  rel="noreferrer"
                  className="w-full sm:w-auto px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 hover:border-sky-400 text-slate-300 hover:text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                >
                  <ExternalLink className="w-4 h-4 text-sky-400" />
                  <span>Buka Firebase Console Database</span>
                </a>
              </div>

              {syncResult && (
                <div className={`p-3 rounded-xl text-xs flex items-center gap-2 border ${
                  syncResult.success ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300' : 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                }`}>
                  {syncResult.success ? <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> : <X className="w-4 h-4 text-rose-400 shrink-0" />}
                  <span>{syncResult.message}</span>
                </div>
              )}

              {/* Structure of 14 Collections in Firestore */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-300 block">
                  Struktur 14 Folder Koleksi Database Firestore yang Aktif:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {[
                    { folder: 'users', desc: 'Master semua akun user (Email, Password, Role, ACC Status)', count: userList.length },
                    { folder: 'admin_users', desc: 'Folder khusus akun Admin & Super Admin', count: userList.filter(u => u && u.role === 'admin').length },
                    { folder: 'management_users', desc: 'Folder khusus akun pengurus Management', count: userList.filter(u => u && u.role === 'management').length },
                    { folder: 'player_users', desc: 'Folder khusus akun pemain IRGAS FC A & B', count: userList.filter(u => u && u.role === 'player').length },
                    { folder: 'member_users', desc: 'Folder khusus akun suporter & member', count: userList.filter(u => u && u.role === 'member').length },
                    { folder: 'settings', desc: 'Identitas klub, slogan, homebase, logo URL', count: 1 },
                    { folder: 'matches', desc: 'Jadwal pertandingan akbar (4 laga/jadwal) & skor', count: (matches || []).length },
                    { folder: 'players', desc: 'Profil detail pemain skuad IRGAS A & IRGAS B', count: (players || []).length },
                    { folder: 'management', desc: 'Struktur kepengurusan (Ketua, Bendahara, Pelatih, dll)', count: (management || []).length },
                    { folder: 'attendance', desc: 'Sesi kehadiran absensi realtime & riwayat', count: 1 },
                    { folder: 'polls', desc: 'Polling pemain terbaik (Man of the Match) oleh manajemen', count: 1 },
                    { folder: 'finances', desc: 'Laporan kas pemasukan, pengeluaran & saldo', count: (finances || []).length },
                    { folder: 'news', desc: 'Berita resmi, pengumuman & artikel klub', count: 3 },
                    { folder: 'legends', desc: 'Galeri foto & sejarah para legenda IRGAS FC', count: 4 },
                    { folder: 'chat_messages', desc: 'Pesan obrolan realtime live chat room', count: 'Realtime' }
                  ].map((c) => (
                    <div key={c.folder} className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between">
                      <div>
                        <div className="font-mono text-sky-400 font-bold flex items-center gap-1.5">
                          <span>📁</span> /{c.folder}
                        </div>
                        <div className="text-[10px] text-slate-400">{c.desc}</div>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-amber-300 font-mono text-[10px]">
                        {c.count} items
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: BRANDING & LOGO */}
          {activeTab === 'branding' && (
            <div className="space-y-4">
              <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-center gap-5">
                <div className="relative w-28 h-28 rounded-2xl bg-slate-900 border-2 border-sky-400/50 p-2 overflow-hidden shrink-0 shadow-lg group">
                  <img src={logoPreview} alt="Logo IRGAS" className="w-full h-full object-contain" />
                  {uploadingLogo && (
                    <div className="absolute inset-0 bg-black/70 flex items-center justify-center text-[10px] text-sky-400 font-bold">
                      Mengupload...
                    </div>
                  )}
                </div>

                <div className="flex-1 space-y-2 text-center sm:text-left">
                  <h3 className="font-['Teko'] text-xl font-bold text-white uppercase">
                    Logo Resmi IRGAS FC (Firebase Storage)
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Logo ini akan otomatis tampil di Splash Screenboard, Header Navbar, dan seluruh komponen aplikasi.
                  </p>
                  <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-gradient-to-r from-sky-600 to-blue-700 hover:from-sky-500 text-white font-bold cursor-pointer shadow-md">
                    <Upload className="w-4 h-4" />
                    <span>Upload Logo Baru dari HP / Komputer</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleLogoUpload}
                      disabled={uploadingLogo}
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                <div>
                  <label className="text-slate-400 font-semibold block mb-1">Nama Klub:</label>
                  <input
                    type="text"
                    value={clubName}
                    onChange={(e) => setClubName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 font-semibold block mb-1">Sub Judul / Slogan:</label>
                  <input
                    type="text"
                    value={subTitle}
                    onChange={(e) => setSubTitle(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-slate-400 font-semibold block mb-1">Homebase & Lapangan:</label>
                  <input
                    type="text"
                    value={homeBase}
                    onChange={(e) => setHomeBase(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  />
                </div>
              </div>

              {/* Bagian Judul Legend In Memory (Halaman Home) */}
              <div className="bg-slate-950/60 p-4 rounded-2xl border border-amber-500/40 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="p-1 rounded-lg bg-amber-500/20 text-amber-400">
                    <Sparkles className="w-4 h-4" />
                  </span>
                  <div>
                    <h4 className="font-['Teko'] text-lg font-bold text-amber-300 uppercase leading-none">
                      Judul & Keterangan Bagian Legend In Memory (Halaman Home)
                    </h4>
                    <p className="text-[10px] text-slate-400">
                      Ubah nama judul dan kalimat penghormatan bagi tokoh yang telah berpulang
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-400 text-xs font-semibold block mb-1">Teks Badge Label Atas:</label>
                    <input
                      type="text"
                      value={legendSectionBadge}
                      onChange={(e) => setLegendSectionBadge(e.target.value)}
                      placeholder="Contoh: In Memoriam • Abadi di Hati"
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 text-xs font-semibold block mb-1">Judul Utama Bagian:</label>
                    <input
                      type="text"
                      value={legendSectionTitle}
                      onChange={(e) => setLegendSectionTitle(e.target.value)}
                      placeholder="Contoh: Legend In Memory (In Memoriam)"
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white font-bold"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-slate-400 text-xs font-semibold block mb-1">Keterangan / Deskripsi Subtitle:</label>
                    <textarea
                      rows={2}
                      value={legendSectionSubtitle}
                      onChange={(e) => setLegendSectionSubtitle(e.target.value)}
                      placeholder="Tuliskan kalimat penghormatan dan doa..."
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={handleSaveSettings}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 text-slate-950 font-black shadow-lg"
                >
                  <Save className="w-4 h-4" />
                  <span>Simpan Perubahan ke Firebase</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: 3 SLIDER BANNERS */}
          {activeTab === 'banners' && (
            <div className="space-y-4">
              <div className="p-3 bg-sky-500/10 border border-sky-500/30 rounded-xl text-sky-200">
                Kelola 3 slider foto tim di halaman Home. Anda dapat mengganti foto langsung dari HP/komputer dan mengubah teks pengumuman.
              </div>

              <div className="space-y-3">
                {banners.map((b, idx) => (
                  <div key={b.id || idx} className="p-4 bg-slate-950/70 border border-slate-800 rounded-2xl flex flex-col sm:flex-row gap-4 items-center">
                    <div className="w-full sm:w-44 aspect-video rounded-xl overflow-hidden bg-slate-900 border border-slate-700 relative shrink-0">
                      <img src={b.imageUrl} alt={b.title} className="w-full h-full object-cover" />
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-slate-900/90 text-amber-400 font-bold text-[10px]">
                        Banner #{idx + 1}
                      </span>
                    </div>

                    <div className="flex-1 space-y-2 w-full">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <label className="text-slate-400 block text-[10px] mb-0.5">Judul Banner:</label>
                          <input
                            type="text"
                            value={b.title}
                            onChange={(e) => {
                              const cp = [...banners];
                              cp[idx] = { ...cp[idx], title: e.target.value };
                              setBanners(cp);
                            }}
                            className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs"
                          />
                        </div>
                        <div>
                          <label className="text-slate-400 block text-[10px] mb-0.5">Tagline / Badge:</label>
                          <input
                            type="text"
                            value={b.tag || ''}
                            onChange={(e) => {
                              const cp = [...banners];
                              cp[idx] = { ...cp[idx], tag: e.target.value };
                              setBanners(cp);
                            }}
                            className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-slate-400 block text-[10px] mb-0.5">Sub Judul / Keterangan:</label>
                        <input
                          type="text"
                          value={b.subtitle}
                          onChange={(e) => {
                            const cp = [...banners];
                            cp[idx] = { ...cp[idx], subtitle: e.target.value };
                            setBanners(cp);
                          }}
                          className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs"
                        />
                      </div>

                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-400 text-xs font-bold cursor-pointer border border-sky-500/30">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Ganti Gambar Foto dari HP / PC</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleBannerUpload(idx, e)}
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end">
                <button
                  onClick={handleSaveSettings}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 text-slate-950 font-black shadow-lg"
                >
                  <Save className="w-4 h-4" />
                  <span>Simpan Banner ke Firebase</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 5: MODERASI LIVE CHAT */}
          {activeTab === 'moderation' && (
            <div className="space-y-4">
              <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-200">
                Fitur Moderasi Chat Khusus Admin. Anda dapat membersihkan percakapan pada masing-masing room chat jika diperlukan.
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { id: 'general', title: 'Room General (Umum)', desc: 'Obrolan seluruh pemain, manajemen, dan member' },
                  { id: 'irgas_a', title: 'Room IRGAS FC A', desc: 'Obrolan taktik khusus skuad IRGAS FC A & Pelatih' },
                  { id: 'irgas_b', title: 'Room IRGAS FC B', desc: 'Obrolan taktik khusus skuad IRGAS FC B & Pelatih' },
                  { id: 'management', title: 'Room Management', desc: 'Koordinasi tertutup jajaran pengurus IRGAS FC' }
                ].map((room) => (
                  <div key={room.id} className="p-4 bg-slate-950/80 border border-slate-800 rounded-2xl flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-white text-xs sm:text-sm">{room.title}</h4>
                      <p className="text-[10px] text-slate-400 mt-0.5">{room.desc}</p>
                    </div>
                    <button
                      onClick={() => {
                        if (confirm(`Apakah Anda yakin ingin MENGHAPUS SEMUA pesan di ${room.title}? Tindakan ini permanen di Firebase.`)) {
                          clearChatRoom(room.id as any);
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl bg-rose-600/20 hover:bg-rose-600 border border-rose-500/50 text-rose-300 hover:text-white font-bold text-[11px] flex items-center gap-1.5 transition-colors shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Bersihkan Room</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: APLIKASI SIAP INSTALL (ANDROID & IOS) */}
          {activeTab === 'mobile_build' && (
            <div className="space-y-4">
              <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-200">
                <span className="font-bold block text-sm mb-0.5">Aplikasi Siap Digunakan & Diinstall di HP</span>
                Aplikasi IRGAS FC telah dilengkapi konfigurasi PWA (Progressive Web App) + kompatibel Capacitor untuk di-build menjadi APK Android dan Xcode Project untuk iOS.
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Android Section */}
                <div className="p-4 bg-slate-950/80 border border-emerald-500/30 rounded-2xl space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-emerald-400" />
                    <h4 className="font-['Teko'] text-xl font-bold text-emerald-400 uppercase">
                      1. Android (APK & PWA)
                    </h4>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    <strong>Cara 1 (Langsung Install di HP tanpa ribet):</strong> Buka URL aplikasi di Chrome HP Android → tekan banner "Install IRGAS FC" atau titik tiga → pilih <strong>"Install app" / "Tambahkan ke Layar Utama"</strong>. Aplikasi langsung terpasang sebagai APK mandiri full screen.
                  </p>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    <strong>Cara 2 (Build APK Native via Capacitor):</strong>
                    <code className="block bg-slate-900 p-2 rounded-lg text-[10px] text-sky-300 my-1">
                      npm run build<br />
                      npx cap add android<br />
                      npx cap open android
                    </code>
                    Lalu tekan <strong>Build APK / Generate Signed APK</strong> di Android Studio.
                  </p>
                </div>

                {/* iOS Section */}
                <div className="p-4 bg-slate-950/80 border border-sky-500/30 rounded-2xl space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-sky-400" />
                    <h4 className="font-['Teko'] text-xl font-bold text-sky-400 uppercase">
                      2. iOS (iPhone / iPad)
                    </h4>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    <strong>Cara 1 (Instalasi Safari iOS):</strong> Buka link aplikasi di Safari iPhone → tekan ikon <strong>Share (Kotak berpanah atas)</strong> → gulir dan pilih <strong>"Add to Home Screen" (Tambah ke Layar Utama)</strong>. Logo IRGAS FC akan langsung ada di springboard iPhone secara native.
                  </p>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    <strong>Cara 2 (Build Xcode Project):</strong>
                    <code className="block bg-slate-900 p-2 rounded-lg text-[10px] text-sky-300 my-1">
                      npm run build<br />
                      npx cap add ios<br />
                      npx cap open ios
                    </code>
                    Project iOS langsung terbuka di Xcode siap di-Archive ke TestFlight atau App Store.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: REALTIME ONLINE PRESENCE & ACTIVE APP USERS */}
          {activeTab === 'online_presence' && (
            <div className="space-y-4">
              <OnlineUsersPanel />
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-3 bg-slate-950 border-t border-slate-800 flex justify-between items-center text-slate-400 text-[11px] px-6">
          <span>IRGAS FC Dadap Gg Assoy 2011 • Firebase Cloud Sync (14 Koleksi)</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold"
          >
            Tutup Panel
          </button>
        </div>
      </div>
    </div>
  );
};
