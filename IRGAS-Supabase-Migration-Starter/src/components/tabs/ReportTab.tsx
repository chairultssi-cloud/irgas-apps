import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  FileText, 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Plus, 
  Edit3, 
  Trash2, 
  Upload, 
  Eye, 
  Calendar, 
  DollarSign,
  Receipt,
  Download
} from 'lucide-react';
import { FinanceRecord } from '../../types';
import { processImageFile } from '../../utils/imageUpload';

export const ReportTab: React.FC = () => {
  const { finances, saveFinanceRecord, deleteFinanceRecord, isAdmin, isManagement, user } = useApp();

  const [filter, setFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [showModal, setShowModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState<FinanceRecord | null>(null);
  const [receiptUploading, setReceiptUploading] = useState(false);
  const [previewReceiptUrl, setPreviewReceiptUrl] = useState<string | null>(null);

  // Financial calculations
  const totalIncome = finances
    .filter((f) => f.type === 'income')
    .reduce((sum, f) => sum + f.amount, 0);

  const totalExpense = finances
    .filter((f) => f.type === 'expense')
    .reduce((sum, f) => sum + f.amount, 0);

  const currentBalance = totalIncome - totalExpense;

  const filteredFinances = finances.filter((f) => {
    if (filter === 'all') return true;
    return f.type === filter;
  });

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(val);
  };

  const handleOpenAdd = () => {
    setEditingRecord({
      id: 'fin-' + Date.now(),
      title: '',
      type: 'income',
      amount: 0,
      category: 'Iuran Kas Bulanan',
      date: new Date().toISOString().split('T')[0],
      recordedBy: user?.displayName || 'Bendahara IRGAS FC',
      notes: '',
      createdAt: new Date().toISOString()
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!editingRecord || !editingRecord.title || editingRecord.amount <= 0) {
      alert('Judul transaksi dan nominal uang harus valid.');
      return;
    }
    await saveFinanceRecord(editingRecord);
    setShowModal(false);
    setEditingRecord(null);
  };

  return (
    <div className="space-y-5 pb-24 text-slate-100 animate-in fade-in">
      {/* Header & Balance Dashboard */}
      <div className="bg-slate-900/80 border border-sky-500/20 p-4 rounded-2xl backdrop-blur-xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-['Teko'] text-2xl font-bold tracking-wide text-white uppercase leading-none flex items-center gap-2">
              <FileText className="w-5 h-5 text-sky-400" /> Laporan Keuangan IRGAS FC
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Transparansi uang kas, iuran, sponsor, dan pengeluaran operasional
            </p>
          </div>

          {isManagement && (
            <button
              onClick={handleOpenAdd}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 text-slate-950 text-xs font-black shadow-lg"
            >
              <Plus className="w-4 h-4" />
              <span>Catat Kas</span>
            </button>
          )}
        </div>

        {/* 3 Main Balance Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Saldo Kas Aktif */}
          <div className="p-4 rounded-2xl bg-gradient-to-b from-[#07173b] to-[#040f28] border border-sky-400/40 shadow-xl flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-sky-300 uppercase tracking-wider">Saldo Kas Utama</span>
              <span className="p-1.5 rounded-lg bg-sky-500/20 text-sky-400">
                <Wallet className="w-4 h-4" />
              </span>
            </div>
            <div className="mt-2">
              <span className={`font-['Teko'] text-3xl sm:text-4xl font-black tracking-wide leading-none ${
                currentBalance >= 0 ? 'text-amber-400' : 'text-rose-400'
              }`}>
                {formatRupiah(currentBalance)}
              </span>
              <span className="text-[10px] text-slate-400 block mt-1">Saldo Bersih Saat Ini</span>
            </div>
          </div>

          {/* Total Pemasukan */}
          <div className="p-4 rounded-2xl bg-gradient-to-b from-[#052b1b] to-[#031c11] border border-emerald-500/40 shadow-xl flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider">Total Pemasukan</span>
              <span className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400">
                <TrendingUp className="w-4 h-4" />
              </span>
            </div>
            <div className="mt-2">
              <span className="font-['Teko'] text-3xl sm:text-4xl font-black text-emerald-300 tracking-wide leading-none">
                +{formatRupiah(totalIncome)}
              </span>
              <span className="text-[10px] text-emerald-400/70 block mt-1">Iuran, Sponsor, Donasi</span>
            </div>
          </div>

          {/* Total Pengeluaran */}
          <div className="p-4 rounded-2xl bg-gradient-to-b from-[#311116] to-[#200b0e] border border-rose-500/40 shadow-xl flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-rose-300 uppercase tracking-wider">Total Pengeluaran</span>
              <span className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400">
                <TrendingDown className="w-4 h-4" />
              </span>
            </div>
            <div className="mt-2">
              <span className="font-['Teko'] text-3xl sm:text-4xl font-black text-rose-300 tracking-wide leading-none">
                -{formatRupiah(totalExpense)}
              </span>
              <span className="text-[10px] text-rose-400/70 block mt-1">Sewa Lapangan, Wasit, Medis</span>
            </div>
          </div>
        </div>

        {/* Filter Tab */}
        <div className="flex bg-slate-950/80 border border-slate-800 rounded-xl p-1 text-xs mt-4">
          <button
            onClick={() => setFilter('all')}
            className={`flex-1 py-1.5 rounded-lg font-bold transition-all ${
              filter === 'all' ? 'bg-sky-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Semua ({finances.length})
          </button>
          <button
            onClick={() => setFilter('income')}
            className={`flex-1 py-1.5 rounded-lg font-bold transition-all ${
              filter === 'income' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Pemasukan (Uang Masuk)
          </button>
          <button
            onClick={() => setFilter('expense')}
            className={`flex-1 py-1.5 rounded-lg font-bold transition-all ${
              filter === 'expense' ? 'bg-rose-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Pengeluaran (Uang Keluar)
          </button>
        </div>
      </div>

      {/* Transactions List */}
      <div className="space-y-3">
        {filteredFinances.length === 0 ? (
          <div className="p-8 text-center bg-slate-900/60 border border-slate-800 rounded-2xl text-slate-400 text-xs">
            Belum ada catatan transaksi pada kategori ini.
          </div>
        ) : (
          filteredFinances.map((rec) => (
            <div
              key={rec.id}
              className="bg-slate-900/90 border border-slate-800 hover:border-sky-500/40 rounded-2xl p-4 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all group"
            >
              {/* Left Details */}
              <div className="flex items-start gap-3">
                <div className={`p-2.5 rounded-xl shrink-0 mt-0.5 ${
                  rec.type === 'income'
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                    : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                }`}>
                  {rec.type === 'income' ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] px-2 py-0.5 rounded font-extrabold uppercase bg-slate-950 border border-slate-800 text-sky-300">
                      {rec.category}
                    </span>
                    <span className="text-[11px] text-slate-400 flex items-center gap-1 font-medium">
                      <Calendar className="w-3 h-3" /> {rec.date}
                    </span>
                  </div>

                  <h4 className="font-bold text-sm text-white mt-1 group-hover:text-amber-300 transition-colors">
                    {rec.title}
                  </h4>

                  {rec.notes && <p className="text-xs text-slate-400 mt-0.5">{rec.notes}</p>}

                  <div className="text-[10px] text-slate-500 mt-1">Dicatat oleh: {rec.recordedBy}</div>
                </div>
              </div>

              {/* Right Amount & Receipt/Actions */}
              <div className="flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-800/80">
                <span className={`font-['Teko'] text-2xl sm:text-3xl font-black tracking-wide leading-none ${
                  rec.type === 'income' ? 'text-emerald-400' : 'text-rose-400'
                }`}>
                  {rec.type === 'income' ? '+' : '-'}{formatRupiah(rec.amount)}
                </span>

                <div className="flex items-center gap-2 mt-1.5">
                  {rec.receiptUrl && (
                    <button
                      onClick={() => setPreviewReceiptUrl(rec.receiptUrl || null)}
                      className="px-2 py-1 rounded-lg bg-sky-950/80 border border-sky-500/30 text-sky-300 hover:text-white text-[11px] font-bold flex items-center gap-1"
                    >
                      <Receipt className="w-3.5 h-3.5" />
                      <span>Nota/Struk</span>
                    </button>
                  )}

                  {isManagement && (
                    <button
                      onClick={() => {
                        setEditingRecord(rec);
                        setShowModal(true);
                      }}
                      className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-amber-400 text-xs"
                      title="Edit Transaksi"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {isAdmin && (
                    <button
                      onClick={() => {
                        if (confirm(`Hapus catatan transaksi "${rec.title}"?`)) deleteFinanceRecord(rec.id);
                      }}
                      className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-rose-400 text-xs"
                      title="Hapus Transaksi (Admin)"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* MODAL: ADD / EDIT FINANCE RECORD */}
      {showModal && editingRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="w-full max-w-md bg-slate-900 border border-emerald-500/40 rounded-2xl p-5 shadow-2xl text-white space-y-3 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-['Teko'] text-xl font-bold text-amber-400 uppercase">
                Catat Transaksi Keuangan IRGAS FC
              </h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <div className="flex bg-slate-950 border border-slate-800 rounded-xl p-1 text-xs">
              <button
                type="button"
                onClick={() => setEditingRecord({ ...editingRecord, type: 'income' })}
                className={`flex-1 py-1.5 rounded-lg font-bold ${
                  editingRecord.type === 'income' ? 'bg-emerald-600 text-white' : 'text-slate-400'
                }`}
              >
                Pemasukan (Uang Masuk)
              </button>
              <button
                type="button"
                onClick={() => setEditingRecord({ ...editingRecord, type: 'expense' })}
                className={`flex-1 py-1.5 rounded-lg font-bold ${
                  editingRecord.type === 'expense' ? 'bg-rose-600 text-white' : 'text-slate-400'
                }`}
              >
                Pengeluaran (Uang Keluar)
              </button>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Keterangan Transaksi:</label>
              <input
                type="text"
                value={editingRecord.title}
                onChange={(e) => setEditingRecord({ ...editingRecord, title: e.target.value })}
                placeholder="Contoh: Iuran Kas Bulanan Pemain / Sewa Lapangan"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Nominal (Rupiah):</label>
                <input
                  type="number"
                  value={editingRecord.amount || ''}
                  onChange={(e) => setEditingRecord({ ...editingRecord, amount: Number(e.target.value) })}
                  placeholder="150000"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Kategori:</label>
                <select
                  value={editingRecord.category}
                  onChange={(e) => setEditingRecord({ ...editingRecord, category: e.target.value })}
                  className="w-full px-2 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
                >
                  <option value="Iuran Kas Bulanan">Iuran Kas Bulanan</option>
                  <option value="Sponsor Tim">Sponsor Tim</option>
                  <option value="Hadiah Turnamen">Hadiah Turnamen</option>
                  <option value="Donasi Warga">Donasi Warga</option>
                  <option value="Sewa Lapangan">Sewa Lapangan</option>
                  <option value="Wasit & Perangkat">Wasit & Perangkat</option>
                  <option value="Konsumsi & Medis">Konsumsi & Medis</option>
                  <option value="Jersey & Perlengkapan">Jersey & Perlengkapan</option>
                  <option value="Transportasi Tim">Transportasi Tim</option>
                  <option value="Lain-lain">Lain-lain</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Tanggal Transaksi:</label>
                <input
                  type="date"
                  value={editingRecord.date}
                  onChange={(e) => setEditingRecord({ ...editingRecord, date: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Dicatat Oleh:</label>
                <input
                  type="text"
                  value={editingRecord.recordedBy}
                  onChange={(e) => setEditingRecord({ ...editingRecord, recordedBy: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Catatan Tambahan:</label>
              <textarea
                rows={2}
                value={editingRecord.notes || ''}
                onChange={(e) => setEditingRecord({ ...editingRecord, notes: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white"
              />
            </div>

            {/* Upload Struk / Nota Foto from HP / PC */}
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Upload Bukti Nota / Transfer:</label>
              {editingRecord.receiptUrl && (
                <div className="w-24 h-24 rounded-lg overflow-hidden bg-slate-950 border border-slate-800 mb-2">
                  <img src={editingRecord.receiptUrl} alt="receipt" className="w-full h-full object-cover" />
                </div>
              )}
              <label className="w-full py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-sky-300 rounded-lg text-xs font-bold flex items-center justify-center gap-2 cursor-pointer border border-sky-500/30">
                <Upload className="w-4 h-4" />
                <span>{receiptUploading ? 'Memproses gambar...' : 'Pilih Foto Struk dari HP / Komputer'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    setReceiptUploading(true);
                    try {
                      const dataUrl = await processImageFile(f, 1400, 1400, 0.92);
                      setEditingRecord({ ...editingRecord, receiptUrl: dataUrl });
                    } finally {
                      setReceiptUploading(false);
                    }
                  }}
                />
              </label>
            </div>

            <button
              onClick={handleSave}
              className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg text-xs"
            >
              Simpan ke Database Firebase
            </button>
          </div>
        </div>
      )}

      {/* RECEIPT PREVIEW LIGHTBOX */}
      {previewReceiptUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md"
          onClick={() => setPreviewReceiptUrl(null)}
        >
          <div className="relative max-w-sm max-h-[85vh] bg-slate-900 border border-slate-700 rounded-2xl overflow-hidden p-2">
            <button
              onClick={() => setPreviewReceiptUrl(null)}
              className="absolute top-3 right-3 p-1.5 rounded-full bg-slate-950/80 text-white z-10"
            >
              ✕
            </button>
            <img src={previewReceiptUrl} alt="Bukti Struk" className="w-full h-full object-contain rounded-xl" />
          </div>
        </div>
      )}
    </div>
  );
};
