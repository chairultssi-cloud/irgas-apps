import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../../context/AppContext';
import { 
  Users, 
  Shield, 
  Plus, 
  Edit3, 
  Trash2, 
  Upload, 
  Phone, 
  Award, 
  Sparkles,
  Briefcase,
  CheckCircle2,
  X
} from 'lucide-react';
import { PlayerProfile, ManagementMember } from '../../types';
import { processImageFile } from '../../utils/imageUpload';

export const PlayersTab: React.FC = () => {
  const { 
    players, 
    savePlayer, 
    deletePlayer, 
    management, 
    saveManagementMember, 
    deleteManagementMember, 
    cleanAllDefaultUnsplashPhotos,
    isAdmin, 
    isManagement 
  } = useApp();

  // Switch between "Pemain" and "Management"
  const [activeView, setActiveView] = useState<'players' | 'management'>('players');

  // Player team filter: "all" | "irgas_a" | "irgas_b" | "irgas_legend"
  const [teamFilter, setTeamFilter] = useState<'all' | 'irgas_a' | 'irgas_b' | 'irgas_legend'>('irgas_a');
  const [posFilter, setPosFilter] = useState<'all' | 'GK' | 'DF' | 'MF' | 'FW'>('all');

  // Modal State for Player
  const [showPlayerModal, setShowPlayerModal] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<PlayerProfile | null>(null);
  const [playerUploading, setPlayerUploading] = useState(false);
  const [detailPlayer, setDetailPlayer] = useState<PlayerProfile | null>(null);
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});

  // Captain Selector Modal for Admin
  const [showCaptainSelectorModal, setShowCaptainSelectorModal] = useState(false);

  // Modal State for Management Member
  const [showMgtModal, setShowMgtModal] = useState(false);
  const [editingMgt, setEditingMgt] = useState<ManagementMember | null>(null);
  const [mgtUploading, setMgtUploading] = useState(false);

  // Helper to remove any default unsplash photos across all squads
  const handleCleanDefaultPhotos = async () => {
    if (confirm('Bersihkan seluruh foto bawaan internet (Unsplash) pada skuad IRGAS A, IRGAS B, dan Legend serta jajaran pengurus? Semua pemain akan beralih ke tampilan elegan Jersey Resmi IRGAS.')) {
      const res = await cleanAllDefaultUnsplashPhotos();
      alert(res.message);
    }
  };

  // Prevent background scroll and ensure instant viewport centering when modal opens
  useEffect(() => {
    if (detailPlayer || showPlayerModal || showMgtModal || showCaptainSelectorModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [detailPlayer, showPlayerModal, showMgtModal, showCaptainSelectorModal]);

  const filteredPlayers = players.filter((p) => {
    if (teamFilter !== 'all' && p.team !== teamFilter) return false;
    if (posFilter !== 'all' && p.position !== posFilter) return false;
    return true;
  });

  // Current Captain per active squad filter
  const currentSquadTarget: 'irgas_a' | 'irgas_b' | 'irgas_legend' = 
    teamFilter === 'irgas_legend' ? 'irgas_legend' : teamFilter === 'irgas_b' ? 'irgas_b' : 'irgas_a';
  const currentSquadCaptain = players.find((p) => p.team === currentSquadTarget && p.isCaptain);

  const getSquadName = (team?: string) => {
    switch (team) {
      case 'irgas_a':
        return 'IRGAS FC A';
      case 'irgas_b':
        return 'IRGAS FC B';
      case 'irgas_legend':
        return 'IRGAS FC Legend';
      default:
        return 'IRGAS FC';
    }
  };

  // Handle Save Player
  const handleSavePlayer = async (p: PlayerProfile) => {
    if (!p.name) {
      alert('Nama pemain wajib diisi.');
      return;
    }

    // If making captain, remove captain status from other players in the same squad
    if (p.isCaptain) {
      const currentCaptainsInSquad = players.filter(
        (existing) => existing.team === p.team && existing.isCaptain && existing.id !== p.id
      );
      for (const cap of currentCaptainsInSquad) {
        await savePlayer({ ...cap, isCaptain: false });
      }
    }

    await savePlayer(p);
    setShowPlayerModal(false);
    setEditingPlayer(null);
    alert(`Data pemain ${p.name} berhasil disimpan ke database Firebase!`);
  };

  // Handle Toggle / Assign Captain by Admin per Request 3
  const handleToggleCaptain = async (targetPlayer: PlayerProfile) => {
    if (!isAdmin) {
      alert('Hanya Admin yang berhak menentukan Kapten Tim (Ban Kapten).');
      return;
    }

    const newCaptainStatus = !targetPlayer.isCaptain;

    // If making captain, remove captain status from other players in the same squad
    if (newCaptainStatus) {
      const currentCaptainsInSquad = players.filter(
        (p) => p.team === targetPlayer.team && p.isCaptain && p.id !== targetPlayer.id
      );
      for (const cap of currentCaptainsInSquad) {
        await savePlayer({ ...cap, isCaptain: false });
      }
    }

    await savePlayer({ ...targetPlayer, isCaptain: newCaptainStatus });
    alert(
      newCaptainStatus
        ? `Ban Kapten resmi disematkan kepada ${targetPlayer.name} (#${targetPlayer.jerseyNumber}) untuk skuad ${getSquadName(targetPlayer.team)}!`
        : `Ban Kapten dilepas dari ${targetPlayer.name}.`
    );
  };

  // Direct quick assignment from Captain Modal
  const handleQuickAssignCaptain = async (newCaptainId: string) => {
    const target = players.find((p) => p.id === newCaptainId);
    if (!target) return;

    // Clear previous captain in squad
    const currentCaptainsInSquad = players.filter(
      (p) => p.team === target.team && p.isCaptain && p.id !== target.id
    );
    for (const cap of currentCaptainsInSquad) {
      await savePlayer({ ...cap, isCaptain: false });
    }

    await savePlayer({ ...target, isCaptain: true });
    setShowCaptainSelectorModal(false);
    alert(`Ban Kapten skuad ${getSquadName(target.team)} resmi diubah kepada ${target.name} (#${target.jerseyNumber})!`);
  };

  // Handle Save Management Member
  const handleSaveMgt = async (m: ManagementMember) => {
    if (!m.name || !m.position) {
      alert('Nama dan jabatan manajemen wajib diisi.');
      return;
    }
    await saveManagementMember(m);
    setShowMgtModal(false);
    setEditingMgt(null);
    alert(`Data pengurus ${m.name} berhasil disimpan ke database Firebase!`);
  };

  return (
    <div className="space-y-5 pb-24 text-slate-100 animate-in fade-in">
      {/* Top Section Header */}
      <div className="bg-[#10174B]/75 border border-[#DABA6A]/25 p-4 sm:p-5 rounded-2xl backdrop-blur-xl space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-['Teko'] text-2xl sm:text-3xl font-bold tracking-wide text-white uppercase leading-none flex items-center gap-2">
              <Users className="w-6 h-6 text-[#DABA6A]" /> Skuad & Struktur IRGAS FC
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Profil resmi pemain squad A, squad B, squad Legend, serta jajaran pengurus manajemen Dadap Gg Assoy
            </p>
          </div>

          {/* Action button */}
          {isManagement && (
            <div className="shrink-0 flex items-center gap-2 flex-wrap">
              {isAdmin && (players.some((p) => p.photoUrl && p.photoUrl.includes('unsplash.com')) || management.some((m) => m.photoUrl && m.photoUrl.includes('unsplash.com'))) && (
                <button
                  type="button"
                  onClick={handleCleanDefaultPhotos}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-950/80 border border-rose-500/40 text-rose-300 hover:text-white text-xs font-bold transition-all cursor-pointer shadow-md"
                  title="Hapus foto bawaan internet dan gunakan tampilan Jersey Resmi"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                  <span>Bersihkan Foto Bawaan Apps</span>
                </button>
              )}

              {activeView === 'players' ? (
                <button
                  onClick={() => {
                    setEditingPlayer({
                      id: 'p-' + Date.now(),
                      name: '',
                      jerseyNumber: 10,
                      position: 'FW',
                      team: teamFilter === 'all' ? 'irgas_a' : teamFilter,
                      photoUrl: '',
                      appearances: 0,
                      goals: 0,
                      assists: 0,
                      isCaptain: false
                    });
                    setShowPlayerModal(true);
                  }}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gold-btn text-[#06091F] text-xs font-black shadow-lg active:scale-95 transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-[#06091F]" />
                  <span>Tambah Pemain Baru</span>
                </button>
              ) : (
                <button
                  onClick={() => {
                    setEditingMgt({
                      id: 'mgt-' + Date.now(),
                      order: management.length + 1,
                      position: 'Pengurus Harian',
                      name: '',
                      phone: '0812-0000-0000',
                      photoUrl: '',
                      notes: ''
                    });
                    setShowMgtModal(true);
                  }}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gold-btn text-[#06091F] text-xs font-black shadow-lg active:scale-95 transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-[#06091F]" />
                  <span>Tambah Pengurus Baru</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Spacious, Tactile Switcher: IRGAS A, IRGAS B, IRGAS Legend & Struktur Management */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5 pt-1">
          {/* Skuad IRGAS FC A */}
          <button
            type="button"
            onClick={() => {
              setActiveView('players');
              setTeamFilter('irgas_a');
            }}
            className={`relative p-4 rounded-2xl flex items-center justify-between transition-all cursor-pointer shadow-lg border text-left group active:scale-[0.98] ${
              activeView === 'players' && teamFilter === 'irgas_a'
                ? 'bg-gradient-to-br from-[#10174B] via-[#162060] to-[#0A0F33] border-[#DABA6A] ring-2 ring-[#DABA6A]/50 shadow-[#DABA6A]/20'
                : 'bg-[#0A0F33]/80 border-[#162060] hover:border-[#DABA6A]/40'
            }`}
          >
            {activeView === 'players' && teamFilter === 'irgas_a' && (
              <span className="absolute top-0 left-4 right-4 h-1 bg-gradient-to-r from-[#FFF5D6] via-[#DABA6A] to-[#C5A04D] rounded-b shadow-[0_0_8px_rgba(218,186,106,0.6)]" />
            )}
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl ${
                activeView === 'players' && teamFilter === 'irgas_a' 
                  ? 'bg-[#DABA6A] text-[#0A0F33] shadow-md' 
                  : 'bg-[#06091F] text-[#DABA6A] group-hover:bg-[#10174B]'
              }`}>
                <Shield className="w-5 h-5 shrink-0" />
              </div>
              <div>
                <div className="font-['Teko'] text-lg sm:text-xl font-bold tracking-wide uppercase leading-tight text-white group-hover:text-[#F0DC9E]">
                  Skuad IRGAS FC A
                </div>
                <div className="text-[10px] text-[#F0DC9E]/80 font-medium">
                  Tim Utama / Senior
                </div>
              </div>
            </div>
            <div className="px-2.5 py-1 rounded-xl bg-[#06091F]/90 border border-[#DABA6A]/30 text-xs font-black text-[#DABA6A]">
              {players.filter((p) => p.team === 'irgas_a').length}
            </div>
          </button>

          {/* Skuad IRGAS FC B */}
          <button
            type="button"
            onClick={() => {
              setActiveView('players');
              setTeamFilter('irgas_b');
            }}
            className={`relative p-4 rounded-2xl flex items-center justify-between transition-all cursor-pointer shadow-lg border text-left group active:scale-[0.98] ${
              activeView === 'players' && teamFilter === 'irgas_b'
                ? 'bg-gradient-to-br from-[#10174B] via-[#141F61] to-[#0A0F33] border-[#E6CB82] ring-2 ring-[#E6CB82]/50 shadow-[#DABA6A]/20'
                : 'bg-[#0A0F33]/80 border-[#162060] hover:border-[#DABA6A]/40'
            }`}
          >
            {activeView === 'players' && teamFilter === 'irgas_b' && (
              <span className="absolute top-0 left-4 right-4 h-1 bg-gradient-to-r from-[#FFF5D6] via-[#E6CB82] to-[#B89542] rounded-b shadow-[0_0_8px_rgba(218,186,106,0.6)]" />
            )}
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl ${
                activeView === 'players' && teamFilter === 'irgas_b' 
                  ? 'bg-[#E6CB82] text-[#0A0F33] shadow-md' 
                  : 'bg-[#06091F] text-[#E6CB82] group-hover:bg-[#10174B]'
              }`}>
                <Shield className="w-5 h-5 shrink-0" />
              </div>
              <div>
                <div className="font-['Teko'] text-lg sm:text-xl font-bold tracking-wide uppercase leading-tight text-white group-hover:text-[#F0DC9E]">
                  Skuad IRGAS FC B
                </div>
                <div className="text-[10px] text-[#F0DC9E]/80 font-medium">
                  Tim Muda / Pelapis
                </div>
              </div>
            </div>
            <div className="px-2.5 py-1 rounded-xl bg-[#06091F]/90 border border-[#DABA6A]/30 text-xs font-black text-[#DABA6A]">
              {players.filter((p) => p.team === 'irgas_b').length}
            </div>
          </button>

          {/* Skuad IRGAS FC Legend */}
          <button
            type="button"
            onClick={() => {
              setActiveView('players');
              setTeamFilter('irgas_legend');
            }}
            className={`relative p-4 rounded-2xl flex items-center justify-between transition-all cursor-pointer shadow-lg border text-left group active:scale-[0.98] ${
              activeView === 'players' && teamFilter === 'irgas_legend'
                ? 'bg-gradient-to-br from-[#10174B] via-[#241A5C] to-[#0A0F33] border-[#DABA6A] ring-2 ring-[#DABA6A]/50 shadow-[#DABA6A]/20'
                : 'bg-[#0A0F33]/80 border-[#162060] hover:border-[#DABA6A]/40'
            }`}
          >
            {activeView === 'players' && teamFilter === 'irgas_legend' && (
              <span className="absolute top-0 left-4 right-4 h-1 bg-gradient-to-r from-[#FFF5D6] via-[#DABA6A] to-[#9E7E32] rounded-b shadow-[0_0_8px_rgba(218,186,106,0.6)]" />
            )}
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl ${
                activeView === 'players' && teamFilter === 'irgas_legend' 
                  ? 'bg-gold-btn text-[#06091F] shadow-md' 
                  : 'bg-[#06091F] text-[#DABA6A] group-hover:bg-[#10174B]'
              }`}>
                <Award className="w-5 h-5 shrink-0" />
              </div>
              <div>
                <div className="font-['Teko'] text-lg sm:text-xl font-bold tracking-wide uppercase leading-tight text-white group-hover:text-[#F0DC9E]">
                  Skuad Legend
                </div>
                <div className="text-[10px] text-[#F0DC9E]/80 font-medium">
                  Veteran & Tokoh
                </div>
              </div>
            </div>
            <div className="px-2.5 py-1 rounded-xl bg-[#06091F]/90 border border-[#DABA6A]/30 text-xs font-black text-[#DABA6A]">
              {players.filter((p) => p.team === 'irgas_legend').length}
            </div>
          </button>

          {/* Struktur Management */}
          <button
            type="button"
            onClick={() => {
              setActiveView('management');
            }}
            className={`relative p-4 rounded-2xl flex items-center justify-between transition-all cursor-pointer shadow-lg border text-left group active:scale-[0.98] ${
              activeView === 'management'
                ? 'bg-gradient-to-br from-[#10174B] via-[#142A50] to-[#0A0F33] border-[#10B981] ring-2 ring-emerald-400/50 shadow-emerald-500/10'
                : 'bg-[#0A0F33]/80 border-[#162060] hover:border-emerald-500/40'
            }`}
          >
            {activeView === 'management' && (
              <span className="absolute top-0 left-4 right-4 h-1 bg-gradient-to-r from-emerald-400 to-teal-400 rounded-b shadow-[0_0_8px_#10b981]" />
            )}
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl ${
                activeView === 'management' 
                  ? 'bg-emerald-500 text-slate-950 shadow-md' 
                  : 'bg-[#06091F] text-emerald-400 group-hover:bg-emerald-500/20'
              }`}>
                <Briefcase className="w-5 h-5 shrink-0" />
              </div>
              <div>
                <div className="font-['Teko'] text-lg sm:text-xl font-bold tracking-wide uppercase leading-tight text-white group-hover:text-emerald-300">
                  Struktur Manajemen
                </div>
                <div className="text-[10px] text-emerald-300/80 font-medium">
                  Pengurus Resmi Klub
                </div>
              </div>
            </div>
            <div className="px-2.5 py-1 rounded-xl bg-[#06091F]/90 border border-emerald-500/30 text-xs font-black text-emerald-400">
              {management.length}
            </div>
          </button>
        </div>

        {/* Position Filters & All Player Toggle */}
        {activeView === 'players' && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#162060] text-xs">
            <button
              type="button"
              onClick={() => setTeamFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                teamFilter === 'all'
                  ? 'bg-gold-btn text-[#06091F] font-black shadow-md'
                  : 'bg-[#06091F]/90 text-slate-300 hover:text-white border border-[#162060]'
              }`}
            >
              👥 Semua Pemain ({players.length})
            </button>

            {/* Position filter */}
            <div className="flex flex-wrap gap-1.5">
              {(['all', 'GK', 'DF', 'MF', 'FW'] as const).map((pos) => (
                <button
                  key={pos}
                  type="button"
                  onClick={() => setPosFilter(pos)}
                  className={`px-3 py-1.5 rounded-xl text-[10px] font-extrabold uppercase transition-all cursor-pointer ${
                    posFilter === pos 
                      ? 'bg-[#10174B] border border-[#DABA6A] text-[#F0DC9E] shadow-md' 
                      : 'bg-[#06091F]/90 text-slate-400 hover:text-white border border-[#162060]'
                  }`}
                >
                  {pos === 'all' ? 'Semua Posisi' : pos}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* VIEW 1: PLAYERS (SQUAD IRGAS A, SQUAD IRGAS B, SQUAD LEGEND) */}
      {activeView === 'players' && (
        <div className="space-y-4">
          {/* Ban Kapten (Captain Armband) Spotlight Bar */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 via-amber-950/30 to-slate-900 border border-amber-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xl backdrop-blur-md">
            <div className="flex items-center gap-3">
              <div className="relative w-12 h-12 rounded-full overflow-hidden bg-slate-950 border-2 border-amber-400 shadow-md shrink-0 flex items-center justify-center">
                {currentSquadCaptain?.photoUrl && !imageErrors[currentSquadCaptain.id] ? (
                  <img
                    src={currentSquadCaptain.photoUrl}
                    alt="Kapten"
                    onError={() => setImageErrors((prev) => ({ ...prev, [currentSquadCaptain.id]: true }))}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#10174B] to-[#06091F] text-[#DABA6A]">
                    <span className="font-['Teko'] text-xl font-black">#{currentSquadCaptain?.jerseyNumber || 'C'}</span>
                  </div>
                )}
                <span className="absolute bottom-0 inset-x-0 bg-amber-500 text-slate-950 text-[8px] font-black text-center leading-tight">
                  C
                </span>
              </div>
              <div>
                <div className="text-[11px] text-amber-300 font-extrabold tracking-wider uppercase flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-amber-400" />
                  <span>Ban Kapten Resmi {getSquadName(currentSquadTarget)}</span>
                </div>
                <div className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                  <span>{currentSquadCaptain ? currentSquadCaptain.name : 'Belum Ditentukan'}</span>
                  {currentSquadCaptain && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black">
                      #{currentSquadCaptain.jerseyNumber} • {currentSquadCaptain.position}
                    </span>
                  )}
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  Pemegang resmi ban kapten di lapangan. Admin dapat mengubah kapten kapan saja.
                </p>
              </div>
            </div>

            {isAdmin && (
              <button
                type="button"
                onClick={() => setShowCaptainSelectorModal(true)}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all cursor-pointer shrink-0"
                title="Pilih siapa saja pemain yang memegang Ban Kapten"
              >
                <Award className="w-4 h-4" />
                <span>Ganti Kapten Tim</span>
              </button>
            )}
          </div>

          {/* Grid of Players */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
            {filteredPlayers.map((player) => (
              <div
                key={player.id}
                className={`bg-gradient-to-b from-[#10174B]/85 via-[#0A0F33] to-[#06091F] rounded-2xl overflow-hidden shadow-xl flex flex-col justify-between transition-all group border ${
                  player.isCaptain 
                    ? 'border-[#DABA6A] shadow-[#DABA6A]/20 ring-1 ring-[#DABA6A]/60' 
                    : player.team === 'irgas_legend'
                    ? 'border-[#DABA6A]/40 hover:border-[#DABA6A]'
                    : 'border-[#DABA6A]/20 hover:border-[#DABA6A]/60'
                }`}
              >
                {/* Player Photo with Badges - Clickable for details */}
                <div 
                  onClick={() => setDetailPlayer(player)}
                  className="relative aspect-square w-full bg-[#05081A] overflow-hidden cursor-pointer group/photo"
                  title={`Klik untuk melihat detail profil & statistik ${player.name}`}
                >
                  {player.photoUrl && !imageErrors[player.id] ? (
                    <img
                      src={player.photoUrl}
                      alt={player.name}
                      onError={() => setImageErrors((prev) => ({ ...prev, [player.id]: true }))}
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    /* Official Tactical IRGAS FC Jersey Graphic */
                    <div className={`w-full h-full flex flex-col items-center justify-between p-3 select-none relative overflow-hidden transition-transform duration-500 group-hover:scale-105 ${
                      player.team === 'irgas_legend'
                        ? 'bg-gradient-to-b from-[#1C1038] via-[#2A1852] to-[#0A071E]'
                        : player.team === 'irgas_a'
                        ? 'bg-gradient-to-b from-[#0E1545] via-[#152066] to-[#070B24]'
                        : 'bg-gradient-to-b from-[#081F4D] via-[#0E2E72] to-[#05112B]'
                    }`}>
                      <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#DABA6A_1px,transparent_1px)] [background-size:12px_12px]" />
                      <div className="relative z-10 w-12 h-3.5 border-b-2 border-x-2 border-[#DABA6A]/60 rounded-b-xl bg-[#06091F]/50 shadow" />
                      <div className="relative z-10 my-auto text-center">
                        <span className="font-['Teko'] text-6xl sm:text-7xl font-black tracking-tight leading-none text-transparent bg-clip-text bg-gradient-to-b from-white via-[#F0DC9E] to-[#DABA6A] drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]">
                          {player.jerseyNumber}
                        </span>
                        <div className="text-[10px] font-black uppercase tracking-wider text-[#F0DC9E]/90 -mt-1 font-sans truncate max-w-[120px] mx-auto">
                          {player.name.split(' ')[0]}
                        </div>
                      </div>
                      <div className="relative z-10 flex items-center justify-center gap-1 px-2 py-0.5 rounded-full bg-[#06091F]/80 border border-[#DABA6A]/30 text-[8px] font-black uppercase text-[#DABA6A] tracking-wider">
                        <Shield className="w-2.5 h-2.5 text-[#DABA6A]" />
                        <span>Jersey Resmi</span>
                      </div>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#06091F] via-transparent to-transparent opacity-80 pointer-events-none" />

                  {/* Hover icon to indicate clickability */}
                  <div className="absolute inset-0 bg-[#06091F]/40 opacity-0 group-hover/photo:opacity-100 flex items-center justify-center transition-opacity z-10">
                    <span className="px-2.5 py-1 rounded-full bg-[#10174B]/95 border border-[#DABA6A]/50 text-[#F0DC9E] text-[10px] font-bold shadow-lg flex items-center gap-1 backdrop-blur-sm">
                      <Sparkles className="w-3 h-3 text-[#DABA6A]" /> Detail
                    </span>
                  </div>

                  {/* Jersey number */}
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-lg bg-[#06091F]/90 border border-[#DABA6A]/50 font-['Teko'] text-lg font-black text-[#DABA6A] backdrop-blur-sm shadow">
                    #{player.jerseyNumber}
                  </span>

                  {/* Team Tag */}
                  <span className={`absolute top-2 right-2 px-1.5 py-0.5 rounded text-[9px] font-black uppercase shadow ${
                    player.team === 'irgas_legend'
                      ? 'bg-gradient-to-r from-[#DABA6A] to-[#C5A04D] text-[#06091F] border border-[#FFF5D6]/40'
                      : player.team === 'irgas_a'
                      ? 'bg-[#DABA6A] text-[#06091F]'
                      : 'bg-[#182570] text-[#F0DC9E] border border-[#DABA6A]/30'
                  }`}>
                    {player.team === 'irgas_legend' ? 'LEGEND' : player.team === 'irgas_a' ? 'IRGAS A' : 'IRGAS B'}
                  </span>

                  {/* Captain Armband Badge on Photo */}
                  {player.isCaptain && (
                    <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-gold-btn text-[#06091F] text-[10px] font-black tracking-wider shadow-lg flex items-center gap-1 animate-pulse">
                      <Award className="w-3 h-3 text-[#06091F]" /> (C) KAPTEN
                    </span>
                  )}

                  {/* Position */}
                  <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-[#06091F]/90 border border-[#DABA6A]/30 text-[#F0DC9E] text-[10px] font-black uppercase">
                    {player.position}
                  </span>
                </div>

                {/* Player Information & Stats - Clickable for details */}
                <div 
                  onClick={() => setDetailPlayer(player)}
                  className="p-3 flex flex-col justify-between flex-1 cursor-pointer"
                  title={`Klik untuk melihat detail profil & statistik ${player.name}`}
                >
                  <div>
                    <h4 className="font-bold text-xs sm:text-sm text-white truncate group-hover:text-[#F0DC9E] transition-colors">
                      {player.name}
                    </h4>

                    {/* Match Stats */}
                    <div className="grid grid-cols-3 gap-1 mt-2 text-center text-[10px] bg-[#06091F]/80 p-1.5 rounded-lg border border-[#162060]">
                      <div>
                        <span className="text-slate-400 block text-[9px]">Main</span>
                        <span className="font-bold text-[#F0DC9E]">{player.appearances}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[9px]">Gol</span>
                        <span className="font-bold text-emerald-400">{player.goals}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[9px]">Assist</span>
                        <span className="font-bold text-amber-400">{player.assists}</span>
                      </div>
                    </div>
                  </div>

                  {/* Captain Toggle and Admin Actions per Request 3 */}
                  <div className="mt-3 pt-2 border-t border-slate-800/80 space-y-1.5">
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => handleToggleCaptain(player)}
                        className={`w-full py-1.5 px-2 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow active:scale-95 ${
                          player.isCaptain
                            ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 font-black shadow-amber-500/20 ring-1 ring-amber-300'
                            : 'bg-slate-950 hover:bg-amber-500/20 text-amber-300 hover:text-amber-200 border border-amber-500/40'
                        }`}
                        title={player.isCaptain ? "Klik untuk melepas Ban Kapten" : "Klik untuk jadikan pemain ini Kapten Tim Skuad"}
                      >
                        <Award className="w-3.5 h-3.5 shrink-0" />
                        <span>{player.isCaptain ? '⭐ KAPTEN UTAMA (C)' : 'Set Ban Kapten (C)'}</span>
                      </button>
                    )}

                    {isManagement && (
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => {
                            setEditingPlayer(player);
                            setShowPlayerModal(true);
                          }}
                          className="px-2 py-1 rounded text-slate-400 hover:text-amber-300 hover:bg-slate-800 text-xs flex items-center gap-1 transition-colors"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span className="text-[10px]">Edit</span>
                        </button>
                        {isAdmin && (
                          <button
                            onClick={() => {
                              if (confirm(`Hapus pemain "${player.name}"?`)) deletePlayer(player.id);
                            }}
                            className="px-2 py-1 rounded text-slate-400 hover:text-rose-400 hover:bg-slate-800 text-xs flex items-center gap-1 transition-colors"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span className="text-[10px]">Hapus</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIEW 2: MANAGEMENT STRUCTURE */}
      {activeView === 'management' && (
        <div className="space-y-4">
          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 flex items-center gap-2.5">
            <Shield className="w-5 h-5 text-amber-400 shrink-0" />
            <span>
              Susunan Pengurus & Manajemen Resmi IRGAS FC Dadap Gg Assoy. Hanya jajaran pengurus yang memiliki hak kelola klub.
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
            {management.map((mgt) => (
              <div
                key={mgt.id}
                className="bg-slate-900/90 border border-slate-800 hover:border-amber-500/40 rounded-2xl p-4 flex gap-3.5 shadow-lg group transition-all"
              >
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-950 shrink-0 border border-[#DABA6A]/30 flex items-center justify-center">
                  {mgt.photoUrl && !imageErrors[mgt.id] ? (
                    <img
                      src={mgt.photoUrl}
                      alt={mgt.name}
                      onError={() => setImageErrors((prev) => ({ ...prev, [mgt.id]: true }))}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#10174B] to-[#06091F] text-[#DABA6A]">
                      <span className="font-['Teko'] text-2xl font-bold leading-none">{mgt.name.slice(0, 2).toUpperCase()}</span>
                      <span className="text-[7px] uppercase font-bold text-slate-400">Pengurus</span>
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 inline-block mb-1">
                      {mgt.position}
                    </span>
                    <h4 className="font-bold text-sm text-white truncate group-hover:text-amber-300 transition-colors">
                      {mgt.name}
                    </h4>
                    {mgt.phone && (
                      <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                        <Phone className="w-3 h-3 text-sky-400" /> {mgt.phone}
                      </p>
                    )}
                    {mgt.notes && (
                      <p className="text-[10px] text-slate-500 italic mt-1 line-clamp-1">
                        "{mgt.notes}"
                      </p>
                    )}
                  </div>

                  {isManagement && (
                    <div className="flex items-center justify-end gap-2 mt-2 pt-2 border-t border-slate-800/80">
                      <button
                        onClick={() => {
                          setEditingMgt(mgt);
                          setShowMgtModal(true);
                        }}
                        className="p-1 rounded text-slate-400 hover:text-amber-400 text-xs flex items-center gap-1"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span className="text-[10px]">Edit</span>
                      </button>
                      {isAdmin && (
                        <button
                          onClick={() => {
                            if (confirm(`Hapus data pengurus "${mgt.name}"?`)) deleteManagementMember(mgt.id);
                          }}
                          className="p-1 rounded text-slate-400 hover:text-rose-400 text-xs flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span className="text-[10px]">Hapus</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL: QUICK CAPTAIN SELECTOR FOR ADMIN PER REQUEST 3 */}
      {showCaptainSelectorModal && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in overflow-y-auto">
          <div className="w-full max-w-lg my-auto bg-slate-900 border border-amber-500/50 rounded-2xl p-5 shadow-2xl text-white space-y-4 max-h-[85dvh] flex flex-col">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
                  <Award className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="font-['Teko'] text-2xl font-bold text-amber-400 uppercase leading-none">
                    Pilih Kapten Tim Skuad
                  </h3>
                  <p className="text-xs text-slate-400">
                    Pilih siapa saja pemain yang akan memegang Ban Kapten resmi {getSquadName(currentSquadTarget)}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setShowCaptainSelectorModal(false)}
                className="p-1.5 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto space-y-2 pr-1 flex-1">
              {players
                .filter((p) => p.team === currentSquadTarget)
                .map((player) => (
                  <div
                    key={player.id}
                    onClick={() => handleQuickAssignCaptain(player.id)}
                    className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
                      player.isCaptain
                        ? 'bg-amber-500/15 border-amber-400 shadow-md ring-1 ring-amber-400/50'
                        : 'bg-slate-950/70 border-slate-800 hover:border-amber-500/50 hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {player.photoUrl && !imageErrors[player.id] ? (
                        <img
                          src={player.photoUrl}
                          alt={player.name}
                          onError={() => setImageErrors((prev) => ({ ...prev, [player.id]: true }))}
                          className="w-11 h-11 rounded-full object-cover object-top border border-amber-400/50 shrink-0"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#10174B] to-[#06091F] border border-amber-400/50 shrink-0 flex items-center justify-center font-['Teko'] text-lg font-bold text-[#DABA6A]">
                          #{player.jerseyNumber}
                        </div>
                      )}
                      <div>
                        <div className="font-bold text-xs sm:text-sm text-white flex items-center gap-2">
                          <span>{player.name}</span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-sky-900/80 text-sky-300 font-extrabold">
                            #{player.jerseyNumber}
                          </span>
                          <span className="text-[10px] text-slate-400">({player.position})</span>
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {player.appearances} Main • {player.goals} Gol • {player.assists} Assist
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {player.isCaptain ? (
                        <span className="px-3 py-1 rounded-xl bg-amber-400 text-slate-950 font-black text-xs flex items-center gap-1 shadow">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Kapten Saat Ini
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="px-3 py-1 rounded-xl bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-amber-300 font-bold text-xs border border-amber-500/30 transition-all cursor-pointer"
                        >
                          Pilih Jadi Kapten
                        </button>
                      )}
                    </div>
                  </div>
                ))}
            </div>

            <div className="pt-2 border-t border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={() => setShowCaptainSelectorModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* MODAL: EDIT / ADD PLAYER */}
      {showPlayerModal && editingPlayer && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
          <div className="w-full max-w-md my-auto bg-slate-900 border border-sky-500/40 rounded-2xl p-5 shadow-2xl text-white space-y-3 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="font-['Teko'] text-2xl font-bold text-amber-400 uppercase leading-none">
                Data Profil Pemain IRGAS FC
              </h3>
              <button onClick={() => setShowPlayerModal(false)} className="text-slate-400 hover:text-white cursor-pointer">✕</button>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Nama Lengkap Pemain:</label>
              <input
                type="text"
                value={editingPlayer.name}
                onChange={(e) => setEditingPlayer({ ...editingPlayer, name: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
                placeholder="Contoh: Diki Maulana"
              />
            </div>

            {/* Ban Kapten (Captain Armband) Selector in Edit Modal */}
            {isAdmin && (
              <div className="p-3 rounded-xl bg-gradient-to-r from-amber-500/15 to-yellow-500/10 border border-amber-500/40 flex items-center justify-between">
                <div>
                  <div className="font-bold text-xs text-amber-300 flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-amber-400" />
                    <span>Ban Kapten Tim (Captain Armband)</span>
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Jadikan pemain ini sebagai Kapten Tim Resmi {getSquadName(editingPlayer.team)}
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!!editingPlayer.isCaptain}
                    onChange={(e) => setEditingPlayer({ ...editingPlayer, isCaptain: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                </label>
              </div>
            )}

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">No. Punggung:</label>
                <input
                  type="number"
                  value={editingPlayer.jerseyNumber}
                  onChange={(e) => setEditingPlayer({ ...editingPlayer, jerseyNumber: Number(e.target.value) })}
                  className="w-full px-2 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Skuad Tim:</label>
                <select
                  value={editingPlayer.team}
                  onChange={(e) => setEditingPlayer({ ...editingPlayer, team: e.target.value as 'irgas_a' | 'irgas_b' | 'irgas_legend' })}
                  className="w-full px-2 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white font-bold"
                >
                  <option value="irgas_a">IRGAS FC A</option>
                  <option value="irgas_b">IRGAS FC B</option>
                  <option value="irgas_legend">IRGAS FC Legend</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Posisi:</label>
                <select
                  value={editingPlayer.position}
                  onChange={(e) => setEditingPlayer({ ...editingPlayer, position: e.target.value as any })}
                  className="w-full px-2 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
                >
                  <option value="GK">GK (Kiper)</option>
                  <option value="DF">DF (Bek)</option>
                  <option value="MF">MF (Gelandang)</option>
                  <option value="FW">FW (Penyerang)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Total Main:</label>
                <input
                  type="number"
                  value={editingPlayer.appearances}
                  onChange={(e) => setEditingPlayer({ ...editingPlayer, appearances: Number(e.target.value) })}
                  className="w-full px-2 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Gol:</label>
                <input
                  type="number"
                  value={editingPlayer.goals}
                  onChange={(e) => setEditingPlayer({ ...editingPlayer, goals: Number(e.target.value) })}
                  className="w-full px-2 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Assist:</label>
                <input
                  type="number"
                  value={editingPlayer.assists}
                  onChange={(e) => setEditingPlayer({ ...editingPlayer, assists: Number(e.target.value) })}
                  className="w-full px-2 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
                />
              </div>
            </div>

            {/* Foto Upload without overcompression */}
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Foto Pemain (Upload dari Galeri HP / PC):</label>
              <div className="w-24 h-24 rounded-xl overflow-hidden bg-slate-950 border border-slate-800 mb-2 relative flex items-center justify-center">
                {editingPlayer.photoUrl ? (
                  <img src={editingPlayer.photoUrl} alt="preview" className="w-full h-full object-cover object-top" />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#10174B] to-[#06091F] text-[#DABA6A] p-2 text-center">
                    <span className="font-['Teko'] text-3xl font-black">#{editingPlayer.jerseyNumber}</span>
                    <span className="text-[8px] uppercase font-bold text-slate-400">Jersey Resmi</span>
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <label className="w-full py-2.5 px-3 bg-gradient-to-r from-sky-600 to-blue-700 hover:from-sky-500 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow">
                  <Upload className="w-4 h-4" />
                  <span>{playerUploading ? 'Memproses gambar resolusi tinggi...' : 'Pilih Foto dari Galeri HP / PC'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      setPlayerUploading(true);
                      try {
                        const dataUrl = await processImageFile(f, 1200, 1200, 0.94);
                        setEditingPlayer({ ...editingPlayer, photoUrl: dataUrl });
                      } finally {
                        setPlayerUploading(false);
                      }
                    }}
                  />
                </label>
                {editingPlayer.photoUrl && (
                  <button
                    type="button"
                    onClick={() => setEditingPlayer({ ...editingPlayer, photoUrl: '' })}
                    className="w-full py-2 px-3 rounded-lg bg-rose-950/70 border border-rose-500/40 text-rose-300 hover:text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus Foto Pemain (Gunakan Jersey Resmi)</span>
                  </button>
                )}
              </div>
            </div>

            <button
              onClick={() => handleSavePlayer(editingPlayer)}
              className="w-full py-3 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 text-slate-950 font-black rounded-xl text-xs shadow-lg active:scale-95 transition-all cursor-pointer"
            >
              Simpan Pemain ke Firebase
            </button>
          </div>
        </div>,
        document.body
      )}

      {/* MODAL: EDIT / ADD MANAGEMENT MEMBER */}
      {showMgtModal && editingMgt && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
          <div className="w-full max-w-md my-auto bg-slate-900 border border-amber-500/40 rounded-2xl p-5 shadow-2xl text-white space-y-3 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="font-['Teko'] text-2xl font-bold text-amber-400 uppercase leading-none">
                Data Pengurus Manajemen IRGAS FC
              </h3>
              <button onClick={() => setShowMgtModal(false)} className="text-slate-400 hover:text-white cursor-pointer">✕</button>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Jabatan / Posisi Struktur:</label>
              <select
                value={editingMgt.position}
                onChange={(e) => setEditingMgt({ ...editingMgt, position: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white font-bold"
              >
                <option value="Ketua Umum">Ketua Umum</option>
                <option value="Bendahara">Bendahara</option>
                <option value="Manager Tim">Manager Tim</option>
                <option value="Head Coach">Head Coach (Pelatih Kepala)</option>
                <option value="Assistant Coach">Assistant Coach (Asisten Pelatih)</option>
                <option value="Transportasi">Transportasi</option>
                <option value="Humas">Humas</option>
                <option value="Logistik">Logistik</option>
                <option value="Photographer / Media">Photographer / Media</option>
                <option value="Pengurus Harian">Pengurus Harian</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Nama Lengkap:</label>
              <input
                type="text"
                value={editingMgt.name}
                onChange={(e) => setEditingMgt({ ...editingMgt, name: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">No. WhatsApp / HP:</label>
              <input
                type="text"
                value={editingMgt.phone || ''}
                onChange={(e) => setEditingMgt({ ...editingMgt, phone: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
                placeholder="0812-xxxx-xxxx"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Tugas & Keterangan:</label>
              <textarea
                rows={2}
                value={editingMgt.notes}
                onChange={(e) => setEditingMgt({ ...editingMgt, notes: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
              />
            </div>

            {/* Foto Upload from Phone / PC without overcompression */}
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Foto Pengurus (Upload dari HP / PC):</label>
              <div className="w-24 h-24 rounded-xl overflow-hidden bg-slate-950 border border-slate-800 mb-2 relative flex items-center justify-center">
                {editingMgt.photoUrl ? (
                  <img src={editingMgt.photoUrl} alt="preview" className="w-full h-full object-cover object-top" />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#10174B] to-[#06091F] text-[#DABA6A]">
                    <span className="font-['Teko'] text-3xl font-bold leading-none">{editingMgt.name ? editingMgt.name.slice(0, 2).toUpperCase() : 'MGT'}</span>
                    <span className="text-[8px] uppercase font-bold text-slate-400">Pengurus</span>
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <label className="w-full py-2.5 px-3 bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 text-slate-950 font-black rounded-lg text-xs flex items-center justify-center gap-2 cursor-pointer shadow">
                  <Upload className="w-4 h-4" />
                  <span>{mgtUploading ? 'Memproses gambar...' : 'Pilih Foto dari Galeri HP / PC'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      setMgtUploading(true);
                      try {
                        const dataUrl = await processImageFile(f, 1200, 1200, 0.94);
                        setEditingMgt({ ...editingMgt, photoUrl: dataUrl });
                      } finally {
                        setMgtUploading(false);
                      }
                    }}
                  />
                </label>
                {editingMgt.photoUrl && (
                  <button
                    type="button"
                    onClick={() => setEditingMgt({ ...editingMgt, photoUrl: '' })}
                    className="w-full py-2 px-3 rounded-lg bg-rose-950/70 border border-rose-500/40 text-rose-300 hover:text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus Foto Pengurus</span>
                  </button>
                )}
              </div>
            </div>

            <button
              onClick={() => handleSaveMgt(editingMgt)}
              className="w-full py-3 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 text-slate-950 font-black rounded-xl text-xs shadow-lg active:scale-95 transition-all cursor-pointer"
            >
              Simpan Pengurus ke Firebase
            </button>
          </div>
        </div>,
        document.body
      )}

      {/* MODAL: DETAIL PROFIL & STATISTIK LENGKAP PEMAIN - Portaled to document.body for instant viewport centering without scroll */}
      {detailPlayer && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in overflow-y-auto">
          <div className="relative w-full max-w-md my-auto bg-gradient-to-b from-[#10174B] via-[#0A0F33] to-[#06091F] border border-[#DABA6A]/40 rounded-3xl p-5 sm:p-6 shadow-2xl text-white max-h-[90dvh] overflow-y-auto">
            {/* Close Button */}
            <button
              onClick={() => setDetailPlayer(null)}
              className="absolute top-4 right-4 z-20 p-2 rounded-full bg-[#06091F]/80 hover:bg-[#162060] text-slate-300 hover:text-white transition-colors cursor-pointer border border-[#DABA6A]/30"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Photo & Identity Banner */}
            <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-slate-950 border border-[#DABA6A]/40 shadow-xl mb-4">
              {detailPlayer.photoUrl && !imageErrors[detailPlayer.id] ? (
                <img
                  src={detailPlayer.photoUrl}
                  alt={detailPlayer.name}
                  onError={() => setImageErrors((prev) => ({ ...prev, [detailPlayer.id]: true }))}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <div className={`w-full h-full flex flex-col items-center justify-between p-6 select-none relative overflow-hidden ${
                  detailPlayer.team === 'irgas_legend'
                    ? 'bg-gradient-to-b from-[#1C1038] via-[#2A1852] to-[#0A071E]'
                    : detailPlayer.team === 'irgas_a'
                    ? 'bg-gradient-to-b from-[#0E1545] via-[#152066] to-[#070B24]'
                    : 'bg-gradient-to-b from-[#081F4D] via-[#0E2E72] to-[#05112B]'
                }`}>
                  <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#DABA6A_1px,transparent_1px)] [background-size:14px_14px]" />
                  <div className="relative z-10 w-20 h-5 border-b-2 border-x-2 border-[#DABA6A]/60 rounded-b-2xl bg-[#06091F]/50 shadow" />
                  <div className="relative z-10 my-auto text-center">
                    <span className="font-['Teko'] text-8xl sm:text-9xl font-black tracking-tight leading-none text-transparent bg-clip-text bg-gradient-to-b from-white via-[#F0DC9E] to-[#DABA6A] drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]">
                      {detailPlayer.jerseyNumber}
                    </span>
                    <div className="text-sm font-black uppercase tracking-widest text-[#F0DC9E] -mt-2 font-sans">
                      {detailPlayer.name}
                    </div>
                  </div>
                  <div className="relative z-10 flex items-center justify-center gap-1.5 px-3 py-1 rounded-full bg-[#06091F]/80 border border-[#DABA6A]/40 text-[10px] font-black uppercase text-[#DABA6A] tracking-wider">
                    <Shield className="w-3.5 h-3.5 text-[#DABA6A]" />
                    <span>Jersey Resmi IRGAS FC</span>
                  </div>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#06091F] via-[#06091F]/20 to-transparent pointer-events-none" />

              {/* Jersey Number */}
              <span className="absolute top-3 left-3 px-3 py-1 rounded-xl bg-[#06091F]/90 border border-[#DABA6A]/60 font-['Teko'] text-2xl font-black text-[#DABA6A] backdrop-blur-md shadow">
                #{detailPlayer.jerseyNumber}
              </span>

              {/* Team Pill */}
              <span className={`absolute top-3 right-3 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider shadow ${
                detailPlayer.team === 'irgas_legend'
                  ? 'bg-gradient-to-r from-[#DABA6A] to-[#C5A04D] text-[#06091F]'
                  : detailPlayer.team === 'irgas_a'
                  ? 'bg-[#DABA6A] text-[#06091F]'
                  : 'bg-[#182570] text-[#F0DC9E] border border-[#DABA6A]/40'
              }`}>
                {getSquadName(detailPlayer.team)}
              </span>

              {/* Captain Badge */}
              {detailPlayer.isCaptain && (
                <div className="absolute bottom-3 left-3 px-3 py-1 rounded-lg bg-gold-btn text-[#06091F] text-xs font-black tracking-wider shadow-lg flex items-center gap-1.5 animate-pulse">
                  <Award className="w-4 h-4 text-[#06091F]" />
                  <span>KAPTEN UTAMA TIM</span>
                </div>
              )}

              {/* Position Tag */}
              <span className="absolute bottom-3 right-3 px-3 py-1 rounded-lg bg-[#06091F]/95 border border-[#DABA6A]/50 text-[#F0DC9E] text-xs font-black uppercase">
                {detailPlayer.position}
              </span>
            </div>

            {/* Name & Squad */}
            <div className="text-center mb-4">
              <h3 className="font-['Teko'] text-3xl font-bold uppercase tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-white via-[#F5E5B8] to-[#DABA6A] leading-tight">
                {detailPlayer.name}
              </h3>
              <p className="text-xs text-[#F0DC9E] font-semibold mt-0.5">
                {getSquadName(detailPlayer.team)} • Posisi: {detailPlayer.position} • No. #{detailPlayer.jerseyNumber}
              </p>
              {detailPlayer.bio && (
                <p className="text-xs text-slate-300 italic mt-2 px-3 py-1.5 bg-[#06091F]/70 rounded-xl border border-[#162060]">
                  "{detailPlayer.bio}"
                </p>
              )}
            </div>

            {/* Performance Statistics Grid */}
            <div className="mb-4">
              <span className="text-[11px] font-bold text-[#DABA6A] uppercase tracking-wider block mb-2 text-center">
                Statistik Pertandingan Resmi
              </span>
              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="p-2.5 rounded-xl bg-[#06091F]/80 border border-[#DABA6A]/30">
                  <span className="text-[10px] text-slate-400 block font-semibold">Main</span>
                  <span className="font-['Teko'] text-2xl font-black text-[#F0DC9E] leading-none">
                    {detailPlayer.appearances}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#06091F]/80 border border-amber-500/30">
                  <span className="text-[10px] text-slate-400 block font-semibold">Gol</span>
                  <span className="font-['Teko'] text-2xl font-black text-amber-400 leading-none">
                    {detailPlayer.goals}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#06091F]/80 border border-emerald-500/30">
                  <span className="text-[10px] text-slate-400 block font-semibold">Assist</span>
                  <span className="font-['Teko'] text-2xl font-black text-emerald-300 leading-none">
                    {detailPlayer.assists}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950/80 border border-purple-500/30">
                  <span className="text-[10px] text-slate-400 block font-semibold">Clean Sheet</span>
                  <span className="font-['Teko'] text-2xl font-black text-purple-300 leading-none">
                    {detailPlayer.cleanSheets || 0}
                  </span>
                </div>
              </div>
            </div>

            {/* Contact / WhatsApp */}
            {detailPlayer.phone && (
              <div className="mb-4 p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-slate-300">
                  <Phone className="w-4 h-4 text-emerald-400" />
                  <span>Kontak: {detailPlayer.phone}</span>
                </div>
                <a
                  href={`https://wa.me/${detailPlayer.phone.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] shadow"
                >
                  WhatsApp
                </a>
              </div>
            )}

            {/* Admin Action Button */}
            {(isAdmin || isManagement) && (
              <button
                type="button"
                onClick={() => {
                  setEditingPlayer(detailPlayer);
                  setShowPlayerModal(true);
                  setDetailPlayer(null);
                }}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 shadow-lg active:scale-95 transition-all"
              >
                <Edit3 className="w-4 h-4" />
                <span>Edit Profil & Statistik Pemain Ini</span>
              </button>
            )}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
