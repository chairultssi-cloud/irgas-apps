import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../../context/AppContext';
import { IrgasLogo } from '../IrgasLogo';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Trophy, 
  Plus, 
  Edit3, 
  Trash2, 
  ChevronRight, 
  Sparkles, 
  Users, 
  Upload, 
  ExternalLink 
} from 'lucide-react';
import { MatchEvent, SubMatch } from '../../types';
import { processImageFile } from '../../utils/imageUpload';

const STADIUM_PRESETS = [
  { name: 'Stadion Mini Dadap - Dadap Gg Assoy', query: 'Stadion Mini Dadap Kosambi Tangerang' },
  { name: 'Lapangan Assoy Arena Dadap', query: 'Gang Assoy Dadap Kosambi Tangerang' },
  { name: 'Stadion Mini Kosambi - Tangerang Utara', query: 'Stadion Mini Kosambi Tangerang' },
  { name: 'Stadion Mini Teluknaga', query: 'Stadion Mini Teluknaga Tangerang' },
  { name: 'Stadion Benteng Reborn Kota Tangerang', query: 'Stadion Benteng Reborn Kota Tangerang' },
  { name: 'Indomilk Arena Stadium Tangerang', query: 'Indomilk Arena Stadium Tangerang' },
  { name: 'Lapangan Tunas Jaya Salembaran', query: 'Salembaran Jaya Kosambi Tangerang' }
];

export const ScheduleTab: React.FC<{
  selectedMatch: MatchEvent | null;
  onSelectMatch: (m: MatchEvent | null) => void;
}> = ({ selectedMatch, onSelectMatch }) => {
  const { matches, saveMatch, deleteMatch, isAdmin, isManagement, settings } = useApp();
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'finished'>('all');

  // Edit / Create Match Modal
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<MatchEvent | null>(null);
  const [highlightMediaUploading, setHighlightMediaUploading] = useState(false);
  const [showMapInModal, setShowMapInModal] = useState(false);

  // Prevent background scroll when modal open
  useEffect(() => {
    if (showEditModal || selectedMatch) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [showEditModal, selectedMatch]);

  const filteredMatches = matches.filter((m) => {
    if (filter === 'all') return true;
    return m.status === filter;
  });

  const handleCreateNewEvent = () => {
    const newEvent: MatchEvent = {
      id: 'event-' + Date.now(),
      title: 'MATCHDAY TROFEO UTARA 2026',
      date: new Date().toISOString().split('T')[0],
      time: '15:30 WIB',
      location: 'Stadion Mini Dadap - Dadap Gg Assoy',
      status: 'upcoming',
      matches: [
        {
          id: 'sub-1',
          title: 'Match 1: IRGAS FC A vs Lawan A',
          homeTeam: 'IRGAS FC A',
          awayTeam: 'Lawan A',
          scoreHome: null,
          scoreAway: null,
          status: 'upcoming',
          time: '15:30 WIB'
        },
        {
          id: 'sub-2',
          title: 'Match 2: IRGAS FC B vs Lawan B',
          homeTeam: 'IRGAS FC B',
          awayTeam: 'Lawan B',
          scoreHome: null,
          scoreAway: null,
          status: 'upcoming',
          time: '16:45 WIB'
        }
      ],
      highlightSummary: 'Pertandingan 2 babak seru di Lapangan Assoy Dadap.',
      createdAt: new Date().toISOString()
    };
    setEditingEvent(newEvent);
    setShowEditModal(true);
  };

  return (
    <div className="space-y-5 pb-24 text-slate-100 animate-in fade-in">
      {/* Header & Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#10174B]/75 border border-[#DABA6A]/25 p-4 rounded-2xl backdrop-blur-xl shadow-xl">
        <div>
          <h2 className="font-['Teko'] text-2xl font-bold tracking-wide text-white uppercase leading-none flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#DABA6A]" /> Jadwal Pertandingan IRGAS FC
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Satu jadwal terdiri dari 2 pertandingan resmi (IRGAS A & IRGAS B)
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Status Filter */}
          <div className="flex bg-[#06091F]/90 border border-[#162060] rounded-xl p-1 text-xs">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                filter === 'all' ? 'bg-gold-btn text-[#06091F] font-black shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Semua
            </button>
            <button
              onClick={() => setFilter('upcoming')}
              className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                filter === 'upcoming' ? 'bg-gold-btn text-[#06091F] font-black shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Mendatang
            </button>
            <button
              onClick={() => setFilter('finished')}
              className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                filter === 'finished' ? 'bg-gold-btn text-[#06091F] font-black shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Selesai
            </button>
          </div>

          {/* Add Match Event (Management & Admin) */}
          {isManagement && (
            <button
              onClick={handleCreateNewEvent}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gold-btn text-[#06091F] text-xs font-black shadow-lg transition-transform active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#06091F]" />
              <span className="hidden sm:inline">Tambah Jadwal</span>
            </button>
          )}
        </div>
      </div>

      {/* List of Match Events */}
      <div className="space-y-4">
        {filteredMatches.length === 0 ? (
          <div className="p-8 text-center bg-slate-900/60 border border-slate-800 rounded-2xl text-slate-400 text-xs">
            Tidak ada jadwal pertandingan pada kategori ini.
          </div>
        ) : (
          filteredMatches.map((event) => (
            <div
              key={event.id}
              className="bg-gradient-to-b from-[#10174B]/85 via-[#0A0F33] to-[#06091F] border border-[#DABA6A]/25 hover:border-[#DABA6A]/60 rounded-2xl p-4 sm:p-5 shadow-xl transition-all"
            >
              {/* Event Top Meta */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DABA6A]/15 pb-3 mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                      event.status === 'finished'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-[#DABA6A]/20 text-[#F0DC9E] border border-[#DABA6A]/40'
                    }`}>
                      {event.status === 'finished' ? 'Selesai' : 'Akan Datang'}
                    </span>
                    <h3 className="font-['Teko'] text-xl sm:text-2xl font-bold tracking-wide text-white uppercase">
                      {event.title}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 mt-1">
                    <span className="flex items-center gap-1 font-medium text-[#F0DC9E]">
                      <Calendar className="w-3.5 h-3.5 text-[#DABA6A]" /> {event.date} • {event.time}
                    </span>
                    <span className="flex items-center gap-1 font-medium text-[#DABA6A]">
                      <MapPin className="w-3.5 h-3.5 text-[#DABA6A]" /> {event.location}
                    </span>
                    <a
                      href={event.mapUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.location)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#06091F]/90 border border-[#DABA6A]/40 text-[10px] font-bold text-[#F0DC9E] hover:text-white hover:bg-[#182570] transition-colors shadow-sm"
                      title="Lihat Rute di Google Maps"
                    >
                      <MapPin className="w-2.5 h-2.5 text-[#DABA6A]" />
                      <span>Rute Maps</span>
                      <ExternalLink className="w-2.5 h-2.5 text-slate-400" />
                    </a>
                  </div>
                </div>

                {/* Management Action Buttons */}
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onSelectMatch(event)}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#182570]/50 border border-[#DABA6A]/40 hover:bg-[#182570] text-[#F0DC9E] text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#DABA6A]" />
                    <span>Lihat Highlight</span>
                  </button>

                  {isManagement && (
                    <button
                      onClick={() => {
                        setEditingEvent(event);
                        setShowEditModal(true);
                      }}
                      className="p-1.5 rounded-xl bg-slate-800 text-slate-300 hover:text-amber-400 transition-colors"
                      title="Edit Jadwal"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                  )}

                  {(isAdmin || isManagement) && (
                    <button
                      onClick={() => {
                        if (confirm(`Yakin hapus jadwal "${event.title}"?`)) deleteMatch(event.id);
                      }}
                      className="p-1.5 rounded-xl bg-slate-800 text-slate-300 hover:text-rose-400 transition-colors"
                      title="Hapus Jadwal"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Grid 4 Matches in One Schedule: Centered 3-Column Layout per Request 7 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {event.matches.map((sub, idx) => (
                  <div
                    key={sub.id || idx}
                    onClick={() => onSelectMatch(event)}
                    className="cursor-pointer bg-[#080C26]/90 border border-[#162060] hover:border-[#DABA6A]/50 rounded-2xl p-3.5 transition-all group grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-3 shadow-md hover:bg-[#0D1442]"
                  >
                    {/* Home Team */}
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="shrink-0">
                        <IrgasLogo size="sm" customLogoUrl={settings.logoUrl || null} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-black text-[#F0DC9E] leading-tight break-words">
                          {sub.homeTeam}
                        </div>
                        <div className="text-[10px] text-slate-400 font-medium">Match {idx + 1}</div>
                      </div>
                    </div>

                    {/* Score / Time Box: Perfectly Centered */}
                    <div className="px-2.5 sm:px-3.5 py-1 bg-gradient-to-b from-[#10174B] to-[#0A0F33] border border-[#DABA6A]/30 rounded-xl text-center min-w-[76px] sm:min-w-[88px] flex flex-col items-center justify-center shadow-inner">
                      {sub.status === 'finished' ? (
                        <div className="font-['Teko'] text-2xl font-black text-white leading-none tracking-widest">
                          {sub.scoreHome ?? 0} - {sub.scoreAway ?? 0}
                        </div>
                      ) : (
                        <div className="text-[11px] font-bold text-[#F0DC9E] leading-tight">
                          {sub.time}
                        </div>
                      )}
                      <span className="text-[9px] uppercase tracking-wider text-emerald-400 font-extrabold mt-0.5">
                        {sub.status === 'finished' ? 'FT' : 'Jadwal'}
                      </span>
                    </div>

                    {/* Away Team / Lawan */}
                    <div className="flex items-center justify-end gap-2 min-w-0 text-right">
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-black text-slate-100 leading-tight break-words">
                          {sub.awayTeam}
                        </div>
                        <div className="text-[10px] text-slate-400 font-medium">Lawan</div>
                      </div>
                      <div className="shrink-0">
                        {sub.awayLogo ? (
                          <img
                            src={sub.awayLogo}
                            alt={sub.awayTeam}
                            className="w-8 h-8 rounded-full object-cover border border-[#DABA6A]/60 shadow-sm"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#10174B] to-[#080C26] border border-[#DABA6A]/30 flex items-center justify-center font-['Teko'] font-bold text-sm text-[#F0DC9E] shadow-sm">
                            {sub.awayTeam ? sub.awayTeam.trim().charAt(0).toUpperCase() : 'VS'}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Highlight summary footer */}
              {event.highlightSummary && (
                <div className="mt-3 pt-2 text-xs text-slate-300 flex items-center justify-between">
                  <span className="truncate pr-2 italic text-slate-400">"{event.highlightSummary}"</span>
                  <button
                    onClick={() => onSelectMatch(event)}
                    className="text-xs font-bold text-[#DABA6A] hover:text-[#F0DC9E] flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <span>Highlight Detail</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* MATCH HIGHLIGHT DETAIL MODAL */}
      {selectedMatch && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-xl my-auto bg-gradient-to-b from-slate-900 to-[#071330] border border-sky-400/50 rounded-2xl overflow-hidden shadow-2xl text-white max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-sky-400 uppercase tracking-widest block">
                  Highlight Pertandingan Detail
                </span>
                <h3 className="font-['Teko'] text-2xl font-bold text-white uppercase leading-none">
                  {selectedMatch.title}
                </h3>
              </div>
              <button
                onClick={() => onSelectMatch(null)}
                className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
              {/* Match Media Banner if available */}
              {selectedMatch.highlightMedia && (
                <div className="relative aspect-video rounded-xl overflow-hidden border border-slate-800">
                  <img
                    src={selectedMatch.highlightMedia}
                    alt="Highlight Action"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end p-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-amber-500 text-slate-950">
                      Dokumentasi Foto & Video Laga
                    </span>
                  </div>
                </div>
              )}

              {/* Match Location & Time with Google Maps Route Button */}
              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5 text-sky-300 font-semibold">
                  <Calendar className="w-4 h-4 text-sky-400" />
                  <span>{selectedMatch.date} • {selectedMatch.time}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5 text-amber-300 font-semibold">
                    <MapPin className="w-4 h-4 text-amber-400" />
                    <span>{selectedMatch.location}</span>
                  </div>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedMatch.location || 'Stadion Mini Dadap')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-950 border border-sky-400/50 text-[10px] font-bold text-sky-300 hover:text-white hover:bg-sky-900 transition-colors shadow-sm"
                    title="Buka Rute di Google Maps"
                  >
                    <MapPin className="w-3 h-3 text-sky-400" />
                    <span>Rute Maps</span>
                    <ExternalLink className="w-2.5 h-2.5 text-slate-400" />
                  </a>
                </div>
              </div>

              {/* 4 Matches Detail List with Scorers & Lineups */}
              <div className="space-y-3">
                <h4 className="font-['Teko'] text-lg font-bold text-amber-300 uppercase tracking-wide">
                  Rincian 4 Pertandingan (Squad A & Squad B)
                </h4>

                {selectedMatch.matches.map((sub, i) => (
                  <div key={sub.id || i} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/90 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-amber-400">{sub.title}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-sky-950 text-sky-300 border border-sky-500/30">
                        {sub.status === 'finished' ? `Skor: ${sub.scoreHome} - ${sub.scoreAway}` : `Pukul ${sub.time}`}
                      </span>
                    </div>

                    {/* Scorers */}
                    {sub.scorers && sub.scorers.length > 0 && (
                      <div className="text-[11px] text-slate-300">
                        <span className="font-bold text-emerald-400">⚽ Pencetak Gol: </span>
                        {sub.scorers.join(', ')}
                      </div>
                    )}

                    {/* Lineup if specified */}
                    {sub.lineup && sub.lineup.length > 0 && (
                      <div className="pt-2 border-t border-slate-900">
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                          <Users className="w-3 h-3 text-sky-400" /> Susunan Pemain (Lineup):
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {sub.lineup.map((player, pIdx) => (
                            <span
                              key={pIdx}
                              className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-[10px] text-slate-200"
                            >
                              #{player.number} {player.name} ({player.position})
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Man of the match */}
              {selectedMatch.manOfTheMatch && (
                <div className="p-3 rounded-xl bg-gradient-to-r from-amber-500/10 to-yellow-500/5 border border-amber-500/30 text-xs">
                  <div className="font-bold text-amber-400 flex items-center gap-1.5 mb-0.5">
                    <Trophy className="w-4 h-4 text-amber-400" /> Man of the Match:
                  </div>
                  <p className="text-slate-200 font-semibold">{selectedMatch.manOfTheMatch}</p>
                </div>
              )}

              {/* Highlight summary */}
              {selectedMatch.highlightSummary && (
                <div className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                  <div className="font-bold text-sky-400 mb-1">Ulasan Pertandingan:</div>
                  <p>{selectedMatch.highlightSummary}</p>
                </div>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* MODAL: EDIT / CREATE MATCH EVENT PER REQUEST 1 */}
      {showEditModal && editingEvent && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-lg my-auto bg-slate-900 border border-sky-400/50 rounded-2xl p-5 shadow-2xl text-white space-y-3 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-['Teko'] text-xl font-bold text-amber-400 uppercase">
                {editingEvent.id.includes('event-') ? 'Edit / Buat Jadwal Pertandingan' : 'Kelola Pertandingan'}
              </h3>
              <button onClick={() => setShowEditModal(false)} className="text-slate-400 hover:text-white cursor-pointer">✕</button>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Nama Jadwal / Turnamen:</label>
              <input
                type="text"
                value={editingEvent.title}
                onChange={(e) => setEditingEvent({ ...editingEvent, title: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Tanggal:</label>
                <input
                  type="date"
                  value={editingEvent.date}
                  onChange={(e) => setEditingEvent({ ...editingEvent, date: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Waktu Mulai:</label>
                <input
                  type="text"
                  value={editingEvent.time}
                  onChange={(e) => setEditingEvent({ ...editingEvent, time: e.target.value })}
                  placeholder="15:30 WIB"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Status:</label>
                <select
                  value={editingEvent.status}
                  onChange={(e) => setEditingEvent({ ...editingEvent, status: e.target.value as 'upcoming' | 'finished' })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
                >
                  <option value="upcoming">Mendatang</option>
                  <option value="finished">Selesai</option>
                </select>
              </div>
            </div>

            {/* Lokasi Pertandingan & Google Maps Integrator per Request 1 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-amber-400" />
                  <span>Lokasi Pertandingan:</span>
                </label>
                <button
                  type="button"
                  onClick={() => setShowMapInModal(!showMapInModal)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-950 border border-sky-400/50 text-[11px] font-bold text-sky-300 hover:text-white hover:bg-sky-900 transition-colors shadow-sm cursor-pointer"
                >
                  <MapPin className="w-3 h-3 text-sky-400" />
                  <span>{showMapInModal ? 'Tutup Peta' : '🗺️ Klik Buka Maps'}</span>
                </button>
              </div>

              <input
                type="text"
                value={editingEvent.location}
                onChange={(e) => setEditingEvent({ ...editingEvent, location: e.target.value })}
                placeholder="Ketik lokasi atau klik pilihan lapangan di bawah..."
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
              />

              {/* Quick Stadium Preset Buttons */}
              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 font-semibold block">
                  🏟️ Pilih Lapangan (Otomatis Peta Google Maps Muncul):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {STADIUM_PRESETS.map((stad) => (
                    <button
                      key={stad.name}
                      type="button"
                      onClick={() => {
                        setEditingEvent({
                          ...editingEvent,
                          location: stad.name
                        });
                        setShowMapInModal(true);
                      }}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                        editingEvent.location === stad.name
                          ? 'bg-amber-400 text-slate-950 shadow'
                          : 'bg-slate-950 border border-slate-800 text-slate-300 hover:border-sky-500/50 hover:text-white'
                      }`}
                    >
                      {stad.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Interactive Google Maps Preview per Request 1 */}
              {showMapInModal && (
                <div className="p-3 bg-slate-950 rounded-xl border border-sky-500/40 space-y-2 animate-in fade-in">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-sky-300 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-emerald-400" />
                      Peta Lokasi Google Maps:
                    </span>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(editingEvent.location || 'Stadion Mini Dadap')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[10px] text-amber-400 hover:text-amber-300 font-bold"
                    >
                      <ExternalLink className="w-3 h-3" />
                      Buka Rute di Google Maps App ↗
                    </a>
                  </div>
                  <div className="relative w-full h-44 rounded-lg overflow-hidden border border-slate-800 shadow-inner bg-slate-900">
                    <iframe
                      title="Google Maps Lapangan"
                      src={`https://www.google.com/maps?q=${encodeURIComponent(editingEvent.location || 'Stadion Mini Dadap Tangerang')}&output=embed`}
                      className="w-full h-full border-0"
                      loading="lazy"
                    />
                  </div>
                  <p className="text-[10px] text-slate-400 italic">
                    Lokasi lapangan langsung sinkron ke peta agar pemain dan pengurus tidak tersesat saat jadwal bertanding.
                  </p>
                </div>
              )}
            </div>

            {/* Matches Editor (Default 2 Matches: IRGAS A & IRGAS B) */}
            <div className="pt-2 border-t border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-amber-300 block">
                  Konfigurasi Pertandingan ({editingEvent.matches.length} Laga):
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const newSub: SubMatch = {
                      id: 'sub-' + Date.now(),
                      title: `Match ${editingEvent.matches.length + 1}`,
                      homeTeam: editingEvent.matches.length % 2 === 0 ? 'IRGAS FC A' : 'IRGAS FC B',
                      awayTeam: 'Tim Lawan',
                      scoreHome: null,
                      scoreAway: null,
                      status: 'upcoming',
                      time: '17:00 WIB'
                    };
                    setEditingEvent({
                      ...editingEvent,
                      matches: [...editingEvent.matches, newSub]
                    });
                  }}
                  className="px-2 py-0.5 rounded bg-sky-600/30 border border-sky-400 text-sky-200 text-[10px] font-bold hover:bg-sky-600"
                >
                  + Tambah Laga
                </button>
              </div>

              {editingEvent.matches.map((sub, sIdx) => (
                <div key={sIdx} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 space-y-2 text-xs relative">
                  <div className="flex items-center justify-between font-bold text-sky-400">
                    <span>Pertandingan {sIdx + 1}</span>
                    {editingEvent.matches.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const next = editingEvent.matches.filter((_, i) => i !== sIdx);
                          setEditingEvent({ ...editingEvent, matches: next });
                        }}
                        className="text-rose-400 hover:text-rose-300 text-[10px]"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Tim Tuan Rumah"
                      value={sub.homeTeam}
                      onChange={(e) => {
                        const nextMatches = [...editingEvent.matches];
                        nextMatches[sIdx].homeTeam = e.target.value;
                        setEditingEvent({ ...editingEvent, matches: nextMatches });
                      }}
                      className="px-2 py-1.5 bg-slate-900 border border-slate-700 rounded text-xs text-white"
                    />
                    <input
                      type="text"
                      placeholder="Tim Tamu / Lawan"
                      value={sub.awayTeam}
                      onChange={(e) => {
                        const nextMatches = [...editingEvent.matches];
                        nextMatches[sIdx].awayTeam = e.target.value;
                        setEditingEvent({ ...editingEvent, matches: nextMatches });
                      }}
                      className="px-2 py-1.5 bg-slate-900 border border-slate-700 rounded text-xs text-white"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="number"
                      placeholder="Skor Kandang"
                      value={sub.scoreHome ?? ''}
                      onChange={(e) => {
                        const nextMatches = [...editingEvent.matches];
                        nextMatches[sIdx].scoreHome = e.target.value === '' ? null : Number(e.target.value);
                        if (nextMatches[sIdx].scoreHome !== null) nextMatches[sIdx].status = 'finished';
                        setEditingEvent({ ...editingEvent, matches: nextMatches });
                      }}
                      className="px-2 py-1 bg-slate-900 border border-slate-700 rounded text-xs text-white"
                    />
                    <input
                      type="number"
                      placeholder="Skor Tandang"
                      value={sub.scoreAway ?? ''}
                      onChange={(e) => {
                        const nextMatches = [...editingEvent.matches];
                        nextMatches[sIdx].scoreAway = e.target.value === '' ? null : Number(e.target.value);
                        setEditingEvent({ ...editingEvent, matches: nextMatches });
                      }}
                      className="px-2 py-1 bg-slate-900 border border-slate-700 rounded text-xs text-white"
                    />
                    <input
                      type="text"
                      placeholder="Waktu Kickoff"
                      value={sub.time}
                      onChange={(e) => {
                        const nextMatches = [...editingEvent.matches];
                        nextMatches[sIdx].time = e.target.value;
                        setEditingEvent({ ...editingEvent, matches: nextMatches });
                      }}
                      className="px-2 py-1 bg-slate-900 border border-slate-700 rounded text-xs text-white"
                    />
                  </div>

                  {/* Opponent Logo Input & Upload per Request 5 */}
                  <div className="flex items-center gap-2 pt-1 border-t border-slate-900">
                    <div className="flex-1">
                      <input
                        type="text"
                        placeholder="URL Logo Tim Lawan (opsional)"
                        value={sub.awayLogo || ''}
                        onChange={(e) => {
                          const nextMatches = [...editingEvent.matches];
                          nextMatches[sIdx].awayLogo = e.target.value;
                          setEditingEvent({ ...editingEvent, matches: nextMatches });
                        }}
                        className="w-full px-2 py-1 bg-slate-900 border border-slate-700 rounded text-[11px] text-white"
                      />
                    </div>
                    <label className="px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[10px] rounded flex items-center gap-1 cursor-pointer shrink-0">
                      <Upload className="w-3 h-3" />
                      <span>Upload Logo Lawan</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const base64 = await processImageFile(f, 800, 800, 0.92);
                          const nextMatches = [...editingEvent.matches];
                          nextMatches[sIdx].awayLogo = base64;
                          setEditingEvent({ ...editingEvent, matches: nextMatches });
                        }}
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>

            {/* Media Upload from phone/PC */}
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Foto/Media Highlight (Upload):</label>
              <label className="w-full py-2.5 px-3 bg-sky-700 hover:bg-sky-600 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow">
                <Upload className="w-4 h-4" />
                <span>{highlightMediaUploading ? 'Memproses gambar...' : 'Pilih Foto dari Galeri HP / Komputer'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    setHighlightMediaUploading(true);
                    try {
                      const dataUrl = await processImageFile(f, 1600, 900, 0.92);
                      setEditingEvent({ ...editingEvent, highlightMedia: dataUrl });
                    } finally {
                      setHighlightMediaUploading(false);
                    }
                  }}
                />
              </label>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Ringkasan Highlight:</label>
              <textarea
                rows={3}
                value={editingEvent.highlightSummary || ''}
                onChange={(e) => setEditingEvent({ ...editingEvent, highlightSummary: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
              />
            </div>

            <div className="space-y-2 pt-1">
              <button
                onClick={async () => {
                  await saveMatch(editingEvent);
                  setShowEditModal(false);
                }}
                className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs cursor-pointer shadow-lg active:scale-95 transition-all"
              >
                Simpan Jadwal ke Firebase
              </button>

              {(isAdmin || isManagement) && matches.some((m) => m.id === editingEvent.id) && (
                <button
                  type="button"
                  onClick={async () => {
                    if (confirm(`Yakin hapus jadwal "${editingEvent.title}" dari Firebase?`)) {
                      await deleteMatch(editingEvent.id);
                      setShowEditModal(false);
                    }
                  }}
                  className="w-full py-2 bg-rose-600/20 hover:bg-rose-600 border border-rose-500/40 hover:border-rose-500 text-rose-300 hover:text-white font-bold rounded-lg text-xs cursor-pointer transition-all flex items-center justify-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus Jadwal Ini dari Firebase</span>
                </button>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
