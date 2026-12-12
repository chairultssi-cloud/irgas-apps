import React, { useEffect, useState } from 'react';
import { MessageSquare, Newspaper, X, ChevronRight, Bell } from 'lucide-react';
import { ChatRoomId } from '../types';

export interface InAppNotification {
  id: string;
  type: 'chat' | 'news';
  title: string;
  body: string;
  senderName?: string;
  roomId?: ChatRoomId;
  roomLabel?: string;
  avatarUrl?: string;
  timestamp: number;
  url?: string;
}

interface WhatsAppNotificationToastProps {
  notification: InAppNotification | null;
  onClose: () => void;
  onOpen: (notif: InAppNotification) => void;
}

export const WhatsAppNotificationToast: React.FC<WhatsAppNotificationToastProps> = ({
  notification,
  onClose,
  onOpen
}) => {
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    if (!notification) return;
    setProgress(100);

    const startTime = Date.now();
    const duration = 4800; // 4.8 seconds display duration

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgress(remaining);
      if (remaining <= 0) {
        clearInterval(interval);
        onClose();
      }
    }, 50);

    return () => clearInterval(interval);
  }, [notification?.id]);

  if (!notification) return null;

  const isChat = notification.type === 'chat';

  return (
    <div className="fixed top-3 left-3 right-3 sm:left-auto sm:right-5 sm:max-w-md z-[9999] animate-in slide-in-from-top-4 duration-300 pointer-events-auto">
      <div 
        onClick={() => onOpen(notification)}
        className="relative overflow-hidden bg-gradient-to-r from-[#071330]/98 via-[#0A183D]/98 to-[#050D24]/98 border-2 border-emerald-500/60 hover:border-emerald-400 rounded-2xl p-3 sm:p-3.5 shadow-[0_10px_30px_rgba(16,185,129,0.3)] backdrop-blur-xl text-white cursor-pointer group transition-all"
      >
        {/* Animated duration progress bar */}
        <div 
          className="absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-emerald-500 via-amber-400 to-emerald-400 transition-all duration-75"
          style={{ width: `${progress}%` }}
        />

        <div className="flex items-start gap-3">
          {/* Avatar / Icon with WhatsApp Green Pulse */}
          <div className="relative shrink-0 mt-0.5">
            {notification.avatarUrl ? (
              <img
                src={notification.avatarUrl}
                alt={notification.senderName || 'Avatar'}
                className="w-10 h-10 rounded-full object-cover border-2 border-emerald-400 shadow-md bg-slate-900"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-slate-950 font-black shadow-md border border-emerald-300">
                {isChat ? <MessageSquare className="w-5 h-5 text-slate-950" /> : <Newspaper className="w-5 h-5 text-slate-950" />}
              </div>
            )}
            {/* Live WhatsApp green badge */}
            <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-[#071330] flex items-center justify-center shadow">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
            </span>
          </div>

          {/* Message Content */}
          <div className="flex-1 min-w-0 pr-6">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-black text-[9px] uppercase tracking-wider">
                {isChat ? (notification.roomLabel ? `WA • ${notification.roomLabel}` : 'WA • Live Chat') : '📰 Berita Klub'}
              </span>
              <span className="text-[10px] text-slate-400">
                Baru saja
              </span>
            </div>

            <div className="text-xs font-black text-[#F0DC9E] mt-0.5 truncate group-hover:text-amber-300 transition-colors">
              {notification.title}
            </div>

            <p className="text-[11px] text-slate-200 mt-0.5 line-clamp-2 leading-relaxed">
              {notification.body}
            </p>

            <div className="mt-1 flex items-center gap-1 text-[10px] text-emerald-400 font-bold group-hover:translate-x-0.5 transition-transform">
              <span>{isChat ? 'Ketuk untuk balas chat' : 'Ketuk untuk baca selengkapnya'}</span>
              <ChevronRight className="w-3 h-3" />
            </div>
          </div>

          {/* Dismiss button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="absolute top-2.5 right-2.5 p-1 rounded-full text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-700 transition-colors"
            title="Tutup notifikasi"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
