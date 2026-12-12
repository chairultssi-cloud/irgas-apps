import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Send, 
  Trash2, 
  Image as ImageIcon, 
  ShieldAlert, 
  MessageSquare, 
  Sparkles, 
  CheckCheck,
  Upload,
  User,
  X,
  Lock,
  Flame,
  Users,
  Trophy,
  Search,
  Check,
  UserPlus,
  CornerUpLeft,
  AtSign
} from 'lucide-react';
import { processImageFile } from '../../utils/imageUpload';
import { ChatRoomId, ChatReplyInfo, ChatMessage } from '../../types';

export const LiveChatTab: React.FC = () => {
  const { 
    chatMessages, 
    sendChatMessage, 
    deleteChatMessage, 
    user, 
    players,
    management,
    allUsers,
    settings,
    updateTrofeoChatPlayers,
    isAdmin, 
    isManagement,
    activeChatRoom,
    setActiveChatRoom,
    clearNotifications 
  } = useApp();

  const [inputText, setInputText] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [sending, setSending] = useState(false);

  // Reply state
  const [replyingTo, setReplyingTo] = useState<ChatReplyInfo | null>(null);

  // Tag / Mention state
  const [mentionQuery, setMentionQuery] = useState<string | null>(null);
  const [showMentionMenu, setShowMentionMenu] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Trofeo Management Modal states
  const [showTrofeoModal, setShowTrofeoModal] = useState(false);
  const [trofeoSearch, setTrofeoSearch] = useState('');
  const [trofeoTeamFilter, setTrofeoTeamFilter] = useState<'all' | 'irgas_a' | 'irgas_b'>('all');
  const [selectedTrofeoPlayers, setSelectedTrofeoPlayers] = useState<string[]>([]);
  const [savingTrofeo, setSavingTrofeo] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const canAccessRoom = (roomId: ChatRoomId): { allowed: boolean; reason?: string } => {
    // 1. Admin and Management have full access to all chat rooms
    if (isAdmin || isManagement) return { allowed: true };

    // 2. Room Umum: open to all members, players, and accounts
    if (roomId === 'general') {
      return { allowed: true };
    }

    const cleanUserTeam = (user?.team || '').toLowerCase();
    const matchedPlayer = players.find(
      (p) => p.id === user?.uid || (user?.displayName && p.name.trim().toLowerCase() === user.displayName.trim().toLowerCase())
    );
    const cleanPlayerTeam = (matchedPlayer?.team || '').toLowerCase();

    // 3. Room IRGAS A: IRGAS A players and Management
    if (roomId === 'irgas_a') {
      const isIrgasA = cleanUserTeam === 'irgas_a' || cleanPlayerTeam === 'irgas_a' || cleanUserTeam.includes('irgas_a');
      if (isIrgasA) return { allowed: true };
      return { allowed: false, reason: 'Room IRGAS A khusus untuk Pemain IRGAS FC A dan Management / Pengurus.' };
    }

    // 4. Room IRGAS B: IRGAS B players and Management
    if (roomId === 'irgas_b') {
      const isIrgasB = cleanUserTeam === 'irgas_b' || cleanPlayerTeam === 'irgas_b' || cleanUserTeam.includes('irgas_b');
      if (isIrgasB) return { allowed: true };
      return { allowed: false, reason: 'Room IRGAS B khusus untuk Pemain IRGAS FC B dan Management / Pengurus.' };
    }

    // 5. Room Trofeo: Management, Admin, and assigned IRGAS A & B players (Request 3)
    if (roomId === 'trofeo') {
      const allowedPlayerIds = settings.trofeoChatPlayerIds || [];
      const isAllowed = 
        (user?.uid && allowedPlayerIds.includes(user.uid)) ||
        (matchedPlayer && allowedPlayerIds.includes(matchedPlayer.id));
      if (isAllowed) return { allowed: true };
      return { 
        allowed: false, 
        reason: 'Room Trofeo khusus untuk Pemain IRGAS A & B yang ditambahkan oleh Management / Pengurus.' 
      };
    }

    // 6. Room Management: Management & Admin only
    if (roomId === 'management') {
      return { allowed: false, reason: 'Room Management khusus untuk jajaran Pengurus & Management IRGAS FC.' };
    }

    return { allowed: true };
  };

  const filteredMessages = chatMessages.filter((m) => {
    const msgRoom = m.roomId || 'general';
    return msgRoom === activeChatRoom;
  });

  useEffect(() => {
    if (!canAccessRoom(activeChatRoom).allowed) {
      setActiveChatRoom('general');
    }
  }, [activeChatRoom, user?.team, user?.role, isAdmin, isManagement, settings.trofeoChatPlayerIds]);

  useEffect(() => {
    scrollToBottom();
    clearNotifications();
  }, [filteredMessages.length, activeChatRoom]);

  const handleOpenTrofeoModal = () => {
    setSelectedTrofeoPlayers(settings.trofeoChatPlayerIds || []);
    setShowTrofeoModal(true);
  };

  const handleToggleTrofeoPlayer = (playerId: string) => {
    setSelectedTrofeoPlayers((prev) => 
      prev.includes(playerId) ? prev.filter((id) => id !== playerId) : [...prev, playerId]
    );
  };

  const handleSelectAllTeam = (team: 'irgas_a' | 'irgas_b') => {
    const teamPlayerIds = players.filter((p) => p.team === team).map((p) => p.id);
    setSelectedTrofeoPlayers((prev) => Array.from(new Set([...prev, ...teamPlayerIds])));
  };

  const handleSelectAllBoth = () => {
    const allAandB = players.filter((p) => p.team === 'irgas_a' || p.team === 'irgas_b').map((p) => p.id);
    setSelectedTrofeoPlayers(allAandB);
  };

  const handleClearTrofeoPlayers = () => {
    setSelectedTrofeoPlayers([]);
  };

  const handleSaveTrofeoMembers = async () => {
    setSavingTrofeo(true);
    try {
      await updateTrofeoChatPlayers(selectedTrofeoPlayers);
      alert(`Berhasil menyimpan! ${selectedTrofeoPlayers.length} pemain IRGAS A & B terdaftar di Room Live Chat Trofeo.`);
      setShowTrofeoModal(false);
    } catch {
      alert('Gagal menyimpan anggota Room Trofeo.');
    } finally {
      setSavingTrofeo(false);
    }
  };

  // Taggable candidates for @mention
  const mentionCandidates = useMemo(() => {
    const list: { id: string; name: string; role: string; team?: string }[] = [];
    const seen = new Set<string>();

    allUsers.forEach((u) => {
      const clean = (u.displayName || '').trim();
      if (clean && !seen.has(clean.toLowerCase())) {
        seen.add(clean.toLowerCase());
        list.push({
          id: u.uid,
          name: clean,
          role: u.role === 'admin' ? 'Admin' : u.role === 'management' ? 'Pengurus' : u.role === 'player' ? 'Pemain' : 'Member',
          team: u.team
        });
      }
    });

    players.forEach((p) => {
      const clean = (p.name || '').trim();
      if (clean && !seen.has(clean.toLowerCase())) {
        seen.add(clean.toLowerCase());
        list.push({
          id: p.id,
          name: clean,
          role: `Pemain #${p.jerseyNumber}`,
          team: p.team
        });
      }
    });

    management.forEach((m) => {
      const clean = (m.name || '').trim();
      if (clean && !seen.has(clean.toLowerCase())) {
        seen.add(clean.toLowerCase());
        list.push({
          id: m.id,
          name: clean,
          role: m.position || 'Pengurus'
        });
      }
    });

    return list;
  }, [allUsers, players, management]);

  const filteredMentionCandidates = useMemo(() => {
    if (mentionQuery === null) return mentionCandidates;
    const q = mentionQuery.toLowerCase().trim();
    if (!q) return mentionCandidates;
    return mentionCandidates.filter((c) => c.name.toLowerCase().includes(q));
  }, [mentionCandidates, mentionQuery]);

  const handleInputChange = (val: string) => {
    setInputText(val);
    const lastAtPos = val.lastIndexOf('@');
    if (lastAtPos !== -1) {
      const textAfterAt = val.slice(lastAtPos + 1);
      if (!textAfterAt.includes('\n') && textAfterAt.length <= 25) {
        setMentionQuery(textAfterAt);
        setShowMentionMenu(true);
        return;
      }
    }
    setShowMentionMenu(false);
    setMentionQuery(null);
  };

  const handleSelectMention = (name: string) => {
    const lastAtPos = inputText.lastIndexOf('@');
    if (lastAtPos !== -1) {
      const newText = inputText.slice(0, lastAtPos) + `@${name} `;
      setInputText(newText);
    } else {
      setInputText((prev) => `${prev}@${name} `);
    }
    setShowMentionMenu(false);
    setMentionQuery(null);
    inputRef.current?.focus();
  };

  const handleTagUser = (name: string) => {
    setInputText((prev) => {
      const trimmed = prev.trim();
      return trimmed ? `${trimmed} @${name} ` : `@${name} `;
    });
    inputRef.current?.focus();
  };

  const handleReplyTo = (msg: ChatMessage) => {
    setReplyingTo({
      id: msg.id,
      senderName: msg.senderName,
      text: msg.text || '',
      imageUrl: msg.imageUrl
    });
    inputRef.current?.focus();
  };

  const scrollToMessage = (msgId: string) => {
    const el = document.getElementById(`msg-${msgId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.classList.add('ring-2', 'ring-amber-400', 'ring-offset-2', 'ring-offset-slate-900', 'rounded-2xl');
      setTimeout(() => {
        el.classList.remove('ring-2', 'ring-amber-400', 'ring-offset-2', 'ring-offset-slate-900', 'rounded-2xl');
      }, 2500);
    }
  };

  const renderTextWithMentions = (text: string, currentUserName?: string) => {
    const regex = /(@[a-zA-Z0-9_.-]+(?:\s[a-zA-Z0-9_.-]+)?)/g;
    const parts = text.split(regex);
    const cleanMyName = (currentUserName || '').trim().toLowerCase();

    return parts.map((part, idx) => {
      if (part.startsWith('@')) {
        const name = part.substring(1).trim().toLowerCase();
        const isMe = Boolean(cleanMyName && (name === cleanMyName || cleanMyName.includes(name) || name.includes(cleanMyName)));
        return (
          <span
            key={idx}
            className={`inline-flex items-center px-1.5 py-0.5 mx-0.5 rounded-md font-bold text-[11px] transition-colors ${
              isMe
                ? 'bg-amber-400/25 text-amber-300 border border-amber-400/40 shadow-sm'
                : 'bg-sky-400/20 text-sky-300 border border-sky-400/30'
            }`}
          >
            {part}
          </span>
        );
      }
      return <span key={idx}>{part}</span>;
    });
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!inputText.trim() && !selectedImage) || sending) return;

    // Check room access restriction per Request 3 & 4
    const accessCheck = canAccessRoom(activeChatRoom);
    if (!accessCheck.allowed) {
      alert(accessCheck.reason || 'Anda tidak memiliki hak akses di ruang obrolan ini.');
      return;
    }

    // Extract tags from input
    const matches = inputText.match(/@([a-zA-Z0-9_.-]+(?:\s[a-zA-Z0-9_.-]+)?)/g);
    const tags = matches ? matches.map((m) => m.substring(1).trim()) : undefined;

    setSending(true);
    try {
      await sendChatMessage(
        inputText.trim(), 
        selectedImage || undefined, 
        activeChatRoom,
        replyingTo || undefined,
        tags
      );
      setInputText('');
      setSelectedImage(null);
      setReplyingTo(null);
      setShowMentionMenu(false);
      setMentionQuery(null);
    } catch {
      alert('Gagal mengirim pesan chat.');
    } finally {
      setSending(false);
    }
  };

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadingImage(true);
      const base64 = await processImageFile(file, 1200, 1200, 0.90);
      setSelectedImage(base64);
    } catch {
      alert('Gagal memproses gambar untuk chat.');
    } finally {
      setUploadingImage(false);
    }
  };

  const formatChatTime = (timestamp: number) => {
    const d = new Date(timestamp);
    return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin':
        return (
          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-black uppercase bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 shadow-sm leading-none">
            Admin
          </span>
        );
      case 'management':
        return (
          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-sky-500/25 text-sky-300 border border-sky-400/40 leading-none">
            Manager
          </span>
        );
      case 'player':
        return (
          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-emerald-500/25 text-emerald-300 border border-emerald-400/40 leading-none">
            Pemain
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-medium uppercase bg-slate-800 text-slate-300 border border-slate-700 leading-none">
            Member
          </span>
        );
    }
  };

  const rooms: { id: ChatRoomId; name: string; icon: string; locked?: boolean; reason?: string }[] = [
    { id: 'general', name: 'Umum', icon: '⚽', locked: false },
    { 
      id: 'irgas_a', 
      name: 'IRGAS A', 
      icon: '🥇', 
      locked: !canAccessRoom('irgas_a').allowed,
      reason: canAccessRoom('irgas_a').reason 
    },
    { 
      id: 'irgas_b', 
      name: 'IRGAS B', 
      icon: '🥈', 
      locked: !canAccessRoom('irgas_b').allowed,
      reason: canAccessRoom('irgas_b').reason 
    },
    { 
      id: 'trofeo', 
      name: 'Trofeo', 
      icon: '🏆', 
      locked: !canAccessRoom('trofeo').allowed,
      reason: canAccessRoom('trofeo').reason 
    },
    { 
      id: 'management', 
      name: 'Pengurus', 
      icon: '👔', 
      locked: !canAccessRoom('management').allowed,
      reason: canAccessRoom('management').reason 
    }
  ];

  // Candidates for Trofeo Chat (Only IRGAS A and IRGAS B players)
  const candidatePlayers = players.filter((p) => p.team === 'irgas_a' || p.team === 'irgas_b');
  const filteredCandidates = candidatePlayers.filter((p) => {
    if (trofeoTeamFilter !== 'all' && p.team !== trofeoTeamFilter) return false;
    if (trofeoSearch.trim()) {
      const q = trofeoSearch.toLowerCase();
      const matchName = p.name.toLowerCase().includes(q);
      const matchNum = String(p.jerseyNumber).includes(q);
      const matchPos = (p.position || '').toLowerCase().includes(q);
      return matchName || matchNum || matchPos;
    }
    return true;
  });

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] pb-14 text-slate-100 animate-in fade-in">
      {/* Chat Room Selector Tabs with Precision Grid */}
      <div className="bg-gradient-to-b from-[#0d2346]/95 to-[#08172f]/95 border border-sky-500/30 p-2.5 rounded-2xl backdrop-blur-xl shadow-xl shrink-0 mb-3 space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <div className="p-1 rounded-lg bg-sky-500/20 text-sky-400 border border-sky-500/30">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div>
              <span className="font-['Teko'] text-lg font-bold text-white uppercase tracking-wide leading-none block">
                Live Chat Room
              </span>
              <span className="text-[10px] text-sky-300 font-semibold leading-none">
                Diskusi & Taktik Tim IRGAS FC
              </span>
            </div>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse ml-1" />
          </div>

          <div className="flex items-center gap-2">
            {(isAdmin || isManagement) && (
              <button
                onClick={handleOpenTrofeoModal}
                className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-gradient-to-r from-amber-500/20 to-yellow-500/20 border border-amber-500/40 hover:border-amber-400 text-amber-300 flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
                title="Management: Tambah Pemain IRGAS A & B ke Room Trofeo"
              >
                <Trophy className="w-3 h-3 text-amber-400" />
                <span>+ Anggota Trofeo</span>
              </button>
            )}

            {isAdmin && (
              <span className="hidden sm:flex px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/20 border border-amber-500/40 text-amber-300 items-center gap-1 shadow-sm">
                <ShieldAlert className="w-3 h-3 text-amber-400" /> Moderasi Admin
              </span>
            )}
          </div>
        </div>

        {/* 5 Multi-Room Switcher: Pixel-Perfect Grid */}
        <div className="grid grid-cols-5 bg-[#050e24]/90 border border-sky-500/20 rounded-xl p-1 gap-1">
          {rooms.map((r) => {
            const isSelected = activeChatRoom === r.id;
            const countInRoom = chatMessages.filter((m) => (m.roomId || 'general') === r.id).length;

            return (
              <button
                key={r.id}
                onClick={() => {
                  if (r.locked) {
                    alert(r.reason || 'Anda tidak memiliki hak akses ke ruang chat ini.');
                    return;
                  }
                  setActiveChatRoom(r.id);
                }}
                disabled={r.locked}
                className={`relative py-2 px-1 rounded-lg font-bold flex flex-col items-center justify-center gap-1 transition-all duration-150 cursor-pointer ${
                  isSelected
                    ? 'bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 text-white shadow-md border border-sky-400/50'
                    : r.locked
                    ? 'text-slate-500 bg-slate-900/30 cursor-not-allowed opacity-75'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center gap-1">
                  <span className="text-sm shrink-0 leading-none">{r.icon}</span>
                  {r.locked && <Lock className="w-2.5 h-2.5 text-amber-400 shrink-0" />}
                </div>

                <div className="flex items-center gap-1 max-w-full">
                  <span className="text-[11px] sm:text-xs tracking-tight truncate leading-tight font-extrabold">
                    {r.name}
                  </span>
                  {!r.locked && countInRoom > 0 && (
                    <span className="text-[9px] px-1 py-0.2 rounded-full bg-sky-950 text-sky-300 font-bold border border-sky-500/40">
                      {countInRoom}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Trofeo Room Banner & Management Quick Button */}
        {activeChatRoom === 'trofeo' && (
          <div className="bg-gradient-to-r from-amber-500/15 via-yellow-500/10 to-amber-500/15 border border-amber-500/30 rounded-xl p-2 sm:px-3 sm:py-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-lg shrink-0">🏆</span>
              <div>
                <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  <span>Room Khusus Turnamen Trofeo</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 font-extrabold">
                    {settings.trofeoChatPlayerIds?.length || 0} Pemain Terdaftar
                  </span>
                </div>
                <div className="text-[10px] text-slate-300">
                  Koordinasi skuad gabungan IRGAS A & B untuk turnamen trofeo.
                </div>
              </div>
            </div>

            {(isAdmin || isManagement) && (
              <button
                onClick={handleOpenTrofeoModal}
                className="px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-md active:scale-95 transition-all shrink-0 cursor-pointer"
              >
                <Users className="w-3.5 h-3.5" />
                <span>+ Atur Pemain A & B</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto space-y-3 p-3 bg-slate-950/60 border border-slate-800/80 rounded-2xl shadow-inner mb-3 pr-2">
        {filteredMessages.length === 0 ? (
          <div className="py-14 text-center text-slate-400 text-xs">
            Belum ada pesan di ruang obrolan ini. Awali obrolan seru tim sekarang!
          </div>
        ) : (
          filteredMessages.map((msg) => {
            const isMe = msg.senderId === user?.uid;
            const currentUserName = (user?.displayName || '').trim().toLowerCase();
            const isMentionedMe = Boolean(
              currentUserName && (
                (msg.text && msg.text.toLowerCase().includes(`@${currentUserName}`)) ||
                (msg.tags && msg.tags.some((t) => t.toLowerCase() === currentUserName || t === user?.uid))
              )
            );

            return (
              <div
                key={msg.id}
                id={`msg-${msg.id}`}
                className={`flex gap-2.5 group items-start transition-all duration-300 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}
              >
                {/* Avatar */}
                <img
                  src={
                    msg.senderAvatar ||
                    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'
                  }
                  alt={msg.senderName}
                  className="w-8 h-8 rounded-full object-cover border border-sky-400/50 shrink-0 mt-0.5 shadow cursor-pointer"
                  onClick={() => handleTagUser(msg.senderName)}
                  title={`Klik untuk tag @${msg.senderName}`}
                />

                {/* Message Bubble Container */}
                <div className={`max-w-[82%] sm:max-w-[70%] space-y-1 ${isMe ? 'items-end' : 'items-start'}`}>
                  {/* Sender meta */}
                  <div className={`flex items-center gap-1.5 text-[10px] ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <span 
                      onClick={() => handleTagUser(msg.senderName)}
                      className="font-bold text-slate-300 truncate max-w-[130px] cursor-pointer hover:text-sky-300 transition-colors"
                      title={`Klik untuk tag @${msg.senderName}`}
                    >
                      {msg.senderName}
                    </span>
                    {getRoleBadge(msg.senderRole)}
                    {isMentionedMe && (
                      <span className="inline-flex items-center px-1.5 py-0.2 rounded-full text-[9px] font-extrabold bg-amber-500/25 text-amber-300 border border-amber-400/40 shadow-sm leading-none">
                        @Anda
                      </span>
                    )}
                    <span className="text-slate-500">{formatChatTime(msg.timestamp)}</span>
                  </div>

                  {/* Bubble Content */}
                  <div
                    className={`relative rounded-2xl p-3 shadow-md text-xs break-words ${
                      isMe
                        ? 'bg-gradient-to-r from-sky-600 to-blue-700 text-white rounded-tr-none'
                        : isMentionedMe
                        ? 'bg-slate-900 border border-amber-500/50 text-slate-100 rounded-tl-none ring-1 ring-amber-500/30'
                        : 'bg-slate-900 border border-slate-800 text-slate-100 rounded-tl-none'
                    }`}
                  >
                    {/* Replied Message Quote Card */}
                    {msg.replyTo && (
                      <div
                        onClick={() => scrollToMessage(msg.replyTo!.id)}
                        className={`mb-2 p-2 rounded-xl text-[11px] cursor-pointer transition-all border-l-4 text-left ${
                          isMe
                            ? 'bg-black/30 hover:bg-black/45 border-amber-300 text-slate-200'
                            : 'bg-slate-950/80 hover:bg-slate-950 border-sky-400 text-slate-300'
                        }`}
                        title="Klik untuk melihat pesan yang dibalas"
                      >
                        <div className="flex items-center gap-1 font-bold text-amber-300 text-[10px] mb-0.5">
                          <CornerUpLeft className="w-3 h-3" />
                          <span>Membalas {msg.replyTo.senderName}</span>
                        </div>
                        <div className="line-clamp-2 text-slate-300 text-[11px] leading-snug">
                          {msg.replyTo.text || (msg.replyTo.imageUrl ? '📷 [Foto]' : '')}
                        </div>
                      </div>
                    )}

                    {/* Image if attached */}
                    {msg.imageUrl && (
                      <div className="rounded-xl overflow-hidden mb-2 max-w-sm border border-black/20">
                        <img
                          src={msg.imageUrl}
                          alt="Lampiran chat"
                          className="w-full max-h-60 object-cover"
                        />
                      </div>
                    )}

                    {/* Text with Mentions Rendering */}
                    {msg.text && (
                      <p className="leading-relaxed whitespace-pre-wrap">
                        {renderTextWithMentions(msg.text, user?.displayName)}
                      </p>
                    )}

                    {/* Quick Floating Action Controls: Reply, Tag, Delete */}
                    <div className={`absolute -top-3.5 ${isMe ? '-left-2' : '-right-2'} flex items-center gap-1 z-10 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity`}>
                      <button
                        type="button"
                        onClick={() => handleReplyTo(msg)}
                        className="p-1 rounded-full bg-slate-800/95 hover:bg-sky-600 text-sky-300 hover:text-white shadow-md transition-transform active:scale-90 flex items-center justify-center cursor-pointer border border-slate-700/80"
                        title="Balas Pesan Ini (Reply)"
                      >
                        <CornerUpLeft className="w-3 h-3" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleTagUser(msg.senderName)}
                        className="p-1 rounded-full bg-slate-800/95 hover:bg-amber-500 text-amber-300 hover:text-slate-950 shadow-md transition-transform active:scale-90 flex items-center justify-center cursor-pointer border border-slate-700/80"
                        title={`Tag @${msg.senderName}`}
                      >
                        <AtSign className="w-3 h-3" />
                      </button>

                      {(isAdmin || isMe) && (
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm('Hapus pesan ini dari chat room?')) deleteChatMessage(msg.id);
                          }}
                          className="p-1 rounded-full bg-rose-600/90 hover:bg-rose-500 text-white shadow-md transition-transform active:scale-90 flex items-center justify-center cursor-pointer border border-rose-700"
                          title={isAdmin ? "Hapus Pesan Ini (Moderasi Admin)" : "Hapus Pesan Saya"}
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Selected Image Preview before sending */}
      {selectedImage && (
        <div className="relative mb-2 w-fit bg-slate-900 border border-sky-400 p-1.5 rounded-xl flex items-center gap-2">
          <img src={selectedImage} alt="preview upload" className="w-14 h-14 object-cover rounded-lg" />
          <div className="text-xs text-slate-300 pr-4">
            <span className="font-bold text-sky-400 block">Foto siap dikirim</span>
            <span className="text-[10px] text-slate-400">Tekan Kirim untuk upload</span>
          </div>
          <button
            onClick={() => setSelectedImage(null)}
            className="absolute -top-2 -right-2 p-1 rounded-full bg-slate-800 text-slate-300 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Replying Preview Banner */}
      {replyingTo && (
        <div className="flex items-center justify-between px-3.5 py-2 bg-[#091838] border-t border-x border-sky-500/40 rounded-t-2xl text-xs -mb-1 shadow-lg animate-in fade-in">
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="w-1 h-7 rounded-full bg-amber-400 shrink-0" />
            <div className="overflow-hidden">
              <div className="text-[11px] font-bold text-amber-300 flex items-center gap-1.5 leading-none mb-0.5">
                <CornerUpLeft className="w-3 h-3" />
                <span>Membalas <strong className="text-white">@{replyingTo.senderName}</strong></span>
              </div>
              <p className="text-[10px] text-slate-300 truncate max-w-xs sm:max-w-md">
                {replyingTo.text || (replyingTo.imageUrl ? '📷 Lampiran Foto' : '')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setReplyingTo(null)}
            className="p-1 rounded-full text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-700 transition-colors ml-2 shrink-0 cursor-pointer"
            title="Batal Membalas"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Mention (@) Candidates Dropdown Menu */}
      {showMentionMenu && filteredMentionCandidates.length > 0 && (
        <div className="relative">
          <div className="absolute bottom-full mb-1 left-0 right-0 max-h-48 overflow-y-auto bg-slate-900/98 border border-sky-500/40 rounded-2xl shadow-2xl p-1.5 z-30 backdrop-blur-xl animate-in fade-in">
            <div className="px-2 py-1 text-[10px] font-bold text-sky-400 uppercase tracking-wider border-b border-slate-800 flex items-center justify-between">
              <span>Pilih Anggota untuk di-Tag (@):</span>
              <button 
                type="button" 
                onClick={() => setShowMentionMenu(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
            <div className="space-y-0.5 mt-1">
              {filteredMentionCandidates.slice(0, 8).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleSelectMention(c.name)}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl hover:bg-sky-500/20 text-left transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-2 overflow-hidden">
                    <span className="font-bold text-xs text-white group-hover:text-amber-300">
                      @{c.name}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {c.role}
                    </span>
                  </div>
                  {c.team && (
                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-800 text-sky-300 font-bold uppercase shrink-0">
                      {c.team}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Input Bar */}
      <form
        onSubmit={handleSend}
        className={`flex items-center gap-2 bg-slate-900/95 border border-sky-500/30 p-2 shadow-xl backdrop-blur-xl shrink-0 ${
          replyingTo ? 'rounded-b-2xl border-t-0' : 'rounded-2xl'
        }`}
      >
        {/* Upload Photo Button from HP/PC per Requirement 4 */}
        <label
          className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-400 hover:text-sky-300 cursor-pointer transition-colors shrink-0"
          title="Kirim Foto dari HP / Komputer"
        >
          <ImageIcon className="w-5 h-5" />
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageSelect}
            disabled={uploadingImage || sending}
          />
        </label>

        {/* Quick Tag Button */}
        <button
          type="button"
          onClick={() => {
            setInputText((prev) => (prev.endsWith('@') ? prev : prev ? `${prev} @` : '@'));
            setShowMentionMenu(true);
            setMentionQuery('');
            inputRef.current?.focus();
          }}
          className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 hover:text-amber-300 cursor-pointer transition-colors shrink-0"
          title="Tag / Sebut Anggota (@)"
        >
          <AtSign className="w-5 h-5" />
        </button>

        {/* Input Text */}
        <input
          ref={inputRef}
          type="text"
          value={inputText}
          onChange={(e) => handleInputChange(e.target.value)}
          placeholder={
            replyingTo
              ? `Ketik balasan untuk @${replyingTo.senderName}...`
              : `Ketik pesan di #${activeChatRoom.toUpperCase()} (ketik @ untuk tag)...`
          }
          className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-sky-400 placeholder:text-slate-500"
          disabled={sending}
        />

        {/* Send Button */}
        <button
          type="submit"
          disabled={(!inputText.trim() && !selectedImage) || sending}
          className="p-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed shrink-0 shadow-lg cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

      {/* Trofeo Members Management Modal for Admin / Management */}
      {showTrofeoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="relative w-full max-w-lg bg-gradient-to-b from-slate-900 via-[#071330] to-[#04091c] border border-amber-500/40 rounded-3xl p-4 sm:p-6 shadow-2xl text-white max-h-[90vh] flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-gradient-to-br from-amber-500/20 to-yellow-500/20 border border-amber-500/40 text-amber-400">
                  <Trophy className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-['Teko'] text-xl font-bold uppercase tracking-wide text-white leading-none">
                    Kelola Pemain Live Chat Trofeo
                  </h3>
                  <p className="text-[11px] text-amber-300/80 font-medium">
                    Pilih pemain IRGAS A & B yang berhak akses ke Room Trofeo
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowTrofeoModal(false)}
                className="p-1.5 rounded-full text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-700 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Action Presets */}
            <div className="pt-3 pb-2 space-y-2">
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => handleSelectAllTeam('irgas_a')}
                  className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 font-bold text-[11px] transition-all cursor-pointer"
                >
                  + Semua IRGAS A ({players.filter((p) => p.team === 'irgas_a').length})
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectAllTeam('irgas_b')}
                  className="px-2.5 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/40 text-sky-300 font-bold text-[11px] transition-all cursor-pointer"
                >
                  + Semua IRGAS B ({players.filter((p) => p.team === 'irgas_b').length})
                </button>
                <button
                  type="button"
                  onClick={handleSelectAllBoth}
                  className="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 font-bold text-[11px] transition-all cursor-pointer"
                >
                  Pilih Semua (A & B)
                </button>
                <button
                  type="button"
                  onClick={handleClearTrofeoPlayers}
                  className="px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300 font-medium text-[11px] transition-all cursor-pointer ml-auto"
                >
                  Kosongkan
                </button>
              </div>

              {/* Filters & Search */}
              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                {/* Team Filter Pills */}
                <div className="flex rounded-xl bg-slate-950 p-1 border border-slate-800 shrink-0 text-xs">
                  <button
                    type="button"
                    onClick={() => setTrofeoTeamFilter('all')}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-colors ${
                      trofeoTeamFilter === 'all'
                        ? 'bg-amber-500 text-slate-950 shadow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Semua ({candidatePlayers.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setTrofeoTeamFilter('irgas_a')}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-colors ${
                      trofeoTeamFilter === 'irgas_a'
                        ? 'bg-amber-500 text-slate-950 shadow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    IRGAS A ({candidatePlayers.filter((p) => p.team === 'irgas_a').length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setTrofeoTeamFilter('irgas_b')}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-colors ${
                      trofeoTeamFilter === 'irgas_b'
                        ? 'bg-amber-500 text-slate-950 shadow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    IRGAS B ({candidatePlayers.filter((p) => p.team === 'irgas_b').length})
                  </button>
                </div>

                {/* Search Input */}
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={trofeoSearch}
                    onChange={(e) => setTrofeoSearch(e.target.value)}
                    placeholder="Cari nama atau nomor punggung..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  />
                  {trofeoSearch && (
                    <button
                      onClick={() => setTrofeoSearch('')}
                      className="absolute right-2.5 top-2 text-slate-400 hover:text-white"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Players List with Checkboxes */}
            <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 my-2 max-h-[48vh]">
              {filteredCandidates.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400">
                  Tidak ada pemain IRGAS yang sesuai dengan pencarian atau filter.
                </div>
              ) : (
                filteredCandidates.map((player) => {
                  const isChecked = selectedTrofeoPlayers.includes(player.id);
                  const isTeamA = player.team === 'irgas_a';

                  return (
                    <div
                      key={player.id}
                      onClick={() => handleToggleTrofeoPlayer(player.id)}
                      className={`flex items-center justify-between p-2 rounded-xl border transition-all cursor-pointer select-none ${
                        isChecked
                          ? 'bg-amber-500/10 border-amber-500/50 shadow-sm'
                          : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900/60'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {/* Checkbox custom */}
                        <div
                          className={`w-5 h-5 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                            isChecked
                              ? 'bg-amber-500 text-slate-950'
                              : 'border border-slate-600 bg-slate-900'
                          }`}
                        >
                          {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </div>

                        {/* Player Photo */}
                        <img
                          src={player.photoUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'}
                          alt={player.name}
                          className="w-8 h-8 rounded-full object-cover border border-slate-700 shrink-0"
                        />

                        {/* Player Info */}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-white truncate max-w-[150px] sm:max-w-[200px]">
                              {player.name}
                            </span>
                            <span className="text-[10px] font-black text-amber-400 font-['Teko'] px-1 rounded bg-amber-500/10">
                              #{player.jerseyNumber}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {player.position}
                          </div>
                        </div>
                      </div>

                      {/* Team Badge */}
                      <div className="shrink-0">
                        {isTeamA ? (
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 shadow-sm uppercase">
                            IRGAS A
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-gradient-to-r from-sky-400 to-blue-500 text-slate-950 shadow-sm uppercase">
                            IRGAS B
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer Actions */}
            <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
              <div className="text-xs text-amber-300 font-bold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>{selectedTrofeoPlayers.length} Pemain Dipilih</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowTrofeoModal(false)}
                  className="px-3 py-2 rounded-xl text-xs text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-700 transition-colors font-medium"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleSaveTrofeoMembers}
                  disabled={savingTrofeo}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-xs uppercase tracking-wide shadow-lg shadow-amber-500/20 active:scale-95 transition-all disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4 stroke-[2.5]" />
                  <span>{savingTrofeo ? 'Menyimpan...' : 'Simpan Anggota Trofeo'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
