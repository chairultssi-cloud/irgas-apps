import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../../context/AppContext';
import { IrgasLogo } from '../IrgasLogo';
import { 
  Trophy, 
  Vote, 
  Newspaper, 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Edit3, 
  Trash2, 
  Upload, 
  MapPin, 
  Sparkles, 
  ExternalLink,
  ShieldCheck,
  ShieldAlert,
  Lock,
  ArrowRight,
  Heart,
  Award
} from 'lucide-react';
import { BannerSlide, MatchEvent, Legend, NewsArticle, PollOption, PlayerPoll } from '../../types';
import { processImageFile } from '../../utils/imageUpload';
import confetti from 'canvas-confetti';

export const HomeTab: React.FC<{ 
  onSelectMatch: (m: MatchEvent) => void;
  onOpenAdminPanel?: () => void;
}> = ({ onSelectMatch, onOpenAdminPanel }) => {
  const { 
    settings, 
    updateClubSettings, 
    matches, 
    saveMatch,
    poll, 
    voteInPoll, 
    savePoll,
    news, 
    saveNews, 
    deleteNews,
    legends, 
    saveLegend, 
    deleteLegend,
    isAdmin, 
    isManagement, 
    user,
    allUsers
  } = useApp();

  const pendingUsersCount = Array.isArray(allUsers) ? allUsers.filter((u) => u && u.status === 'pending').length : 0;

  // Banner slider state
  const [activeSlide, setActiveSlide] = useState(0);
  const banners = settings.banners || [];

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % banners.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [banners.length]);

  // Modals state
  const [showBannerEditModal, setShowBannerEditModal] = useState(false);
  const [editingBanner, setEditingBanner] = useState<BannerSlide | null>(null);
  const [bannerUploading, setBannerUploading] = useState(false);
  const [savingBanner, setSavingBanner] = useState(false);

  const [selectedNews, setSelectedNews] = useState<NewsArticle | null>(null);
  const [showNewsModal, setShowNewsModal] = useState(false);
  const [editingNews, setEditingNews] = useState<NewsArticle | null>(null);
  const [newsUploading, setNewsUploading] = useState(false);

  const [selectedLegend, setSelectedLegend] = useState<Legend | null>(null);
  const [showLegendModal, setShowLegendModal] = useState(false);
  const [editingLegend, setEditingLegend] = useState<Legend | null>(null);
  const [legendUploading, setLegendUploading] = useState(false);

  // In Memoriam Title edit state
  const [showEditLegendTitleModal, setShowEditLegendTitleModal] = useState(false);
  const [customBadge, setCustomBadge] = useState(settings.legendSectionBadge || 'In Memoriam • Abadi di Hati');
  const [customTitle, setCustomTitle] = useState(settings.legendSectionTitle || 'Legend In Memory (In Memoriam)');
  const [customSubtitle, setCustomSubtitle] = useState(settings.legendSectionSubtitle || 'Mengenang para pendiri, sesepuh, dan pemain IRGAS FC Dadap Gg Assoy yang telah berpulang ke Rahmatullah. Jasa-jasa, perjuangan, dan dedikasi mereka begitu berarti dan abadi selamanya.');
  const [savingTitle, setSavingTitle] = useState(false);

  useEffect(() => {
    setCustomBadge(settings.legendSectionBadge || 'In Memoriam • Abadi di Hati');
    setCustomTitle(settings.legendSectionTitle || 'Legend In Memory (In Memoriam)');
    setCustomSubtitle(settings.legendSectionSubtitle || 'Mengenang para pendiri, sesepuh, dan pemain IRGAS FC Dadap Gg Assoy yang telah berpulang ke Rahmatullah. Jasa-jasa, perjuangan, dan dedikasi mereka begitu berarti dan abadi selamanya.');
  }, [settings.legendSectionBadge, settings.legendSectionTitle, settings.legendSectionSubtitle]);

  const [votingId, setVotingId] = useState<string | null>(null);

  // Poll editing state per Request 9
  const [showPollModal, setShowPollModal] = useState(false);
  const [editingPoll, setEditingPoll] = useState<PlayerPoll | null>(null);
  const [pollPhotoUploading, setPollPhotoUploading] = useState<string | null>(null);

  // Highlight modal states per Request 5
  const [showHighlightEditModal, setShowHighlightEditModal] = useState(false);
  const [editingHighlightMatch, setEditingHighlightMatch] = useState<MatchEvent | null>(null);
  const [showHighlightDetailModal, setShowHighlightDetailModal] = useState(false);
  const [selectedHighlightDetail, setSelectedHighlightDetail] = useState<MatchEvent | null>(null);
  const [highlightMediaUploading, setHighlightMediaUploading] = useState(false);

  // Latest matches for highlights
  const finishedMatches = matches.filter((m) => m.status === 'finished');
  const latestMatch = finishedMatches[0] || matches[0];

  // Prevent background scroll and ensure instant viewport centering when any modal opens
  useEffect(() => {
    const isAnyModalOpen = Boolean(
      selectedNews ||
      selectedLegend ||
      showBannerEditModal ||
      showNewsModal ||
      showLegendModal ||
      showEditLegendTitleModal ||
      showPollModal ||
      showHighlightEditModal ||
      showHighlightDetailModal
    );
    if (isAnyModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [
    selectedNews,
    selectedLegend,
    showBannerEditModal,
    showNewsModal,
    showLegendModal,
    showEditLegendTitleModal,
    showPollModal,
    showHighlightEditModal,
    showHighlightDetailModal
  ]);

  // Handle Banner Upload & Save
  const handleSaveBanner = async (banner: BannerSlide) => {
    setSavingBanner(true);
    try {
      let updatedBanners: BannerSlide[];
      const exists = banners.some((b) => b.id === banner.id);
      if (exists) {
        updatedBanners = banners.map((b) => (b.id === banner.id ? banner : b));
      } else {
        updatedBanners = [...banners, banner];
      }
      await updateClubSettings({ banners: updatedBanners });
      setShowBannerEditModal(false);
      setEditingBanner(null);
      alert('Foto dan data banner tim IRGAS FC berhasil disimpan ke Firebase!');
    } catch (err: any) {
      alert(`Gagal menyimpan banner: ${err?.message || 'Periksa koneksi Anda.'}`);
    } finally {
      setSavingBanner(false);
    }
  };

  const handleDeleteBanner = async (bannerId: string) => {
    if (!isAdmin) return;
    if (banners.length <= 1) {
      alert('Minimal harus ada 1 banner tim.');
      return;
    }
    const updated = banners.filter((b) => b.id !== bannerId);
    await updateClubSettings({ banners: updated });
  };

  // Handle Vote in Poll
  const handleVote = async (optionId: string) => {
    if (!isManagement) {
      alert('Akses Terbatas: Hanya jajaran Management dan Admin yang berhak memberikan suara pada Polling Pemain Terbaik.');
      return;
    }
    setVotingId(optionId);
    const success = await voteInPoll(poll.id, optionId);
    setVotingId(null);
    if (success) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  };

  const totalPollVotes = poll.options.reduce((sum, opt) => sum + (opt.votesCount || 0), 0);
  const hasUserVoted = poll.options.some((opt) => opt.votedUserIds?.includes(user?.uid || ''));

  return (
    <div className="space-y-6 pb-24 text-slate-100 animate-in fade-in">
      {/* 1. SLIDER BANNER (3 BANNERS AS REQUESTED) */}
      <section className="relative rounded-2xl overflow-hidden border border-[#DABA6A]/25 shadow-2xl bg-[#080C26] group">
        <div className="relative w-full aspect-[16/9] sm:aspect-[21/9] max-h-[360px] overflow-hidden">
          {banners.map((b, idx) => (
            <div
              key={b.id}
              className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                idx === activeSlide ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              <img
                src={b.imageUrl}
                alt={b.title}
                style={{
                  objectPosition: b.objectPosition || 'center center',
                  objectFit: b.objectFit || 'cover'
                }}
                className="w-full h-full transform transition-all duration-700"
              />
            </div>
          ))}

          {/* Navigation Controls */}
          {banners.length > 1 && (
            <>
              <button
                onClick={() => setActiveSlide((prev) => (prev === 0 ? banners.length - 1 : prev - 1))}
                className="absolute left-2 top-1/2 -translate-y-1/2 z-20 p-1.5 rounded-full bg-[#06091F]/70 text-[#F0DC9E] hover:bg-[#182570] transition-colors backdrop-blur-sm cursor-pointer border border-[#DABA6A]/30"
                title="Banner sebelumnya"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setActiveSlide((prev) => (prev + 1) % banners.length)}
                className="absolute right-2 top-1/2 -translate-y-1/2 z-20 p-1.5 rounded-full bg-[#06091F]/70 text-[#F0DC9E] hover:bg-[#182570] transition-colors backdrop-blur-sm cursor-pointer border border-[#DABA6A]/30"
                title="Banner selanjutnya"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              {/* Clean Subtle Slide Indicator Dots */}
              <div className="absolute bottom-2.5 right-4 z-20 flex gap-1.5 pointer-events-auto">
                {banners.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveSlide(i)}
                    className={`h-1 rounded-full transition-all cursor-pointer ${
                      i === activeSlide ? 'w-5 bg-[#DABA6A] shadow-[0_0_8px_rgba(218,186,106,0.6)]' : 'w-1.5 bg-white/40'
                    }`}
                  />
                ))}
              </div>
            </>
          )}

          {/* Admin Banner Management Buttons (Edit Banner & Add Slider) per Request 8, 9, 12 */}
          {isManagement && (
            <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
              <button
                onClick={() => {
                  setEditingBanner(banners[activeSlide]);
                  setShowBannerEditModal(true);
                }}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0A0F33]/90 border border-[#DABA6A]/50 text-[#F0DC9E] hover:text-white text-xs font-bold shadow-lg backdrop-blur-md cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Banner ({activeSlide + 1}/{banners.length})</span>
              </button>
              <button
                onClick={() => {
                  const newSlide: BannerSlide = {
                    id: 'banner-' + Date.now(),
                    title: 'SLIDER BARU IRGAS FC',
                    subtitle: 'Keterangan banner informasi kegiatan klub',
                    imageUrl: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1600&q=80',
                    tag: 'INFO RESMI',
                    objectPosition: 'center center',
                    objectFit: 'cover'
                  };
                  setEditingBanner(newSlide);
                  setShowBannerEditModal(true);
                }}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gold-btn text-[#06091F] text-xs font-black shadow-lg backdrop-blur-md cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Tambah Slider</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 2. HASIL PERTANDINGAN & HIGHLIGHTS PER REQUEST 5 */}
      {latestMatch && (
        <section className="bg-gradient-to-b from-[#10174B]/80 via-[#0A0F33]/90 to-[#06091F]/95 border border-[#DABA6A]/25 rounded-2xl p-4 sm:p-5 shadow-xl relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-[#DABA6A]/15 text-[#DABA6A]">
                <Trophy className="w-5 h-5" />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-['Teko'] text-xl sm:text-2xl font-bold tracking-wide text-white uppercase leading-none">
                    Hasil Pertandingan Terkini & Highlights
                  </h3>
                  {isAdmin && (
                    <span className="px-2 py-0.5 rounded-full bg-[#DABA6A]/20 text-[#F0DC9E] border border-[#DABA6A]/40 text-[9px] font-black uppercase">
                      Admin Editable
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-[#F0DC9E] font-semibold">{latestMatch.title} • {latestMatch.date}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {(isAdmin || isManagement) && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingHighlightMatch(JSON.parse(JSON.stringify(latestMatch)));
                    setShowHighlightEditModal(true);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-gold-btn text-[#06091F] font-black text-xs flex items-center gap-1.5 shadow-md active:scale-95 transition-all cursor-pointer"
                  title="Klik untuk Edit Highlight Pertandingan Langsung (Admin)"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Highlight</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setSelectedHighlightDetail(latestMatch);
                  setShowHighlightDetailModal(true);
                }}
                className="text-xs font-bold text-[#F0DC9E] hover:text-white flex items-center gap-1 group cursor-pointer px-2.5 py-1.5 rounded-xl bg-[#10174B]/70 border border-[#DABA6A]/30"
              >
                <span>Lihat Detail</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>

          {/* Submatches preview (Irgas FC vs Lawan) - Click to edit for Admin */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
            {latestMatch.matches.slice(0, 2).map((sub) => (
              <div
                key={sub.id}
                onClick={() => {
                  if (isAdmin || isManagement) {
                    setEditingHighlightMatch(JSON.parse(JSON.stringify(latestMatch)));
                    setShowHighlightEditModal(true);
                  } else {
                    setSelectedHighlightDetail(latestMatch);
                    setShowHighlightDetailModal(true);
                  }
                }}
                className="cursor-pointer bg-[#080C26]/90 border border-[#162060] hover:border-[#DABA6A]/50 rounded-2xl p-3.5 transition-all grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-3 group shadow-md hover:bg-[#0D1442]"
                title={isAdmin || isManagement ? "Klik untuk mengedit highlight & hasil pertandingan ini" : "Klik untuk melihat detail highlight"}
              >
                {/* Home Team (IRGAS) */}
                <div className="flex items-center gap-2 min-w-0">
                  <div className="shrink-0">
                    <IrgasLogo size="sm" customLogoUrl={settings.logoUrl || null} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-black text-[#F0DC9E] leading-tight break-words">
                      {sub.homeTeam}
                    </div>
                    <div className="text-[10px] text-slate-400 font-medium">Kandang</div>
                  </div>
                </div>

                {/* Score or Status - Perfectly Centered */}
                <div className="px-2.5 sm:px-3.5 py-1 bg-gradient-to-b from-[#10174B] to-[#0A0F33] border border-[#DABA6A]/30 rounded-xl flex flex-col items-center justify-center min-w-[76px] sm:min-w-[88px] text-center shadow-inner">
                  {sub.status === 'finished' ? (
                    <span className="font-['Teko'] text-2xl font-black text-white tracking-widest leading-none">
                      {sub.scoreHome ?? 0} - {sub.scoreAway ?? 0}
                    </span>
                  ) : (
                    <span className="text-[11px] font-bold text-[#F0DC9E] leading-tight">{sub.time}</span>
                  )}
                  <span className="text-[9px] uppercase tracking-wider text-emerald-400 font-extrabold mt-0.5">
                    {sub.status === 'finished' ? 'FT' : 'Jadwal'}
                  </span>
                </div>

                {/* Away Team (Lawan) */}
                <div className="flex items-center justify-end gap-2 min-w-0 text-right">
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-black text-slate-100 leading-tight break-words">
                      {sub.awayTeam}
                    </div>
                    <div className="text-[10px] text-slate-400 font-medium">Tandang</div>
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

          {/* Quick Highlight Recap Snippet - Click to edit for Admin */}
          {latestMatch.highlightSummary && (
            <div 
              onClick={() => {
                if (isAdmin || isManagement) {
                  setEditingHighlightMatch(JSON.parse(JSON.stringify(latestMatch)));
                  setShowHighlightEditModal(true);
                } else {
                  setSelectedHighlightDetail(latestMatch);
                  setShowHighlightDetailModal(true);
                }
              }}
              className="mt-3 pt-3 border-t border-slate-800/80 flex items-start gap-2 text-xs text-slate-300 cursor-pointer hover:text-white transition-colors"
              title={isAdmin || isManagement ? "Klik untuk mengedit narasi highlight ini" : "Klik untuk membaca detail"}
            >
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <p className="line-clamp-2 leading-relaxed font-medium">
                {latestMatch.highlightSummary}
              </p>
            </div>
          )}

          {/* Click to edit helper badge for admin */}
          {(isAdmin || isManagement) && (
            <div className="mt-2 text-[10px] text-amber-300/80 flex items-center gap-1 font-semibold">
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>Klik kartu skor atau tombol "Edit Highlight" di atas untuk mengedit skor, video, dan cerita highlight laga ini.</span>
            </div>
          )}
        </section>
      )}

      {/* 3. POLLING PEMAIN TERBAIK (MAN OF THE MATCH) */}
      <section className="bg-gradient-to-b from-slate-900/90 to-[#071330] border border-amber-500/30 rounded-2xl p-4 sm:p-5 shadow-xl relative">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400">
              <Vote className="w-4 h-4" />
            </span>
            <div>
              <h3 className="font-['Teko'] text-xl font-bold tracking-wide text-amber-300 uppercase leading-none">
                Polling Pemain Terbaik Pekan Ini
              </h3>
              <span className="text-[10px] text-slate-300 font-medium">
                {poll.title} • {totalPollVotes} Suara Masuk
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAdmin && (
              <button
                onClick={() => {
                  setEditingPoll(JSON.parse(JSON.stringify(poll)));
                  setShowPollModal(true);
                }}
                className="px-2.5 py-1 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-xs flex items-center gap-1 shadow-md active:scale-95 cursor-pointer"
                title="Edit Polling Pemain Terbaik (Admin)"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Polling</span>
              </button>
            )}

            {isManagement ? (
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> Hak Suara Aktif
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-400 text-[10px] font-bold flex items-center gap-1">
                <Lock className="w-3 h-3" /> Khusus Management
              </span>
            )}
          </div>
        </div>

        {/* Polling Access Banner for players & members */}
        {!isManagement && (
          <div className="mb-3 p-2.5 rounded-xl bg-[#10174B]/70 border border-[#DABA6A]/30 text-[11px] text-[#F0DC9E] flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 shrink-0 text-[#DABA6A]" />
            <span>Sesuai regulasi klub, pemungutan suara resmi hanya dapat dilakukan oleh jajaran <strong>Management</strong>. Pemain & Member dapat melihat statistik hasil suara live.</span>
          </div>
        )}

        {/* Options list */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-2">
          {poll.options.map((opt) => {
            const percentage = totalPollVotes > 0 ? Math.round((opt.votesCount / totalPollVotes) * 100) : 0;
            const hasVotedThis = opt.votedUserIds?.includes(user?.uid || '');

            return (
              <div
                key={opt.id}
                className={`relative overflow-hidden rounded-xl border p-3 transition-all ${
                  hasVotedThis
                    ? 'bg-[#10174B]/90 border-[#DABA6A] shadow-lg shadow-[#DABA6A]/10'
                    : 'bg-[#080C26]/85 border-[#162060] hover:border-[#DABA6A]/40'
                }`}
              >
                {/* Progress bar fill */}
                <div
                  className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#182570]/40 to-[#DABA6A]/30 transition-all duration-700 pointer-events-none"
                  style={{ width: `${percentage}%` }}
                />

                <div className="relative z-10 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    {opt.photoUrl ? (
                      <img
                        src={opt.photoUrl}
                        alt={opt.name}
                        className="w-10 h-10 rounded-full object-cover border border-[#DABA6A]/60 shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#10174B] to-[#06091F] border border-[#DABA6A]/60 shrink-0 flex items-center justify-center font-['Teko'] text-lg font-bold text-[#DABA6A]">
                        #{opt.jerseyNumber}
                      </div>
                    )}
                    <div>
                      <div className="font-bold text-xs text-white flex items-center gap-1.5">
                        <span>{opt.name}</span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#10174B] text-[#DABA6A] font-extrabold border border-[#DABA6A]/30">
                          #{opt.jerseyNumber}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400 font-medium">
                        {opt.team === 'irgas_a' ? 'IRGAS FC A' : 'IRGAS FC B'} • {opt.votesCount} Suara ({percentage}%)
                      </div>
                    </div>
                  </div>

                  {/* Vote Action */}
                  {isManagement && (
                    <button
                      onClick={() => handleVote(opt.id)}
                      disabled={hasUserVoted || votingId === opt.id}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer ${
                        hasVotedThis
                          ? 'bg-gold-btn text-[#06091F] font-black'
                          : hasUserVoted
                          ? 'bg-[#0A0F33] text-slate-500 cursor-not-allowed border border-slate-700'
                          : 'bg-gradient-to-r from-[#182570] to-[#10174B] hover:from-[#203194] hover:to-[#162060] text-white border border-[#DABA6A]/40 shadow-md active:scale-95'
                      }`}
                    >
                      {hasVotedThis ? '✓ Pilihan Anda' : votingId === opt.id ? 'Memilih...' : 'Pilih'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. BERITA RESMI TENTANG IRGAS FC */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-[#DABA6A]/15 text-[#DABA6A]">
              <Newspaper className="w-4 h-4" />
            </span>
            <h3 className="font-['Teko'] text-xl font-bold tracking-wide text-white uppercase leading-none">
              Kabar & Berita IRGAS FC
            </h3>
          </div>

          {isManagement && (
            <button
              onClick={() => {
                setEditingNews({
                  id: 'news-' + Date.now(),
                  title: '',
                  date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
                  author: user?.displayName || 'Manajemen IRGAS FC',
                  category: 'Pengumuman',
                  content: '',
                  imageUrl: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=800&q=80'
                });
                setShowNewsModal(true);
              }}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#182570]/50 border border-[#DABA6A]/40 text-[#F0DC9E] hover:text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tulis Berita</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {news.map((item) => (
            <div
              key={item.id}
              className="bg-[#0A0F33]/85 border border-[#162060] hover:border-[#DABA6A]/50 rounded-xl overflow-hidden shadow-lg flex flex-col justify-between transition-all group"
            >
              <div className="cursor-pointer" onClick={() => setSelectedNews(item)}>
                <div className="relative aspect-video overflow-hidden">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md text-[9px] font-extrabold uppercase bg-[#06091F]/90 text-[#F0DC9E] backdrop-blur-sm border border-[#DABA6A]/30">
                    {item.category}
                  </span>
                </div>

                <div className="p-3">
                  <span className="text-[10px] text-slate-400 font-medium block mb-1">
                    {item.date} • Oleh {item.author}
                  </span>
                  <h4 className="font-bold text-xs text-white leading-snug line-clamp-2 group-hover:text-[#DABA6A] transition-colors">
                    {item.title}
                  </h4>
                  <p className="text-[11px] text-slate-400 line-clamp-2 mt-1.5 leading-relaxed">
                    {item.content}
                  </p>
                </div>
              </div>

              {/* Action for Admin/Management */}
              {isManagement && (
                <div className="px-3 pb-3 pt-1 flex items-center justify-end gap-2 border-t border-slate-800/60">
                  <button
                    onClick={() => {
                      setEditingNews(item);
                      setShowNewsModal(true);
                    }}
                    className="p-1 rounded text-slate-400 hover:text-amber-400 text-xs flex items-center gap-1"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit
                  </button>
                  {isAdmin && (
                    <button
                      onClick={() => {
                        if (confirm(`Hapus berita "${item.title}"?`)) deleteNews(item.id);
                      }}
                      className="p-1 rounded text-slate-400 hover:text-rose-400 text-xs flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Hapus
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 5. IN MEMORIAM: LEGEND IN MEMORY (TOKOH & PAHLAWAN YANG TELAH MENINGGAL DUNIA) */}
      <section className="space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-gradient-to-br from-amber-500/20 via-amber-600/10 to-transparent text-amber-300 border border-amber-500/30 shadow-md shrink-0">
              <Heart className="w-5 h-5 fill-amber-400/20 text-amber-400" />
            </span>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 rounded-full bg-slate-950/80 border border-amber-500/40 text-[9px] font-black text-amber-300 uppercase tracking-widest">
                  {settings.legendSectionBadge || 'In Memoriam • Abadi di Hati'}
                </span>
                {isManagement && (
                  <button
                    type="button"
                    onClick={() => setShowEditLegendTitleModal(true)}
                    className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/15 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 text-[9px] font-bold transition-all cursor-pointer"
                    title="Ubah judul & deskripsi bagian ini (Admin)"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>Edit Judul Bagian</span>
                  </button>
                )}
              </div>
              <h3 className="font-['Teko'] text-2xl sm:text-3xl font-bold tracking-wide text-amber-300 uppercase leading-none mt-1">
                {settings.legendSectionTitle || 'Legend In Memory (In Memoriam)'}
              </h3>
              <p className="text-[11px] text-slate-300 font-medium max-w-2xl mt-0.5 leading-snug">
                {settings.legendSectionSubtitle || 'Mengenang para pendiri, sesepuh, dan pemain IRGAS FC Dadap Gg Assoy yang telah berpulang ke Rahmatullah. Jasa-jasa, perjuangan, dan dedikasi mereka begitu berarti dan abadi selamanya.'}
              </p>
            </div>
          </div>

          {isManagement && (
            <div className="flex items-center gap-2 self-start sm:self-auto shrink-0 flex-wrap">
              <button
                type="button"
                onClick={() => setShowEditLegendTitleModal(true)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#0A0F33] border border-[#DABA6A]/40 text-[#F0DC9E] hover:text-white text-xs font-bold shadow-md hover:bg-[#10174B] transition-all cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Judul</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingLegend({
                    id: 'leg-' + Date.now(),
                    name: 'Alm. ',
                    era: 'Tahun Wafat: ',
                    position: 'Tokoh Pendiri / Pemain',
                    achievements: '',
                    bio: '',
                    photoUrl: ''
                  });
                  setShowLegendModal(true);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gold-btn text-[#06091F] text-xs font-black shadow-md active:scale-95 transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Tokoh</span>
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
          {legends.map((leg) => (
            <div
              key={leg.id}
              className="bg-gradient-to-b from-[#10174B]/90 via-[#0A0F33] to-[#06091F] border border-[#DABA6A]/35 hover:border-[#DABA6A]/80 rounded-2xl overflow-hidden shadow-2xl flex flex-col justify-between group transition-all duration-300 hover:-translate-y-0.5"
            >
              <div className="cursor-pointer" onClick={() => setSelectedLegend(leg)}>
                {/* Photo with Respectful In Memoriam styling */}
                <div className="relative aspect-[4/3] overflow-hidden bg-slate-950 flex items-center justify-center">
                  {leg.photoUrl ? (
                    <img
                      src={leg.photoUrl}
                      alt={leg.name}
                      style={{
                        objectPosition: leg.objectPosition || 'center top',
                        objectFit: leg.objectFit || 'cover'
                      }}
                      className="w-full h-full filter grayscale group-hover:grayscale-[30%] group-hover:scale-105 transition-all duration-700"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#1C1038] via-[#0E1545] to-[#06091F] p-4 text-center">
                      <div className="w-12 h-12 rounded-full border border-[#DABA6A]/60 flex items-center justify-center bg-[#06091F]/80 mb-2">
                        <Award className="w-6 h-6 text-[#DABA6A]" />
                      </div>
                      <span className="font-['Teko'] text-xl font-bold uppercase text-[#F0DC9E] tracking-wider leading-tight">{leg.name}</span>
                      <span className="text-[9px] text-[#DABA6A] uppercase font-bold mt-0.5">Legenda & Tokoh IRGAS</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#06091F] via-[#06091F]/40 to-transparent pointer-events-none" />
                  
                  {/* Memorial Ribbon Tag */}
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md text-[9px] font-black tracking-wide uppercase bg-[#06091F]/90 text-[#F0DC9E] border border-[#DABA6A]/50 shadow flex items-center gap-1 backdrop-blur-sm">
                    <span>🎗️</span> In Memoriam
                  </span>

                  <span className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-md text-[9px] font-black uppercase bg-[#DABA6A] text-[#06091F] shadow">
                    {leg.era}
                  </span>
                </div>

                <div className="p-3.5 space-y-2">
                  <div>
                    <h4 className="font-['Teko'] text-xl sm:text-2xl font-bold text-[#F0DC9E] tracking-wide leading-tight group-hover:text-white transition-colors">
                      {leg.name}
                    </h4>
                    <div className="text-[11px] text-[#DABA6A] font-extrabold flex items-center gap-1.5 mt-0.5">
                      <span>{leg.position}</span>
                    </div>
                  </div>

                  {/* Jasa-Jasa yang Begitu Berarti */}
                  <div className="p-2.5 rounded-xl bg-[#DABA6A]/10 border border-[#DABA6A]/25">
                    <span className="text-[10px] font-black text-[#DABA6A] uppercase tracking-wider block mb-0.5">
                      Jasa & Dedikasi Berarti:
                    </span>
                    <p className="text-[11px] text-slate-200 line-clamp-3 leading-relaxed">
                      {leg.achievements}
                    </p>
                  </div>

                  {/* Doa Penghormatan */}
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-400 pt-0.5 italic">
                    <Heart className="w-3 h-3 text-rose-400 shrink-0 fill-rose-500/30" />
                    <span>Terima kasih atas segala pengorbanan & baktimu.</span>
                  </div>
                </div>
              </div>

              {isManagement && (
                <div className="px-3.5 pb-3 pt-2 flex items-center justify-between border-t border-slate-800/80 bg-slate-950/40">
                  <span className="text-[10px] text-amber-400/80 font-semibold">
                    Klik untuk baca kenangan
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setEditingLegend(leg);
                        setShowLegendModal(true);
                      }}
                      className="px-2 py-1 rounded text-slate-300 hover:text-amber-300 hover:bg-slate-800 text-xs flex items-center gap-1 transition-colors"
                    >
                      <Edit3 className="w-3 h-3" /> <span className="text-[10px]">Edit</span>
                    </button>
                    {isAdmin && (
                      <button
                        onClick={() => {
                          if (confirm(`Hapus data tokoh "${leg.name}"?`)) deleteLegend(leg.id);
                        }}
                        className="px-2 py-1 rounded text-slate-400 hover:text-rose-400 hover:bg-slate-800 text-xs flex items-center gap-1 transition-colors"
                      >
                        <Trash2 className="w-3 h-3" /> <span className="text-[10px]">Hapus</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* MODAL: READ NEWS ARTICLE DETAIL */}
      {selectedNews && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in overflow-y-auto">
          <div className="relative w-full max-w-lg my-auto bg-slate-900 border border-sky-500/40 rounded-2xl overflow-hidden shadow-2xl text-white max-h-[90dvh] flex flex-col">
            <div className="relative aspect-video w-full shrink-0">
              <img src={selectedNews.imageUrl} alt={selectedNews.title} className="w-full h-full object-cover" />
              <button
                onClick={() => setSelectedNews(null)}
                className="absolute top-3 right-3 p-1.5 rounded-full bg-slate-950/80 text-white cursor-pointer hover:bg-slate-800 transition-colors"
              >
                ✕
              </button>
            </div>
            <div className="p-5 overflow-y-auto space-y-3">
              <div className="flex items-center gap-2 text-xs text-sky-400 font-semibold">
                <span>{selectedNews.category}</span>
                <span>•</span>
                <span>{selectedNews.date}</span>
                <span>•</span>
                <span>Oleh {selectedNews.author}</span>
              </div>
              <h3 className="font-['Teko'] text-2xl font-bold text-white leading-tight uppercase">
                {selectedNews.title}
              </h3>
              <div className="text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                {selectedNews.content}
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* MODAL: READ IN MEMORIAM DETAIL - Portaled directly to body for instant viewport centering without scroll */}
      {selectedLegend && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in overflow-y-auto">
          <div className="relative w-full max-w-md my-auto bg-gradient-to-b from-slate-900 via-[#0b142c] to-[#040817] border border-amber-500/50 rounded-2xl overflow-hidden shadow-2xl text-white max-h-[90dvh] flex flex-col">
            <div className="relative aspect-square max-h-72 w-full shrink-0 bg-slate-950 flex items-center justify-center">
              {selectedLegend.photoUrl ? (
                <img src={selectedLegend.photoUrl} alt={selectedLegend.name} className="w-full h-full object-cover object-top filter grayscale" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#1C1038] via-[#0E1545] to-[#06091F] p-6 text-center">
                  <div className="w-16 h-16 rounded-full border border-[#DABA6A]/60 flex items-center justify-center bg-[#06091F]/80 mb-3 shadow-lg">
                    <Award className="w-8 h-8 text-[#DABA6A]" />
                  </div>
                  <span className="font-['Teko'] text-3xl font-bold uppercase text-[#F0DC9E] tracking-wider leading-tight">{selectedLegend.name}</span>
                  <span className="text-xs text-[#DABA6A] uppercase font-bold mt-1">Tokoh & Legenda Abadi IRGAS FC</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent pointer-events-none" />
              <button
                onClick={() => setSelectedLegend(null)}
                className="absolute top-3 right-3 p-1.5 rounded-full bg-slate-950/80 text-white hover:bg-slate-800 transition-colors cursor-pointer"
                title="Tutup Modal"
              >
                ✕
              </button>
              <div className="absolute top-3 left-3">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-slate-950/90 text-amber-300 border border-amber-500/50 flex items-center gap-1 shadow">
                  <span>🎗️</span> In Memoriam • Pahlawan Klub
                </span>
              </div>
              <div className="absolute bottom-3 left-4 right-4">
                <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-amber-500 text-slate-950 shadow">
                  {selectedLegend.era}
                </span>
                <h3 className="font-['Teko'] text-3xl font-bold text-amber-300 uppercase leading-none mt-1 drop-shadow">
                  {selectedLegend.name}
                </h3>
                <div className="text-xs text-sky-300 font-extrabold mt-0.5">{selectedLegend.position}</div>
              </div>
            </div>
            <div className="p-5 overflow-y-auto space-y-3.5 text-xs">
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-1">
                <div className="font-black text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 fill-amber-400/30 text-amber-400" />
                  <span>Jasa & Pengorbanan yang Begitu Berarti:</span>
                </div>
                <p className="text-slate-100 leading-relaxed font-medium">{selectedLegend.achievements}</p>
              </div>

              <div>
                <div className="font-bold text-sky-400 mb-1 flex items-center gap-1">
                  <span>Kisah, Baktinya & Kenangan Abadi:</span>
                </div>
                <p className="text-slate-300 leading-relaxed whitespace-pre-line">{selectedLegend.bio}</p>
              </div>

              {/* Doa Bersama Bar */}
              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-center text-slate-300 space-y-1">
                <p className="text-[11px] text-amber-300/90 italic font-medium">
                  "Semoga segala amal ibadah, peluh perjuangan, dan kebaikan almarhum dilipatgandakan dan mendapat tempat termulia di sisi Allah SWT / Tuhan YME. Aamiin."
                </p>
                <div className="text-[10px] text-slate-400 uppercase tracking-widest font-black">
                  Al-Fatihah • Hormat Kami Keluarga Besar IRGAS FC
                </div>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* MODAL: EDIT / ADD BANNER */}
      {showBannerEditModal && editingBanner && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-md my-auto bg-slate-900 border border-sky-500/40 rounded-2xl p-5 shadow-2xl text-white space-y-3 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-['Teko'] text-xl font-bold text-amber-400 uppercase leading-none">
                  Edit Foto Banner Tim IRGAS FC
                </h3>
                <p className="text-[10px] text-slate-400">
                  Ganti foto, sesuaikan posisi, judul, atau pilih foto dari galeri
                </p>
              </div>
              <button onClick={() => setShowBannerEditModal(false)} className="text-slate-400 hover:text-white cursor-pointer p-1 font-bold">✕</button>
            </div>

            {/* Slide Selector Tabs */}
            {banners.length > 1 && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-800">
                <span className="text-[10px] text-slate-400 font-semibold shrink-0">Pilih Slide:</span>
                {banners.map((b, idx) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setEditingBanner(b)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer ${
                      editingBanner.id === b.id
                        ? 'bg-amber-400 text-slate-950 font-black shadow'
                        : 'bg-slate-950 border border-slate-700 text-slate-300 hover:text-white'
                    }`}
                  >
                    Slide {idx + 1}
                  </button>
                ))}
              </div>
            )}

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Judul Banner:</label>
              <input
                type="text"
                value={editingBanner.title}
                onChange={(e) => setEditingBanner({ ...editingBanner, title: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Sub-judul:</label>
              <input
                type="text"
                value={editingBanner.subtitle}
                onChange={(e) => setEditingBanner({ ...editingBanner, subtitle: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Label Tag:</label>
              <input
                type="text"
                value={editingBanner.tag || ''}
                onChange={(e) => setEditingBanner({ ...editingBanner, tag: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Foto Banner & Penyesuaian Posisi (Geser agar tidak terpotong):
              </label>
              <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-950 border border-slate-700 mb-2 shadow-inner">
                <img 
                  src={editingBanner.imageUrl} 
                  alt="preview" 
                  style={{
                    objectPosition: editingBanner.objectPosition || 'center center',
                    objectFit: editingBanner.objectFit || 'cover'
                  }}
                  className="w-full h-full transition-all" 
                />
                {bannerUploading && (
                  <div className="absolute inset-0 bg-black/80 flex items-center justify-center text-xs text-amber-400 font-bold">
                    Memproses & Mengompresi Foto...
                  </div>
                )}
              </div>

              {/* Upload Foto Baru dari HP / PC */}
              <label className="w-full py-2.5 px-3 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 text-slate-950 font-black rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md mb-2 active:scale-95 transition-all">
                <Upload className="w-4 h-4 text-slate-950" />
                <span>{bannerUploading ? 'Memproses gambar...' : 'Pilih Foto Baru dari Galeri HP / PC'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    setBannerUploading(true);
                    try {
                      const dataUrl = await processImageFile(f, 1600, 900, 0.94);
                      setEditingBanner((prev) => prev ? { ...prev, imageUrl: dataUrl } : null);
                    } catch (err: any) {
                      alert(`Gagal memproses gambar: ${err?.message || 'Format tidak didukung'}`);
                    } finally {
                      setBannerUploading(false);
                      e.target.value = '';
                    }
                  }}
                />
              </label>

              {/* Pilihan Banner Siap Pakai */}
              <div className="mb-2">
                <span className="text-[10px] text-slate-400 font-semibold block mb-1">
                  Atau pilih foto banner siap pakai:
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { label: 'Trofeo Juara', url: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=1200&q=80' },
                    { label: 'Matchday Akbar', url: 'https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=1200&q=80' },
                    { label: 'Akademi Muda', url: 'https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?auto=format&fit=crop&w=1200&q=80' },
                    { label: 'Stadion Malam', url: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80' }
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setEditingBanner({ ...editingBanner, imageUrl: preset.url })}
                      className={`relative aspect-video rounded-lg overflow-hidden border transition-all cursor-pointer ${
                        editingBanner.imageUrl === preset.url ? 'border-amber-400 ring-2 ring-amber-400/50 scale-105' : 'border-slate-800 opacity-70 hover:opacity-100'
                      }`}
                      title={preset.label}
                    >
                      <img src={preset.url} alt={preset.label} className="w-full h-full object-cover" />
                      <span className="absolute bottom-0 inset-x-0 bg-black/75 text-[8px] font-bold text-center text-white py-0.5 truncate px-0.5">
                        {preset.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Tempel URL Gambar */}
              <div className="mb-2">
                <input
                  type="text"
                  value={editingBanner.imageUrl}
                  onChange={(e) => setEditingBanner({ ...editingBanner, imageUrl: e.target.value })}
                  placeholder="Atau tempel link / URL foto banner di sini..."
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-[11px] text-white placeholder-slate-500"
                />
              </div>

              {/* Kontrol Geser Posisi Vertikal Foto */}
              <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 space-y-2">
                <span className="text-[11px] font-bold text-amber-400 block">
                  ↔️ Geser Posisi Foto Vertikal (Agar Wajah/Objek Pas):
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { label: 'Atas (Fokus Kepala)', val: 'center top' },
                    { label: 'Tengah (Default)', val: 'center center' },
                    { label: 'Bawah (Fokus Kaki)', val: 'center bottom' }
                  ].map((pos) => (
                    <button
                      key={pos.val}
                      type="button"
                      onClick={() => setEditingBanner({ ...editingBanner, objectPosition: pos.val })}
                      className={`py-1.5 px-2 rounded-lg text-[10px] font-bold transition-all ${
                        (editingBanner.objectPosition || 'center center') === pos.val
                          ? 'bg-amber-400 text-slate-950 font-black shadow'
                          : 'bg-slate-900 border border-slate-700 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {pos.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <span className="text-[10px] text-slate-400 shrink-0">Atas</span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={
                      editingBanner.objectPosition?.includes('%')
                        ? parseInt(editingBanner.objectPosition.split(' ')[1]) || 50
                        : editingBanner.objectPosition === 'center top'
                        ? 0
                        : editingBanner.objectPosition === 'center bottom'
                        ? 100
                        : 50
                    }
                    onChange={(e) => {
                      setEditingBanner({
                        ...editingBanner,
                        objectPosition: `center ${e.target.value}%`
                      });
                    }}
                    className="flex-1 accent-amber-400 cursor-pointer"
                  />
                  <span className="text-[10px] text-slate-400 shrink-0">Bawah</span>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[10px] text-slate-400 font-semibold">Tipe Tampilan (Fit):</span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEditingBanner({ ...editingBanner, objectFit: 'cover' })}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        (editingBanner.objectFit || 'cover') === 'cover'
                          ? 'bg-sky-500 text-slate-950 font-black'
                          : 'bg-slate-900 text-slate-400'
                      }`}
                    >
                      Penuh (Cover)
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingBanner({ ...editingBanner, objectFit: 'contain' })}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        editingBanner.objectFit === 'contain'
                          ? 'bg-sky-500 text-slate-950 font-black'
                          : 'bg-slate-900 text-slate-400'
                      }`}
                    >
                      Utuh Pas (Contain)
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => handleSaveBanner(editingBanner)}
                disabled={savingBanner || bannerUploading}
                className="flex-1 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 text-slate-950 font-black rounded-xl text-xs shadow-md active:scale-95 transition-all cursor-pointer disabled:opacity-50"
              >
                {savingBanner ? 'Menyimpan ke Firebase...' : 'Simpan Banner ke Firebase'}
              </button>
              {isAdmin && (
                <button
                  onClick={() => {
                    handleDeleteBanner(editingBanner.id);
                    setShowBannerEditModal(false);
                  }}
                  className="px-3 py-2.5 bg-rose-600/80 hover:bg-rose-600 text-white font-bold rounded-xl text-xs cursor-pointer"
                >
                  Hapus
                </button>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* MODAL: EDIT / ADD NEWS */}
      {showNewsModal && editingNews && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
          <div className="w-full max-w-md my-auto bg-slate-900 border border-sky-500/40 rounded-2xl p-5 shadow-2xl text-white space-y-3 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-['Teko'] text-xl font-bold text-sky-400 uppercase">
                Kelola Berita IRGAS FC
              </h3>
              <button onClick={() => setShowNewsModal(false)} className="text-slate-400 hover:text-white cursor-pointer">✕</button>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Judul Berita:</label>
              <input
                type="text"
                value={editingNews.title}
                onChange={(e) => setEditingNews({ ...editingNews, title: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Kategori:</label>
                <input
                  type="text"
                  value={editingNews.category}
                  onChange={(e) => setEditingNews({ ...editingNews, category: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Penulis:</label>
                <input
                  type="text"
                  value={editingNews.author}
                  onChange={(e) => setEditingNews({ ...editingNews, author: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Isi Berita:</label>
              <textarea
                rows={4}
                value={editingNews.content}
                onChange={(e) => setEditingNews({ ...editingNews, content: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Foto Berita (Upload):</label>
              <div className="relative aspect-video rounded-lg overflow-hidden bg-slate-950 border border-slate-800 mb-2">
                <img src={editingNews.imageUrl} alt="preview" className="w-full h-full object-cover" />
              </div>
              <label className="w-full py-2.5 px-3 bg-sky-700 hover:bg-sky-600 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow">
                <Upload className="w-4 h-4" />
                <span>{newsUploading ? 'Memproses gambar...' : 'Upload Foto dari Galeri HP / PC'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    setNewsUploading(true);
                    try {
                      const dataUrl = await processImageFile(f, 1600, 900, 0.92);
                      setEditingNews({ ...editingNews, imageUrl: dataUrl });
                    } finally {
                      setNewsUploading(false);
                    }
                  }}
                />
              </label>
            </div>

            <button
              onClick={async () => {
                if (!editingNews.title || !editingNews.content) {
                  alert('Judul dan isi berita wajib diisi.');
                  return;
                }
                await saveNews(editingNews);
                setShowNewsModal(false);
              }}
              className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs"
            >
              Simpan Berita ke Firebase
            </button>
          </div>
        </div>,
        document.body
      )}

      {/* MODAL: EDIT / ADD IN MEMORIAM TOKOH */}
      {showLegendModal && editingLegend && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-md my-auto bg-slate-900 border border-amber-500/50 rounded-2xl p-5 shadow-2xl text-white space-y-3.5 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400">
                  <Heart className="w-4 h-4 fill-amber-400/30 text-amber-400" />
                </span>
                <h3 className="font-['Teko'] text-2xl font-bold text-amber-300 uppercase leading-none">
                  Data Tokoh In Memoriam (Legend in Memory)
                </h3>
              </div>
              <button onClick={() => setShowLegendModal(false)} className="text-slate-400 hover:text-white cursor-pointer">✕</button>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Nama Tokoh / Almarhum:</label>
              <input
                type="text"
                value={editingLegend.name}
                onChange={(e) => setEditingLegend({ ...editingLegend, name: e.target.value })}
                placeholder="Contoh: Alm. H. Syahrul 'Babeh' Assoy"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Masa Hidup / Tahun Wafat:</label>
                <input
                  type="text"
                  value={editingLegend.era}
                  onChange={(e) => setEditingLegend({ ...editingLegend, era: e.target.value })}
                  placeholder="Contoh: 1970 - 2019 (Wafat 2019)"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Peran / Jabatan Bersejarah:</label>
                <input
                  type="text"
                  value={editingLegend.position}
                  onChange={(e) => setEditingLegend({ ...editingLegend, position: e.target.value })}
                  placeholder="Contoh: Pendiri & Pembina Klub"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Jasa & Pengorbanan yang Begitu Berarti:</label>
              <textarea
                rows={2}
                value={editingLegend.achievements}
                onChange={(e) => setEditingLegend({ ...editingLegend, achievements: e.target.value })}
                placeholder="Tuliskan jasa-jasa, pengorbanan sarana/tenaga, dan dedikasi almarhum untuk IRGAS FC..."
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Kisah Kenangan & Biografi:</label>
              <textarea
                rows={3}
                value={editingLegend.bio}
                onChange={(e) => setEditingLegend({ ...editingLegend, bio: e.target.value })}
                placeholder="Kisah keteladanan, kenangan hangat, dan pesan pengingat untuk generasi penerus..."
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Foto Tokoh / Almarhum & Penyesuaian Posisi (Geser agar Pas):
              </label>
              <div className="relative aspect-[4/3] max-w-xs rounded-xl overflow-hidden bg-slate-950 border border-amber-500/40 mb-2 flex items-center justify-center">
                {editingLegend.photoUrl ? (
                  <img 
                    src={editingLegend.photoUrl} 
                    alt="preview" 
                    style={{
                      objectPosition: editingLegend.objectPosition || 'center top',
                      objectFit: editingLegend.objectFit || 'cover'
                    }}
                    className="w-full h-full filter grayscale transition-all" 
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#1C1038] via-[#0E1545] to-[#06091F] p-4 text-center">
                    <Award className="w-8 h-8 text-[#DABA6A] mb-1" />
                    <span className="text-[10px] text-[#F0DC9E] uppercase font-bold">In Memoriam (Tanpa Foto)</span>
                  </div>
                )}
              </div>

              <label className="w-full py-2.5 px-3 bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 text-slate-950 font-black rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer shadow mb-2">
                <Upload className="w-4 h-4" />
                <span>{legendUploading ? 'Memproses foto...' : 'Pilih Foto dari Galeri HP / PC'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    setLegendUploading(true);
                    try {
                      const dataUrl = await processImageFile(f, 1200, 1200, 0.92);
                      setEditingLegend({ ...editingLegend, photoUrl: dataUrl });
                    } finally {
                      setLegendUploading(false);
                    }
                  }}
                />
              </label>

              {editingLegend.photoUrl && (
                <button
                  type="button"
                  onClick={() => setEditingLegend({ ...editingLegend, photoUrl: '' })}
                  className="w-full py-2 px-3 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-300 hover:text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors mb-3"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus Foto Tokoh (Gunakan Lambang In Memoriam)</span>
                </button>
              )}

              {/* Kontrol Geser Posisi Vertikal Foto Legend per Request 10 */}
              <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 space-y-2">
                <span className="text-[11px] font-bold text-amber-400 block">
                  ↔️ Geser Posisi Foto Vertikal (Agar Wajah Tidak Terpotong):
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { label: 'Atas (Fokus Wajah)', val: 'center top' },
                    { label: 'Tengah (Default)', val: 'center center' },
                    { label: 'Bawah (Bodi)', val: 'center bottom' }
                  ].map((pos) => (
                    <button
                      key={pos.val}
                      type="button"
                      onClick={() => setEditingLegend({ ...editingLegend, objectPosition: pos.val })}
                      className={`py-1.5 px-2 rounded-lg text-[10px] font-bold transition-all ${
                        (editingLegend.objectPosition || 'center top') === pos.val
                          ? 'bg-amber-400 text-slate-950 font-black shadow'
                          : 'bg-slate-900 border border-slate-700 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {pos.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <span className="text-[10px] text-slate-400 shrink-0">Atas</span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={
                      editingLegend.objectPosition?.includes('%')
                        ? parseInt(editingLegend.objectPosition.split(' ')[1]) || 20
                        : editingLegend.objectPosition === 'center top'
                        ? 0
                        : editingLegend.objectPosition === 'center bottom'
                        ? 100
                        : 50
                    }
                    onChange={(e) => {
                      setEditingLegend({
                        ...editingLegend,
                        objectPosition: `center ${e.target.value}%`
                      });
                    }}
                    className="flex-1 accent-amber-400 cursor-pointer"
                  />
                  <span className="text-[10px] text-slate-400 shrink-0">Bawah</span>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[10px] text-slate-400 font-semibold">Tipe Tampilan (Fit):</span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEditingLegend({ ...editingLegend, objectFit: 'cover' })}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        (editingLegend.objectFit || 'cover') === 'cover'
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-slate-900 text-slate-400'
                      }`}
                    >
                      Penuh (Cover)
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingLegend({ ...editingLegend, objectFit: 'contain' })}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        editingLegend.objectFit === 'contain'
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-slate-900 text-slate-400'
                      }`}
                    >
                      Utuh Pas (Contain)
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={async () => {
                if (!editingLegend.name) {
                  alert('Nama tokoh wajib diisi.');
                  return;
                }
                await saveLegend(editingLegend);
                setShowLegendModal(false);
                alert(`Data In Memoriam "${editingLegend.name}" berhasil disimpan ke Firebase!`);
              }}
              className="w-full py-3 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 text-slate-950 font-black rounded-xl text-xs shadow-lg active:scale-95 transition-all cursor-pointer"
            >
              Simpan Data In Memoriam ke Firebase
            </button>
          </div>
        </div>,
        document.body
      )}

      {/* MODAL: EDIT JUDUL BAGIAN LEGEND IN MEMORY (ADMIN/MANAGEMENT) */}
      {showEditLegendTitleModal && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in overflow-y-auto">
          <div className="relative w-full max-w-md my-auto bg-gradient-to-b from-slate-900 via-[#0b142c] to-[#040817] border border-amber-500/50 rounded-2xl p-5 shadow-2xl text-white space-y-4 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400">
                  <Edit3 className="w-4 h-4 text-amber-400" />
                </span>
                <div>
                  <h3 className="font-['Teko'] text-2xl font-bold text-amber-300 uppercase leading-none">
                    Edit Judul Bagian Legend In Memory
                  </h3>
                  <p className="text-[10px] text-slate-400">Khusus Admin: ubah judul, label badge, dan teks deskripsi</p>
                </div>
              </div>
              <button onClick={() => setShowEditLegendTitleModal(false)} className="text-slate-400 hover:text-white cursor-pointer">✕</button>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Teks Badge Label Atas:</label>
              <input
                type="text"
                value={customBadge}
                onChange={(e) => setCustomBadge(e.target.value)}
                placeholder="Contoh: In Memoriam • Abadi di Hati"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Judul Utama Bagian:</label>
              <input
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="Contoh: Legend In Memory (In Memoriam)"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white font-bold"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Deskripsi / Subtitle Bagian:</label>
              <textarea
                rows={3}
                value={customSubtitle}
                onChange={(e) => setCustomSubtitle(e.target.value)}
                placeholder="Tuliskan kalimat pengingat, rasa hormat, dan doa untuk tokoh yang telah wafat..."
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white leading-relaxed"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowEditLegendTitleModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={savingTitle}
                onClick={async () => {
                  if (!customTitle.trim()) {
                    alert('Judul bagian tidak boleh kosong.');
                    return;
                  }
                  setSavingTitle(true);
                  try {
                    await updateClubSettings({
                      legendSectionBadge: customBadge.trim() || 'In Memoriam • Abadi di Hati',
                      legendSectionTitle: customTitle.trim() || 'Legend In Memory (In Memoriam)',
                      legendSectionSubtitle: customSubtitle.trim()
                    });
                    setShowEditLegendTitleModal(false);
                    alert('Judul dan deskripsi Legend In Memory berhasil diperbarui di Firebase!');
                  } finally {
                    setSavingTitle(false);
                  }
                }}
                className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 text-slate-950 font-black rounded-xl text-xs shadow-lg active:scale-95 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{savingTitle ? 'Menyimpan...' : 'Simpan Perubahan Judul'}</span>
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* MODAL: EDIT POLLING PEMAIN TERBAIK (ADMIN ONLY per Request 9) */}
      {showPollModal && editingPoll && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in overflow-y-auto">
          <div className="relative w-full max-w-lg my-auto bg-gradient-to-b from-slate-900 to-[#071330] border border-amber-500/50 rounded-2xl p-5 shadow-2xl text-white space-y-4 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block">
                  Admin Control Panel
                </span>
                <h3 className="font-['Teko'] text-2xl font-bold text-white uppercase leading-none flex items-center gap-2">
                  <Vote className="w-5 h-5 text-amber-400" /> Edit Polling Pemain Terbaik
                </h3>
              </div>
              <button
                onClick={() => setShowPollModal(false)}
                className="text-slate-400 hover:text-white p-1 text-base cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Title & Status */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-300 block mb-1">Judul Polling:</label>
                <input
                  type="text"
                  value={editingPoll.title}
                  onChange={(e) => setEditingPoll({ ...editingPoll, title: e.target.value })}
                  placeholder="Contoh: Pemain Terbaik Pekan Ini (Man of the Match)"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Status Polling:</label>
                <select
                  value={editingPoll.status}
                  onChange={(e) => setEditingPoll({ ...editingPoll, status: e.target.value as 'active' | 'closed' })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white"
                >
                  <option value="active">Aktif (Bisa Memilih)</option>
                  <option value="closed">Ditutup (Selesai)</option>
                </select>
              </div>
            </div>

            {/* Candidate Options List */}
            <div className="space-y-3 pt-2 border-t border-slate-800">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-amber-300">
                  Daftar Kandidat Pemain ({editingPoll.options.length}):
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const newOpt: PollOption = {
                      id: 'opt-' + Date.now(),
                      name: 'Pemain Baru',
                      jerseyNumber: 10,
                      team: 'irgas_a',
                      photoUrl: '',
                      votesCount: 0,
                      votedUserIds: []
                    };
                    setEditingPoll({
                      ...editingPoll,
                      options: [...editingPoll.options, newOpt]
                    });
                  }}
                  className="px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center gap-1 shadow cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Kandidat</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {editingPoll.options.map((opt: PollOption, oIdx: number) => (
                  <div
                    key={opt.id}
                    className="p-3 bg-slate-950/80 border border-slate-800 rounded-xl space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sky-400">Kandidat #{oIdx + 1}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-amber-400 font-bold">
                          {opt.votesCount} Suara
                        </span>
                        {editingPoll.options.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const nextOpts = editingPoll.options.filter((_: PollOption, idx: number) => idx !== oIdx);
                              setEditingPoll({ ...editingPoll, options: nextOpts });
                            }}
                            className="text-rose-400 hover:text-rose-300 p-0.5"
                            title="Hapus Kandidat"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div>
                        <label className="text-[10px] text-slate-400 block mb-0.5">Nama Pemain:</label>
                        <input
                          type="text"
                          value={opt.name}
                          onChange={(e) => {
                            const nextOpts = [...editingPoll.options];
                            nextOpts[oIdx].name = e.target.value;
                            setEditingPoll({ ...editingPoll, options: nextOpts });
                          }}
                          className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 rounded text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-400 block mb-0.5">No. Punggung:</label>
                        <input
                          type="number"
                          value={opt.jerseyNumber}
                          onChange={(e) => {
                            const nextOpts = [...editingPoll.options];
                            nextOpts[oIdx].jerseyNumber = Number(e.target.value);
                            setEditingPoll({ ...editingPoll, options: nextOpts });
                          }}
                          className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 rounded text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-400 block mb-0.5">Tim:</label>
                        <select
                          value={opt.team}
                          onChange={(e) => {
                            const nextOpts = [...editingPoll.options];
                            nextOpts[oIdx].team = e.target.value as 'irgas_a' | 'irgas_b';
                            setEditingPoll({ ...editingPoll, options: nextOpts });
                          }}
                          className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 rounded text-xs text-white"
                        >
                          <option value="irgas_a">IRGAS FC A</option>
                          <option value="irgas_b">IRGAS FC B</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <img
                        src={opt.photoUrl}
                        alt={opt.name}
                        className="w-8 h-8 rounded-full object-cover border border-slate-700 shrink-0"
                      />
                      <input
                        type="text"
                        placeholder="URL Foto Pemain"
                        value={opt.photoUrl}
                        onChange={(e) => {
                          const nextOpts = [...editingPoll.options];
                          nextOpts[oIdx].photoUrl = e.target.value;
                          setEditingPoll({ ...editingPoll, options: nextOpts });
                        }}
                        className="flex-1 px-2 py-1 bg-slate-900 border border-slate-700 rounded text-[11px] text-white"
                      />
                      <label className="px-2 py-1 bg-sky-700 hover:bg-sky-600 text-white rounded text-[10px] font-bold cursor-pointer shrink-0">
                        <span>{pollPhotoUploading === opt.id ? 'Memproses...' : 'Upload Foto'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            setPollPhotoUploading(opt.id);
                            try {
                              const base64 = await processImageFile(f, 800, 800, 0.92);
                              const nextOpts = [...editingPoll.options];
                              nextOpts[oIdx].photoUrl = base64;
                              setEditingPoll({ ...editingPoll, options: nextOpts });
                            } finally {
                              setPollPhotoUploading(null);
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Reset Votes Action */}
            <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-400">Total Suara Saat Ini: <strong>{totalPollVotes}</strong></span>
              <button
                type="button"
                onClick={() => {
                  if (confirm('Yakin ingin mereset semua suara polling menjadi 0?')) {
                    const resetOpts = editingPoll.options.map((opt: PollOption) => ({
                      ...opt,
                      votesCount: 0,
                      votedUserIds: []
                    }));
                    setEditingPoll({ ...editingPoll, options: resetOpts });
                  }
                }}
                className="px-2.5 py-1 text-xs text-rose-400 hover:text-white bg-rose-500/10 hover:bg-rose-500/30 border border-rose-500/30 rounded-lg transition-colors cursor-pointer"
              >
                🔄 Reset Semua Suara (0)
              </button>
            </div>

            {/* Save Button */}
            <div className="pt-2">
              <button
                type="button"
                onClick={async () => {
                  if (!editingPoll.title.trim()) {
                    alert('Judul polling wajib diisi.');
                    return;
                  }
                  if (editingPoll.options.length === 0) {
                    alert('Minimal harus ada 1 kandidat pemain.');
                    return;
                  }
                  await savePoll(editingPoll);
                  setShowPollModal(false);
                  alert('Polling pemain berhasil diperbarui dan tersimpan realtime ke Firebase!');
                }}
                className="w-full py-3 px-4 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider shadow-lg active:scale-95 transition-all cursor-pointer"
              >
                Simpan Perubahan Polling ke Firebase
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* MODAL: EDIT HIGHLIGHT MATCH LANGSUNG PER REQUEST 5 */}
      {showHighlightEditModal && editingHighlightMatch && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in overflow-y-auto">
          <div className="w-full max-w-xl my-auto bg-slate-900 border border-amber-500/50 rounded-2xl p-5 shadow-2xl text-white space-y-4 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
                  <Trophy className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="font-['Teko'] text-2xl font-bold text-amber-400 uppercase leading-none">
                    Edit Highlight & Hasil Pertandingan
                  </h3>
                  <p className="text-xs text-slate-400">
                    Perbarui skor, ulasan highlight, video, dan logo tim lawan langsung ke Firebase
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setShowHighlightEditModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Judul Event / Laga:</label>
              <input
                type="text"
                value={editingHighlightMatch.title}
                onChange={(e) => setEditingHighlightMatch({ ...editingHighlightMatch, title: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Status Laga:</label>
                <select
                  value={editingHighlightMatch.status}
                  onChange={(e) => setEditingHighlightMatch({ ...editingHighlightMatch, status: e.target.value as any })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white font-bold"
                >
                  <option value="finished">Selesai (Finished / Highlight Aktif)</option>
                  <option value="upcoming">Jadwal Mendatang (Upcoming)</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Waktu / Jam Pertandingan:</label>
                <input
                  type="text"
                  value={editingHighlightMatch.time}
                  onChange={(e) => setEditingHighlightMatch({ ...editingHighlightMatch, time: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
                  placeholder="Contoh: 15:30 WIB"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Ringkasan / Cerita Highlight Pertandingan:</label>
              <textarea
                rows={3}
                value={editingHighlightMatch.highlightSummary || ''}
                onChange={(e) => setEditingHighlightMatch({ ...editingHighlightMatch, highlightSummary: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
                placeholder="Tulis ulasan jalannya pertandingan, momen gol indah, pemain terbaik, dll..."
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Link Video Highlight (YouTube / Video URL):</label>
              <input
                type="text"
                value={editingHighlightMatch.highlightVideoUrl || ''}
                onChange={(e) => setEditingHighlightMatch({ ...editingHighlightMatch, highlightVideoUrl: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
                placeholder="https://youtube.com/watch?v=..."
              />
            </div>

            {/* Foto Media Highlight with High-Fidelity Upload */}
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Poster / Foto Highlight Pertandingan:</label>
              {editingHighlightMatch.highlightMedia && (
                <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-950 border border-slate-800 mb-2">
                  <img src={editingHighlightMatch.highlightMedia} alt="preview" className="w-full h-full object-cover" />
                </div>
              )}
              <label className="w-full py-2.5 px-3 bg-gradient-to-r from-sky-600 to-blue-700 hover:from-sky-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow">
                <Upload className="w-4 h-4" />
                <span>{highlightMediaUploading ? 'Memproses gambar resolusi tinggi...' : 'Pilih Foto dari Galeri HP / PC'}</span>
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
                      setEditingHighlightMatch({ ...editingHighlightMatch, highlightMedia: dataUrl });
                    } finally {
                      setHighlightMediaUploading(false);
                    }
                  }}
                />
              </label>
            </div>

            {/* Submatches (Skor Tim IRGAS vs Tim Lawan & Logo Lawan) */}
            <div className="space-y-3 pt-2 border-t border-slate-800">
              <label className="text-xs font-bold text-amber-300 block">
                Detail Skor Babak Pertandingan ({editingHighlightMatch.matches.length} Laga):
              </label>
              {editingHighlightMatch.matches.map((sub, sIdx) => (
                <div key={sub.id} className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-sky-300">
                    <span>{sub.title || `Match #${sIdx + 1}`}</span>
                    <span className="text-[10px] text-slate-400">{sub.time}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-0.5">Tim Tuan Rumah:</label>
                      <input
                        type="text"
                        value={sub.homeTeam}
                        onChange={(e) => {
                          const nextMatches = [...editingHighlightMatch.matches];
                          nextMatches[sIdx].homeTeam = e.target.value;
                          setEditingHighlightMatch({ ...editingHighlightMatch, matches: nextMatches });
                        }}
                        className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 rounded text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-0.5">Tim Lawan:</label>
                      <input
                        type="text"
                        value={sub.awayTeam}
                        onChange={(e) => {
                          const nextMatches = [...editingHighlightMatch.matches];
                          nextMatches[sIdx].awayTeam = e.target.value;
                          setEditingHighlightMatch({ ...editingHighlightMatch, matches: nextMatches });
                        }}
                        className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 rounded text-xs text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 items-center">
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-0.5">Skor IRGAS:</label>
                      <input
                        type="number"
                        value={sub.scoreHome ?? ''}
                        onChange={(e) => {
                          const nextMatches = [...editingHighlightMatch.matches];
                          nextMatches[sIdx].scoreHome = e.target.value === '' ? null : Number(e.target.value);
                          setEditingHighlightMatch({ ...editingHighlightMatch, matches: nextMatches });
                        }}
                        className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 rounded text-xs text-white text-center font-bold"
                        placeholder="0"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-0.5">Skor Lawan:</label>
                      <input
                        type="number"
                        value={sub.scoreAway ?? ''}
                        onChange={(e) => {
                          const nextMatches = [...editingHighlightMatch.matches];
                          nextMatches[sIdx].scoreAway = e.target.value === '' ? null : Number(e.target.value);
                          setEditingHighlightMatch({ ...editingHighlightMatch, matches: nextMatches });
                        }}
                        className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 rounded text-xs text-white text-center font-bold"
                        placeholder="0"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-0.5">Status Babak:</label>
                      <select
                        value={sub.status}
                        onChange={(e) => {
                          const nextMatches = [...editingHighlightMatch.matches];
                          nextMatches[sIdx].status = e.target.value as any;
                          setEditingHighlightMatch({ ...editingHighlightMatch, matches: nextMatches });
                        }}
                        className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 rounded text-xs text-white"
                      >
                        <option value="finished">Selesai (FT)</option>
                        <option value="upcoming">Jadwal</option>
                      </select>
                    </div>
                  </div>

                  {/* Logo Lawan Upload */}
                  <div className="flex items-center justify-between pt-1 border-t border-slate-900">
                    <div className="flex items-center gap-2">
                      {sub.awayLogo ? (
                        <img src={sub.awayLogo} alt="logo lawan" className="w-7 h-7 rounded-full object-cover border border-amber-400" />
                      ) : (
                        <span className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-[10px] font-bold text-sky-400">
                          {sub.awayTeam.charAt(0) || 'VS'}
                        </span>
                      )}
                      <span className="text-[10px] text-slate-400">Logo Tim Lawan</span>
                    </div>
                    <label className="px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[10px] rounded-lg flex items-center gap-1 cursor-pointer">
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
                          const nextMatches = [...editingHighlightMatch.matches];
                          nextMatches[sIdx].awayLogo = base64;
                          setEditingHighlightMatch({ ...editingHighlightMatch, matches: nextMatches });
                        }}
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={async () => {
                  if (!editingHighlightMatch.title) {
                    alert('Judul pertandingan wajib diisi.');
                    return;
                  }
                  await saveMatch(editingHighlightMatch);
                  setShowHighlightEditModal(false);
                  alert('Highlight pertandingan berhasil diperbarui ke database Firebase!');
                }}
                className="flex-1 py-3 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 text-slate-950 font-black rounded-xl text-xs shadow-lg active:scale-95 transition-all cursor-pointer"
              >
                Simpan Highlight ke Firebase
              </button>
              <button
                type="button"
                onClick={() => setShowHighlightEditModal(false)}
                className="px-4 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs cursor-pointer"
              >
                Batal
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* MODAL: DETAIL HIGHLIGHT PREVIEW FOR ALL MEMBERS */}
      {showHighlightDetailModal && selectedHighlightDetail && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in overflow-y-auto">
          <div className="w-full max-w-lg my-auto bg-gradient-to-b from-slate-900 to-[#071330] border border-sky-500/40 rounded-2xl p-5 shadow-2xl text-white space-y-4 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-sky-500/20 text-sky-400">
                  <Trophy className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="font-['Teko'] text-2xl font-bold text-white uppercase leading-none">
                    {selectedHighlightDetail.title}
                  </h3>
                  <p className="text-xs text-sky-300">
                    {selectedHighlightDetail.date} • {selectedHighlightDetail.time}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setShowHighlightDetailModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Poster / Video */}
            {selectedHighlightDetail.highlightMedia && (
              <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-950 border border-slate-800">
                <img src={selectedHighlightDetail.highlightMedia} alt="Highlight" className="w-full h-full object-cover" />
              </div>
            )}

            {selectedHighlightDetail.highlightVideoUrl && (
              <a
                href={selectedHighlightDetail.highlightVideoUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 text-white font-bold text-xs shadow-lg"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Tonton Video Highlight Resmi</span>
              </a>
            )}

            {/* Narrative Story */}
            {selectedHighlightDetail.highlightSummary && (
              <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1">
                <span className="text-[10px] font-extrabold text-amber-400 uppercase tracking-wider flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> Ulasan Pertandingan
                </span>
                <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                  {selectedHighlightDetail.highlightSummary}
                </p>
              </div>
            )}

            {/* Submatch results */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold text-slate-400">Hasil Lengkap Pertandingan:</span>
              {selectedHighlightDetail.matches.map((sub) => (
                <div key={sub.id} className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between text-xs">
                  <span className="font-bold text-amber-300">{sub.homeTeam}</span>
                  <span className="px-3 py-1 rounded-lg bg-slate-900 border border-sky-500/30 font-['Teko'] text-xl font-black text-white">
                    {sub.scoreHome ?? 0} - {sub.scoreAway ?? 0}
                  </span>
                  <span className="font-bold text-white">{sub.awayTeam}</span>
                </div>
              ))}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setShowHighlightDetailModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
