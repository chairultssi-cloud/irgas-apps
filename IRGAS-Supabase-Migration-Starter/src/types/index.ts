export type UserRole = 'admin' | 'management' | 'player' | 'member';

export type UserStatus = 'approved' | 'pending' | 'rejected';

export type ChatRoomId = 'general' | 'irgas_a' | 'irgas_b' | 'management' | 'trofeo';

export interface UserPermissions {
  matches?: { canView: boolean; canEdit: boolean; canDelete?: boolean };
  players?: { canView: boolean; canEdit: boolean; canDelete?: boolean };
  attendance?: { canView: boolean; canEdit: boolean; canDelete?: boolean };
  finances?: { canView: boolean; canEdit: boolean; canDelete?: boolean };
  news?: { canView: boolean; canEdit: boolean; canDelete?: boolean };
  legends?: { canView: boolean; canEdit: boolean; canDelete?: boolean };
  polls?: { canView: boolean; canEdit: boolean; canDelete?: boolean };
  chat?: { canView: boolean; canEdit?: boolean; canSend?: boolean; canDelete?: boolean };
}

export interface AppUser {
  uid: string;
  email: string;
  password?: string; // Visible in Firebase Firestore & Admin panel for account management
  displayName: string;
  role: UserRole;
  status: UserStatus; // 'approved' | 'pending' | 'rejected'
  team?: 'irgas_a' | 'irgas_b' | 'irgas_legend' | 'management' | 'member';
  photoUrl?: string;
  jerseyNumber?: number;
  position?: string;
  managementPosition?: string;
  phone?: string;
  requestedRole?: string;
  notes?: string;
  permissions?: UserPermissions;
  createdAt?: string;
  approvedAt?: string;
  approvedBy?: string;
}

export interface BannerSlide {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  tag?: string;
  order?: number;
  objectPosition?: string;
  objectFit?: 'cover' | 'contain';
}

export interface RolePermissionConfig {
  matches: { canView: boolean; canEdit: boolean; canDelete: boolean };
  players: { canView: boolean; canEdit: boolean; canDelete: boolean };
  attendance: { canView: boolean; canEdit: boolean; canDelete: boolean };
  finances: { canView: boolean; canEdit: boolean; canDelete: boolean };
  news: { canView: boolean; canEdit: boolean; canDelete: boolean };
  legends: { canView: boolean; canEdit: boolean; canDelete: boolean };
  polls: { canView: boolean; canEdit: boolean; canDelete: boolean };
  bannerSettings: { canEdit: boolean };
  chatUmum: { canView: boolean; canSend: boolean };
  chatIrgasA: { canView: boolean; canSend: boolean };
  chatIrgasB: { canView: boolean; canSend: boolean };
  chatTrofeo?: { canView: boolean; canSend: boolean };
  chatManagement: { canView: boolean; canSend: boolean };
  chatModeration: { canDelete: boolean };
}

export type RolePermissionsMap = Record<UserRole, RolePermissionConfig>;

export interface ClubSettings {
  logoUrl: string;
  clubName: string;
  subTitle: string;
  foundedYear: number;
  homeBase: string;
  banners: BannerSlide[];
  totalPlayed: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  legendSectionBadge?: string;
  legendSectionTitle?: string;
  legendSectionSubtitle?: string;
  rolePermissions?: RolePermissionsMap;
  trofeoChatPlayerIds?: string[]; // IDs of players assigned by management to Trofeo chat
  customTexts?: Record<string, string>;
}

export interface SubMatch {
  id: string;
  title: string;
  homeTeam: string;
  awayTeam: string;
  homeLogo?: string;
  awayLogo?: string;
  scoreHome?: number | null;
  scoreAway?: number | null;
  status: 'upcoming' | 'ongoing' | 'finished';
  time: string;
  scorers?: string[];
  lineup?: { number: number; name: string; position: string }[];
  yellowCards?: string[];
  redCards?: string[];
  matchNotes?: string;
}

export interface MatchEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  mapUrl?: string;
  status: 'upcoming' | 'finished';
  matches: SubMatch[];
  highlightSummary?: string;
  highlightMedia?: string;
  highlightVideoUrl?: string;
  manOfTheMatch?: string;
  createdAt: string;
}

export type AttendanceStatus = 'hadir' | 'izin' | 'sakit' | 'alpa';

export interface AttendanceItem {
  playerId: string;
  playerName: string;
  jerseyNumber?: number;
  team?: string;
  status: AttendanceStatus;
  timestamp?: number;
  note?: string;
}

export interface AttendanceSession {
  id: string;
  matchId?: string;
  title: string;
  type: 'latihan' | 'pertandingan' | 'lainnya';
  date: string;
  location: string;
  records: Record<string, {
    status: AttendanceStatus;
    timestamp: number;
    note?: string;
  }>;
  closed: boolean;
  createdAt: string;
}

export interface PollOption {
  id: string;
  name: string;
  jerseyNumber: number;
  team: 'irgas_a' | 'irgas_b' | 'irgas_legend';
  photoUrl: string;
  votesCount: number;
  votedUserIds?: string[];
}

export interface PlayerPoll {
  id: string;
  title: string;
  matchId?: string;
  options: PollOption[];
  status: 'active' | 'closed';
  createdAt: string;
}

export interface Legend {
  id: string;
  name: string;
  era: string;
  position: string;
  achievements: string;
  bio: string;
  photoUrl: string;
  objectPosition?: string;
  objectFit?: 'cover' | 'contain';
}

export interface NewsArticle {
  id: string;
  title: string;
  date: string;
  author: string;
  category: string;
  content: string;
  imageUrl: string;
}

export interface ManagementMember {
  id: string;
  order: number;
  position: string;
  name: string;
  phone: string;
  photoUrl: string;
  notes: string;
}

export interface PlayerProfile {
  id: string;
  name: string;
  jerseyNumber: number;
  position: 'GK' | 'DF' | 'MF' | 'FW';
  team: 'irgas_a' | 'irgas_b' | 'irgas_legend';
  phone?: string;
  photoUrl: string;
  bio?: string;
  appearances: number;
  goals: number;
  assists: number;
  cleanSheets?: number;
  yellowCards?: number;
  redCards?: number;
  isCaptain?: boolean;
}

export interface FinanceRecord {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  title: string;
  description?: string;
  notes?: string;
  date: string;
  receiptUrl?: string;
  recordedBy: string;
  createdBy?: string;
  createdAt: string;
}

export interface ChatReplyInfo {
  id: string;
  senderName: string;
  text: string;
  imageUrl?: string;
}

export interface ChatMessage {
  id: string;
  roomId?: ChatRoomId;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  senderAvatar?: string;
  text: string;
  imageUrl?: string;
  timestamp: number;
  replyTo?: ChatReplyInfo;
  tags?: string[];
}

export interface UserPresence {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  team?: string;
  photoUrl?: string;
  jerseyNumber?: number;
  position?: string;
  managementPosition?: string;
  lastSeen: number; // Unix timestamp in ms
  isOnline: boolean;
  currentTab?: string;
  device?: 'android' | 'ios' | 'desktop';
}
