import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const distPath = path.join(__dirname, 'dist');
const dataDir = path.join(__dirname, 'data');
const chatFilePath = path.join(dataDir, 'chat_messages.json');

// Ensure data directory exists
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// In-memory message store with local persistence
interface ChatMessageData {
  id: string;
  roomId?: string;
  senderId: string;
  senderName: string;
  senderRole?: string;
  senderAvatar?: string;
  text?: string;
  imageUrl?: string;
  timestamp: number;
  replyTo?: {
    id: string;
    senderName: string;
    text: string;
    imageUrl?: string;
  };
  tags?: string[];
}

let inMemoryMessages: ChatMessageData[] = [];

// Load existing messages from disk if available
try {
  if (fs.existsSync(chatFilePath)) {
    const raw = fs.readFileSync(chatFilePath, 'utf-8');
    inMemoryMessages = JSON.parse(raw);
  }
} catch (e) {
  console.warn('Failed to load local chat messages:', e);
}

// In-memory app data store with local persistence
const appDataFilePath = path.join(dataDir, 'app_data.json');
let inMemoryAppData: Record<string, any> = { _meta: {} };

try {
  if (fs.existsSync(appDataFilePath)) {
    const parsed = JSON.parse(fs.readFileSync(appDataFilePath, 'utf-8'));
    if (parsed && typeof parsed === 'object') {
      inMemoryAppData = {
        ...parsed,
        _meta: parsed._meta && typeof parsed._meta === 'object' ? parsed._meta : {}
      };
    }
  }
} catch (e) {
  console.warn('Failed to load local app data:', e);
}

const ALLOWED_APP_DATA_KEYS = new Set([
  'settings',
  'matches',
  'players',
  'management',
  'attendance',
  'polls',
  'legends',
  'news',
  'finances',
  'users'
]);

function hasLiveAppData(payload: unknown): boolean {
  if (payload === null || payload === undefined) return false;
  if (Array.isArray(payload)) return payload.length > 0;
  if (typeof payload === 'object') return Object.keys(payload).length > 0;
  return true;
}

function saveAppDataToDisk() {
  try {
    fs.writeFileSync(appDataFilePath, JSON.stringify(inMemoryAppData, null, 2), 'utf-8');
  } catch (e) {
    console.warn('Failed to write app data to disk:', e);
  }
}

// In-memory Real-Time Presence store (eliminates Firestore presence quota burn across 40+ users)
interface ServerPresenceRecord {
  uid: string;
  email?: string;
  displayName: string;
  role: string;
  team?: string;
  photoUrl?: string;
  managementPosition?: string;
  jerseyNumber?: number;
  position?: string;
  lastSeen: number;
  isOnline: boolean;
  currentTab?: string;
  device?: string;
}

const PRESENCE_TTL_MS = 30 * 60 * 1000;
const presenceStore = new Map<string, ServerPresenceRecord>();

function getActivePresenceList(): ServerPresenceRecord[] {
  const cutoff = Date.now() - PRESENCE_TTL_MS;
  for (const [uid, rec] of presenceStore.entries()) {
    if ((rec.lastSeen || 0) < cutoff) {
      presenceStore.delete(uid);
    }
  }
  return Array.from(presenceStore.values()).sort((a, b) => (b.lastSeen || 0) - (a.lastSeen || 0));
}

// Save messages to disk helper
function saveMessagesToDisk() {
  try {
    fs.writeFileSync(chatFilePath, JSON.stringify(inMemoryMessages.slice(-200), null, 2), 'utf-8');
  } catch (e) {
    console.warn('Failed to write chat messages to disk:', e);
  }
}

// Active Server-Sent Events (SSE) connections for zero-latency multi-device sync
const sseClients = new Set<Response>();

function broadcastSSE(event: string, data: any) {
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const client of sseClients) {
    try {
      client.write(payload);
    } catch {
      sseClients.delete(client);
    }
  }
}

// Body parsing with generous limit for chat images
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// CORS & PWA headers
app.use((req, res, next) => {
  const rawOrigin = req.headers.origin || (req.headers.referer ? new URL(req.headers.referer).origin : '');
  if (rawOrigin && rawOrigin !== 'null') {
    res.setHeader('Access-Control-Allow-Origin', rawOrigin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  } else {
    res.setHeader('Access-Control-Allow-Origin', '*');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');

  if (req.method === 'OPTIONS') {
    res.sendStatus(204);
    return;
  }

  if (req.path === '/manifest.json') {
    res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  } else if (req.path === '/sw.js') {
    res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
    res.setHeader('Service-Worker-Allowed', '/');
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  }
  next();
});

// SSE Stream for Instant Real-Time Cross-Device Chat & Club Data Synchronization
app.get('/api/chat/events', (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no'); // Disable proxy buffering
  res.flushHeaders?.();

  sseClients.add(res);

  // Send initial ping and connected notice
  res.write(`event: connected\ndata: ${JSON.stringify({ status: 'ok', connectedClients: sseClients.size })}\n\n`);

  // Keep-alive heartbeat every 20 seconds
  const heartbeat = setInterval(() => {
    try {
      res.write(': keepalive\n\n');
    } catch {
      clearInterval(heartbeat);
      sseClients.delete(res);
    }
  }, 20000);

  req.on('close', () => {
    clearInterval(heartbeat);
    sseClients.delete(res);
  });
});

// GET recent chat messages
app.get('/api/chat/messages', (_req: Request, res: Response) => {
  res.json({
    success: true,
    messages: inMemoryMessages.slice(-100)
  });
});

// POST new chat message - broadcasts immediately to all connected devices in <20ms
app.post('/api/chat/messages', (req: Request, res: Response) => {
  const msg: ChatMessageData = req.body;
  if (!msg || !msg.id || !msg.senderId) {
    res.status(400).json({ error: 'Data pesan tidak lengkap' });
    return;
  }

  const existingIdx = inMemoryMessages.findIndex((m) => m.id === msg.id);
  if (existingIdx >= 0) {
    inMemoryMessages[existingIdx] = msg;
  } else {
    inMemoryMessages.push(msg);
  }

  // Cap history at 300 messages
  if (inMemoryMessages.length > 300) {
    inMemoryMessages = inMemoryMessages.slice(-300);
  }

  saveMessagesToDisk();

  // Instant real-time broadcast across all devices
  broadcastSSE('new_message', msg);

  res.status(200).json({ success: true, message: msg });
});

// DELETE chat message
app.delete('/api/chat/messages/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  inMemoryMessages = inMemoryMessages.filter((m) => m.id !== id);
  saveMessagesToDisk();
  broadcastSSE('delete_message', { id });
  res.json({ success: true });
});

// POST clear chat room
app.post('/api/chat/clear', (req: Request, res: Response) => {
  const { roomId } = req.body;
  if (roomId) {
    inMemoryMessages = inMemoryMessages.filter((m) => (m.roomId || 'general') !== roomId);
    saveMessagesToDisk();
    broadcastSSE('clear_room', { roomId });
  }
  res.json({ success: true });
});

// GET online presence list (Zero Firestore quota)
app.get('/api/presence', (_req: Request, res: Response) => {
  res.json({
    success: true,
    presence: getActivePresenceList()
  });
});

// POST upsert user presence & broadcast to active clients
app.post('/api/presence', (req: Request, res: Response) => {
  const body = req.body as Partial<ServerPresenceRecord>;
  if (!body || !body.uid || typeof body.uid !== 'string') {
    res.status(400).json({ error: 'uid wajib diisi' });
    return;
  }
  const existing = presenceStore.get(body.uid);
  const record: ServerPresenceRecord = {
    uid: body.uid,
    email: body.email ?? existing?.email ?? '',
    displayName: body.displayName ?? existing?.displayName ?? 'Anggota IRGAS FC',
    role: body.role ?? existing?.role ?? 'member',
    team: body.team ?? existing?.team,
    photoUrl: body.photoUrl ?? existing?.photoUrl ?? '',
    managementPosition: body.managementPosition ?? existing?.managementPosition,
    jerseyNumber: body.jerseyNumber ?? existing?.jerseyNumber,
    position: body.position ?? existing?.position,
    lastSeen: Date.now(),
    isOnline: body.isOnline !== false,
    currentTab: body.currentTab ?? existing?.currentTab ?? 'home',
    device: body.device ?? existing?.device ?? 'desktop'
  };
  presenceStore.set(body.uid, record);
  const active = getActivePresenceList();
  broadcastSSE('presence_update', active);
  res.json({ success: true, presence: active });
});

// GET all app data
app.get('/api/app-data', (_req: Request, res: Response) => {
  res.json({
    success: true,
    data: inMemoryAppData
  });
});

// POST update specific collection or key (e.g. matches, players, settings, finances, users, etc.)
app.post('/api/app-data/:key', (req: Request, res: Response) => {
  const { key } = req.params;
  if (!ALLOWED_APP_DATA_KEYS.has(key)) {
    res.status(400).json({ error: 'Key data tidak valid' });
    return;
  }
  const payload = req.body;
  if (!inMemoryAppData._meta || typeof inMemoryAppData._meta !== 'object') {
    inMemoryAppData._meta = {};
  }
  if (hasLiveAppData(payload)) {
    const updatedAt = Date.now();
    inMemoryAppData[key] = payload;
    inMemoryAppData._meta[key] = updatedAt;
    saveAppDataToDisk();
    broadcastSSE('app_data_update', { key, data: payload, updatedAt });
    res.json({ success: true, key, updatedAt });
    return;
  }
  res.json({ success: true, key, updatedAt: inMemoryAppData._meta[key] || null });
});

// POST sync whole data
app.post('/api/app-data', (req: Request, res: Response) => {
  const payload = req.body;
  if (payload && typeof payload === 'object') {
    if (!inMemoryAppData._meta || typeof inMemoryAppData._meta !== 'object') {
      inMemoryAppData._meta = {};
    }
    const now = Date.now();
    let changed = false;
    for (const key of ALLOWED_APP_DATA_KEYS) {
      if (key in payload && hasLiveAppData(payload[key])) {
        inMemoryAppData[key] = payload[key];
        inMemoryAppData._meta[key] = now;
        changed = true;
      }
    }
    if (changed) {
      saveAppDataToDisk();
      broadcastSSE('app_data_sync', inMemoryAppData);
    }
  }
  res.json({ success: true });
});

// Boot dev server with Vite middlewares or static files in production
async function startServer() {
  const hasDist = fs.existsSync(path.join(distPath, 'index.html'));
  if (process.env.NODE_ENV === 'production' || hasDist) {
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`IRGAS FC Real-Time Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
