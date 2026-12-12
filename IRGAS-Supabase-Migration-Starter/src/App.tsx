import React, { useState, useRef, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { BottomNav, TabType } from './components/BottomNav';
import { LoginScreenboard } from './components/LoginScreenboard';
import { InstallPromptModal } from './components/InstallPromptModal';
import { AdminPanelModal } from './components/AdminPanelModal';
import { HomeTab } from './components/tabs/HomeTab';
import { ScheduleTab } from './components/tabs/ScheduleTab';
import { StatsTab } from './components/tabs/StatsTab';
import { PlayersTab } from './components/tabs/PlayersTab';
import { ReportTab } from './components/tabs/ReportTab';
import { LiveChatTab } from './components/tabs/LiveChatTab';
import { MatchEvent } from './types';
import { Loader2 } from 'lucide-react';
import { PendingApprovalScreen } from './components/PendingApprovalScreen';
import { ErrorBoundary } from './components/ErrorBoundary';
import { WhatsAppNotificationToast } from './components/WhatsAppNotificationToast';

const MainApp: React.FC = () => {
  // 1. All hooks unconditionally called at the top of the component
  const { 
    user, 
    loadingAuth, 
    logout, 
    activeInAppBanner, 
    dismissInAppBanner, 
    updateCurrentTabPresence 
  } = useApp();
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [selectedMatchForDetail, setSelectedMatchForDetail] = useState<MatchEvent | null>(null);

  // Sync user presence with current active tab
  useEffect(() => {
    updateCurrentTabPresence(activeTab);
  }, [activeTab, updateCurrentTabPresence]);

  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  const tabList: TabType[] = ['home', 'schedule', 'statistik', 'players', 'report', 'chat'];

  // Check for auto install link (?install=1) & admin modal link (?admin=1)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('install') === '1' || params.get('pwa') === '1') {
        setShowInstallModal(true);
      }
      if (params.get('admin') === '1' || params.get('panel') === '1' || params.get('tab') === 'admin') {
        setShowAdminModal(true);
      }
    }
  }, []);

  // Mobile Back Button (popstate) handling per Request 11
  const activeTabRef = useRef(activeTab);
  const showAdminModalRef = useRef(showAdminModal);
  const showInstallModalRef = useRef(showInstallModal);
  const selectedMatchRef = useRef(selectedMatchForDetail);

  useEffect(() => {
    activeTabRef.current = activeTab;
    showAdminModalRef.current = showAdminModal;
    showInstallModalRef.current = showInstallModal;
    selectedMatchRef.current = selectedMatchForDetail;
  }, [activeTab, showAdminModal, showInstallModal, selectedMatchForDetail]);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.history.state === null) {
      window.history.replaceState({ app: 'irgas', tab: 'home' }, '');
    }

    const handlePopState = (e: PopStateEvent) => {
      // 1. If Admin Modal is open, close it
      if (showAdminModalRef.current) {
        setShowAdminModal(false);
        return;
      }
      // 2. If Install Modal is open, close it
      if (showInstallModalRef.current) {
        setShowInstallModal(false);
        return;
      }
      // 3. If Match Detail is open in Schedule, close detail back to list
      if (selectedMatchRef.current) {
        setSelectedMatchForDetail(null);
        return;
      }
      // 4. If current tab is not 'home', go back to 'home'
      if (activeTabRef.current !== 'home') {
        setActiveTab('home');
        return;
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const safePushState = (stateObj: any, unused: string = '') => {
    try {
      if (typeof window !== 'undefined' && window.history?.pushState) {
        window.history.pushState(stateObj, unused);
      }
    } catch {
      // In sandboxed iframe, pushState may be restricted
    }
  };

  const changeTabWithHistory = (nextTab: TabType) => {
    if (nextTab !== activeTab) {
      safePushState({ app: 'irgas', tab: nextTab }, '');
      setActiveTab(nextTab);
    }
  };

  // Touch Swipe Handlers for mobile gestures
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;
    const diffX = e.changedTouches[0].clientX - touchStartXRef.current;
    const diffY = e.changedTouches[0].clientY - touchStartYRef.current;
    touchStartXRef.current = null;
    touchStartYRef.current = null;

    // Minimum swipe distance: 50px, predominantly horizontal
    if (Math.abs(diffX) > 50 && Math.abs(diffX) > Math.abs(diffY) * 1.3) {
      const currentIndex = tabList.indexOf(activeTab);
      if (diffX < 0) {
        // Swiped Left -> Go to Next Tab
        if (currentIndex < tabList.length - 1) {
          changeTabWithHistory(tabList[currentIndex + 1]);
        }
      } else {
        // Swiped Right -> Go to Previous Tab
        if (currentIndex > 0) {
          changeTabWithHistory(tabList[currentIndex - 1]);
        }
      }
    }
  };

  const handleSelectMatch = (match: MatchEvent) => {
    if (typeof window !== 'undefined') {
      window.history.pushState({ app: 'irgas', tab: 'schedule', matchId: match.id }, '');
    }
    setSelectedMatchForDetail(match);
    setActiveTab('schedule');
  };

  // 2. Conditional render gates AFTER all hooks
  if (loadingAuth) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#06091F] via-[#0A0F33] to-[#050818] flex flex-col items-center justify-center text-white">
        <Loader2 className="w-8 h-8 text-amber-400 animate-spin mb-3" />
        <p className="text-xs text-[#F0DC9E] tracking-wider font-semibold">MEMUAT IRGAS FC DADAP GG ASSOY...</p>
      </div>
    );
  }

  // Mandatory Login Gate
  if (!user) {
    return <LoginScreenboard />;
  }

  // Admin Approval Gate for Google & new registrations
  if (user.status === 'pending') {
    return <PendingApprovalScreen user={user} onLogout={logout} />;
  }

  return (
    <div className="relative min-h-screen bg-transparent text-slate-100 flex flex-col selection:bg-[#DABA6A] selection:text-[#0A0F33] overflow-x-hidden">
      {/* Ambient gradient lighting matching official IRGAS crest */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-gradient-to-b from-[#10174B]/50 via-[#182570]/25 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="fixed -bottom-20 right-0 w-80 h-80 bg-[#DABA6A]/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Navbar */}
      <Navbar 
        onOpenInstallModal={() => {
          safePushState({ app: 'irgas', modal: 'install' }, '');
          setShowInstallModal(true);
        }} 
        onOpenAdminPanel={() => {
          safePushState({ app: 'irgas', modal: 'admin' }, '');
          setShowAdminModal(true);
        }}
      />

      {/* Main Content Area with Touch Swipe Gestures & Smooth Fade Transitions */}
      <main 
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="flex-1 w-full max-w-5xl mx-auto px-3 sm:px-6 pt-3 pb-8 touch-pan-y"
      >
        {/* Subtle Swipe Indicator */}
        <div className="flex items-center justify-center gap-1.5 py-1 mb-2 sm:hidden opacity-75">
          {tabList.map((t) => (
            <span
              key={t}
              onClick={() => changeTabWithHistory(t)}
              className={`h-1 rounded-full transition-all duration-300 cursor-pointer ${
                activeTab === t ? 'w-5 bg-gradient-to-r from-[#F0DC9E] to-[#DABA6A] shadow-[0_0_8px_rgba(218,186,106,0.6)]' : 'w-1.5 bg-[#1B266E]'
              }`}
            />
          ))}
        </div>

        {/* Smooth Tab Transition Container per Request 4 */}
        <div key={activeTab} className="animate-tab-fade">
          {activeTab === 'home' && (
            <HomeTab 
              onSelectMatch={handleSelectMatch} 
              onOpenAdminPanel={() => {
                safePushState({ app: 'irgas', modal: 'admin' }, '');
                setShowAdminModal(true);
              }}
            />
          )}
          {activeTab === 'schedule' && (
            <ScheduleTab
              selectedMatch={selectedMatchForDetail}
              onSelectMatch={setSelectedMatchForDetail}
            />
          )}
          {activeTab === 'statistik' && <StatsTab />}
          {activeTab === 'players' && <PlayersTab />}
          {activeTab === 'report' && <ReportTab />}
          {activeTab === 'chat' && <LiveChatTab />}
        </div>
      </main>

      {/* Bottom Navigation */}
      <BottomNav 
        activeTab={activeTab} 
        onChangeTab={changeTabWithHistory} 
        onOpenAdminPanel={() => {
          safePushState({ app: 'irgas', modal: 'admin' }, '');
          setShowAdminModal(true);
        }}
      />

      {/* Install PWA Prompt Modal */}
      <InstallPromptModal
        isOpen={showInstallModal}
        onClose={() => setShowInstallModal(false)}
      />

      {/* Admin Panel Modal protected with ErrorBoundary */}
      {showAdminModal && (
        <ErrorBoundary
          fallbackTitle="Admin Panel Mengalami Kendala"
          onReset={() => setShowAdminModal(false)}
          isModal
        >
          <AdminPanelModal
            isOpen={showAdminModal}
            onClose={() => setShowAdminModal(false)}
          />
        </ErrorBoundary>
      )}

      {/* WhatsApp-Style Push Alert Toast per Request 1 */}
      <WhatsAppNotificationToast
        notification={activeInAppBanner}
        onClose={dismissInAppBanner}
        onOpen={(notif) => {
          dismissInAppBanner();
          if (notif.type === 'chat') {
            setActiveTab('chat');
          } else if (notif.type === 'news') {
            setActiveTab('report');
          }
        }}
      />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainApp />
    </AppProvider>
  );
}
