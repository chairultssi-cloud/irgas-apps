import React, { useRef, useEffect } from 'react';
import { Home, Calendar, BarChart3, Users, FileText, MessageSquare, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';

export type TabType = 'home' | 'schedule' | 'statistik' | 'players' | 'report' | 'chat';

interface BottomNavProps {
  activeTab: TabType;
  onChangeTab: (tab: TabType) => void;
  onOpenAdminPanel?: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onChangeTab, onOpenAdminPanel }) => {
  const { unreadChatCount, isAdmin, isManagement, allUsers, onlineCount } = useApp();
  const navContainerRef = useRef<HTMLDivElement>(null);
  const pendingUsersCount = Array.isArray(allUsers) ? allUsers.filter((u) => u && u.status === 'pending').length : 0;

  const navItems = [
    { id: 'home' as TabType, label: 'Home', icon: Home },
    { id: 'schedule' as TabType, label: 'Schedule', icon: Calendar },
    { id: 'statistik' as TabType, label: 'Statistik', icon: BarChart3 },
    { id: 'players' as TabType, label: 'Players', icon: Users },
    { id: 'report' as TabType, label: 'Report', icon: FileText },
    { id: 'chat' as TabType, label: 'Live Chat', icon: MessageSquare, badge: unreadChatCount }
  ];

  // Auto-scroll active item into center view smoothly
  useEffect(() => {
    const el = document.getElementById(`nav-item-${activeTab}`);
    if (el && navContainerRef.current) {
      el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [activeTab]);

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-gradient-to-t from-[#05081A] via-[#0A0F33]/98 to-[#10174B]/95 backdrop-blur-2xl border-t border-[#DABA6A]/25 px-2 py-1.5 shadow-2xl transition-all">
      <div 
        ref={navContainerRef}
        className="max-w-xl mx-auto flex items-center justify-start sm:justify-center gap-1.5 sm:gap-2.5 overflow-x-auto no-scrollbar scroll-smooth touch-pan-x px-2 py-0.5"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              id={`nav-item-${item.id}`}
              key={item.id}
              onClick={() => onChangeTab(item.id)}
              className={`relative flex flex-col items-center justify-center py-1.5 px-3 min-w-[64px] sm:min-w-[72px] rounded-xl transition-all duration-200 active:scale-95 cursor-pointer shrink-0 ${
                isActive
                  ? 'text-[#F0DC9E] font-extrabold scale-105'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {/* Active Tab Ambient Glow Indicator */}
              {isActive && (
                <span className="absolute -top-1 w-7 h-1 rounded-full bg-gradient-to-r from-[#FFF5D6] via-[#DABA6A] to-[#C5A04D] shadow-[0_0_12px_rgba(218,186,106,0.7)]" />
              )}

              <div className="relative">
                <Icon className={`w-5 h-5 transition-transform ${isActive ? 'stroke-[2.5px] text-[#DABA6A]' : 'stroke-2'}`} />
                {item.badge && item.badge > 0 ? (
                  <span className="absolute -top-1.5 -right-2 bg-rose-500 text-white text-[9px] font-black rounded-full px-1 min-w-4 h-4 flex items-center justify-center animate-pulse shadow">
                    {item.badge}
                  </span>
                ) : null}
              </div>

              <span className={`text-[10px] mt-0.5 tracking-tight truncate max-w-full ${isActive ? 'text-[#FFF5D6] font-black' : 'text-slate-400 font-medium'}`}>
                {item.label}
              </span>
            </button>
          );
        })}

        {/* Admin Direct Panel Trigger (Hanya Admin Tunggal di sebelah menu Live Chat) */}
        {isAdmin && onOpenAdminPanel && (
          <button
            onClick={onOpenAdminPanel}
            className="relative flex flex-col items-center justify-center py-1.5 px-3 min-w-[64px] sm:min-w-[72px] rounded-xl text-[#F0DC9E] hover:text-white transition-all duration-200 active:scale-95 cursor-pointer shrink-0"
            title="Admin"
          >
            <div className="relative">
              <ShieldAlert className="w-5 h-5 text-[#DABA6A] stroke-[2.2px]" />
              {pendingUsersCount > 0 ? (
                <span className="absolute -top-1.5 -right-2 bg-rose-600 text-white text-[9px] font-black rounded-full px-1 min-w-4 h-4 flex items-center justify-center animate-pulse shadow">
                  {pendingUsersCount}
                </span>
              ) : onlineCount > 0 ? (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 border border-slate-900 animate-pulse" title={`${onlineCount} online`} />
              ) : null}
            </div>
            <span className="text-[10px] mt-0.5 tracking-tight font-black text-[#DABA6A]">
              Admin
            </span>
          </button>
        )}
      </div>
    </nav>
  );
};
