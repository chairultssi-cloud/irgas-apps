import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../../context/AppContext';
import { 
  BarChart3, 
  Trophy, 
  TrendingUp, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  Clock, 
  Plus, 
  Users, 
  Vote, 
  ShieldAlert, 
  Calendar,
  Flame,
  Award,
  Shield,
  Search,
  MapPin,
  ExternalLink
} from 'lucide-react';
import { AttendanceSession, AttendanceStatus } from '../../types';

export const StatsTab: React.FC = () => {
  const { 
    settings, 
    updateClubSettings, 
    players, 
    matches,
    attendance, 
    recordAttendance, 
    createAttendanceSession, 
    poll, 
    isManagement, 
    isAdmin, 
    user 
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<'match' | 'attendance' | 'poll'>('match');
  const [showEditStatsModal, setShowEditStatsModal] = useState(false);
  const [tempStats, setTempStats] = useState({
    totalPlayed: settings.totalPlayed,
    won: settings.won,
    drawn: settings.drawn,
    lost: settings.lost,
    goalsFor: settings.goalsFor,
    goalsAgainst: settings.goalsAgainst
  });

  // Modal for new Attendance Session
  const [showNewSessionModal, setShowNewSessionModal] = useState(false);
  const [newSessionTitle, setNewSessionTitle] = useState('Latihan Rutin Lapangan Assoy');
  const [newSessionType, setNewSessionType] = useState<'latihan' | 'pertandingan'>('latihan');
  const [newSessionDate, setNewSessionDate] = useState(new Date().toISOString().split('T')[0]);
  const [newSessionVenue, setNewSessionVenue] = useState('Lapangan Assoy Arena Dadap');
  const [newSessionTime, setNewSessionTime] = useState('16:00 WIB');

  // Search filter for player attendance
  const [searchAttendanceQuery, setSearchAttendanceQuery] = useState('');

  const [selectedSessionId, setSelectedSessionId] = useState<string>(attendance[0]?.id || '');
  const activeSession = attendance.find((s) => s.id === selectedSessionId) || attendance[0];

  // Helper to identify Goalkeeper (per Request 5: Kiper tidak perlu muncul di Top Skor dan Top Asist)
  const isGoalKeeper = (p: { position?: string }) => {
    const pos = (p.position || '').toUpperCase();
    return pos === 'GK' || pos.includes('KIPER') || pos.includes('GOALKEEPER');
  };

  // Top Scorers: Exclude Goalkeepers per Request 5
  const topScorers = [...players]
    .filter((p) => !isGoalKeeper(p))
    .sort((a, b) => b.goals - a.goals)
    .slice(0, 5);

  // Top Assists: Exclude Goalkeepers per Request 5
  const topAssists = [...players]
    .filter((p) => !isGoalKeeper(p))
    .sort((a, b) => b.assists - a.assists)
    .slice(0, 5);

  // Top Clean Sheets: Kiper & Pemain Bertahan
  const topCleanSheets = [...players]
    .filter((p) => isGoalKeeper(p) || (p.cleanSheets && p.cleanSheets > 0))
    .sort((a, b) => (b.cleanSheets || 0) - (a.cleanSheets || 0))
    .slice(0, 5);

  // Dynamic calculation from all matches in schedule (per Request 6)
  let scheduleTotalPlayed = 0;
  let scheduleWon = 0;
  let scheduleDrawn = 0;
  let scheduleLost = 0;
  let scheduleGoalsFor = 0;
  let scheduleGoalsAgainst = 0;

  matches.forEach((event) => {
    event.matches.forEach((sub) => {
      const isFinished = sub.status === 'finished' || event.status === 'finished';
      if (isFinished && typeof sub.scoreHome === 'number' && typeof sub.scoreAway === 'number') {
        const sHome = sub.scoreHome;
        const sAway = sub.scoreAway;
        const homeName = (sub.homeTeam || '').toLowerCase();
        const awayName = (sub.awayTeam || '').toLowerCase();
        const isIrgasHome = homeName.includes('irgas');
        const isIrgasAway = awayName.includes('irgas');

        if (isIrgasHome && !isIrgasAway) {
          scheduleTotalPlayed++;
          scheduleGoalsFor += sHome;
          scheduleGoalsAgainst += sAway;
          if (sHome > sAway) scheduleWon++;
          else if (sHome === sAway) scheduleDrawn++;
          else scheduleLost++;
        } else if (isIrgasAway && !isIrgasHome) {
          scheduleTotalPlayed++;
          scheduleGoalsFor += sAway;
          scheduleGoalsAgainst += sHome;
          if (sAway > sHome) scheduleWon++;
          else if (sAway === sHome) scheduleDrawn++;
          else scheduleLost++;
        } else if (isIrgasHome && isIrgasAway) {
          // Internal friendly match between IRGAS A & IRGAS B
          scheduleTotalPlayed++;
          scheduleGoalsFor += (sHome + sAway);
          if (sHome === sAway) scheduleDrawn++;
          else scheduleWon++;
        }
      }
    });
  });

  // Synchronized Club Record: seamlessly combines base foundation with real-time schedule
  const displayTotalPlayed = Math.max(settings.totalPlayed, scheduleTotalPlayed);
  const displayWon = Math.max(settings.won, scheduleWon);
  const displayDrawn = Math.max(settings.drawn, scheduleDrawn);
  const displayLost = Math.max(settings.lost, scheduleLost);
  const displayGoalsFor = Math.max(settings.goalsFor, scheduleGoalsFor);
  const displayGoalsAgainst = Math.max(settings.goalsAgainst, scheduleGoalsAgainst);

  const winPercentage = displayTotalPlayed > 0 
    ? Math.round((displayWon / displayTotalPlayed) * 100) 
    : 0;
  const goalDifference = displayGoalsFor - displayGoalsAgainst;

  const handleSyncStatsFromSchedule = async () => {
    if (!isAdmin) return;
    const syncedTotal = Math.max(settings.totalPlayed, scheduleTotalPlayed);
    const syncedWon = Math.max(settings.won, scheduleWon);
    const syncedDrawn = Math.max(settings.drawn, scheduleDrawn);
    const syncedLost = Math.max(settings.lost, scheduleLost);
    const syncedGF = Math.max(settings.goalsFor, scheduleGoalsFor);
    const syncedGA = Math.max(settings.goalsAgainst, scheduleGoalsAgainst);

    await updateClubSettings({
      totalPlayed: syncedTotal,
      won: syncedWon,
      drawn: syncedDrawn,
      lost: syncedLost,
      goalsFor: syncedGF,
      goalsAgainst: syncedGA
    });
    alert('Statistik klub berhasil disinkronkan dengan seluruh jadwal pertandingan selesai!');
  };

  const handleSaveStats = async () => {
    await updateClubSettings({
      totalPlayed: Number(tempStats.totalPlayed),
      won: Number(tempStats.won),
      drawn: Number(tempStats.drawn),
      lost: Number(tempStats.lost),
      goalsFor: Number(tempStats.goalsFor),
      goalsAgainst: Number(tempStats.goalsAgainst)
    });
    setShowEditStatsModal(false);
    alert('Statistik klub berhasil diperbarui di Firebase!');
  };

  const handleCreateSession = async () => {
    if (!newSessionTitle) return;
    const finalLocation = `${newSessionVenue} (Pukul ${newSessionTime})`;
    const newSession: AttendanceSession = {
      id: 'att-' + Date.now(),
      title: newSessionTitle,
      type: newSessionType,
      date: newSessionDate,
      location: finalLocation,
      records: {},
      closed: false,
      createdAt: new Date().toISOString()
    };
    await createAttendanceSession(newSession);
    setSelectedSessionId(newSession.id);
    setShowNewSessionModal(false);
  };

  // Calculate attendance summary for current active session
  const totalSquad = players.length;
  const sessionRecords = activeSession?.records || {};
  let hadirCount = 0;
  let izinCount = 0;
  let sakitCount = 0;
  let alpaCount = 0;

  players.forEach((p) => {
    const status = sessionRecords[p.id]?.status;
    if (status === 'hadir') hadirCount++;
    else if (status === 'izin') izinCount++;
    else if (status === 'sakit') sakitCount++;
    else alpaCount++;
  });

  const filteredAttendancePlayers = players.filter((p) => {
    if (!searchAttendanceQuery.trim()) return true;
    const q = searchAttendanceQuery.toLowerCase();
    return p.name.toLowerCase().includes(q) || String(p.jerseyNumber).includes(q);
  });

  return (
    <div className="space-y-5 pb-24 text-slate-100 animate-in fade-in">
      {/* Header & Category Buttons per Request 6 */}
      <div className="bg-[#10174B]/75 border border-[#DABA6A]/25 p-4 rounded-2xl backdrop-blur-xl space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-['Teko'] text-2xl font-bold tracking-wide text-white uppercase leading-none flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-[#DABA6A]" /> Statistik & Data Klub IRGAS FC
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Rekapitulasi performa laga, absensi kehadiran realtime, dan polling
            </p>
          </div>

          {isAdmin && activeSubTab === 'match' && (
            <button
              onClick={() => {
                setTempStats({
                  totalPlayed: settings.totalPlayed,
                  won: settings.won,
                  drawn: settings.drawn,
                  lost: settings.lost,
                  goalsFor: settings.goalsFor,
                  goalsAgainst: settings.goalsAgainst
                });
                setShowEditStatsModal(true);
              }}
              className="px-2.5 py-1 rounded-lg bg-[#DABA6A]/20 border border-[#DABA6A]/40 text-[#F0DC9E] text-xs font-bold hover:bg-[#DABA6A]/30 transition-colors cursor-pointer"
            >
              Edit Angka Statistik
            </button>
          )}
        </div>

        {/* 3 Rich Category Buttons styled like PlayersTab Buttons per Request 6 */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
          {/* 1. Hasil Main Klub */}
          <button
            type="button"
            onClick={() => setActiveSubTab('match')}
            className={`relative p-3.5 sm:p-4 rounded-2xl flex items-center justify-between transition-all cursor-pointer shadow-lg border text-left group active:scale-[0.98] ${
              activeSubTab === 'match'
                ? 'bg-gradient-to-br from-[#10174B] via-[#162060] to-[#0A0F33] border-[#DABA6A] ring-2 ring-[#DABA6A]/50 shadow-[#DABA6A]/20'
                : 'bg-[#0A0F33]/80 border-[#162060] hover:border-[#DABA6A]/40'
            }`}
          >
            {activeSubTab === 'match' && (
              <span className="absolute top-0 left-4 right-4 h-1 bg-gradient-to-r from-[#FFF5D6] via-[#DABA6A] to-[#C5A04D] rounded-b shadow-[0_0_8px_rgba(218,186,106,0.6)]" />
            )}
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl ${
                activeSubTab === 'match' 
                  ? 'bg-gold-btn text-[#06091F] shadow-md' 
                  : 'bg-[#06091F] text-[#DABA6A] group-hover:bg-[#10174B]'
              }`}>
                <Trophy className="w-5 h-5 shrink-0" />
              </div>
              <div>
                <div className="font-['Teko'] text-lg sm:text-xl font-bold tracking-wide uppercase leading-tight text-white group-hover:text-[#F0DC9E]">
                  Hasil Main Klub
                </div>
                <div className="text-[10px] text-[#F0DC9E]/80 font-medium">
                  Laga & Performa Tim
                </div>
              </div>
            </div>
            <div className="px-2.5 py-1 rounded-xl bg-[#06091F]/90 border border-[#DABA6A]/30 text-xs font-black text-[#DABA6A]">
              {settings.totalPlayed} Laga
            </div>
          </button>

          {/* 2. Kehadiran Pemain */}
          <button
            type="button"
            onClick={() => setActiveSubTab('attendance')}
            className={`relative p-3.5 sm:p-4 rounded-2xl flex items-center justify-between transition-all cursor-pointer shadow-lg border text-left group active:scale-[0.98] ${
              activeSubTab === 'attendance'
                ? 'bg-gradient-to-br from-[#10174B] via-[#141F61] to-[#0A0F33] border-[#E6CB82] ring-2 ring-[#E6CB82]/50 shadow-[#DABA6A]/20'
                : 'bg-[#0A0F33]/80 border-[#162060] hover:border-[#DABA6A]/40'
            }`}
          >
            {activeSubTab === 'attendance' && (
              <span className="absolute top-0 left-4 right-4 h-1 bg-gradient-to-r from-[#FFF5D6] via-[#E6CB82] to-[#B89542] rounded-b shadow-[0_0_8px_rgba(218,186,106,0.6)]" />
            )}
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl ${
                activeSubTab === 'attendance' 
                  ? 'bg-[#E6CB82] text-[#0A0F33] shadow-md' 
                  : 'bg-[#06091F] text-[#E6CB82] group-hover:bg-[#10174B]'
              }`}>
                <Users className="w-5 h-5 shrink-0" />
              </div>
              <div>
                <div className="font-['Teko'] text-lg sm:text-xl font-bold tracking-wide uppercase leading-tight text-white group-hover:text-[#F0DC9E]">
                  Kehadiran Pemain
                </div>
                <div className="text-[10px] text-[#F0DC9E]/80 font-medium">
                  Absensi Presensi Realtime
                </div>
              </div>
            </div>
            <div className="px-2.5 py-1 rounded-xl bg-[#06091F]/90 border border-[#DABA6A]/30 text-xs font-black text-[#DABA6A]">
              {attendance.length} Sesi
            </div>
          </button>

          {/* 3. Polling Pemain */}
          <button
            type="button"
            onClick={() => setActiveSubTab('poll')}
            className={`relative p-3.5 sm:p-4 rounded-2xl flex items-center justify-between transition-all cursor-pointer shadow-lg border text-left group active:scale-[0.98] ${
              activeSubTab === 'poll'
                ? 'bg-gradient-to-br from-[#10174B] via-[#241A5C] to-[#0A0F33] border-[#DABA6A] ring-2 ring-[#DABA6A]/50 shadow-[#DABA6A]/20'
                : 'bg-[#0A0F33]/80 border-[#162060] hover:border-[#DABA6A]/40'
            }`}
          >
            {activeSubTab === 'poll' && (
              <span className="absolute top-0 left-4 right-4 h-1 bg-gradient-to-r from-[#FFF5D6] via-[#DABA6A] to-[#9E7E32] rounded-b shadow-[0_0_8px_rgba(218,186,106,0.6)]" />
            )}
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl ${
                activeSubTab === 'poll' 
                  ? 'bg-gold-btn text-[#06091F] shadow-md' 
                  : 'bg-[#06091F] text-[#DABA6A] group-hover:bg-[#10174B]'
              }`}>
                <Vote className="w-5 h-5 shrink-0" />
              </div>
              <div>
                <div className="font-['Teko'] text-lg sm:text-xl font-bold tracking-wide uppercase leading-tight text-white group-hover:text-[#F0DC9E]">
                  Polling Pemain
                </div>
                <div className="text-[10px] text-purple-300/80 font-medium">
                  Vote MOTM & Suara Klub
                </div>
              </div>
            </div>
            <div className="px-2.5 py-1 rounded-xl bg-slate-950/80 border border-purple-500/30 text-xs font-black text-purple-400">
              {poll.status === 'active' ? 'Aktif' : 'Tutup'}
            </div>
          </button>
        </div>
      </div>

      {/* SUBTAB 1: MATCH RECORD & STATS */}
      {activeSubTab === 'match' && (
        <div className="space-y-4">
          {/* Header Sync Banner with Schedule per Request 6 */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 sm:p-3.5 rounded-2xl bg-gradient-to-r from-[#06091F] via-[#10174B]/90 to-[#06091F] border border-[#DABA6A]/30 text-xs shadow-lg">
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                <CheckCircle2 className="w-4 h-4" />
              </span>
              <div>
                <span className="font-bold text-white block text-xs sm:text-sm">
                  Rekap Statistik Klub Sinkron Realtime dengan Jadwal
                </span>
                <span className="text-[10px] text-[#F0DC9E]">
                  {scheduleTotalPlayed > 0 
                    ? `Terdata ${scheduleTotalPlayed} laga selesai di jadwal (${scheduleWon} Menang, ${scheduleDrawn} Seri, ${scheduleLost} Kalah) • ${scheduleGoalsFor} Gol`
                    : 'Otomatis tersinkronisasi setiap ada pertandingan selesai di kalender jadwal'}
                </span>
              </div>
            </div>
            {isAdmin && (
              <button
                type="button"
                onClick={handleSyncStatsFromSchedule}
                className="px-3 py-1.5 rounded-xl bg-gold-btn text-[#06091F] text-[11px] font-black flex items-center gap-1.5 shadow active:scale-95 transition-all cursor-pointer"
                title="Sinkronkan data statistik ke Firebase"
              >
                <TrendingUp className="w-3.5 h-3.5 text-[#06091F]" />
                <span>Sinkronkan ke Firebase</span>
              </button>
            )}
          </div>

          {/* Main 4 Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {/* Total Main */}
            <div className="bg-gradient-to-b from-[#10174B]/90 to-[#0A0F33] border border-[#DABA6A]/30 p-4 rounded-2xl shadow-xl flex flex-col items-center text-center">
              <span className="text-[11px] font-bold text-[#DABA6A] uppercase tracking-wider">Total Bermain</span>
              <span className="font-['Teko'] text-4xl sm:text-5xl font-black text-white leading-none mt-1">
                {displayTotalPlayed}
              </span>
              <span className="text-[10px] text-slate-400 mt-1">Pertandingan Resmi</span>
            </div>

            {/* Menang */}
            <div className="bg-gradient-to-b from-[#0A2618]/90 to-[#06180F] border border-emerald-500/40 p-4 rounded-2xl shadow-xl flex flex-col items-center text-center">
              <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">Menang (Win)</span>
              <span className="font-['Teko'] text-4xl sm:text-5xl font-black text-emerald-300 leading-none mt-1">
                {displayWon}
              </span>
              <span className="text-[10px] text-emerald-400/80 font-bold mt-1">Win Rate: {winPercentage}%</span>
            </div>

            {/* Seri */}
            <div className="bg-gradient-to-b from-[#2A200B]/90 to-[#1A1407] border border-[#DABA6A]/40 p-4 rounded-2xl shadow-xl flex flex-col items-center text-center">
              <span className="text-[11px] font-bold text-[#DABA6A] uppercase tracking-wider">Seri (Draw)</span>
              <span className="font-['Teko'] text-4xl sm:text-5xl font-black text-[#F0DC9E] leading-none mt-1">
                {displayDrawn}
              </span>
              <span className="text-[10px] text-slate-400 mt-1">Hasil Imbang</span>
            </div>

            {/* Kalah */}
            <div className="bg-gradient-to-b from-[#2B0E14]/90 to-[#1A080C] border border-rose-500/40 p-4 rounded-2xl shadow-xl flex flex-col items-center text-center">
              <span className="text-[11px] font-bold text-rose-400 uppercase tracking-wider">Kalah (Loss)</span>
              <span className="font-['Teko'] text-4xl sm:text-5xl font-black text-rose-300 leading-none mt-1">
                {displayLost}
              </span>
              <span className="text-[10px] text-slate-400 mt-1">Evaluasi Laga</span>
            </div>
          </div>

          {/* Goal Statistics */}
          <div className="bg-gradient-to-r from-[#06091F] via-[#10174B]/90 to-[#06091F] border border-[#DABA6A]/30 p-4 sm:p-5 rounded-2xl shadow-xl">
            <h3 className="font-['Teko'] text-xl font-bold tracking-wide text-[#F0DC9E] uppercase mb-3 flex items-center gap-2">
              <Flame className="w-5 h-5 text-[#DABA6A]" /> Statistik Produktivitas Gol
            </h3>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Gol Memasukkan</span>
                <div className="font-['Teko'] text-3xl font-black text-emerald-400 leading-none mt-1">
                  +{displayGoalsFor}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Gol Kebobolan</span>
                <div className="font-['Teko'] text-3xl font-black text-rose-400 leading-none mt-1">
                  -{displayGoalsAgainst}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Selisih Gol (GD)</span>
                <div className="font-['Teko'] text-3xl font-black text-sky-400 leading-none mt-1">
                  {goalDifference >= 0 ? `+${goalDifference}` : goalDifference}
                </div>
              </div>
            </div>
          </div>

          {/* Leaderboard Top Scorers, Top Assists & Top Clean Sheets per Request 19 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
            {/* Top Scorers */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl">
              <h4 className="font-['Teko'] text-xl font-bold text-amber-400 uppercase tracking-wide mb-3 flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-400" /> Top Scorer IRGAS FC
              </h4>
              <div className="space-y-2">
                {topScorers.map((p, idx) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between p-2 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center font-black text-[10px] ${
                        idx === 0 ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-300'
                      }`}>
                        {idx + 1}
                      </span>
                      <img src={p.photoUrl} alt={p.name} className="w-8 h-8 rounded-full object-cover border border-sky-400" />
                      <div>
                        <div className="font-bold text-white">{p.name}</div>
                        <div className="text-[10px] text-slate-400">#{p.jerseyNumber} • {p.team === 'irgas_a' ? 'IRGAS A' : 'IRGAS B'}</div>
                      </div>
                    </div>
                    <span className="font-['Teko'] text-2xl font-black text-amber-400 leading-none">
                      {p.goals} <span className="text-[10px] font-sans font-bold text-slate-400">Gol</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Assists */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl">
              <h4 className="font-['Teko'] text-xl font-bold text-sky-400 uppercase tracking-wide mb-3 flex items-center gap-2">
                <Award className="w-4 h-4 text-sky-400" /> Top Assist IRGAS FC
              </h4>
              <div className="space-y-2">
                {topAssists.map((p, idx) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between p-2 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center font-black text-[10px] ${
                        idx === 0 ? 'bg-sky-400 text-slate-950' : 'bg-slate-800 text-slate-300'
                      }`}>
                        {idx + 1}
                      </span>
                      <img src={p.photoUrl} alt={p.name} className="w-8 h-8 rounded-full object-cover border border-sky-400" />
                      <div>
                        <div className="font-bold text-white">{p.name}</div>
                        <div className="text-[10px] text-slate-400">#{p.jerseyNumber} • {p.team === 'irgas_a' ? 'IRGAS A' : 'IRGAS B'}</div>
                      </div>
                    </div>
                    <span className="font-['Teko'] text-2xl font-black text-sky-400 leading-none">
                      {p.assists} <span className="text-[10px] font-sans font-bold text-slate-400">Assist</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Clean Sheets (Kiper Tangguh) per Request 19 */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl">
              <h4 className="font-['Teko'] text-xl font-bold text-emerald-400 uppercase tracking-wide mb-3 flex items-center gap-2">
                <Shield className="w-4 h-4 text-emerald-400" /> Top Clean Sheet (Kiper)
              </h4>
              <div className="space-y-2">
                {topCleanSheets.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-400">Belum ada data cleansheet.</div>
                ) : (
                  topCleanSheets.map((p, idx) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between p-2 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className={`w-5 h-5 rounded-full flex items-center justify-center font-black text-[10px] ${
                          idx === 0 ? 'bg-emerald-400 text-slate-950' : 'bg-slate-800 text-slate-300'
                        }`}>
                          {idx + 1}
                        </span>
                        <img src={p.photoUrl} alt={p.name} className="w-8 h-8 rounded-full object-cover border border-emerald-400" />
                        <div>
                          <div className="font-bold text-white flex items-center gap-1">
                            <span>{p.name}</span>
                            <span className="text-[9px] px-1 rounded bg-slate-800 text-emerald-300 font-extrabold">{p.position}</span>
                          </div>
                          <div className="text-[10px] text-slate-400">#{p.jerseyNumber} • {p.team === 'irgas_a' ? 'IRGAS A' : 'IRGAS B'}</div>
                        </div>
                      </div>
                      <span className="font-['Teko'] text-2xl font-black text-emerald-400 leading-none">
                        {p.cleanSheets || 0} <span className="text-[10px] font-sans font-bold text-slate-400">Nirbobol</span>
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 2: ATTENDANCE & REALTIME KEHADIRAN */}
      {activeSubTab === 'attendance' && (
        <div className="space-y-4">
          {/* Session Selector & Add Session */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-slate-900/90 border border-slate-800 rounded-xl">
            <div className="flex items-center gap-2 flex-1 min-w-[200px]">
              <Calendar className="w-4 h-4 text-sky-400 shrink-0" />
              <select
                value={selectedSessionId}
                onChange={(e) => setSelectedSessionId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
              >
                {attendance.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title} ({s.date})
                  </option>
                ))}
              </select>
            </div>

            {isManagement && (
              <button
                onClick={() => setShowNewSessionModal(true)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shadow"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Buat Sesi Absensi Baru</span>
              </button>
            )}
          </div>

          {/* Active Session Info & Summary Badges */}
          {activeSession && (
            <div className="bg-gradient-to-b from-slate-900 to-[#071330] border border-sky-500/30 rounded-2xl p-4 shadow-xl space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                  <h3 className="font-['Teko'] text-2xl font-bold text-amber-400 uppercase leading-tight">
                    {activeSession.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2 mt-0.5">
                    <p className="text-xs text-slate-300 font-medium flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-amber-400" />
                      {activeSession.location}
                    </p>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(activeSession.location)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-sky-950 border border-sky-400/40 text-[10px] font-bold text-sky-300 hover:text-white hover:bg-sky-900 transition-colors shadow-sm"
                      title="Lihat Rute Lokasi di Google Maps"
                    >
                      <MapPin className="w-2.5 h-2.5 text-sky-400" />
                      <span>Rute Maps</span>
                      <ExternalLink className="w-2.5 h-2.5 text-slate-400" />
                    </a>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-sky-500/20 text-sky-300 border border-sky-500/40">
                  Tanggal: {activeSession.date}
                </span>
              </div>

              {/* Attendance Counts */}
              <div className="grid grid-cols-4 gap-2 text-center text-xs">
                <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                  <div className="font-bold text-emerald-400 text-[10px] uppercase">Hadir</div>
                  <div className="font-['Teko'] text-2xl font-black text-emerald-300 leading-none mt-0.5">
                    {hadirCount}
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-sky-500/10 border border-sky-500/30">
                  <div className="font-bold text-sky-400 text-[10px] uppercase">Izin</div>
                  <div className="font-['Teko'] text-2xl font-black text-sky-300 leading-none mt-0.5">
                    {izinCount}
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30">
                  <div className="font-bold text-amber-400 text-[10px] uppercase">Sakit</div>
                  <div className="font-['Teko'] text-2xl font-black text-amber-300 leading-none mt-0.5">
                    {sakitCount}
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/30">
                  <div className="font-bold text-rose-400 text-[10px] uppercase">Alpa</div>
                  <div className="font-['Teko'] text-2xl font-black text-rose-300 leading-none mt-0.5">
                    {alpaCount}
                  </div>
                </div>
              </div>

              {/* Player Check-In Button for Current User if logged in as player */}
              {user?.role === 'player' && (
                <div className="p-3 rounded-xl bg-sky-950/60 border border-sky-400/40 text-xs">
                  <div className="font-bold text-sky-300 mb-2">Check-in Kehadiran Anda ({user.displayName}):</div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(['hadir', 'izin', 'sakit', 'alpa'] as AttendanceStatus[]).map((st) => (
                      <button
                        key={st}
                        onClick={() => recordAttendance(activeSession.id, user.uid, st)}
                        className={`py-1.5 rounded-lg text-xs font-bold uppercase transition-all ${
                          sessionRecords[user.uid]?.status === st
                            ? 'bg-amber-400 text-slate-950 font-black shadow'
                            : 'bg-slate-900 border border-slate-700 text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Squad List Attendance Table */}
              <div className="space-y-2 pt-2">
                <div className="text-xs font-bold text-slate-300 flex items-center justify-between">
                  <span>Daftar Pemain & Status Realtime ({filteredAttendancePlayers.length}/{players.length} Pemain):</span>
                  {isManagement && <span className="text-[10px] text-amber-400 font-semibold">*Klik status untuk mengubah</span>}
                </div>

                {/* Realtime Search Bar per Request 18 */}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Cari nama pemain atau nomor punggung..."
                    value={searchAttendanceQuery}
                    onChange={(e) => setSearchAttendanceQuery(e.target.value)}
                    className="w-full pl-8 pr-7 py-1.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
                  />
                  {searchAttendanceQuery && (
                    <button
                      onClick={() => setSearchAttendanceQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs"
                    >
                      ✕
                    </button>
                  )}
                </div>

                <div className="space-y-1.5 max-h-[420px] overflow-y-auto pr-1">
                  {filteredAttendancePlayers.map((player) => {
                    const record = sessionRecords[player.id];
                    const currentStatus: AttendanceStatus = record?.status || 'alpa';

                    return (
                      <div
                        key={player.id}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80 text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          <img
                            src={player.photoUrl}
                            alt={player.name}
                            className="w-8 h-8 rounded-full object-cover border border-sky-400 shrink-0"
                          />
                          <div>
                            <div className="font-bold text-white flex items-center gap-1.5">
                              <span>{player.name}</span>
                              <span className="text-[9px] px-1 rounded bg-slate-800 text-sky-300 font-extrabold">
                                #{player.jerseyNumber}
                              </span>
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {player.team === 'irgas_a' ? 'IRGAS A' : 'IRGAS B'} • {player.position}
                              {record?.note && <span className="text-amber-300 ml-1">({record.note})</span>}
                            </div>
                          </div>
                        </div>

                        {/* Status Toggle / Badge */}
                        {isManagement ? (
                          <div className="flex gap-1 shrink-0">
                            {(['hadir', 'izin', 'sakit', 'alpa'] as AttendanceStatus[]).map((st) => (
                              <button
                                key={st}
                                onClick={() => recordAttendance(activeSession.id, player.id, st)}
                                className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase transition-all ${
                                  currentStatus === st
                                    ? st === 'hadir'
                                      ? 'bg-emerald-500 text-slate-950 font-black'
                                      : st === 'izin'
                                      ? 'bg-sky-500 text-slate-950 font-black'
                                      : st === 'sakit'
                                      ? 'bg-amber-500 text-slate-950 font-black'
                                      : 'bg-rose-500 text-white font-black'
                                    : 'bg-slate-900 text-slate-500 border border-slate-800 hover:text-slate-300'
                                }`}
                              >
                                {st}
                              </button>
                            ))}
                          </div>
                        ) : (
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                            currentStatus === 'hadir'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                              : currentStatus === 'izin'
                              ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                              : currentStatus === 'sakit'
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                              : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                          }`}>
                            {currentStatus}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 3: POLLING PEMAIN TERBAIK FULL STATS */}
      {activeSubTab === 'poll' && (
        <div className="space-y-4">
          <div className="bg-gradient-to-b from-slate-900 to-[#071330] border border-amber-500/30 rounded-2xl p-4 sm:p-5 shadow-xl space-y-4">
            <div>
              <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest block">
                Statistik Pemilihan Resmi
              </span>
              <h3 className="font-['Teko'] text-2xl font-bold text-white uppercase leading-none">
                {poll.title}
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                Total Suara Masuk: {poll.options.reduce((s, o) => s + (o.votesCount || 0), 0)} suara oleh jajaran pengurus & manajemen.
              </p>
            </div>

            <div className="space-y-3">
              {poll.options.map((opt) => {
                const totalVotes = poll.options.reduce((s, o) => s + (o.votesCount || 0), 0);
                const pct = totalVotes > 0 ? Math.round((opt.votesCount / totalVotes) * 100) : 0;

                return (
                  <div key={opt.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <img src={opt.photoUrl} alt={opt.name} className="w-8 h-8 rounded-full object-cover border border-amber-400" />
                        <div>
                          <div className="font-bold text-white">{opt.name} (#{opt.jerseyNumber})</div>
                          <div className="text-[10px] text-slate-400">{opt.team === 'irgas_a' ? 'IRGAS FC A' : 'IRGAS FC B'}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="font-['Teko'] text-xl font-bold text-amber-400">{opt.votesCount} Suara</span>
                        <span className="text-[10px] text-slate-400 block">({pct}%)</span>
                      </div>
                    </div>

                    {/* Bar */}
                    <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-sky-500 to-amber-400 h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* MODAL: EDIT MAIN MATCH STATS */}
      {showEditStatsModal && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
          <div className="w-full max-w-sm my-auto bg-slate-900 border border-amber-500/40 rounded-2xl p-5 shadow-2xl text-white space-y-3 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-['Teko'] text-xl font-bold text-amber-400 uppercase">
                Edit Statistik Total Pertandingan
              </h3>
              <button onClick={() => setShowEditStatsModal(false)} className="text-slate-400 hover:text-white cursor-pointer">✕</button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label className="font-semibold text-slate-300 block mb-1">Total Bermain:</label>
                <input
                  type="number"
                  value={tempStats.totalPlayed}
                  onChange={(e) => setTempStats({ ...tempStats, totalPlayed: Number(e.target.value) })}
                  className="w-full p-2 bg-slate-950 border border-slate-700 rounded text-white"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-300 block mb-1">Menang:</label>
                <input
                  type="number"
                  value={tempStats.won}
                  onChange={(e) => setTempStats({ ...tempStats, won: Number(e.target.value) })}
                  className="w-full p-2 bg-slate-950 border border-slate-700 rounded text-white"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-300 block mb-1">Seri:</label>
                <input
                  type="number"
                  value={tempStats.drawn}
                  onChange={(e) => setTempStats({ ...tempStats, drawn: Number(e.target.value) })}
                  className="w-full p-2 bg-slate-950 border border-slate-700 rounded text-white"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-300 block mb-1">Kalah:</label>
                <input
                  type="number"
                  value={tempStats.lost}
                  onChange={(e) => setTempStats({ ...tempStats, lost: Number(e.target.value) })}
                  className="w-full p-2 bg-slate-950 border border-slate-700 rounded text-white"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-300 block mb-1">Gol Memasukkan:</label>
                <input
                  type="number"
                  value={tempStats.goalsFor}
                  onChange={(e) => setTempStats({ ...tempStats, goalsFor: Number(e.target.value) })}
                  className="w-full p-2 bg-slate-950 border border-slate-700 rounded text-white"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-300 block mb-1">Gol Kebobolan:</label>
                <input
                  type="number"
                  value={tempStats.goalsAgainst}
                  onChange={(e) => setTempStats({ ...tempStats, goalsAgainst: Number(e.target.value) })}
                  className="w-full p-2 bg-slate-950 border border-slate-700 rounded text-white"
                />
              </div>
            </div>

            <button
              onClick={handleSaveStats}
              className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs cursor-pointer"
            >
              Simpan ke Database Firebase
            </button>
          </div>
        </div>,
        document.body
      )}

      {/* MODAL: CREATE NEW ATTENDANCE SESSION */}
      {showNewSessionModal && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
          <div className="w-full max-w-sm my-auto bg-slate-900 border border-sky-400/40 rounded-2xl p-5 shadow-2xl text-white space-y-3 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-['Teko'] text-xl font-bold text-sky-400 uppercase">
                Buat Sesi Absensi Kehadiran Baru
              </h3>
              <button onClick={() => setShowNewSessionModal(false)} className="text-slate-400 hover:text-white cursor-pointer">✕</button>
            </div>

            <div className="space-y-2 text-xs">
              <div>
                <label className="font-semibold text-slate-300 block mb-1">Judul Sesi Absensi:</label>
                <input
                  type="text"
                  value={newSessionTitle}
                  onChange={(e) => setNewSessionTitle(e.target.value)}
                  className="w-full p-2 bg-slate-950 border border-slate-700 rounded text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Jenis Sesi:</label>
                  <select
                    value={newSessionType}
                    onChange={(e) => setNewSessionType(e.target.value as 'latihan' | 'pertandingan')}
                    className="w-full p-2 bg-slate-950 border border-slate-700 rounded text-white"
                  >
                    <option value="latihan">Latihan Tim</option>
                    <option value="pertandingan">Pertandingan</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Tanggal:</label>
                  <input
                    type="date"
                    value={newSessionDate}
                    onChange={(e) => setNewSessionDate(e.target.value)}
                    className="w-full p-2 bg-slate-950 border border-slate-700 rounded text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Lokasi / Lapangan:</label>
                  <input
                    type="text"
                    value={newSessionVenue}
                    onChange={(e) => setNewSessionVenue(e.target.value)}
                    placeholder="Contoh: Lapangan Assoy Arena Dadap"
                    className="w-full p-2 bg-slate-950 border border-slate-700 rounded text-white text-xs"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Pilihan Jam Latihan/Main:</label>
                  <select
                    value={newSessionTime}
                    onChange={(e) => setNewSessionTime(e.target.value)}
                    className="w-full p-2 bg-slate-950 border border-slate-700 rounded text-white text-xs"
                  >
                    <option value="06:30 WIB">06:30 WIB (Pagi)</option>
                    <option value="07:00 WIB">07:00 WIB (Pagi)</option>
                    <option value="07:30 WIB">07:30 WIB (Pagi)</option>
                    <option value="08:00 WIB">08:00 WIB (Pagi)</option>
                    <option value="15:30 WIB">15:30 WIB (Sore)</option>
                    <option value="16:00 WIB">16:00 WIB (Sore)</option>
                    <option value="16:30 WIB">16:30 WIB (Sore)</option>
                    <option value="19:30 WIB">19:30 WIB (Malam)</option>
                    <option value="20:00 WIB">20:00 WIB (Malam)</option>
                    <option value="20:30 WIB">20:30 WIB (Malam)</option>
                  </select>
                </div>
              </div>
            </div>

            <button
              onClick={handleCreateSession}
              className="w-full py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-lg text-xs cursor-pointer"
            >
              Mulai Sesi Absensi Realtime
            </button>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
