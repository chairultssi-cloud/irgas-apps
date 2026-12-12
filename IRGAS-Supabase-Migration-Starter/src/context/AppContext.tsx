import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback, useRef, useMemo } from 'react';
import { 
  AppUser, 
  UserRole, 
  UserStatus,
  ChatRoomId,
  UserPermissions,
  ClubSettings, 
  MatchEvent, 
  PlayerProfile, 
  ManagementMember, 
  AttendanceSession, 
  PlayerPoll, 
  Legend, 
  NewsArticle, 
  FinanceRecord, 
  ChatMessage,
  ChatReplyInfo,
  AttendanceStatus
} from '../types';
import { 
  INITIAL_SETTINGS, 
  INITIAL_MANAGEMENT, 
  INITIAL_PLAYERS, 
  INITIAL_MATCHES, 
  INITIAL_POLL, 
  INITIAL_LEGENDS, 
  INITIAL_NEWS, 
  INITIAL_FINANCES, 
  INITIAL_ATTENDANCE,
  INITIAL_CHAT_MESSAGES,
  INITIAL_USERS 
} from '../data/initialData';
import { 
  auth, 
  db, 
  googleProvider, 
  signInWithPopup, 
  fbSignOut, 
  onAuthStateChanged,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  collection,
  onSnapshot,
  query,
  orderBy,
  limit,
  handleFirestoreError,
  OperationType,
  verifyFirestoreConnection,
  isFirestoreQuotaExceeded
} from '../firebase';
import { playNotificationSound, requestNotificationPermission } from '../utils/audioAlert';
import { InAppNotification } from '../components/WhatsAppNotificationToast';
import { UserPresence } from '../types';

interface NotificationItem {
  id: string;
  title: string;
  body: string;
  timestamp: number;
  roomId?: ChatRoomId;
}

export interface AppContextType {
  user: AppUser | null;
  loadingAuth: boolean;
  isAdmin: boolean;
  isManagement: boolean;
  isPlayer: boolean;
  isMember: boolean;
  allUsers: AppUser[];

  // Authentication & Registration
  loginWithCredentials: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  registerNewUser: (data: {
    name: string;
    email: string;
    password: string;
    phone: string;
    requestedRole: UserRole;
    team?: 'irgas_a' | 'irgas_b' | 'management' | 'member';
    jerseyNumber?: number;
    position?: string;
    managementPosition?: string;
    notes?: string;
    photoUrl?: string;
  }) => Promise<{ success: boolean; message: string }>;
  approveUserRegistration: (
    uid: string, 
    assignedRole: UserRole, 
    assignedTeam?: 'irgas_a' | 'irgas_b' | 'irgas_legend' | 'management' | 'member', 
    permissions?: UserPermissions
  ) => Promise<void>;
  rejectUserRegistration: (uid: string) => Promise<void>;
  deleteUserAccount: (uid: string) => Promise<void>;
  deleteAllNonAdminAccounts: () => Promise<{ success: boolean; count: number; message: string }>;
  refreshUsersFromDb: () => Promise<AppUser[]>;
  cleanAllDefaultUnsplashPhotos: () => Promise<{ success: boolean; count: number; message: string }>;
  updateUserAccount: (user: AppUser) => Promise<void>;
  syncAllDataToFirebase: (force?: boolean) => Promise<{ success: boolean; message: string }>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;

  // Permissions helpers
  canEditModule: (module: keyof UserPermissions) => boolean;
  canViewModule: (module: keyof UserPermissions) => boolean;
  canDeleteModule: (module: keyof UserPermissions) => boolean;
  updateUserRoleAndPermissions: (uid: string, role: UserRole, team?: string, permissions?: UserPermissions) => Promise<void>;

  // Data
  settings: ClubSettings;
  matches: MatchEvent[];
  players: PlayerProfile[];
  management: ManagementMember[];
  attendance: AttendanceSession[];
  activeAttendance: AttendanceSession | null;
  poll: PlayerPoll;
  legends: Legend[];
  news: NewsArticle[];
  finances: FinanceRecord[];
  chatMessages: ChatMessage[];
  activeChatRoom: ChatRoomId;
  setActiveChatRoom: (roomId: ChatRoomId) => void;
  unreadChatCount: number;
  notifications: NotificationItem[];
  clearNotifications: () => void;

  // Real-time Presence & Admin Who is Online
  presenceList: UserPresence[];
  onlineUsers: UserPresence[];
  onlineCount: number;
  updateCurrentTabPresence: (tab: string) => void;

  // WhatsApp-style Notification Toast & Push Permissions
  activeInAppBanner: InAppNotification | null;
  dismissInAppBanner: () => void;
  enableNotifications: () => Promise<boolean>;
  notificationPermission: NotificationPermission;

  // Actions
  updateClubSettings: (updated: Partial<ClubSettings>) => Promise<void>;
  updateClubLogo: (logoUrl: string) => Promise<void>;
  updateTrofeoChatPlayers: (playerIds: string[]) => Promise<void>;
  saveMatch: (match: MatchEvent) => Promise<void>;
  deleteMatch: (matchId: string) => Promise<void>;
  savePlayer: (player: PlayerProfile) => Promise<void>;
  deletePlayer: (playerId: string) => Promise<void>;
  saveManagementMember: (member: ManagementMember) => Promise<void>;
  deleteManagementMember: (memberId: string) => Promise<void>;
  saveFinanceRecord: (record: FinanceRecord) => Promise<void>;
  deleteFinanceRecord: (recordId: string) => Promise<void>;
  saveNews: (article: NewsArticle) => Promise<void>;
  deleteNews: (articleId: string) => Promise<void>;
  saveLegend: (legend: Legend) => Promise<void>;
  deleteLegend: (legendId: string) => Promise<void>;
  recordAttendance: (sessionId: string, playerId: string, status: AttendanceStatus, note?: string) => Promise<void>;
  createAttendanceSession: (session: AttendanceSession) => Promise<void>;
  deleteAttendanceSession: (sessionId: string) => Promise<void>;
  voteInPoll: (pollId: string, optionId: string) => Promise<boolean>;
  savePoll: (poll: PlayerPoll) => Promise<void>;
  sendChatMessage: (
    text: string, 
    imageUrl?: string, 
    targetRoom?: ChatRoomId, 
    replyTo?: ChatReplyInfo, 
    tags?: string[]
  ) => Promise<void>;
  deleteChatMessage: (messageId: string) => Promise<void>;
  clearChatRoom: (roomId: ChatRoomId) => Promise<void>;
  updateUserProfile: (profileData: Partial<AppUser> & { uid: string }) => Promise<void>;
  updateUserFull: (userData: AppUser) => Promise<void>;
}

const AppContext = createContext<AppContextType | null>(null);

// Helper to strip undefined values so Firestore setDoc / updateDoc never throws invalid field error
function cleanForFirestore<T extends Record<string, any>>(obj: T): Record<string, any> {
  const result: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
        result[key] = cleanForFirestore(value);
      } else {
        result[key] = value;
      }
    }
  }
  return result;
}

// Helper to guarantee Super Admin is always present & normalized in users lists
function normalizeUsersList(list: AppUser[]): AppUser[] {
  const deduped = new Map<string, AppUser>();
  for (const u of list) {
    if (!u || !u.uid) continue;
    if (u.email && u.email.toLowerCase() === 'chairul.tssi@gmail.com') {
      deduped.set(u.uid, {
        ...u,
        displayName: u.displayName || 'Admin IRGAS (Pengurus & IT)',
        managementPosition: u.managementPosition || 'Administrator Sistem',
        role: 'admin',
        status: 'approved'
      });
    } else {
      deduped.set(u.uid, u);
    }
  }
  const result = Array.from(deduped.values());
  const hasSuperAdmin = result.some((u) => u.email && u.email.toLowerCase() === 'chairul.tssi@gmail.com');
  if (!hasSuperAdmin) {
    result.unshift(INITIAL_USERS[0]);
  }
  return result;
}

// Helper to keep role folder in sync with master users collection
async function syncUserToRoleCollection(appUser: AppUser, _previousRole?: UserRole) {
  if (isFirestoreQuotaExceeded) return;
  const roles: UserRole[] = ['admin', 'management', 'player', 'member'];
  // Remove from previous role folder if changed
  for (const r of roles) {
    if (r !== appUser.role) {
      try {
        await deleteDoc(doc(db, `${r}_users`, appUser.uid));
      } catch {
        // ignore
      }
    }
  }
  // Write to current role folder with cleaned properties
  try {
    const cleaned = cleanForFirestore(appUser);
    await setDoc(doc(db, `${appUser.role}_users`, appUser.uid), cleaned, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${appUser.role}_users/${appUser.uid}`);
  }
}

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AppUser | null>(() => {
    try {
      const saved = localStorage.getItem('irgas_auth_user');
      if (saved) {
        const parsed: AppUser = JSON.parse(saved);
        if (parsed.email?.toLowerCase() === 'chairul.tssi@gmail.com') {
          parsed.role = 'admin';
          parsed.status = 'approved';
          parsed.displayName = parsed.displayName || 'Admin IRGAS (Pengurus & IT)';
          parsed.managementPosition = parsed.managementPosition || 'Administrator Sistem';
          try {
            localStorage.setItem('irgas_auth_user', JSON.stringify(parsed));
          } catch {}
          return parsed;
        }
        return parsed;
      }
    } catch {}
    return null;
  });
  const [loadingAuth, setLoadingAuth] = useState(false);

  useEffect(() => {
    // Safety timer: ensure loadingAuth is never true for more than 600ms
    const timer = setTimeout(() => {
      setLoadingAuth(false);
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  const [allUsers, setAllUsers] = useState<AppUser[]>(() => {
    try {
      const saved = localStorage.getItem('irgas_all_users');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return normalizeUsersList(parsed);
        }
      }
    } catch {}
    return INITIAL_USERS;
  });

  // Active chat room state
  const [activeChatRoom, setActiveChatRoom] = useState<ChatRoomId>('general');

  // App Data State initialized from localStorage / initial fallback, then synced realtime with Firestore
  const [settings, setSettings] = useState<ClubSettings>(() => {
    const saved = localStorage.getItem('irgas_settings');
    return saved ? JSON.parse(saved) : INITIAL_SETTINGS;
  });

  const [matches, setMatches] = useState<MatchEvent[]>(() => {
    const saved = localStorage.getItem('irgas_matches');
    return saved ? JSON.parse(saved) : INITIAL_MATCHES;
  });

  const [players, setPlayers] = useState<PlayerProfile[]>(() => {
    const saved = localStorage.getItem('irgas_players');
    if (!saved) return INITIAL_PLAYERS;
    try {
      return JSON.parse(saved);
    } catch {
      return INITIAL_PLAYERS;
    }
  });

  const [management, setManagement] = useState<ManagementMember[]>(() => {
    try {
      const saved = localStorage.getItem('irgas_management');
      if (saved) {
        const parsed: ManagementMember[] = JSON.parse(saved);
        return parsed.map((m) => {
          if (m.position === 'Ketua Umum' || m.id === 'mgt-1') {
            return {
              ...m,
              name: 'Ucox Sanusi',
              notes: 'Ketua Umum IRGAS FC Dadap Gg Assoy 2011 - Pemimpin & Penanggung Jawab Penuh'
            };
          }
          return m;
        });
      }
    } catch {}
    return INITIAL_MANAGEMENT;
  });

  const [attendance, setAttendance] = useState<AttendanceSession[]>(() => {
    const saved = localStorage.getItem('irgas_attendance');
    return saved ? JSON.parse(saved) : [INITIAL_ATTENDANCE];
  });

  const [poll, setPoll] = useState<PlayerPoll>(() => {
    const saved = localStorage.getItem('irgas_poll');
    return saved ? JSON.parse(saved) : INITIAL_POLL;
  });

  const [legends, setLegends] = useState<Legend[]>(() => {
    const saved = localStorage.getItem('irgas_legends');
    if (!saved) return INITIAL_LEGENDS;
    try {
      return JSON.parse(saved);
    } catch {
      return INITIAL_LEGENDS;
    }
  });

  const [news, setNews] = useState<NewsArticle[]>(() => {
    const saved = localStorage.getItem('irgas_news');
    return saved ? JSON.parse(saved) : INITIAL_NEWS;
  });

  const [finances, setFinances] = useState<FinanceRecord[]>(() => {
    const saved = localStorage.getItem('irgas_finances');
    return saved ? JSON.parse(saved) : INITIAL_FINANCES;
  });

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('irgas_chat');
    return saved ? JSON.parse(saved) : INITIAL_CHAT_MESSAGES;
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadChatCount, setUnreadChatCount] = useState(0);

  // Real-time Presence & Admin Who is Online
  const [presenceList, setPresenceList] = useState<UserPresence[]>([]);
  const [currentTime, setCurrentTime] = useState<number>(() => Date.now());
  const currentTabRef = useRef<string>('home');
  const lastPresenceWriteRef = useRef<number>(0);

  // WhatsApp-style In-App Notification Toast Banner & Push Permission
  const [activeInAppBanner, setActiveInAppBanner] = useState<InAppNotification | null>(null);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>(() => {
    return typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'default';
  });

  // Keep presence currentTime updated every 12 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 12000);
    return () => clearInterval(timer);
  }, []);

  // Compute online users (active within the last 25 minutes, or currently active session)
  const onlineUsers = useMemo(() => {
    return presenceList.filter((p) => {
      if (user && p.uid === user.uid) return true;
      return p.isOnline && (currentTime - (p.lastSeen || 0) < 25 * 60 * 1000);
    });
  }, [presenceList, currentTime, user]);

  const onlineCount = onlineUsers.length;

  // Sync state to local storage for instant offline hydration (safely try-catched against quota limits)
  useEffect(() => {
    try { localStorage.setItem('irgas_settings', JSON.stringify(settings)); } catch {}
  }, [settings]);
  useEffect(() => {
    try { localStorage.setItem('irgas_matches', JSON.stringify(matches)); } catch {}
  }, [matches]);
  useEffect(() => {
    try { localStorage.setItem('irgas_players', JSON.stringify(players)); } catch {}
  }, [players]);
  useEffect(() => {
    try { localStorage.setItem('irgas_management', JSON.stringify(management)); } catch {}
  }, [management]);
  useEffect(() => {
    try { localStorage.setItem('irgas_attendance', JSON.stringify(attendance)); } catch {}
  }, [attendance]);
  useEffect(() => {
    try { localStorage.setItem('irgas_poll', JSON.stringify(poll)); } catch {}
  }, [poll]);
  useEffect(() => {
    try { localStorage.setItem('irgas_legends', JSON.stringify(legends)); } catch {}
  }, [legends]);
  useEffect(() => {
    try { localStorage.setItem('irgas_news', JSON.stringify(news)); } catch {}
  }, [news]);
  useEffect(() => {
    try { localStorage.setItem('irgas_finances', JSON.stringify(finances)); } catch {}
  }, [finances]);
  useEffect(() => {
    try { localStorage.setItem('irgas_chat', JSON.stringify(chatMessages)); } catch {}
  }, [chatMessages]);
  useEffect(() => {
    try { localStorage.setItem('irgas_all_users', JSON.stringify(allUsers)); } catch {}
  }, [allUsers]);
  useEffect(() => {
    if (user) {
      try { localStorage.setItem('irgas_auth_user', JSON.stringify(user)); } catch {}
    } else {
      try { localStorage.removeItem('irgas_auth_user'); } catch {}
    }
  }, [user]);

  // Keep refs up to date so async snapshots and handlers always see latest state
  const userRef = useRef<AppUser | null>(user);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const settingsRef = useRef<ClubSettings>(settings);
  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  const allUsersRef = useRef<AppUser[]>(allUsers);
  useEffect(() => {
    allUsersRef.current = allUsers;
  }, [allUsers]);

  // Mirror verified live data to Express backend so all 40+ users stay synced even during Firestore Spark quota limits
  const mirrorKeyToServer = useCallback((key: string, payload: unknown) => {
    if (payload === null || payload === undefined) return;
    if (Array.isArray(payload) && payload.length === 0) return;
    fetch(`/api/app-data/${encodeURIComponent(key)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).catch(() => {});
  }, []);

  // Apply a live mirrored dataset key received from /api/app-data or SSE
  const applyMirroredKey = useCallback((key: string, data: any) => {
    if (!data) return;
    switch (key) {
      case 'settings':
        if (typeof data === 'object' && !Array.isArray(data)) {
          setSettings((prev) => ({ ...prev, ...data }));
        }
        break;
      case 'matches':
        if (Array.isArray(data) && data.length > 0) {
          setMatches(data);
        }
        break;
      case 'players':
        if (Array.isArray(data) && data.length > 0) {
          setPlayers(data);
        }
        break;
      case 'management':
        if (Array.isArray(data) && data.length > 0) {
          setManagement([...data].sort((a, b) => (a.order || 0) - (b.order || 0)));
        }
        break;
      case 'attendance':
        if (Array.isArray(data) && data.length > 0) {
          setAttendance(
            [...data].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
          );
        }
        break;
      case 'polls':
        if (typeof data === 'object' && !Array.isArray(data) && data.options) {
          setPoll(data as PlayerPoll);
        }
        break;
      case 'legends':
        if (Array.isArray(data) && data.length > 0) {
          setLegends(data);
        }
        break;
      case 'news':
        if (Array.isArray(data) && data.length > 0) {
          setNews(data);
        }
        break;
      case 'finances':
        if (Array.isArray(data) && data.length > 0) {
          setFinances(
            [...data].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
          );
        }
        break;
      case 'users':
        if (Array.isArray(data) && data.length > 0) {
          const normalized = normalizeUsersList(data);
          setAllUsers(normalized);
          const cur = userRef.current;
          if (cur) {
            const fresh = normalized.find(
              (u) => u.uid === cur.uid || (u.email && cur.email && u.email.toLowerCase() === cur.email.toLowerCase())
            );
            if (fresh) {
              setUser(fresh);
            }
          }
        }
        break;
      default:
        break;
    }
  }, []);

  // Track notified message IDs to prevent double chime/toast across SSE & Firestore
  const recentNotifiedMsgIds = useRef<Set<string>>(new Set());

  const dispatchChatMessageNotification = useCallback((addedMsg: ChatMessage) => {
    if (!addedMsg || !addedMsg.id) return;
    if (recentNotifiedMsgIds.current.has(addedMsg.id)) return;
    recentNotifiedMsgIds.current.add(addedMsg.id);

    // Keep set bounded to 150 items
    if (recentNotifiedMsgIds.current.size > 150) {
      const arr = Array.from(recentNotifiedMsgIds.current);
      recentNotifiedMsgIds.current = new Set(arr.slice(-100));
    }

    const currentUid = userRef.current?.uid;
    if (addedMsg.senderId === currentUid) return;

    const targetRoom = addedMsg.roomId || 'general';
    const currentUserRole = userRef.current?.role || 'member';
    const currentUserTeam = userRef.current?.team || '';
    const isSuperAdmin = Boolean(
      userRef.current?.email && userRef.current.email.toLowerCase() === 'chairul.tssi@gmail.com'
    ) || currentUserRole === 'admin';
    const isMgmt = isSuperAdmin || currentUserRole === 'management';

    let shouldNotify = false;
    if (isSuperAdmin || targetRoom === 'general') {
      shouldNotify = true;
    } else if (targetRoom === 'irgas_a') {
      const isPlayerA = currentUserTeam === 'irgas_a' || Boolean(userRef.current?.requestedRole?.toLowerCase().includes('irgas a'));
      shouldNotify = isPlayerA || isMgmt;
    } else if (targetRoom === 'irgas_b') {
      const isPlayerB = currentUserTeam === 'irgas_b' || Boolean(userRef.current?.requestedRole?.toLowerCase().includes('irgas b'));
      shouldNotify = isPlayerB || isMgmt;
    } else if (targetRoom === 'management') {
      shouldNotify = isMgmt;
    } else if (targetRoom === 'trofeo') {
      const isTrofeo = settingsRef.current?.trofeoChatPlayerIds?.includes(currentUid || '');
      shouldNotify = isTrofeo || isMgmt;
    }

    if (!shouldNotify) return;

    const currentUserName = (userRef.current?.displayName || '').trim().toLowerCase();
    const isMentioned = Boolean(
      currentUserName && (
        (addedMsg.text && addedMsg.text.toLowerCase().includes(`@${currentUserName}`)) ||
        (addedMsg.tags && addedMsg.tags.some((t) => t.toLowerCase() === currentUserName || t === currentUid))
      )
    );

    // Authentic WhatsApp notification chime & vibration
    playNotificationSound(isMentioned, 'chat');

    const roomLabel = targetRoom === 'general' 
      ? 'UMUM' 
      : targetRoom === 'irgas_a' 
      ? 'IRGAS A' 
      : targetRoom === 'irgas_b' 
      ? 'IRGAS B' 
      : targetRoom === 'management' 
      ? 'PENGURUS' 
      : 'TROFEO';

    const notif: NotificationItem = {
      id: 'notif-' + Date.now() + '-' + Math.random().toString(36).substring(2, 5),
      title: isMentioned 
        ? `🔔 [DITAG] ${addedMsg.senderName} (${roomLabel})`
        : `[${roomLabel}] ${addedMsg.senderName}`,
      body: addedMsg.text || '📷 Mengirim gambar',
      timestamp: Date.now(),
      roomId: targetRoom
    };
    setNotifications((prev) => [notif, ...prev.slice(0, 6)]);
    setUnreadChatCount((c) => c + 1);

    // Floating In-App WhatsApp toast banner
    setActiveInAppBanner({
      id: 'chat-' + (addedMsg.id || Date.now()),
      type: 'chat',
      title: isMentioned ? `🔔 [DITAG] ${addedMsg.senderName}` : `💬 ${addedMsg.senderName}`,
      body: addedMsg.text || '📷 Mengirim gambar',
      senderName: addedMsg.senderName,
      roomId: targetRoom,
      roomLabel,
      avatarUrl: addedMsg.senderAvatar,
      timestamp: addedMsg.timestamp || Date.now(),
      url: `/?tab=chat&room=${targetRoom}`
    });

    // Native PWA / System Push Notification
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.ready.then((reg) => {
          reg.showNotification(`[IRGAS FC • ${roomLabel}] ${addedMsg.senderName}`, {
            body: addedMsg.text || '📷 Mengirim gambar',
            icon: '/irgas-icon-192.png',
            badge: '/favicon-32x32.png',
            vibrate: isMentioned ? [150, 75, 150, 75, 200] : [120, 60, 120],
            tag: `chat-${targetRoom}`,
            data: { url: `/?tab=chat&room=${targetRoom}` },
            renotify: true
          } as any);
        }).catch(() => {
          try {
            new Notification(`[IRGAS FC • ${roomLabel}] ${addedMsg.senderName}`, {
              body: addedMsg.text || '📷 Mengirim gambar',
              icon: '/irgas-icon-192.png'
            });
          } catch {}
        });
      }
    }
  }, []);

  // Comprehensive Database Seeder & Live Syncer
  // Default behavior: Saves CURRENT live state (including uploaded photos & edits) to Firestore!
  // Only if forceResetToDefault is true does it reset to initial template.
  const syncAllDataToFirebase = useCallback(async (forceResetToDefault = false): Promise<{ success: boolean; message: string }> => {
    try {
      if (forceResetToDefault) {
        // Explicit Factory Reset
        await setDoc(doc(db, 'settings', 'general'), INITIAL_SETTINGS);
        for (const m of INITIAL_MATCHES) await setDoc(doc(db, 'matches', m.id), m);
        for (const p of INITIAL_PLAYERS) await setDoc(doc(db, 'players', p.id), p);
        for (const mg of INITIAL_MANAGEMENT) await setDoc(doc(db, 'management', mg.id), mg);
        for (const f of INITIAL_FINANCES) await setDoc(doc(db, 'finances', f.id), f);
        for (const n of INITIAL_NEWS) await setDoc(doc(db, 'news', n.id), n);
        for (const l of INITIAL_LEGENDS) await setDoc(doc(db, 'legends', l.id), l);
        await setDoc(doc(db, 'attendance', INITIAL_ATTENDANCE.id), INITIAL_ATTENDANCE);
        await setDoc(doc(db, 'polls', 'current'), INITIAL_POLL);
        for (const u of INITIAL_USERS) {
          await setDoc(doc(db, 'users', u.uid), u);
          await syncUserToRoleCollection(u);
        }
        return {
          success: true,
          message: 'Seluruh data berhasil di-reset ke data bawaan awal (Factory Default).'
        };
      }

      // SAFE LIVE SYNC: Saves the CURRENT active data (retaining all custom uploaded photos & changes!)
      await setDoc(doc(db, 'settings', 'general'), settings, { merge: true });

      for (const m of matches) {
        await setDoc(doc(db, 'matches', m.id), m, { merge: true });
      }

      for (const p of players) {
        await setDoc(doc(db, 'players', p.id), p, { merge: true });
      }

      for (const mg of management) {
        await setDoc(doc(db, 'management', mg.id), mg, { merge: true });
      }

      for (const f of finances) {
        await setDoc(doc(db, 'finances', f.id), f, { merge: true });
      }

      for (const n of news) {
        await setDoc(doc(db, 'news', n.id), n, { merge: true });
      }

      for (const l of legends) {
        await setDoc(doc(db, 'legends', l.id), l, { merge: true });
      }

      for (const u of allUsers) {
        await setDoc(doc(db, 'users', u.uid), u, { merge: true });
        await syncUserToRoleCollection(u);
      }

      // Also ensure all live chat messages are safely backed up to Firestore
      for (const msg of chatMessages) {
        await setDoc(doc(db, 'chat_messages', msg.id), cleanForFirestore(msg), { merge: true });
      }

      // Mirror active club state to Express server backup as well
      fetch('/api/app-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          settings,
          matches,
          players,
          management,
          attendance,
          polls: poll,
          legends,
          news,
          finances,
          users: allUsers
        })
      }).catch(() => {});

      return {
        success: true,
        message: 'Seluruh data aktif (termasuk foto & profil yang sudah diupdate) berhasil disimpan dan diamankan ke Firebase Firestore!'
      };
    } catch (err: any) {
      console.error('Firebase sync error:', err);
      return {
        success: false,
        message: 'Gagal sinkronisasi data: ' + (err?.message || String(err))
      };
    }
  }, [settings, matches, players, management, attendance, poll, finances, news, legends, allUsers, chatMessages]);

  // Automatic local connection check on boot (zero Firestore reads burned)
  useEffect(() => {
    let isMounted = true;
    const checkAndSeed = async () => {
      try {
        await verifyFirestoreConnection();
      } catch (err) {
        console.warn('Initial seed check notice:', err);
      } finally {
        if (isMounted) setLoadingAuth(false);
      }
    };
    checkAndSeed();
    return () => {
      isMounted = false;
    };
  }, []);

  // Realtime Firestore onSnapshot Listeners for core club collections
  // Note: Empty offline-cache snapshots are ignored so localStorage / server-mirrored photos & accounts are never overwritten.
  // Live chat and online presence run exclusively via Express SSE to eliminate Spark quota exhaustion across 40+ users.
  useEffect(() => {
    // 1. Settings listener
    const unsubSettings = onSnapshot(doc(db, 'settings', 'general'), (snap) => {
      if (!snap.exists()) return;
      const data = snap.data() as ClubSettings;
      setSettings((prev) => ({ ...prev, ...data }));
      if (!snap.metadata.fromCache) {
        mirrorKeyToServer('settings', data);
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, 'settings/general');
    });

    // 2. Matches listener
    const unsubMatches = onSnapshot(collection(db, 'matches'), (snap) => {
      if (snap.empty && snap.metadata.fromCache) return;
      const loaded: MatchEvent[] = [];
      snap.forEach((d) => loaded.push(d.data() as MatchEvent));
      if (loaded.length === 0) return;
      setMatches(loaded);
      try {
        localStorage.setItem('irgas_matches', JSON.stringify(loaded));
      } catch {}
      if (!snap.metadata.fromCache) {
        mirrorKeyToServer('matches', loaded);
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'matches');
    });

    // 3. Players listener (In-memory sanitization without burning write quota)
    const unsubPlayers = onSnapshot(collection(db, 'players'), (snap) => {
      if (snap.empty && snap.metadata.fromCache) return;
      const loaded: PlayerProfile[] = [];
      snap.forEach((d) => {
        const p = d.data() as PlayerProfile;
        if (p.photoUrl && p.photoUrl.includes('unsplash.com')) {
          p.photoUrl = '';
        }
        loaded.push(p);
      });
      if (loaded.length === 0) return;
      setPlayers(loaded);
      try {
        localStorage.setItem('irgas_players', JSON.stringify(loaded));
      } catch {}
      if (!snap.metadata.fromCache) {
        mirrorKeyToServer('players', loaded);
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'players');
    });

    // 4. Management listener
    const unsubManagement = onSnapshot(collection(db, 'management'), (snap) => {
      if (snap.empty && snap.metadata.fromCache) return;
      const loaded: ManagementMember[] = [];
      snap.forEach((d) => {
        const m = d.data() as ManagementMember;
        if (m.photoUrl && m.photoUrl.includes('unsplash.com')) {
          m.photoUrl = '';
        }
        loaded.push(m);
      });
      if (loaded.length === 0) return;
      loaded.sort((a, b) => a.order - b.order);
      setManagement(loaded);
      try {
        localStorage.setItem('irgas_management', JSON.stringify(loaded));
      } catch {}
      if (!snap.metadata.fromCache) {
        mirrorKeyToServer('management', loaded);
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'management');
    });

    // 5. Attendance Sessions listener (capped at recent 25 sessions)
    const unsubAttendance = onSnapshot(query(collection(db, 'attendance'), orderBy('date', 'desc'), limit(25)), (snap) => {
      if (snap.empty && snap.metadata.fromCache) return;
      const loaded: AttendanceSession[] = [];
      snap.forEach((d) => loaded.push(d.data() as AttendanceSession));
      if (loaded.length === 0) return;
      loaded.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setAttendance(loaded);
      try {
        localStorage.setItem('irgas_attendance', JSON.stringify(loaded));
      } catch {}
      if (!snap.metadata.fromCache) {
        mirrorKeyToServer('attendance', loaded);
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'attendance');
    });

    // 6. Poll listener
    const unsubPoll = onSnapshot(doc(db, 'polls', 'current'), (snap) => {
      if (!snap.exists()) return;
      const data = snap.data() as PlayerPoll;
      setPoll(data);
      if (!snap.metadata.fromCache) {
        mirrorKeyToServer('polls', data);
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, 'polls/current');
    });

    // 7. Legends listener
    const unsubLegends = onSnapshot(collection(db, 'legends'), (snap) => {
      if (snap.empty && snap.metadata.fromCache) return;
      const loaded: Legend[] = [];
      snap.forEach((d) => {
        const l = d.data() as Legend;
        if (l.photoUrl && l.photoUrl.includes('unsplash.com')) {
          l.photoUrl = '';
        }
        loaded.push(l);
      });
      if (loaded.length === 0) return;
      setLegends(loaded);
      try {
        localStorage.setItem('irgas_legends', JSON.stringify(loaded));
      } catch {}
      if (!snap.metadata.fromCache) {
        mirrorKeyToServer('legends', loaded);
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'legends');
    });

    // 8. News listener (capped at latest 25 articles with real-time push notification)
    let initialNewsLoaded = false;
    const unsubNews = onSnapshot(query(collection(db, 'news'), orderBy('date', 'desc'), limit(25)), (snap) => {
      if (snap.empty && snap.metadata.fromCache) return;
      const loaded: NewsArticle[] = [];
      snap.forEach((d) => loaded.push(d.data() as NewsArticle));
      if (loaded.length === 0) return;
      setNews(loaded);
      try {
        localStorage.setItem('irgas_news', JSON.stringify(loaded));
      } catch {}
      if (!snap.metadata.fromCache) {
        mirrorKeyToServer('news', loaded);
      }

      if (initialNewsLoaded) {
        snap.docChanges().forEach((change) => {
          if (change.type === 'added') {
            const article = change.doc.data() as NewsArticle;
            if (article && article.title) {
              // Sound fanfare + vibration for club news
              playNotificationSound(true, 'news');

              const notif: NotificationItem = {
                id: 'news-' + (article.id || Date.now()),
                title: `📰 Berita Baru: ${article.title}`,
                body: article.content ? article.content.substring(0, 110) + '...' : 'Kabar klub terbaru dari IRGAS FC.',
                timestamp: Date.now()
              };
              setNotifications((prev) => [notif, ...prev.slice(0, 7)]);

              // Floating WhatsApp-style In-App Toast
              setActiveInAppBanner({
                id: 'news-' + (article.id || Date.now()),
                type: 'news',
                title: `📰 Berita: ${article.title}`,
                body: article.content ? article.content.substring(0, 90) + '...' : 'Kabar klub terbaru dari IRGAS FC.',
                avatarUrl: article.imageUrl || '/irgas-icon-192.png',
                timestamp: Date.now(),
                url: '/?tab=report&sub=news'
              });

              // Native PWA / System Push Notification
              if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
                if ('serviceWorker' in navigator) {
                  navigator.serviceWorker.ready.then((reg) => {
                    reg.showNotification(`📰 Berita Baru: ${article.title}`, {
                      body: article.content ? article.content.substring(0, 120) + '...' : 'Kabar klub terbaru IRGAS FC',
                      icon: '/irgas-icon-192.png',
                      badge: '/favicon-32x32.png',
                      vibrate: [250, 120, 250],
                      tag: `news-${article.id || Date.now()}`,
                      data: { url: '/?tab=report&sub=news' },
                      renotify: true
                    } as any);
                  }).catch(() => {
                    try {
                      new Notification(`📰 Berita Baru: ${article.title}`, {
                        body: article.content ? article.content.substring(0, 100) + '...' : 'Kabar klub terbaru',
                        icon: '/irgas-icon-192.png'
                      });
                    } catch {}
                  });
                }
              }
            }
          }
        });
      }
      initialNewsLoaded = true;
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'news');
    });

    // 9. Finances listener (capped at latest 50 records)
    const unsubFinances = onSnapshot(query(collection(db, 'finances'), orderBy('date', 'desc'), limit(50)), (snap) => {
      if (snap.empty && snap.metadata.fromCache) return;
      const loaded: FinanceRecord[] = [];
      snap.forEach((d) => loaded.push(d.data() as FinanceRecord));
      if (loaded.length === 0) return;
      loaded.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setFinances(loaded);
      try {
        localStorage.setItem('irgas_finances', JSON.stringify(loaded));
      } catch {}
      if (!snap.metadata.fromCache) {
        mirrorKeyToServer('finances', loaded);
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'finances');
    });

    // 10. Master Users collection listener
    const unsubUsers = onSnapshot(collection(db, 'users'), (snap) => {
      if (snap.empty && snap.metadata.fromCache) return;
      const loaded: AppUser[] = [];
      if (!snap.empty) {
        snap.forEach((d) => loaded.push(d.data() as AppUser));
      }
      if (loaded.length === 0) return;

      const cleanedUsers = normalizeUsersList(loaded);
      setAllUsers(cleanedUsers);
      if (!snap.metadata.fromCache) {
        mirrorKeyToServer('users', cleanedUsers);
      }

      // Keep current active user state up to date with any approval or role update
      setUser((prevUser) => {
        if (!prevUser) return null;
        const fresh = cleanedUsers.find((u) => u.uid === prevUser.uid || (u.email && prevUser.email && u.email.toLowerCase() === prevUser.email.toLowerCase()));
        if (fresh) {
          try {
            localStorage.setItem('irgas_auth_user', JSON.stringify(fresh));
          } catch {}
          return fresh;
        }
        return prevUser;
      });
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'users');
    });

    return () => {
      unsubSettings();
      unsubMatches();
      unsubPlayers();
      unsubManagement();
      unsubAttendance();
      unsubPoll();
      unsubLegends();
      unsubNews();
      unsubFinances();
      unsubUsers();
    };
  }, [mirrorKeyToServer]);

  // Guaranteed Instant Real-time Cross-Device Sync via Server SSE Bridge (Chat, Club Data & Presence)
  useEffect(() => {
    // 1. Hydrate live mirrored club data & photos from Express server if verified live updates exist
    fetch('/api/app-data')
      .then((res) => res.json())
      .then((res) => {
        const data = res?.data;
        const meta = data?._meta;
        if (data && meta && typeof meta === 'object') {
          for (const key of Object.keys(meta)) {
            if (key in data) {
              applyMirroredKey(key, data[key]);
            }
          }
        }
      })
      .catch(() => {});

    // 2. Hydrate online presence list from Express server (zero Firestore quota)
    fetch('/api/presence')
      .then((res) => res.json())
      .then((res) => {
        if (res && Array.isArray(res.presence)) {
          setPresenceList(res.presence);
        }
      })
      .catch(() => {});

    // 3. Initial fetch from server to get recent chat messages immediately
    fetch('/api/chat/messages')
      .then((res) => res.json())
      .then((data) => {
        if (data && Array.isArray(data.messages)) {
          setChatMessages((prev) => {
            const merged = [...prev];
            data.messages.forEach((msg: ChatMessage) => {
              const idx = merged.findIndex((m) => m.id === msg.id);
              if (idx >= 0) {
                merged[idx] = msg;
              } else {
                merged.push(msg);
              }
            });
            merged.sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));
            return merged;
          });
        }
      })
      .catch((e) => console.warn('Initial server chat messages load notice:', e));

    // 4. Real-time EventSource connection for sub-50ms instant sync between all devices
    let es: EventSource | null = null;
    let reconnectTimeout: any = null;

    const connectSSE = () => {
      try {
        es = new EventSource('/api/chat/events');

        es.addEventListener('new_message', (e) => {
          try {
            const msg = JSON.parse(e.data) as ChatMessage;
            if (msg && msg.id) {
              setChatMessages((prev) => {
                const idx = prev.findIndex((m) => m.id === msg.id);
                if (idx >= 0) {
                  const updated = [...prev];
                  updated[idx] = msg;
                  return updated;
                }
                const updated = [...prev, msg];
                updated.sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));
                return updated;
              });
              dispatchChatMessageNotification(msg);
            }
          } catch (err) {
            console.warn('SSE message parse error:', err);
          }
        });

        es.addEventListener('delete_message', (e) => {
          try {
            const data = JSON.parse(e.data);
            if (data?.id) {
              setChatMessages((prev) => prev.filter((m) => m.id !== data.id));
            }
          } catch {}
        });

        es.addEventListener('clear_room', (e) => {
          try {
            const data = JSON.parse(e.data);
            if (data?.roomId) {
              setChatMessages((prev) => prev.filter((m) => (m.roomId || 'general') !== data.roomId));
            }
          } catch {}
        });

        es.addEventListener('app_data_update', (e) => {
          try {
            const payload = JSON.parse(e.data);
            if (payload?.key && payload?.data !== undefined) {
              applyMirroredKey(payload.key, payload.data);
            }
          } catch {}
        });

        es.addEventListener('app_data_sync', (e) => {
          try {
            const allData = JSON.parse(e.data);
            const meta = allData?._meta;
            if (allData && meta && typeof meta === 'object') {
              for (const key of Object.keys(meta)) {
                if (key in allData) {
                  applyMirroredKey(key, allData[key]);
                }
              }
            }
          } catch {}
        });

        es.addEventListener('presence_update', (e) => {
          try {
            const list = JSON.parse(e.data);
            if (Array.isArray(list)) {
              setPresenceList(list);
            }
          } catch {}
        });

        es.onerror = () => {
          es?.close();
          clearTimeout(reconnectTimeout);
          reconnectTimeout = setTimeout(connectSSE, 3000);
        };
      } catch (err) {
        console.warn('SSE connection init notice:', err);
      }
    };

    connectSSE();

    return () => {
      clearTimeout(reconnectTimeout);
      es?.close();
    };
  }, [dispatchChatMessageNotification, applyMirroredKey]);

  // Firebase Google Auth state observer
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        const emailLower = (fbUser.email || '').toLowerCase();
        const isSuperAdmin = emailLower === 'chairul.tssi@gmail.com';

        // Look up cached/mirrored users first to avoid unnecessary Firestore reads on every boot
        let existingUser: AppUser | undefined = allUsersRef.current.find(
          (u) => u.uid === fbUser.uid || (u.email && u.email.toLowerCase() === emailLower)
        );
        if (!existingUser && !isFirestoreQuotaExceeded) {
          try {
            const userDoc = await getDoc(doc(db, 'users', fbUser.uid));
            if (userDoc.exists()) {
              existingUser = userDoc.data() as AppUser;
            }
          } catch {
            // fallback
          }
        }

        const appUserData: AppUser = {
          uid: fbUser.uid,
          email: fbUser.email || '',
          displayName: isSuperAdmin 
            ? 'Admin IRGAS (Pengurus & IT)'
            : (existingUser?.displayName || fbUser.displayName || 'Anggota IRGAS FC'),
          role: isSuperAdmin ? 'admin' : (existingUser?.role || 'member'),
          status: isSuperAdmin ? 'approved' : (existingUser?.status || 'pending'),
          photoUrl: existingUser?.photoUrl || fbUser.photoURL || undefined,
          team: isSuperAdmin ? 'management' : (existingUser?.team || 'member'),
          managementPosition: isSuperAdmin ? 'Administrator Sistem' : existingUser?.managementPosition,
          phone: existingUser?.phone || (isSuperAdmin ? '0812-9876-5432' : ''),
          requestedRole: existingUser?.requestedRole || (isSuperAdmin ? 'Admin' : 'Member (Google Login)'),
          createdAt: existingUser?.createdAt || new Date().toISOString()
        };

        setUser(appUserData);
        try {
          localStorage.setItem('irgas_auth_user', JSON.stringify(appUserData));
        } catch {}

        // Only write to Firestore when creating a genuinely new user record (never burn writes on every page reload)
        if (!existingUser && !isFirestoreQuotaExceeded) {
          const nextList = normalizeUsersList([appUserData, ...allUsersRef.current]);
          setAllUsers(nextList);
          mirrorKeyToServer('users', nextList);
          setDoc(doc(db, 'users', fbUser.uid), cleanForFirestore(appUserData), { merge: true }).catch((err) => {
            handleFirestoreError(err, OperationType.WRITE, `users/${fbUser.uid}`);
          });
          syncUserToRoleCollection(appUserData);
        }
      }
      setLoadingAuth(false);
    });

    return () => unsub();
  }, [mirrorKeyToServer]);

  // Real-time Presence via Express SSE (zero Firestore read/write quota burned across 40+ users)
  useEffect(() => {
    if (!user?.uid) return;

    const ua = typeof navigator !== 'undefined' ? navigator.userAgent.toLowerCase() : '';
    const device: 'android' | 'ios' | 'desktop' = /iphone|ipad|ipod/.test(ua) 
      ? 'ios' 
      : /android/.test(ua) 
      ? 'android' 
      : 'desktop';

    const presencePayload: UserPresence = {
      uid: user.uid,
      email: user.email || '',
      displayName: user.displayName || 'Anggota IRGAS FC',
      role: user.role,
      team: user.team,
      photoUrl: user.photoUrl || '',
      managementPosition: user.managementPosition,
      jerseyNumber: user.jerseyNumber,
      position: user.position,
      lastSeen: Date.now(),
      isOnline: true,
      currentTab: currentTabRef.current || 'home',
      device
    };

    // Immediately reflect active presence in local UI state
    setPresenceList((prev) => {
      const existing = prev.find((p) => p.uid === user.uid);
      if (existing) {
        return prev.map((p) => (p.uid === user.uid ? presencePayload : p));
      }
      return [presencePayload, ...prev];
    });

    const now = Date.now();
    if (now - lastPresenceWriteRef.current > 15000) {
      lastPresenceWriteRef.current = now;
      fetch('/api/presence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(presencePayload)
      }).catch(() => {});
    }
  }, [user?.uid, user?.displayName, user?.role, user?.team, user?.photoUrl]);

  // Fast presence tab update over Express API without burning Firestore write units
  const updateCurrentTabPresence = useCallback((tab: string) => {
    currentTabRef.current = tab;
    const currentUser = userRef.current;
    if (!currentUser?.uid) return;
    setPresenceList((prev) => {
      const idx = prev.findIndex((p) => p.uid === currentUser.uid);
      if (idx >= 0) {
        if (prev[idx].currentTab === tab && prev[idx].isOnline) {
          return prev;
        }
        const next = [...prev];
        next[idx] = { ...next[idx], currentTab: tab, lastSeen: Date.now(), isOnline: true };
        return next;
      }
      return prev;
    });
    const now = Date.now();
    if (now - lastPresenceWriteRef.current > 15000) {
      lastPresenceWriteRef.current = now;
      fetch('/api/presence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uid: currentUser.uid,
          email: currentUser.email || '',
          displayName: currentUser.displayName || 'Anggota IRGAS FC',
          role: currentUser.role,
          team: currentUser.team,
          photoUrl: currentUser.photoUrl || '',
          currentTab: tab,
          isOnline: true
        })
      }).catch(() => {});
    }
  }, []);

  const dismissInAppBanner = useCallback(() => {
    setActiveInAppBanner(null);
  }, []);

  const enableNotifications = async (): Promise<boolean> => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      alert('Browser ini tidak mendukung fitur Web Push Notifications.');
      return false;
    }
    try {
      const perm = await Notification.requestPermission();
      setNotificationPermission(perm);
      if (perm === 'granted') {
        playNotificationSound(false, 'chat');
        if ('serviceWorker' in navigator) {
          const reg = await navigator.serviceWorker.ready;
          reg.showNotification('✅ Notifikasi IRGAS FC Aktif', {
            body: 'Anda akan menerima notifikasi suara dan getar seperti WhatsApp untuk pesan live chat dan berita terbaru!',
            icon: '/irgas-icon-192.png',
            badge: '/favicon-32x32.png'
          });
        }
        return true;
      } else {
        alert('Izin notifikasi belum diizinkan di browser. Buka ikon gembok di sebelah URL browser lalu pilih Izinkan Notifikasi.');
        return false;
      }
    } catch (e) {
      console.warn('Error requesting notification permission:', e);
      return false;
    }
  };

  // Login with Email & Password (Checks local/SSE users first, only hits Firestore if not found locally)
  const loginWithCredentials = async (email: string, password: string): Promise<{ success: boolean; message: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    if (!cleanEmail || !cleanPassword) {
      return { success: false, message: 'Harap isi Email dan Password dengan lengkap.' };
    }

    // 1. Lookup in cached/SSE/snapshot allUsers first (zero Firestore quota burn)
    let targetUser: AppUser | undefined = allUsersRef.current.find(
      (u) => u.email && u.email.toLowerCase() === cleanEmail
    );

    // 2. Fallback check against Express server mirrored users if not found yet
    if (!targetUser) {
      try {
        const res = await fetch('/api/app-data').then((r) => r.json());
        const serverUsers = res?.data?.users;
        if (res?.data?._meta?.users && Array.isArray(serverUsers)) {
          const normalized = normalizeUsersList(serverUsers);
          setAllUsers(normalized);
          targetUser = normalized.find((u) => u.email && u.email.toLowerCase() === cleanEmail);
        }
      } catch {}
    }

    // 3. Only query Firestore users collection directly if still not found and quota is available
    if (!targetUser && !isFirestoreQuotaExceeded) {
      try {
        const usersSnap = await getDocs(collection(db, 'users'));
        const loaded: AppUser[] = [];
        usersSnap.forEach((d) => {
          const u = d.data() as AppUser;
          loaded.push(u);
          if (u.email && u.email.toLowerCase() === cleanEmail) {
            targetUser = u;
          }
        });
        if (loaded.length > 0) {
          const normalized = normalizeUsersList(loaded);
          setAllUsers(normalized);
          mirrorKeyToServer('users', normalized);
        }
      } catch (err) {
        console.warn('Error querying Firestore users during login:', err);
        handleFirestoreError(err, OperationType.LIST, 'users');
      }
    }

    if (!targetUser) {
      return { 
        success: false, 
        message: 'Akun dengan email ini belum ditemukan. Jika kuota database harian sedang penuh, coba lagi nanti atau hubungi Admin IRGAS FC.' 
      };
    }

    // Password validation
    if (targetUser.password && targetUser.password !== cleanPassword) {
      return { 
        success: false, 
        message: 'Password yang Anda masukkan salah. Silakan periksa kembali.' 
      };
    }

    // Status check: Only 'approved' accounts can log in!
    if (targetUser.status === 'pending') {
      return {
        success: false,
        message: '⏳ Akun Anda masih Berstatus PENDING (Menunggu Persetujuan / ACC dari Admin IRGAS FC). Harap tunggu hingga Admin menyetujui pendaftaran Anda.'
      };
    }

    if (targetUser.status === 'rejected') {
      return {
        success: false,
        message: '❌ Pendaftaran akun Anda tidak disetujui / ditolak oleh Admin IRGAS FC. Hubungi pihak pengurus klub untuk konfirmasi lebih lanjut.'
      };
    }

    // Login successful
    setUser(targetUser);
    try {
      localStorage.setItem('irgas_auth_user', JSON.stringify(targetUser));
    } catch {}

    return {
      success: true,
      message: `Selamat datang kembali, ${targetUser.displayName}!`
    };
  };

  // Register New User (Requires Admin ACC)
  const registerNewUser = async (data: {
    name: string;
    email: string;
    password: string;
    phone: string;
    requestedRole: UserRole;
    team?: 'irgas_a' | 'irgas_b' | 'management' | 'member';
    jerseyNumber?: number;
    position?: string;
    managementPosition?: string;
    notes?: string;
    photoUrl?: string;
  }): Promise<{ success: boolean; message: string }> => {
    const cleanEmail = data.email.trim().toLowerCase();

    // Check if email already registered
    const exists = allUsersRef.current.some((u) => u.email && u.email.toLowerCase() === cleanEmail);
    if (exists) {
      return {
        success: false,
        message: `Email ${cleanEmail} sudah terdaftar. Silakan langsung login atau gunakan email lain.`
      };
    }

    const newUid = 'user-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7);
    const newUser: AppUser = {
      uid: newUid,
      email: cleanEmail,
      password: data.password.trim(),
      displayName: data.name.trim(),
      role: data.requestedRole,
      status: 'pending', // PENDING until Admin ACC
      team: data.team || (data.requestedRole === 'player' ? 'irgas_a' : data.requestedRole === 'management' ? 'management' : 'member'),
      jerseyNumber: data.jerseyNumber,
      position: data.position,
      managementPosition: data.managementPosition,
      phone: data.phone.trim(),
      requestedRole: data.requestedRole === 'player' 
        ? `Pemain ${data.team === 'irgas_b' ? 'IRGAS B' : 'IRGAS A'} (${data.position || 'Pemain'})`
        : data.requestedRole === 'management'
        ? 'Management'
        : 'Tamu / Member',
      notes: data.notes?.trim() || '',
      photoUrl: data.photoUrl?.trim() || '',
      createdAt: new Date().toISOString()
    };

    const nextUsers = normalizeUsersList([newUser, ...allUsersRef.current]);
    setAllUsers(nextUsers);
    mirrorKeyToServer('users', nextUsers);

    // Save to Firestore users and role folders if quota allows
    if (!isFirestoreQuotaExceeded) {
      try {
        const cleaned = cleanForFirestore(newUser);
        await setDoc(doc(db, 'users', newUid), cleaned);
        await syncUserToRoleCollection(newUser);
      } catch (err: any) {
        console.warn('Firestore registration notice (saved to server mirror):', err);
        handleFirestoreError(err, OperationType.WRITE, `users/${newUid}`);
      }
    }

    return {
      success: true,
      message: 'Pendaftaran akun berhasil dikirim! Akun Anda sedang menunggu persetujuan (ACC) dari Admin IRGAS FC.'
    };
  };

  // Approve User (Admin ACC)
  const approveUserRegistration = async (
    uid: string, 
    assignedRole: UserRole, 
    assignedTeam?: 'irgas_a' | 'irgas_b' | 'irgas_legend' | 'management' | 'member',
    permissions?: UserPermissions
  ) => {
    if (!isAdmin) {
      alert('Hanya Admin yang berhak menyetujui (ACC) pendaftaran akun.');
      return;
    }

    const prevUser = allUsers.find((u) => u.uid === uid);
    if (!prevUser) return;

    const updatedUser: AppUser = {
      ...prevUser,
      role: assignedRole,
      status: 'approved',
      team: assignedTeam || prevUser.team,
      permissions: permissions || prevUser.permissions,
      approvedAt: new Date().toISOString(),
      approvedBy: user?.displayName || 'Admin IRGAS FC'
    };

    const nextUsers = normalizeUsersList(allUsers.map((u) => (u.uid === uid ? updatedUser : u)));
    setAllUsers(nextUsers);
    mirrorKeyToServer('users', nextUsers);

    try {
      if (!isFirestoreQuotaExceeded) {
        const cleaned = cleanForFirestore(updatedUser);
        await setDoc(doc(db, 'users', uid), cleaned, { merge: true });
        await syncUserToRoleCollection(updatedUser, prevUser.role);
      }

      // Auto-sync approved player to players roster
      if (assignedRole === 'player') {
        const alreadyInPlayers = players.some((p) => p.id === uid || p.name.trim().toLowerCase() === updatedUser.displayName.trim().toLowerCase());
        if (!alreadyInPlayers) {
          const newPlayer: PlayerProfile = {
            id: uid,
            name: updatedUser.displayName,
            jerseyNumber: updatedUser.jerseyNumber || 99,
            position: (updatedUser.position as any) || 'FW',
            team: assignedTeam === 'irgas_b' ? 'irgas_b' : 'irgas_a',
            phone: updatedUser.phone,
            photoUrl: updatedUser.photoUrl || '',
            appearances: 0,
            goals: 0,
            assists: 0,
            yellowCards: 0,
            redCards: 0
          };
          await savePlayer(newPlayer);
        }
      }

      // Auto-sync approved management to management roster
      if (assignedRole === 'management') {
        const alreadyInMgmt = management.some((m) => m.id === uid || m.name.trim().toLowerCase() === updatedUser.displayName.trim().toLowerCase());
        if (!alreadyInMgmt) {
          const newMgmt: ManagementMember = {
            id: uid,
            order: management.length + 1,
            position: updatedUser.managementPosition || 'Pengurus',
            name: updatedUser.displayName,
            phone: updatedUser.phone || '',
            photoUrl: updatedUser.photoUrl || '',
            notes: updatedUser.notes || ''
          };
          await saveManagementMember(newMgmt);
        }
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
    }
  };

  // Reject User
  const rejectUserRegistration = async (uid: string) => {
    if (!isAdmin) {
      alert('Hanya Admin yang berhak menolak pendaftaran akun.');
      return;
    }
    const prevUser = allUsers.find((u) => u.uid === uid);
    if (!prevUser) return;

    const updatedUser: AppUser = {
      ...prevUser,
      status: 'rejected'
    };
    const nextUsers = normalizeUsersList(allUsers.map((u) => (u.uid === uid ? updatedUser : u)));
    setAllUsers(nextUsers);
    mirrorKeyToServer('users', nextUsers);

    if (!isFirestoreQuotaExceeded) {
      try {
        const cleaned = cleanForFirestore(updatedUser);
        await setDoc(doc(db, 'users', uid), cleaned, { merge: true });
        await syncUserToRoleCollection(updatedUser);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
      }
    }
  };

  // Delete Single User Account
  const deleteUserAccount = async (uid: string) => {
    if (!isAdmin) {
      alert('Hanya Admin yang berhak menghapus akun.');
      return;
    }
    const target = allUsers.find((u) => u.uid === uid);
    if (target?.email?.toLowerCase() === 'chairul.tssi@gmail.com') {
      alert('Akun Super Admin utama tidak dapat dihapus.');
      return;
    }

    const nextUsers = normalizeUsersList(allUsers.filter((u) => u.uid !== uid));
    setAllUsers(nextUsers);
    mirrorKeyToServer('users', nextUsers);

    if (!isFirestoreQuotaExceeded) {
      try {
        await deleteDoc(doc(db, 'users', uid));
        if (target) {
          await deleteDoc(doc(db, `${target.role}_users`, uid));
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${uid}`);
      }
    }
  };

  // Delete All Non-Admin Accounts (Reset for re-registration)
  const deleteAllNonAdminAccounts = async (): Promise<{ success: boolean; count: number; message: string }> => {
    if (!isAdmin) {
      return { success: false, count: 0, message: 'Hanya Admin yang berwenang melakukan pembersihan akun.' };
    }

    const nonAdminUsers = allUsers.filter((u) => {
      const isSuper = u.email && u.email.toLowerCase() === 'chairul.tssi@gmail.com';
      return !isSuper;
    });

    let deletedCount = 0;
    if (!isFirestoreQuotaExceeded) {
      for (const target of nonAdminUsers) {
        try {
          await deleteDoc(doc(db, 'users', target.uid));
          await deleteDoc(doc(db, 'admin_users', target.uid)).catch(() => {});
          await deleteDoc(doc(db, 'management_users', target.uid)).catch(() => {});
          await deleteDoc(doc(db, 'player_users', target.uid)).catch(() => {});
          await deleteDoc(doc(db, 'member_users', target.uid)).catch(() => {});
          deletedCount++;
        } catch (err) {
          console.warn('Failed deleting user doc:', target.uid, err);
        }
      }
    }

    // Keep only super admin in allUsers (preserve existing phone, photo, and customizations!)
    const existingSuper = allUsers.find((u) => u.email && u.email.toLowerCase() === 'chairul.tssi@gmail.com') || user || INITIAL_USERS[0];
    const superAdmin: AppUser = {
      ...existingSuper,
      role: 'admin',
      status: 'approved'
    };
    setAllUsers([superAdmin]);
    mirrorKeyToServer('users', [superAdmin]);

    // Also ensure super admin document is saved and pristine in Firestore
    if (!isFirestoreQuotaExceeded) {
      try {
        await setDoc(doc(db, 'users', superAdmin.uid), cleanForFirestore(superAdmin), { merge: true });
        await setDoc(doc(db, 'admin_users', superAdmin.uid), cleanForFirestore(superAdmin), { merge: true });
      } catch {}
    }

    // Clear any non-admin logged in user cache in localStorage
    try {
      const saved = localStorage.getItem('irgas_auth_user');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.email?.toLowerCase() !== 'chairul.tssi@gmail.com') {
          localStorage.removeItem('irgas_auth_user');
        }
      }
    } catch {}

    return {
      success: true,
      count: deletedCount,
      message: `Pembersihan berhasil! ${deletedCount} akun non-admin telah dihapus. Hanya akun Admin (chairul.tssi@gmail.com) yang dipertahankan.`
    };
  };

  // Active refresh of users from Firestore (with server mirror fallback)
  const refreshUsersFromDb = async (): Promise<AppUser[]> => {
    try {
      if (!isFirestoreQuotaExceeded) {
        const snap = await getDocs(collection(db, 'users'));
        const loaded: AppUser[] = [];
        snap.forEach((d) => loaded.push(d.data() as AppUser));

        if (loaded.length > 0) {
          const cleaned = normalizeUsersList(loaded);
          setAllUsers(cleaned);
          mirrorKeyToServer('users', cleaned);
          return cleaned;
        }
      }
    } catch (err) {
      console.warn('Refresh users warning:', err);
      handleFirestoreError(err, OperationType.LIST, 'users');
    }

    try {
      const res = await fetch('/api/app-data').then((r) => r.json());
      const serverUsers = res?.data?.users;
      if (res?.data?._meta?.users && Array.isArray(serverUsers) && serverUsers.length > 0) {
        const cleaned = normalizeUsersList(serverUsers);
        setAllUsers(cleaned);
        return cleaned;
      }
    } catch {}

    return allUsers;
  };

  // Clean all default stock photos (Unsplash) across players, management, and legends
  const cleanAllDefaultUnsplashPhotos = async (): Promise<{ success: boolean; count: number; message: string }> => {
    let count = 0;
    const nextPlayers = players.map((p) => {
      if (p.photoUrl && p.photoUrl.includes('unsplash.com')) {
        count++;
        return { ...p, photoUrl: '' };
      }
      return p;
    });
    setPlayers(nextPlayers);
    try { localStorage.setItem('irgas_players', JSON.stringify(nextPlayers)); } catch {}
    mirrorKeyToServer('players', nextPlayers);

    const nextMgmt = management.map((m) => {
      if (m.photoUrl && m.photoUrl.includes('unsplash.com')) {
        count++;
        return { ...m, photoUrl: '' };
      }
      return m;
    });
    setManagement(nextMgmt);
    try { localStorage.setItem('irgas_management', JSON.stringify(nextMgmt)); } catch {}
    mirrorKeyToServer('management', nextMgmt);

    const nextLegends = legends.map((l) => {
      if (l.photoUrl && l.photoUrl.includes('unsplash.com')) {
        count++;
        return { ...l, photoUrl: '' };
      }
      return l;
    });
    setLegends(nextLegends);
    try { localStorage.setItem('irgas_legends', JSON.stringify(nextLegends)); } catch {}
    mirrorKeyToServer('legends', nextLegends);

    // Update in Firestore if quota available
    if (!isFirestoreQuotaExceeded) {
      try {
        const pSnap = await getDocs(collection(db, 'players'));
        pSnap.forEach(async (d) => {
          const p = d.data() as PlayerProfile;
          if (p.photoUrl && p.photoUrl.includes('unsplash.com')) {
            await updateDoc(doc(db, 'players', d.id), { photoUrl: '' }).catch(() => {});
          }
        });
        const mSnap = await getDocs(collection(db, 'management'));
        mSnap.forEach(async (d) => {
          const m = d.data() as ManagementMember;
          if (m.photoUrl && m.photoUrl.includes('unsplash.com')) {
            await updateDoc(doc(db, 'management', d.id), { photoUrl: '' }).catch(() => {});
          }
        });
        const lSnap = await getDocs(collection(db, 'legends'));
        lSnap.forEach(async (d) => {
          const l = d.data() as Legend;
          if (l.photoUrl && l.photoUrl.includes('unsplash.com')) {
            await updateDoc(doc(db, 'legends', d.id), { photoUrl: '' }).catch(() => {});
          }
        });
      } catch (err) {
        console.warn('Scrubbing unsplash in Firestore notice:', err);
      }
    }

    return {
      success: true,
      count,
      message: `Berhasil membersihkan ${count} foto bawaan internet! Seluruh skuad IRGAS A, IRGAS B, dan Legend kini menggunakan tampilan Jersey Resmi klub.`
    };
  };

  // Update User Account (Edit details / password / role)
  const updateUserAccount = async (updated: AppUser) => {
    const prevUser = allUsers.find((u) => u.uid === updated.uid);
    const nextUsers = normalizeUsersList(allUsers.map((u) => (u.uid === updated.uid ? updated : u)));
    setAllUsers(nextUsers);
    mirrorKeyToServer('users', nextUsers);
    
    const isCurrent = user?.uid === updated.uid || (user?.email && updated.email && user.email.toLowerCase() === updated.email.toLowerCase());
    if (isCurrent) {
      setUser(updated);
      try {
        localStorage.setItem('irgas_auth_user', JSON.stringify(updated));
      } catch {}
    }

    try {
      if (!isFirestoreQuotaExceeded) {
        const cleaned = cleanForFirestore(updated);
        await setDoc(doc(db, 'users', updated.uid), cleaned, { merge: true });
        await syncUserToRoleCollection(updated, prevUser?.role);
      }

      // Also sync phone number to players and management if matched
      if (updated.phone) {
        const pMatch = players.find((p) => p.id === updated.uid || p.name.trim().toLowerCase() === updated.displayName.trim().toLowerCase());
        if (pMatch) {
          const up = { ...pMatch, phone: updated.phone };
          const nextPlayers = players.map((p) => (p.id === pMatch.id ? up : p));
          setPlayers(nextPlayers);
          mirrorKeyToServer('players', nextPlayers);
          if (!isFirestoreQuotaExceeded) {
            await setDoc(doc(db, 'players', pMatch.id), cleanForFirestore(up), { merge: true }).catch(() => {});
          }
        }
        const mMatch = management.find((m) => m.id === updated.uid || m.name.trim().toLowerCase() === updated.displayName.trim().toLowerCase());
        if (mMatch) {
          const um = { ...mMatch, phone: updated.phone };
          const nextMgmt = management.map((m) => (m.id === mMatch.id ? um : m));
          setManagement(nextMgmt);
          mirrorKeyToServer('management', nextMgmt);
          if (!isFirestoreQuotaExceeded) {
            await setDoc(doc(db, 'management', mMatch.id), cleanForFirestore(um), { merge: true }).catch(() => {});
          }
        }
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${updated.uid}`);
    }
  };

  const loginWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error('Google login failed:', err);
      alert('Login Google dibatalkan atau terkendala. Silakan gunakan Login Email & Password.');
    }
  };

  const logout = async () => {
    try {
      await fbSignOut(auth);
    } catch {
      // Ignore
    }
    localStorage.removeItem('irgas_auth_user');
    setUser(null);
  };

  const clearNotifications = useCallback(() => {
    setNotifications((prev) => (prev.length === 0 ? prev : []));
    setUnreadChatCount((prev) => (prev === 0 ? prev : 0));
  }, []);

  const isAdmin = user?.role === 'admin' || (user?.email ? user.email.toLowerCase() === 'chairul.tssi@gmail.com' : false);
  const isManagement = user?.role === 'management' || isAdmin;
  const isPlayer = user?.role === 'player';
  const isMember = user?.role === 'member';

  // Permission helpers linked with configured rolePermissions in settings
  const canEditModule = useCallback((module: keyof UserPermissions): boolean => {
    if (!user) return false;
    if (isAdmin) return true;

    // 1. User-specific custom permission override
    if (user.permissions?.[module]?.canEdit !== undefined) {
      return Boolean(user.permissions[module]!.canEdit);
    }

    // 2. Global role permissions checklist from settings
    const roleConfig = settings.rolePermissions?.[user.role];
    if (roleConfig && (roleConfig as any)[module]?.canEdit !== undefined) {
      return Boolean((roleConfig as any)[module].canEdit);
    }

    // 3. Fallback defaults
    if (user.role === 'management') return true;
    return false;
  }, [user, isAdmin, settings.rolePermissions]);

  const canViewModule = useCallback((module: keyof UserPermissions): boolean => {
    if (!user) return false;
    if (isAdmin) return true;

    if (user.permissions?.[module]?.canView !== undefined) {
      return Boolean(user.permissions[module]!.canView);
    }

    const roleConfig = settings.rolePermissions?.[user.role];
    if (roleConfig && (roleConfig as any)[module]?.canView !== undefined) {
      return Boolean((roleConfig as any)[module].canView);
    }

    return true;
  }, [user, isAdmin, settings.rolePermissions]);

  const canDeleteModule = useCallback((module: keyof UserPermissions): boolean => {
    if (!user) return false;
    if (isAdmin) return true;

    if (user.permissions?.[module]?.canDelete !== undefined) {
      return Boolean(user.permissions[module]!.canDelete);
    }

    const roleConfig = settings.rolePermissions?.[user.role];
    if (roleConfig && (roleConfig as any)[module]?.canDelete !== undefined) {
      return Boolean((roleConfig as any)[module].canDelete);
    }

    return false;
  }, [user, isAdmin, settings.rolePermissions]);

  const updateUserRoleAndPermissions = async (
    uid: string, 
    role: UserRole, 
    team?: string, 
    permissions?: UserPermissions
  ) => {
    if (!isAdmin) {
      alert('Hanya Admin yang berhak mengubah role dan permission user.');
      return;
    }
    const prev = allUsers.find((u) => u.uid === uid);
    if (!prev) return;

    const updatedUser: AppUser = {
      ...prev,
      role,
      team: (team as any) || prev.team,
      permissions: permissions || prev.permissions
    };

    const nextUsers = normalizeUsersList(allUsers.map((u) => (u.uid === uid ? updatedUser : u)));
    setAllUsers(nextUsers);
    mirrorKeyToServer('users', nextUsers);

    if (!isFirestoreQuotaExceeded) {
      try {
        await setDoc(doc(db, 'users', uid), cleanForFirestore(updatedUser), { merge: true });
        await syncUserToRoleCollection(updatedUser, prev.role);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
      }
    }
  };

  // --- ACTIONS WITH REALTIME FIRESTORE + SERVER MIRROR MUTATIONS ---

  // 1. Club Settings & Logo
  const updateClubSettings = async (updated: Partial<ClubSettings>) => {
    const nextSettings = cleanForFirestore({ ...settings, ...updated }) as ClubSettings;
    setSettings(nextSettings);
    mirrorKeyToServer('settings', nextSettings);
    try {
      localStorage.setItem('irgas_settings', JSON.stringify(nextSettings));
      if (updated.logoUrl) {
        localStorage.setItem('irgas_custom_logo', updated.logoUrl);
      }
    } catch (e) {
      console.warn('LocalStorage save warning:', e);
    }

    if (!isFirestoreQuotaExceeded) {
      try {
        await setDoc(doc(db, 'settings', 'general'), nextSettings, { merge: true });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, 'settings/general');
      }
    }
  };

  const updateClubLogo = async (logoUrl: string) => {
    await updateClubSettings({ logoUrl });
  };

  const updateTrofeoChatPlayers = async (playerIds: string[]) => {
    await updateClubSettings({ trofeoChatPlayerIds: playerIds });
  };

  // 2. Matches
  const saveMatch = async (match: MatchEvent) => {
    const cleanedMatch = cleanForFirestore(match) as MatchEvent;
    const matchIdx = matches.findIndex((m) => m.id === match.id);
    const nextMatches = matchIdx >= 0
      ? matches.map((m, i) => (i === matchIdx ? cleanedMatch : m))
      : [cleanedMatch, ...matches];
    setMatches(nextMatches);
    mirrorKeyToServer('matches', nextMatches);

    if (!isFirestoreQuotaExceeded) {
      try {
        await setDoc(doc(db, 'matches', match.id), cleanedMatch);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `matches/${match.id}`);
      }
    }

    // Automatically create or update linked attendance session
    try {
      const sessionId = 'att-' + match.id;
      const existingSession = attendance.find((s) => s.matchId === match.id || s.id === sessionId);
      const syncedSession: AttendanceSession = {
        id: sessionId,
        matchId: match.id,
        title: `Pertandingan: ${match.title}`,
        type: 'pertandingan',
        date: match.date,
        location: match.location,
        records: existingSession?.records || {},
        closed: match.status === 'finished',
        createdAt: existingSession?.createdAt || new Date().toISOString()
      };
      const cleanedSession = cleanForFirestore(syncedSession) as AttendanceSession;
      const sessIdx = attendance.findIndex((s) => s.id === sessionId || s.matchId === match.id);
      const nextAttendance = sessIdx >= 0
        ? attendance.map((s, i) => (i === sessIdx ? cleanedSession : s))
        : [cleanedSession, ...attendance];
      setAttendance(nextAttendance);
      mirrorKeyToServer('attendance', nextAttendance);

      if (!isFirestoreQuotaExceeded) {
        await setDoc(doc(db, 'attendance', sessionId), cleanedSession, { merge: true });
      }
    } catch (attErr) {
      console.warn('Error syncing match to attendance session:', attErr);
    }
  };

  const deleteMatch = async (matchId: string) => {
    if (!isAdmin && !isManagement) {
      alert('Hanya Pengurus atau Admin yang dapat menghapus jadwal pertandingan.');
      return;
    }
    const targetMatch = matches.find((m) => m.id === matchId);
    const nextMatches = matches.filter((m) => m.id !== matchId);
    setMatches(nextMatches);
    try { localStorage.setItem('irgas_matches', JSON.stringify(nextMatches)); } catch {}
    mirrorKeyToServer('matches', nextMatches);

    // Automatically delete linked attendance sessions
    const matchedSessions = attendance.filter((s) => 
      s.matchId === matchId || 
      s.id === `att-${matchId}` || 
      s.id === matchId ||
      (targetMatch && s.title.toLowerCase().includes(targetMatch.title.toLowerCase()))
    );

    if (matchedSessions.length > 0) {
      const matchedIds = matchedSessions.map((s) => s.id);
      const nextAttendance = attendance.filter((s) => !matchedIds.includes(s.id));
      setAttendance(nextAttendance);
      try { localStorage.setItem('irgas_attendance', JSON.stringify(nextAttendance)); } catch {}
      mirrorKeyToServer('attendance', nextAttendance);

      if (!isFirestoreQuotaExceeded) {
        for (const s of matchedSessions) {
          try {
            await deleteDoc(doc(db, 'attendance', s.id));
          } catch (e) {
            console.warn('Error deleting linked attendance session:', e);
          }
        }
      }
    }

    if (!isFirestoreQuotaExceeded) {
      try {
        await deleteDoc(doc(db, 'matches', matchId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `matches/${matchId}`);
      }
    }
  };

  // 3. Players
  const savePlayer = async (player: PlayerProfile) => {
    const cleaned = cleanForFirestore(player) as PlayerProfile;
    const idx = players.findIndex((p) => p.id === player.id);
    const updatedPlayers = idx >= 0
      ? players.map((p, i) => (i === idx ? cleaned : p))
      : [...players, cleaned];
    setPlayers(updatedPlayers);
    try { localStorage.setItem('irgas_players', JSON.stringify(updatedPlayers)); } catch {}
    mirrorKeyToServer('players', updatedPlayers);

    if (!isFirestoreQuotaExceeded) {
      try {
        await setDoc(doc(db, 'players', player.id), cleaned);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `players/${player.id}`);
      }
    }
  };

  const deletePlayer = async (playerId: string) => {
    if (!isAdmin) {
      alert('Hanya Admin yang dapat menghapus data pemain.');
      return;
    }
    const filtered = players.filter((p) => p.id !== playerId);
    setPlayers(filtered);
    try { localStorage.setItem('irgas_players', JSON.stringify(filtered)); } catch {}
    mirrorKeyToServer('players', filtered);

    try {
      const delRaw = localStorage.getItem('irgas_deleted_player_ids');
      const delList: string[] = delRaw ? JSON.parse(delRaw) : [];
      if (!delList.includes(playerId)) {
        delList.push(playerId);
        localStorage.setItem('irgas_deleted_player_ids', JSON.stringify(delList));
      }
    } catch {}

    if (!isFirestoreQuotaExceeded) {
      try {
        await deleteDoc(doc(db, 'players', playerId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `players/${playerId}`);
      }
    }
  };

  // 4. Management Members
  const saveManagementMember = async (member: ManagementMember) => {
    const cleaned = cleanForFirestore(member) as ManagementMember;
    const idx = management.findIndex((m) => m.id === member.id);
    const nextMgmt = (idx >= 0
      ? management.map((m, i) => (i === idx ? cleaned : m))
      : [...management, cleaned]
    ).sort((a, b) => a.order - b.order);
    setManagement(nextMgmt);
    mirrorKeyToServer('management', nextMgmt);

    if (!isFirestoreQuotaExceeded) {
      try {
        await setDoc(doc(db, 'management', member.id), cleaned);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `management/${member.id}`);
      }
    }
  };

  const deleteManagementMember = async (memberId: string) => {
    if (!isAdmin) {
      alert('Hanya Admin yang dapat menghapus data pengurus manajemen.');
      return;
    }
    const nextMgmt = management.filter((m) => m.id !== memberId);
    setManagement(nextMgmt);
    mirrorKeyToServer('management', nextMgmt);

    if (!isFirestoreQuotaExceeded) {
      try {
        await deleteDoc(doc(db, 'management', memberId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `management/${memberId}`);
      }
    }
  };

  // 5. Finances
  const saveFinanceRecord = async (record: FinanceRecord) => {
    const cleaned = cleanForFirestore(record) as FinanceRecord;
    const idx = finances.findIndex((f) => f.id === record.id);
    const nextFinances = idx >= 0
      ? finances.map((f, i) => (i === idx ? cleaned : f))
      : [cleaned, ...finances];
    setFinances(nextFinances);
    mirrorKeyToServer('finances', nextFinances);

    if (!isFirestoreQuotaExceeded) {
      try {
        await setDoc(doc(db, 'finances', record.id), cleaned);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `finances/${record.id}`);
      }
    }
  };

  const deleteFinanceRecord = async (recordId: string) => {
    if (!isAdmin) {
      alert('Hanya Admin yang dapat menghapus laporan keuangan.');
      return;
    }
    const nextFinances = finances.filter((f) => f.id !== recordId);
    setFinances(nextFinances);
    mirrorKeyToServer('finances', nextFinances);

    if (!isFirestoreQuotaExceeded) {
      try {
        await deleteDoc(doc(db, 'finances', recordId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `finances/${recordId}`);
      }
    }
  };

  // 6. News
  const saveNews = async (article: NewsArticle) => {
    const cleaned = cleanForFirestore(article) as NewsArticle;
    const idx = news.findIndex((n) => n.id === article.id);
    const nextNews = idx >= 0
      ? news.map((n, i) => (i === idx ? cleaned : n))
      : [cleaned, ...news];
    setNews(nextNews);
    mirrorKeyToServer('news', nextNews);

    if (!isFirestoreQuotaExceeded) {
      try {
        await setDoc(doc(db, 'news', article.id), cleaned);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `news/${article.id}`);
      }
    }
  };

  const deleteNews = async (articleId: string) => {
    if (!isAdmin) {
      alert('Hanya Admin yang dapat menghapus berita.');
      return;
    }
    const nextNews = news.filter((n) => n.id !== articleId);
    setNews(nextNews);
    mirrorKeyToServer('news', nextNews);

    if (!isFirestoreQuotaExceeded) {
      try {
        await deleteDoc(doc(db, 'news', articleId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `news/${articleId}`);
      }
    }
  };

  // 7. Legends
  const saveLegend = async (legend: Legend) => {
    const cleaned = cleanForFirestore(legend) as Legend;
    const idx = legends.findIndex((l) => l.id === legend.id);
    const updatedLegends = idx >= 0
      ? legends.map((l, i) => (i === idx ? cleaned : l))
      : [...legends, cleaned];
    setLegends(updatedLegends);
    try { localStorage.setItem('irgas_legends', JSON.stringify(updatedLegends)); } catch {}
    mirrorKeyToServer('legends', updatedLegends);

    if (!isFirestoreQuotaExceeded) {
      try {
        await setDoc(doc(db, 'legends', legend.id), cleaned);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `legends/${legend.id}`);
      }
    }
  };

  const deleteLegend = async (legendId: string) => {
    if (!isAdmin) {
      alert('Hanya Admin yang dapat menghapus data legenda.');
      return;
    }
    const filtered = legends.filter((l) => l.id !== legendId);
    setLegends(filtered);
    try { localStorage.setItem('irgas_legends', JSON.stringify(filtered)); } catch {}
    mirrorKeyToServer('legends', filtered);

    try {
      const delRaw = localStorage.getItem('irgas_deleted_legend_ids');
      const delList: string[] = delRaw ? JSON.parse(delRaw) : [];
      if (!delList.includes(legendId)) {
        delList.push(legendId);
        localStorage.setItem('irgas_deleted_legend_ids', JSON.stringify(delList));
      }
    } catch {}

    if (!isFirestoreQuotaExceeded) {
      try {
        await deleteDoc(doc(db, 'legends', legendId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `legends/${legendId}`);
      }
    }
  };

  // 8. Attendance
  const createAttendanceSession = async (session: AttendanceSession) => {
    const nextAttendance = [session, ...attendance];
    setAttendance(nextAttendance);
    mirrorKeyToServer('attendance', nextAttendance);

    if (!isFirestoreQuotaExceeded) {
      try {
        await setDoc(doc(db, 'attendance', session.id), cleanForFirestore(session));
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `attendance/${session.id}`);
      }
    }
  };

  const recordAttendance = async (sessionId: string, playerId: string, status: AttendanceStatus, note?: string) => {
    const nextAttendance = attendance.map((s) => {
      if (s.id === sessionId) {
        return {
          ...s,
          records: {
            ...s.records,
            [playerId]: {
              status,
              timestamp: Date.now(),
              note: note || ''
            }
          }
        };
      }
      return s;
    });
    setAttendance(nextAttendance);
    mirrorKeyToServer('attendance', nextAttendance);

    if (!isFirestoreQuotaExceeded) {
      try {
        const targetSession = nextAttendance.find((s) => s.id === sessionId);
        if (targetSession) {
          await setDoc(doc(db, 'attendance', sessionId), { records: targetSession.records }, { merge: true });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `attendance/${sessionId}`);
      }
    }
  };

  const deleteAttendanceSession = async (sessionId: string) => {
    if (!isAdmin && !isManagement) {
      alert('Hanya Pengurus atau Admin yang dapat menghapus sesi absensi.');
      return;
    }
    const nextAttendance = attendance.filter((s) => s.id !== sessionId);
    setAttendance(nextAttendance);
    mirrorKeyToServer('attendance', nextAttendance);

    if (!isFirestoreQuotaExceeded) {
      try {
        await deleteDoc(doc(db, 'attendance', sessionId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `attendance/${sessionId}`);
      }
    }
  };

  // 9. Polling
  const voteInPoll = async (_pollId: string, optionId: string): Promise<boolean> => {
    if (!user) return false;
    if (!isManagement) {
      alert('Hanya jajaran Management yang memiliki hak suara polling pemain terbaik.');
      return false;
    }

    const alreadyVoted = poll.options.some((opt) => opt.votedUserIds?.includes(user.uid));
    if (alreadyVoted) {
      alert('Anda sudah memberikan suara pada polling ini.');
      return false;
    }

    const updatedOptions = poll.options.map((opt) => {
      if (opt.id === optionId) {
        return {
          ...opt,
          votesCount: opt.votesCount + 1,
          votedUserIds: [...(opt.votedUserIds || []), user.uid]
        };
      }
      return opt;
    });

    const updatedPoll: PlayerPoll = {
      ...poll,
      options: updatedOptions
    };
    setPoll(updatedPoll);
    mirrorKeyToServer('polls', updatedPoll);

    if (!isFirestoreQuotaExceeded) {
      try {
        await setDoc(doc(db, 'polls', 'current'), cleanForFirestore(updatedPoll));
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, 'polls/current');
      }
    }
    return true;
  };

  const savePoll = async (updatedPoll: PlayerPoll) => {
    setPoll(updatedPoll);
    mirrorKeyToServer('polls', updatedPoll);

    if (!isFirestoreQuotaExceeded) {
      try {
        await setDoc(doc(db, 'polls', 'current'), cleanForFirestore(updatedPoll));
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'polls/current');
      }
    }
  };

  // 10. Live Chat Room with Instant SSE Bridge (+ optional Firestore backup)
  const sendChatMessage = async (
    text: string, 
    imageUrl?: string, 
    targetRoom?: ChatRoomId,
    replyTo?: ChatReplyInfo,
    tags?: string[]
  ) => {
    if (!user) return;
    const roomToUse = targetRoom || activeChatRoom || 'general';

    const newMsg: ChatMessage = {
      id: 'msg-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7),
      roomId: roomToUse,
      senderId: user.uid,
      senderName: user.displayName || 'Pengguna',
      senderRole: user.role || 'member',
      senderAvatar: user.photoUrl || '',
      text: (text || '').trim(),
      imageUrl: imageUrl || '',
      timestamp: Date.now(),
      replyTo: replyTo ? {
        id: replyTo.id,
        senderName: replyTo.senderName,
        text: replyTo.text,
        imageUrl: replyTo.imageUrl || ''
      } : undefined,
      tags: tags && tags.length > 0 ? tags : undefined
    };

    // 1. Optimistic local update
    setChatMessages((prev) => {
      if (prev.some((m) => m.id === newMsg.id)) return prev;
      return [...prev, newMsg];
    });

    // 2. Real-time broadcast to all connected devices in <20ms via server SSE bridge
    try {
      fetch('/api/chat/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMsg)
      }).catch((e) => console.warn('SSE bridge broadcast notice:', e));
    } catch {}

    // 3. Optional backup write to Firestore if quota allows
    if (!isFirestoreQuotaExceeded) {
      const cleanDoc = cleanForFirestore(newMsg);
      try {
        await setDoc(doc(db, 'chat_messages', newMsg.id), cleanDoc);
      } catch (err) {
        console.warn('Firestore chat write notice (synced via SSE real-time bridge):', err);
        handleFirestoreError(err, OperationType.CREATE, `chat_messages/${newMsg.id}`);
      }
    }
  };

  const deleteChatMessage = async (messageId: string) => {
    const targetMsg = chatMessages.find((m) => m.id === messageId);
    const isOwner = user && targetMsg && targetMsg.senderId === user.uid;

    if (!isAdmin && !isOwner) {
      alert('Hanya Admin atau pengirim pesan yang berhak menghapus pesan chat.');
      return;
    }

    setChatMessages((prev) => prev.filter((m) => m.id !== messageId));

    try {
      fetch(`/api/chat/messages/${messageId}`, { method: 'DELETE' }).catch(() => {});
    } catch {}

    if (!isFirestoreQuotaExceeded) {
      try {
        await deleteDoc(doc(db, 'chat_messages', messageId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `chat_messages/${messageId}`);
      }
    }
  };

  const clearChatRoom = async (roomId: ChatRoomId) => {
    if (!isAdmin) {
      alert('Hanya Admin yang berhak membersihkan pesan chat room.');
      return;
    }
    const msgsToDelete = chatMessages.filter((m) => (m.roomId || 'general') === roomId);
    setChatMessages((prev) => prev.filter((m) => (m.roomId || 'general') !== roomId));

    try {
      fetch('/api/chat/clear', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomId })
      }).catch(() => {});
    } catch {}

    if (!isFirestoreQuotaExceeded) {
      for (const msg of msgsToDelete) {
        try {
          await deleteDoc(doc(db, 'chat_messages', msg.id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `chat_messages/${msg.id}`);
        }
      }
    }
  };

  // 11. Comprehensive User & Admin Profile Update (Photo, Email, Password, Name, Role, Team)
  const updateUserProfile = async (profileData: Partial<AppUser> & { uid: string }) => {
    const existing = allUsers.find((u) => u.uid === profileData.uid) || (user?.uid === profileData.uid ? user : null);
    if (!existing) {
      throw new Error('Akun pengguna tidak ditemukan.');
    }

    const mergedUser: AppUser = {
      ...existing,
      ...profileData
    };

    // Update in local state + server mirror for allUsers
    const nextUsers = normalizeUsersList(allUsers.map((u) => (u.uid === profileData.uid ? mergedUser : u)));
    setAllUsers(nextUsers);
    mirrorKeyToServer('users', nextUsers);

    // If current logged in user is being modified, update auth state immediately
    if (user && user.uid === profileData.uid) {
      setUser(mergedUser);
      try {
        localStorage.setItem('irgas_auth_user', JSON.stringify(mergedUser));
      } catch {
        // ignore
      }
    }

    // Build clean object for Firestore
    const cleanUser = cleanForFirestore(mergedUser);

    try {
      if (!isFirestoreQuotaExceeded) {
        await setDoc(doc(db, 'users', profileData.uid), cleanUser, { merge: true });
        await syncUserToRoleCollection(mergedUser, existing.role);
      }

      // If photoUrl or phone was updated, ALSO synchronize to matching Player and Management records!
      if (profileData.photoUrl || profileData.phone) {
        const matchedPlayer = players.find((p) => 
          p.id === profileData.uid || 
          p.name.trim().toLowerCase() === existing.displayName.trim().toLowerCase() ||
          (mergedUser.displayName && p.name.trim().toLowerCase() === mergedUser.displayName.trim().toLowerCase())
        );
        if (matchedPlayer) {
          const updatedPlayer = {
            ...matchedPlayer,
            ...(profileData.photoUrl ? { photoUrl: profileData.photoUrl } : {}),
            ...(profileData.phone ? { phone: profileData.phone } : {})
          };
          const nextPlayers = players.map((p) => (p.id === matchedPlayer.id ? updatedPlayer : p));
          setPlayers(nextPlayers);
          mirrorKeyToServer('players', nextPlayers);
          if (!isFirestoreQuotaExceeded) {
            await setDoc(doc(db, 'players', matchedPlayer.id), cleanForFirestore(updatedPlayer), { merge: true }).catch(() => {});
          }
        }

        const matchedMgt = management.find((m) => 
          m.id === profileData.uid || 
          m.name.trim().toLowerCase() === existing.displayName.trim().toLowerCase() ||
          (mergedUser.displayName && m.name.trim().toLowerCase() === mergedUser.displayName.trim().toLowerCase())
        );
        if (matchedMgt) {
          const updatedMgt = {
            ...matchedMgt,
            ...(profileData.photoUrl ? { photoUrl: profileData.photoUrl } : {}),
            ...(profileData.phone ? { phone: profileData.phone } : {})
          };
          const nextMgmt = management.map((m) => (m.id === matchedMgt.id ? updatedMgt : m));
          setManagement(nextMgmt);
          mirrorKeyToServer('management', nextMgmt);
          if (!isFirestoreQuotaExceeded) {
            await setDoc(doc(db, 'management', matchedMgt.id), cleanForFirestore(updatedMgt), { merge: true }).catch(() => {});
          }
        }
      }
    } catch (err) {
      console.error('Firestore updateUserProfile error:', err);
      handleFirestoreError(err, OperationType.UPDATE, `users/${profileData.uid}`);
    }
  };

  const updateUserFull = async (userData: AppUser) => {
    return updateUserProfile(userData);
  };

  const activeAttendance = attendance[0] || null;

  return (
    <AppContext.Provider
      value={{
        user,
        loadingAuth,
        isAdmin,
        isManagement,
        isPlayer,
        isMember,
        allUsers,
        loginWithCredentials,
        registerNewUser,
        approveUserRegistration,
        rejectUserRegistration,
        deleteUserAccount,
        deleteAllNonAdminAccounts,
        refreshUsersFromDb,
        cleanAllDefaultUnsplashPhotos,
        updateUserAccount,
        syncAllDataToFirebase,
        loginWithGoogle,
        logout,
        canEditModule,
        canViewModule,
        canDeleteModule,
        updateUserRoleAndPermissions,
        settings,
        matches,
        players,
        management,
        attendance,
        activeAttendance,
        poll,
        legends,
        news,
        finances,
        chatMessages,
        activeChatRoom,
        setActiveChatRoom,
        unreadChatCount,
        notifications,
        clearNotifications,
        presenceList,
        onlineUsers,
        onlineCount,
        updateCurrentTabPresence,
        activeInAppBanner,
        dismissInAppBanner,
        enableNotifications,
        notificationPermission,
        updateClubSettings,
        updateClubLogo,
        updateTrofeoChatPlayers,
        saveMatch,
        deleteMatch,
        savePlayer,
        deletePlayer,
        saveManagementMember,
        deleteManagementMember,
        saveFinanceRecord,
        deleteFinanceRecord,
        saveNews,
        deleteNews,
        saveLegend,
        deleteLegend,
        recordAttendance,
        createAttendanceSession,
        deleteAttendanceSession,
        voteInPoll,
        savePoll,
        sendChatMessage,
        deleteChatMessage,
        clearChatRoom,
        updateUserProfile,
        updateUserFull
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
