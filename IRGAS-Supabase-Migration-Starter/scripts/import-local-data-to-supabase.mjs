import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { createClient } from '@supabase/supabase-js';

const root = process.cwd();
const url = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  console.error('Isi SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di environment server lokal.');
  process.exit(1);
}
if (serviceKey.startsWith('sb_publishable_') || serviceKey.startsWith('eyJ')) {
  // JWT service-role keys can start with eyJ, so only block publishable keys explicitly.
  if (serviceKey.startsWith('sb_publishable_')) {
    console.error('Key yang diberikan adalah publishable key. Import membutuhkan service_role/secret key hanya di mesin lokal.');
    process.exit(1);
  }
}
const supabase = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));

// Remove legacy password fields at every nesting level. Firebase passwords
// found in old profile documents must never be copied to the new database.
function stripSecrets(value) {
  if (Array.isArray(value)) return value.map(stripSecrets);
  if (!value || typeof value !== 'object') return value;
  const out = {};
  for (const [key, child] of Object.entries(value)) {
    if (/^(password|passwd|passwordHash|password_hash)$/i.test(key)) continue;
    out[key] = stripSecrets(child);
  }
  return out;
}

const appData = readJson('data/app_data.json');
const rows = [];
const push = (collection, documentId, data) => {
  if (!documentId || data === undefined || data === null) return;
  rows.push({ collection, document_id: String(documentId), data: stripSecrets(data) });
};

for (const [collection, value] of Object.entries(appData)) {
  if (collection === '_meta') continue;
  if (Array.isArray(value)) {
    for (const item of value) push(collection, item?.id ?? item?.uid, item);
  } else if (value && typeof value === 'object') {
    const id = collection === 'settings' ? 'general' : collection === 'polls' ? (value.id || 'current') : (value.id || value.uid || 'current');
    push(collection, id, value);
  }
}

const chatPath = path.join(root, 'data/chat_messages.json');
if (fs.existsSync(chatPath)) {
  const messages = readJson('data/chat_messages.json');
  if (Array.isArray(messages)) for (const msg of messages) push('chat_messages', msg?.id, msg);
}

console.log(`Siap mengimpor ${rows.length} dokumen lokal ke ${url}`);
console.log('Catatan: ini hanya mengimpor snapshot lokal di folder data/, bukan seluruh data live Firebase.');
console.log('Password pada dokumen user dihapus; akun Auth harus dimigrasikan terpisah.');

for (let i = 0; i < rows.length; i += 100) {
  const batch = rows.slice(i, i + 100);
  const { error } = await supabase.from('irgas_documents').upsert(batch, { onConflict: 'collection,document_id' });
  if (error) {
    console.error(`Gagal pada batch ${Math.floor(i / 100) + 1}:`, error.message);
    process.exit(1);
  }
  console.log(`Berhasil: ${Math.min(i + batch.length, rows.length)}/${rows.length}`);
}
console.log('Impor snapshot lokal selesai. Verifikasi isi tabel sebelum mengubah aplikasi live.');
