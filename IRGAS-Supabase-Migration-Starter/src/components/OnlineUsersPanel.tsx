import React, { useState, useMemo } from 'react';
import { 
  Users, 
  Circle, 
  Smartphone, 
  Apple, 
  Laptop, 
  Clock, 
  Search, 
  ShieldCheck, 
  ShieldAlert, 
  Activity, 
  Sparkles, 
  Eye, 
  Filter,
  CheckCircle2
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UserPresence, AppUser, UserRole } from '../types';

export const OnlineUsersPanel: React.FC = () => {
  const { presenceList, allUsers, onlineUsers, onlineCount } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'online_only' | 'all'>('online_only');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');

  // Merge registered users with their presence data
  const combinedUserList = useMemo(() => {
    const now = Date.now();
    return allUsers.map((u) => {
      const pres = presenceList.find((p) => p.uid === u.uid || (p.email && u.email && p.email.toLowerCase() === u.email.toLowerCase()));
      const isOnline = Boolean(pres?.isOnline && (now - (pres.lastSeen || 0) < 65000));
      return {
        ...u,
        presence: pres,
        isOnline,
        lastSeen: pres?.lastSeen || 0,
        currentTab: pres?.currentTab || 'home',
        device: pres?.device || 'desktop'
      };
    });
  }, [allUsers, presenceList]);

  // Filtered list
  const filteredUsers = useMemo(() => {
    return combinedUserList.filter((item) => {
      if (filterMode === 'online_only' && !item.isOnline) return false;
      if (roleFilter !== 'all' && item.role !== roleFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = (item.displayName || '').toLowerCase().includes(q);
        const matchesEmail = (item.email || '').toLowerCase().includes(q);
        const matchesRole = (item.role || '').toLowerCase().includes(q);
        const matchesTeam = (item.team || '').toLowerCase().includes(q);
        if (!matchesName && !matchesEmail && !matchesRole && !matchesTeam) return false;
      }
      return true;
    }).sort((a, b) => {
      // Online first, then by lastSeen desc
      if (a.isOnline && !b.isOnline) return -1;
      if (!a.isOnline && b.isOnline) return 1;
      return (b.lastSeen || 0) - (a.lastSeen || 0);
    });
  }, [combinedUserList, filterMode, roleFilter, searchQuery]);

  // Device statistics for online users
  const deviceStats = useMemo(() => {
    const android = onlineUsers.filter((u) => u.device === 'android').length;
    const ios = onlineUsers.filter((u) => u.device === 'ios').length;
    const desktop = onlineUsers.filter((u) => u.device === 'desktop').length;
    return { android, ios, desktop };
  }, [onlineUsers]);

  const formatLastSeen = (timestamp: number, isOnline: boolean) => {
    if (isOnline) {
      return (
        <span className="flex items-center gap-1 text-emerald-400 font-bold">
          <Circle className="w-2 h-2 fill-emerald-400 text-emerald-400 animate-pulse" />
          <span>Sedang Online Sekarang</span>
        </span>
      );
    }
    if (!timestamp) {
      return <span className="text-slate-500">Belum pernah aktif</span>;
    }
    const diffSec = Math.floor((Date.now() - timestamp) / 1000);
    if (diffSec < 60) return <span className="text-amber-400">Baru saja offline</span>;
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return <span className="text-slate-400">{diffMin} menit yang lalu</span>;
    const diffHour = Math.floor(diffMin / 60);
    if (diffHour < 24) return <span className="text-slate-400">{diffHour} jam yang lalu</span>;
    const diffDay = Math.floor(diffHour / 24);
    return <span className="text-slate-400">{diffDay} hari yang lalu</span>;
  };

  const getTabLabel = (tabKey?: string) => {
    switch (tabKey) {
      case 'home': return '🏠 Beranda / Home';
      case 'schedule': return '📅 Jadwal Pertandingan';
      case 'statistik': return '📊 Klasemen & Statistik';
      case 'players': return '⚽ Skuad Pemain';
      case 'report': return '📰 Berita & Laporan';
      case 'chat': return '💬 Live Chat WhatsApp';
      default: return '📱 Membuka Aplikasi';
    }
  };

  const getDeviceIcon = (device?: string) => {
    if (device === 'ios') return <span title="iPhone / iPad (iOS)"><Apple className="w-3.5 h-3.5 text-slate-300" /></span>;
    if (device === 'android') return <span title="HP Android"><Smartphone className="w-3.5 h-3.5 text-emerald-400" /></span>;
    return <span title="Komputer / Laptop"><Laptop className="w-3.5 h-3.5 text-sky-400" /></span>;
  };

  const getRoleBadge = (role: UserRole, team?: string) => {
    if (role === 'admin') {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-500/20 text-rose-300 border border-rose-500/40 uppercase">
          Admin Sistem
        </span>
      );
    }
    if (role === 'management') {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-[#DABA6A]/20 text-[#F0DC9E] border border-[#DABA6A]/40 uppercase">
          Pengurus Klub
        </span>
      );
    }
    if (role === 'player') {
      const isTeamB = team === 'irgas_b';
      return (
        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
          isTeamB 
            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' 
            : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
        }`}>
          Pemain {isTeamB ? 'IRGAS B' : 'IRGAS A'}
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-800 text-slate-300 border border-slate-700 uppercase">
        Member / Tamu
      </span>
    );
  };

  return (
    <div className="space-y-4 animate-in fade-in">
      {/* Top Presence Overview Banner */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="p-3 rounded-2xl bg-gradient-to-b from-emerald-950/70 to-emerald-900/40 border border-emerald-500/50 shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              Online Sekarang
            </span>
            <Activity className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="font-['Teko'] text-3xl font-black text-white mt-1 leading-none tracking-wide">
            {onlineCount} <span className="text-sm font-sans font-semibold text-emerald-300">User</span>
          </div>
          <div className="text-[10px] text-emerald-200/80 mt-0.5">
            Realtime via Firebase
          </div>
        </div>

        <div className="p-3 rounded-2xl bg-gradient-to-b from-[#10174B]/70 to-[#0A0F33]/60 border border-[#DABA6A]/30 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#F0DC9E]">
              Total Akun
            </span>
            <Users className="w-4 h-4 text-[#DABA6A]" />
          </div>
          <div className="font-['Teko'] text-3xl font-black text-white mt-1 leading-none tracking-wide">
            {allUsers.length} <span className="text-sm font-sans font-semibold text-slate-300">Akun</span>
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">
            Pemain & Pengurus
          </div>
        </div>

        <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-lg col-span-2 sm:col-span-2">
          <span className="text-[11px] font-bold text-slate-300 block mb-1.5 flex items-center gap-1.5">
            <Smartphone className="w-3.5 h-3.5 text-sky-400" /> Perangkat User Online:
          </span>
          <div className="flex items-center gap-2 flex-wrap text-xs">
            <span className="px-2.5 py-1 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 font-bold flex items-center gap-1">
              <Smartphone className="w-3.5 h-3.5" /> Android: {deviceStats.android}
            </span>
            <span className="px-2.5 py-1 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-200 font-bold flex items-center gap-1">
              <Apple className="w-3.5 h-3.5" /> iOS/iPhone: {deviceStats.ios}
            </span>
            <span className="px-2.5 py-1 rounded-xl bg-sky-950/80 border border-sky-500/40 text-sky-200 font-bold flex items-center gap-1">
              <Laptop className="w-3.5 h-3.5" /> Desktop: {deviceStats.desktop}
            </span>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-[#070D28]/90 border border-[#162060] p-3 rounded-2xl">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari nama, email, nomor punggung, atau tim..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-slate-950/90 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 outline-none focus:border-[#DABA6A]"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Online Toggle */}
          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
            <button
              onClick={() => setFilterMode('online_only')}
              className={`px-3 py-1 rounded-lg font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                filterMode === 'online_only'
                  ? 'bg-emerald-500 text-slate-950 font-black shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Circle className="w-2 h-2 fill-current" />
              <span>Online ({onlineCount})</span>
            </button>
            <button
              onClick={() => setFilterMode('all')}
              className={`px-3 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                filterMode === 'all'
                  ? 'bg-sky-600 text-white font-black shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>Semua ({allUsers.length})</span>
            </button>
          </div>

          {/* Role Filter */}
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as any)}
            className="bg-slate-950 border border-slate-800 text-slate-300 text-xs font-semibold rounded-xl px-2.5 py-1.5 outline-none"
          >
            <option value="all">Semua Role</option>
            <option value="admin">Admin</option>
            <option value="management">Pengurus</option>
            <option value="player">Pemain</option>
            <option value="member">Member</option>
          </select>
        </div>
      </div>

      {/* User Live Presence Cards */}
      <div className="space-y-2.5 max-h-[480px] overflow-y-auto pr-1">
        {filteredUsers.length === 0 ? (
          <div className="p-8 text-center bg-slate-950/60 border border-slate-800/80 rounded-2xl text-slate-400 text-xs space-y-1">
            <Users className="w-8 h-8 text-slate-600 mx-auto mb-1" />
            <p className="font-bold text-slate-300">Tidak ada user yang cocok dengan filter saat ini</p>
            <p className="text-[11px] text-slate-500">
              {filterMode === 'online_only' ? 'Belum ada pengguna lain yang sedang membuka aplikasi.' : 'Coba ubah kata kunci pencarian Anda.'}
            </p>
          </div>
        ) : (
          filteredUsers.map((item) => (
            <div
              key={item.uid}
              className={`p-3 rounded-2xl border transition-all ${
                item.isOnline
                  ? 'bg-gradient-to-r from-emerald-950/40 via-[#0A1738]/80 to-[#070D28]/90 border-emerald-500/40 shadow-md'
                  : 'bg-slate-950/70 border-slate-800/80 opacity-75'
              }`}
            >
              <div className="flex items-center justify-between gap-2.5 flex-wrap">
                {/* User Identity */}
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative shrink-0">
                    <img
                      src={item.photoUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'}
                      alt={item.displayName}
                      className="w-11 h-11 rounded-full object-cover border-2 border-slate-700 bg-slate-900"
                    />
                    {item.isOnline ? (
                      <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-[#06091F] shadow" title="Sedang Online" />
                    ) : (
                      <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-slate-500 border-2 border-[#06091F]" title="Offline" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs sm:text-sm font-black text-white truncate max-w-[180px] sm:max-w-xs">
                        {item.displayName}
                      </span>
                      {getRoleBadge(item.role, item.team)}
                      {item.jerseyNumber && (
                        <span className="px-1.5 py-0.2 rounded bg-amber-400 text-slate-950 font-black text-[10px]">
                          #{item.jerseyNumber}
                        </span>
                      )}
                    </div>

                    <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                      <span className="truncate max-w-[170px] sm:max-w-xs">{item.email}</span>
                      {item.phone && <span>• {item.phone}</span>}
                    </div>
                  </div>
                </div>

                {/* Presence Status & Device */}
                <div className="flex flex-col items-end gap-1 shrink-0 text-right">
                  <div className="text-xs font-semibold flex items-center gap-1.5">
                    {formatLastSeen(item.lastSeen, item.isOnline)}
                  </div>

                  <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                    {getDeviceIcon(item.device)}
                    <span className="capitalize">{item.device || 'desktop'}</span>
                    {item.isOnline && (
                      <span className="px-2 py-0.5 rounded-lg bg-[#10174B] border border-[#DABA6A]/30 text-[#F0DC9E] font-medium">
                        {getTabLabel(item.currentTab)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-emerald-300 font-semibold">
          <Activity className="w-3.5 h-3.5 text-emerald-400" />
          Status online disinkronkan langsung via Firebase Firestore setiap 25 detik.
        </span>
        <span className="text-slate-500 text-[10px]">
          Aktif otomatis saat aplikasi dibuka
        </span>
      </div>
    </div>
  );
};
