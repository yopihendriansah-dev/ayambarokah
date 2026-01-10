import React, { useState, useMemo, useEffect } from 'react';
import { collection, getDocs, setDoc, doc, deleteDoc, query, orderBy } from 'firebase/firestore';
import { db } from './firebase';
import { 
  Egg, 
  Coins, 
  Activity, 
  TrendingUp, 
  PlusCircle, 
  Calendar, 
  AlertCircle, 
  Feather,
  Trash2,
  Save,
  X,
  Home,
  Grid,
  Filter,
  Users,
  Zap,
  Wallet,
  ShoppingBag,
  Scale, 
  UserCheck,
  BarChart3,
  Download,
  ArrowRight, 
  RotateCcw,
  Calculator,
  LogOut,
  CheckCircle,
  AlertTriangle,
  Building2,
  Globe,
  CreditCard,
  Banknote,
  Clock,
  Landmark
} from 'lucide-react';

// --- Konstanta Akun Keuangan ---
const ACCOUNTS = ['Kas Tunai', 'Bank BCA', 'Bank BRI', 'Bank Mandiri'];

// --- Komponen UI Tambahan ---

const Notification = ({ message, type, onClose }) => {
  if (!message) return null;
  const bgColor = type === 'error' ? 'bg-red-600' : 'bg-green-600';
  
  return (
    <div className={`fixed top-4 right-4 ${bgColor} text-white px-6 py-3 rounded-lg shadow-lg z-[120] flex items-center gap-3 animate-fade-in-down`}>
      {type === 'error' ? <AlertTriangle size={20} /> : <CheckCircle size={20} />}
      <span className="font-medium">{message}</span>
      <button onClick={onClose} className="ml-2 hover:bg-white/20 p-1 rounded-full">
        <X size={16} />
      </button>
    </div>
  );
};

const ConfirmModal = ({ isOpen, message, onConfirm, onCancel }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[130] p-4 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl max-w-sm w-full p-6 animate-scale-in">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mb-4">
            <AlertTriangle size={24} />
          </div>
          <h3 className="text-lg font-bold text-gray-800">Konfirmasi</h3>
          <p className="text-gray-500 mt-2 text-sm">{message}</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={onCancel}
            className="flex-1 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg transition-colors"
          >
            Batal
          </button>
          <button 
            onClick={onConfirm}
            className="flex-1 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg transition-colors"
          >
            Ya, Lanjutkan
          </button>
        </div>
      </div>
    </div>
  );
};

// Modal Pelunasan Konsinyasi
const PayConsignmentModal = ({ isOpen, record, onClose, onPay }) => {
  const [targetAccount, setTargetAccount] = useState('Bank BCA');
  
  if (!isOpen || !record) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onPay(record.id, targetAccount);
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[110] p-4 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 animate-scale-in">
        <div className="flex justify-between items-center mb-4 border-b pb-3">
           <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2"><Coins className="text-green-600"/> Terima Pelunasan</h3>
           <button onClick={onClose}><X size={20} className="text-gray-400"/></button>
        </div>
        
        <div className="bg-amber-50 p-3 rounded-lg mb-4 text-sm text-amber-800 border border-amber-100">
           <p><strong>Pembeli:</strong> {record.buyerName}</p>
           <p><strong>Total Tagihan:</strong> {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(record.eggSales)}</p>
           <p><strong>Tanggal Transaksi:</strong> {record.date}</p>
        </div>

        <form onSubmit={handleSubmit}>
           <label className="block text-sm font-bold text-slate-700 mb-2">Uang Masuk ke Akun Mana?</label>
           <select 
              value={targetAccount} 
              onChange={(e) => setTargetAccount(e.target.value)}
              className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none mb-6 bg-white"
           >
              {ACCOUNTS.map(acc => <option key={acc} value={acc}>{acc}</option>)}
           </select>
           
           <div className="flex gap-3">
             <button type="button" onClick={onClose} className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-lg">Batal</button>
             <button type="submit" className="flex-1 py-2.5 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg shadow-md">Simpan Pelunasan</button>
           </div>
        </form>
      </div>
    </div>
  );
};

// --- Komponen Utama ---

const StatCard = ({ title, value, subtext, icon: Icon, color, highlight = false }) => (
  <div className={`p-6 rounded-xl shadow-sm border flex items-start justify-between hover:shadow-md transition-shadow ${highlight ? 'bg-gradient-to-br from-amber-600 to-amber-700 text-white border-transparent' : 'bg-white border-slate-100'}`}>
    <div>
      <p className={`text-sm font-medium mb-1 ${highlight ? 'text-amber-100' : 'text-slate-500'}`}>{title}</p>
      <h3 className={`text-2xl font-bold ${highlight ? 'text-white' : 'text-slate-800'}`}>{value}</h3>
      {subtext && <p className={`text-xs mt-1 ${highlight ? 'text-amber-200' : color}`}>{subtext}</p>}
    </div>
    <div className={`p-3 rounded-lg ${highlight ? 'bg-white/20' : color.replace('text-', 'bg-').replace('600', '100').replace('500', '100')}`}>
      <Icon size={24} className={highlight ? 'text-white' : color} />
    </div>
  </div>
);

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showModal, setShowModal] = useState(false);
  const [inputMode, setInputMode] = useState('production'); 
  const [showCoopModal, setShowCoopModal] = useState(false);
  
  // State Consignment Payment
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [selectedConsignment, setSelectedConsignment] = useState(null);

  const [notification, setNotification] = useState({ message: null, type: 'success' });
  const [confirmConfig, setConfirmConfig] = useState({ isOpen: false, message: '', onConfirm: null });

  const showNotification = (msg, type = 'success') => {
    setNotification({ message: msg, type });
    setTimeout(() => setNotification({ message: null, type: 'success' }), 3000);
  };

  const triggerConfirm = (message, action) => {
    setConfirmConfig({
      isOpen: true,
      message,
      onConfirm: async () => {
        try {
          await action();
        } finally {
          setConfirmConfig({ isOpen: false, message: '', onConfirm: null });
        }
      }
    });
  };

  // State Data
  const [coops, setCoops] = useState([]);
  const [selectedCoopId, setSelectedCoopId] = useState('all'); 
  const [newCoopName, setNewCoopName] = useState('');

  const [records, setRecords] = useState([]);

  // Form State
  const [formData, setFormData] = useState({
    coopId: '', 
    date: new Date().toISOString().split('T')[0],
    eggs: '', whiteEggs: '', damaged: '', 
    soldWeight: '', pricePerKg: '', 
    whiteEggsWeight: '', whiteEggsPrice: '',
    eggSales: '', 
    paymentMethod: 'cash', 
    account: 'Kas Tunai', // Akun tujuan/sumber
    buyerName: '',
    feedWeight: '', population: '', 
    feedCost: '', medicineCost: '', laborCost: '', operationalCost: '', 
    sick: '', dead: '', notes: ''
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const coopSnap = await getDocs(collection(db, 'coops'));
        const loadedCoops = coopSnap.docs.map((docSnap) => {
          const data = docSnap.data();
          return { ...data, id: data.id ?? Number(docSnap.id) };
        });
        setCoops(loadedCoops);

        const recordQuery = query(collection(db, 'records'), orderBy('date', 'desc'));
        const recordSnap = await getDocs(recordQuery);
        const loadedRecords = recordSnap.docs.map((docSnap) => {
          const data = docSnap.data();
          const paymentMethod = data.paymentMethod ?? (data.type === 'expense' ? '-' : 'cash');
          const isPaid = data.isPaid ?? (paymentMethod !== 'consignment');
          const account = data.account ?? (data.type === 'expense' ? 'Kas Tunai' : (paymentMethod === 'consignment' ? null : 'Kas Tunai'));
          return {
            ...data,
            id: data.id ?? Number(docSnap.id),
            paymentMethod,
            isPaid,
            account,
            whiteEggs: data.whiteEggs ?? 0,
            whiteEggsWeight: data.whiteEggsWeight ?? 0,
            whiteEggsPrice: data.whiteEggsPrice ?? 0,
            pricePerKg: data.pricePerKg ?? 0
          };
        });
        setRecords(loadedRecords);
      } catch (err) {
        console.error(err);
        showNotification('Gagal memuat data dari Firebase', 'error');
      }
    };

    loadData();
  }, []);

  const filteredRecords = useMemo(() => {
    if (selectedCoopId === 'all') return records; 
    return records.filter(r => r.coopId === parseInt(selectedCoopId));
  }, [records, selectedCoopId]);

  // --- LOGIKA KEUANGAN & SALDO ---
  
  const totalEggs = filteredRecords.reduce((acc, curr) => acc + (parseInt(curr.eggs) || 0) + (parseInt(curr.whiteEggs) || 0), 0);
  const totalExpense = filteredRecords.reduce((acc, curr) => 
    acc + (parseInt(curr.feedCost) || 0) + (parseInt(curr.medicineCost) || 0) + (parseInt(curr.laborCost) || 0) + (parseInt(curr.operationalCost) || 0), 0);
  
  // Hitung Saldo Per Akun
  const accountBalances = useMemo(() => {
    const bals = {};
    ACCOUNTS.forEach(acc => bals[acc] = 0);

    records.forEach(r => {
      // 1. Pengeluaran (Mengurangi saldo akun sumber)
      if (r.type === 'expense' && r.account) {
         const expenseAmount = (r.feedCost||0) + (r.medicineCost||0) + (r.laborCost||0) + (r.operationalCost||0);
         if (bals[r.account] !== undefined) bals[r.account] -= expenseAmount;
      }
      
      // 2. Pemasukan (Menambah saldo akun tujuan)
      if (r.type === 'production') {
         if (r.isPaid && r.account) {
            if (bals[r.account] !== undefined) bals[r.account] += (parseFloat(r.eggSales)||0);
         }
      }
    });
    return bals;
  }, [records]);

  // Total Real (Uang di tangan/bank)
  const totalRealBalance = Object.values(accountBalances).reduce((a, b) => a + b, 0);

  // Total Piutang (Konsinyasi Belum Bayar)
  const totalReceivables = records.reduce((acc, curr) => {
    if (curr.type === 'production' && curr.paymentMethod === 'consignment' && !curr.isPaid) {
        return acc + (parseFloat(curr.eggSales) || 0);
    }
    return acc;
  }, 0);

  const totalAccountingIncome = filteredRecords.reduce((acc, curr) => acc + (parseFloat(curr.eggSales) || 0), 0);
  const totalProfit = totalAccountingIncome - totalExpense;
  
  const totalDead = filteredRecords.reduce((acc, curr) => acc + (parseInt(curr.dead) || 0), 0);
  const totalSick = filteredRecords.reduce((acc, curr) => acc + (parseInt(curr.sick) || 0), 0);

  const formatIDR = (num) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(num);

  const getPaymentMethodLabel = (record) => {
      if (record.paymentMethod === 'consignment') {
          if (record.isPaid) return { label: `Lunas (${record.account})`, icon: CheckCircle, color: 'text-green-700', bg: 'bg-green-100' };
          return { label: 'Belum Lunas (Piutang)', icon: Clock, color: 'text-amber-700', bg: 'bg-amber-100' };
      }
      if (record.paymentMethod === 'transfer') return { label: `Transfer (${record.account})`, icon: CreditCard, color: 'text-blue-600', bg: 'bg-blue-100' };
      return { label: `Tunai (${record.account})`, icon: Banknote, color: 'text-emerald-600', bg: 'bg-emerald-100' };
  };

  // --- Actions ---

  const handlePayConsignment = async (recordId, targetAccount) => {
    const targetRecord = records.find((r) => r.id === recordId);
    if (!targetRecord) return;
    const updatedRecord = {
      ...targetRecord,
      isPaid: true,
      account: targetAccount,
      notes: `${targetRecord.notes || ''} [Lunas ke ${targetAccount}]`.trim()
    };

    try {
      await setDoc(doc(db, 'records', String(recordId)), updatedRecord);
      setRecords((prev) => prev.map((r) => (r.id === recordId ? updatedRecord : r)));
      setPayModalOpen(false);
      showNotification('Pembayaran konsinyasi berhasil diterima!');
    } catch (err) {
      console.error(err);
      showNotification('Gagal menyimpan pelunasan', 'error');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    let updatedFormData = { ...formData, [name]: value };

    // Auto Calc Sales
    if (['soldWeight', 'pricePerKg', 'whiteEggsWeight', 'whiteEggsPrice'].includes(name)) {
      const normalWeight = name === 'soldWeight' ? (parseFloat(value) || 0) : (parseFloat(formData.soldWeight) || 0);
      const normalPrice = name === 'pricePerKg' ? (parseInt(value) || 0) : (parseInt(formData.pricePerKg) || 0);
      const whiteWeight = name === 'whiteEggsWeight' ? (parseFloat(value) || 0) : (parseFloat(formData.whiteEggsWeight) || 0);
      const whitePrice = name === 'whiteEggsPrice' ? (parseInt(value) || 0) : (parseInt(formData.whiteEggsPrice) || 0);
      updatedFormData.eggSales = (normalWeight * normalPrice) + (whiteWeight * whitePrice);
    }
    setFormData(updatedFormData);
  };

  const openModal = (mode) => {
    setInputMode(mode); 
    setFormData({
      coopId: mode === 'expense' ? 'global' : '', 
      date: new Date().toISOString().split('T')[0],
      eggs: '', whiteEggs: '', damaged: '', 
      soldWeight: '', pricePerKg: '', whiteEggsWeight: '', whiteEggsPrice: '',
      eggSales: '', paymentMethod: 'cash', account: 'Kas Tunai', buyerName: '',
      feedWeight: '', population: '', feedCost: '', medicineCost: '', laborCost: '', operationalCost: '', sick: '', dead: '', notes: ''
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const isExpenseMode = inputMode === 'expense';
    
    if (!isExpenseMode && !formData.coopId) return alert("Pilih kandang!");

    let finalCoopId = formData.coopId;
    if (isExpenseMode && finalCoopId !== 'global') finalCoopId = parseInt(finalCoopId);
    else if (!isExpenseMode) finalCoopId = parseInt(formData.coopId);
    
    const newRecord = {
      id: Date.now(),
      type: isExpenseMode ? 'expense' : 'production',
      coopId: finalCoopId,
      date: formData.date,
      
      eggs: isExpenseMode ? 0 : (parseInt(formData.eggs) || 0),
      whiteEggs: isExpenseMode ? 0 : (parseInt(formData.whiteEggs) || 0),
      damaged: isExpenseMode ? 0 : (parseInt(formData.damaged) || 0),
      
      soldWeight: isExpenseMode ? 0 : (parseFloat(formData.soldWeight) || 0),
      pricePerKg: isExpenseMode ? 0 : (parseInt(formData.pricePerKg) || 0),
      whiteEggsWeight: isExpenseMode ? 0 : (parseFloat(formData.whiteEggsWeight) || 0),
      whiteEggsPrice: isExpenseMode ? 0 : (parseInt(formData.whiteEggsPrice) || 0),

      feedWeight: isExpenseMode ? 0 : (parseFloat(formData.feedWeight) || 0), 
      population: isExpenseMode ? 0 : (parseInt(formData.population) || 0), 
      
      eggSales: isExpenseMode ? 0 : (parseInt(formData.eggSales) || 0), 
      paymentMethod: isExpenseMode ? '-' : formData.paymentMethod,
      
      account: (!isExpenseMode && formData.paymentMethod === 'consignment') ? null : formData.account,
      isPaid: isExpenseMode ? true : (formData.paymentMethod !== 'consignment'),

      buyerName: isExpenseMode ? '' : formData.buyerName,
      sick: isExpenseMode ? 0 : (parseInt(formData.sick) || 0),
      dead: isExpenseMode ? 0 : (parseInt(formData.dead) || 0),
      
      feedCost: isExpenseMode ? (parseInt(formData.feedCost) || 0) : 0,
      medicineCost: isExpenseMode ? (parseInt(formData.medicineCost) || 0) : 0,
      laborCost: isExpenseMode ? (parseInt(formData.laborCost) || 0) : 0,
      operationalCost: isExpenseMode ? (parseInt(formData.operationalCost) || 0) : 0,
      
      notes: formData.notes
    };
    
    try {
      await setDoc(doc(db, 'records', String(newRecord.id)), newRecord);
      setRecords((prev) => [newRecord, ...prev]);
      setShowModal(false);
      showNotification('Data berhasil disimpan');
    } catch (err) {
      console.error(err);
      showNotification('Gagal menyimpan data', 'error');
    }
  };

  const handleAddCoop = async (e) => {
    e.preventDefault();
    if (!newCoopName.trim()) return;
    const newCoop = { id: Date.now(), name: newCoopName.trim() };
    try {
      await setDoc(doc(db, 'coops', String(newCoop.id)), newCoop);
      setCoops((prev) => [newCoop, ...prev]);
      setNewCoopName('');
      setShowCoopModal(false);
      showNotification('Kandang berhasil ditambahkan');
    } catch (err) {
      console.error(err);
      showNotification('Gagal menambah kandang', 'error');
    }
  };

  const handleDelete = (id) => {
    triggerConfirm('Hapus data ini?', async () => {
      try {
        await deleteDoc(doc(db, 'records', String(id)));
        setRecords((prev) => prev.filter((r) => r.id !== id));
        showNotification('Data dihapus', 'error');
      } catch (err) {
        console.error(err);
        showNotification('Gagal menghapus data', 'error');
      }
    });
  };

  const handleDeleteCoop = (id) => {
    const hasData = records.some(r => r.coopId === id);
    triggerConfirm(hasData ? "Kandang ada datanya, tetap hapus?" : "Hapus kandang?", async () => {
      try {
        await deleteDoc(doc(db, 'coops', String(id)));
        setCoops((prev) => prev.filter((c) => c.id !== id));
        if (parseInt(selectedCoopId) === id) setSelectedCoopId('all');
        showNotification('Kandang dihapus', 'error');
      } catch (err) {
        console.error(err);
        showNotification('Gagal menghapus kandang', 'error');
      }
    });
  };

  const getCoopName = (id) => {
    if (id === 'global') return 'Global';
    const c = coops.find(x => x.id === id);
    return c ? c.name : '?';
  };

  const calculateGramPerBird = () => {
    const feed = parseFloat(formData.feedWeight) || 0;
    const pop = parseInt(formData.population) || 0;
    if (feed > 0 && pop > 0) {
      return ((feed * 1000) / pop).toFixed(1);
    }
    return 0;
  };

  const downloadCSV = (data, filename) => {
    const csvContent = "data:text/csv;charset=utf-8," + data.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- Views (Dipulihkan) ---

  const DashboardView = () => (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-gradient-to-br from-amber-600 to-amber-700 text-white rounded-xl shadow-lg p-6 flex flex-col justify-between">
           <div>
              <p className="text-amber-100 font-medium mb-1">Total Saldo Kas & Bank (Real)</p>
              <h3 className="text-3xl font-bold">{formatIDR(totalRealBalance)}</h3>
              <p className="text-xs text-amber-200 mt-1 opacity-80">Uang Tunai + Saldo di Rekening</p>
           </div>
           <div className="mt-6 pt-4 border-t border-white/20">
              <div className="grid grid-cols-2 gap-y-2 gap-x-4">
                 {Object.entries(accountBalances).map(([acc, val]) => (
                    <div key={acc} className="flex justify-between text-sm">
                       <span className="opacity-80 flex items-center gap-1">
                         {acc.includes('Bank') ? <Landmark size={12}/> : <Wallet size={12}/>} {acc}
                       </span>
                       <span className="font-bold">{formatIDR(val)}</span>
                    </div>
                 ))}
              </div>
           </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
            <StatCard 
                title="Piutang (Konsinyasi)" 
                value={formatIDR(totalReceivables)} 
                subtext="Tagihan belum dibayar pelanggan" 
                icon={Clock} 
                color="text-amber-600" 
            />
            <StatCard 
                title="Net Profit (Akuntansi)" 
                value={formatIDR(totalProfit)} 
                subtext="Termasuk piutang (belum cair)" 
                icon={Coins} 
                color="text-emerald-600" 
            />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard title="Total Telur" value={`${totalEggs} Butir`} subtext="Akumulasi Normal + Putih" icon={Egg} color="text-amber-500" />
        <StatCard title="Total Pengeluaran" value={formatIDR(totalExpense)} subtext="Operasional & Pakan" icon={TrendingUp} color="text-red-500" />
        <StatCard title="Kesehatan Ayam" value={`${totalSick} Sakit / ${totalDead} Mati`} subtext="Status Mortalitas" icon={Activity} color="text-rose-500" />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h3 className="font-bold text-slate-800">Aktivitas Terakhir</h3>
          <button onClick={() => setActiveTab('laporan')} className="text-sm text-blue-600 font-bold hover:underline">Lihat Semua</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-slate-500 font-semibold border-b">
              <tr>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Keterangan</th>
                <th className="px-4 py-3 text-right">Nominal</th>
                <th className="px-4 py-3 text-center">Status Bayar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredRecords.slice(0, 5).map((r) => {
                const isExpense = r.type === 'expense';
                const nominal = isExpense ? 
                   (r.feedCost||0)+(r.medicineCost||0)+(r.laborCost||0)+(r.operationalCost||0) : 
                   r.eggSales;
                const payInfo = getPaymentMethodLabel(r);

                return (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">{r.date}</td>
                    <td className="px-4 py-3">
                      {isExpense ? 
                        <span className="text-red-600 font-medium">{r.notes || 'Pengeluaran'}</span> : 
                        <span className="text-slate-700">Penjualan Telur ({r.buyerName || 'Umum'})</span>
                      }
                    </td>
                    <td className={`px-4 py-3 text-right font-bold ${isExpense ? 'text-red-500' : 'text-emerald-600'}`}>
                      {isExpense ? '-' : '+'}{formatIDR(nominal)}
                    </td>
                    <td className="px-4 py-3 text-center">
                       {!isExpense ? (
                         <span className={`text-[10px] px-2 py-1 rounded-full font-bold ${payInfo.color} ${payInfo.bg} border border-opacity-20`}>
                           {payInfo.label}
                         </span>
                       ) : <span className="text-xs text-slate-400">Lunas</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const LaporanView = () => {
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const dateFilteredRecords = useMemo(() => {
      return filteredRecords.filter(r => {
        if (!startDate && !endDate) return true;
        const recordDate = new Date(r.date);
        const start = startDate ? new Date(startDate) : new Date('1970-01-01');
        const end = endDate ? new Date(endDate) : new Date('9999-12-31');
        return recordDate >= start && recordDate <= end;
      });
    }, [filteredRecords, startDate, endDate]);

    const handleExportDaily = () => {
      if (dateFilteredRecords.length === 0) return showNotification("Tidak ada data", "error");
      const headers = ["Tanggal", "Tipe", "Kandang", "Metode Bayar", "Telur Normal (Btr)", "Telur Putih (Btr)", "Rusak (Btr)", "Berat Normal (Kg)", "Berat Putih (Kg)", "Pakan (Kg)", "Populasi", "% HD", "Gr/Butir", "Kg/1000", "Gr/Ekor", "FCR", "Total Penjualan (Rp)", "Nama Pembeli", "Biaya Pakan (Rp)", "Biaya Obat (Rp)", "Gaji (Rp)", "Operasional (Rp)", "Sakit", "Mati", "Catatan"];
      
      const rows = dateFilteredRecords.map(r => {
        const isExpense = r.type === 'expense';
        const coopName = r.coopId === 'global' ? 'Global' : getCoopName(r.coopId);
        
        const totalEggs = (r.eggs || 0) + (r.whiteEggs || 0);
        const totalWeight = (r.soldWeight || 0) + (r.whiteEggsWeight || 0);

        const fcr = (!isExpense && totalWeight > 0 && r.feedWeight > 0) ? (r.feedWeight / totalWeight).toFixed(2) : '';
        const gramPerBird = (!isExpense && r.population > 0 && r.feedWeight > 0) ? ((r.feedWeight * 1000) / r.population).toFixed(0) : '';
        const hd = (!isExpense && r.population > 0 && totalEggs > 0) ? ((totalEggs / r.population) * 100).toFixed(1) : '';
        const gramPerEgg = (!isExpense && totalEggs > 0 && totalWeight > 0) ? ((totalWeight * 1000) / totalEggs).toFixed(1) : '-';
        const kgPer1000 = (!isExpense && r.population > 0 && totalWeight > 0) ? ((totalWeight / r.population) * 1000).toFixed(1) : '-';

        return [
          r.date, isExpense ? 'Pengeluaran' : 'Produksi', `"${coopName}"`, r.paymentMethod || '-',
          r.eggs, r.whiteEggs, r.damaged, r.soldWeight, r.whiteEggsWeight, r.feedWeight || '', r.population || '', hd, gramPerEgg, kgPer1000, gramPerBird, fcr,
          r.eggSales, `"${r.buyerName || ''}"`,
          r.feedCost, r.medicineCost, r.laborCost, r.operationalCost,
          r.sick, r.dead, `"${r.notes || ''}"`
        ];
      });
      downloadCSV([headers, ...rows], `Laporan_Harian_AyamBarokah_${startDate || 'All'}.csv`);
    };

    return (
      <div className="space-y-4 animate-fade-in">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col md:flex-row gap-4 items-end md:items-center">
             <div className="flex items-center gap-2 text-sm text-slate-600 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200">
                <Filter size={16} /><span className="font-semibold">{selectedCoopId === 'all' ? 'Semua Data' : getCoopName(parseInt(selectedCoopId))}</span>
             </div>
             <div className="flex items-center gap-2">
               <div className="flex flex-col"><label className="text-[10px] uppercase font-bold text-slate-500 ml-1">Dari</label><input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="p-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-amber-500"/></div>
               <ArrowRight size={16} className="text-slate-400 mt-4"/>
               <div className="flex flex-col"><label className="text-[10px] uppercase font-bold text-slate-500 ml-1">Sampai</label><input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="p-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-amber-500"/></div>
               {(startDate || endDate) && <button onClick={() => {setStartDate(''); setEndDate('')}} className="mt-4 p-2 text-slate-400 hover:text-slate-600 bg-slate-100 rounded-lg"><RotateCcw size={16}/></button>}
             </div>
          </div>
          <button onClick={handleExportDaily} className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 font-bold text-sm flex items-center gap-2 shadow-sm transition-transform hover:scale-105"><Download size={18}/> Excel</button>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600 font-semibold uppercase">
                <tr>
                  <th className="px-4 py-3">Tgl</th>
                  <th className="px-4 py-3">Produksi</th>
                  <th className="px-4 py-3 text-right">Nominal</th>
                  <th className="px-4 py-3 text-center">Pembayaran</th>
                  <th className="px-4 py-3 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {dateFilteredRecords.map((r) => {
                   const isExpense = r.type === 'expense';
                   const totalSales = r.eggSales;
                   const totalExp = (r.feedCost||0)+(r.medicineCost||0)+(r.laborCost||0)+(r.operationalCost||0);
                   const payInfo = getPaymentMethodLabel(r);

                   return (
                    <tr key={r.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 align-top">
                        <div className="font-medium text-slate-900">{r.date}</div>
                        <div className="text-xs text-slate-500">{getCoopName(r.coopId)}</div>
                      </td>
                      <td className="px-4 py-3 align-top">
                        {!isExpense ? (
                          <div>
                            <span className="font-bold text-amber-600">{(r.eggs||0)+(r.whiteEggs||0)} btr</span>
                            <div className="text-xs text-slate-500">{r.buyerName && `Pembeli: ${r.buyerName}`}</div>
                          </div>
                        ) : (
                          <div className="text-red-600 font-medium">{r.notes}</div>
                        )}
                      </td>
                      <td className={`px-4 py-3 text-right align-top font-bold ${isExpense ? 'text-red-500' : 'text-emerald-600'}`}>
                        {isExpense ? `-${formatIDR(totalExp)}` : `+${formatIDR(totalSales)}`}
                      </td>
                      <td className="px-4 py-3 text-center align-top">
                        {!isExpense ? (
                          <div className="flex flex-col items-center gap-1">
                             <span className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-bold ${payInfo.color} ${payInfo.bg}`}>
                               <payInfo.icon size={12}/> {payInfo.label}
                             </span>
                             {/* Tombol Terima Bayar jika Konsinyasi & Belum Lunas */}
                             {r.paymentMethod === 'consignment' && !r.isPaid && (
                               <button 
                                 onClick={() => { setSelectedConsignment(r); setPayModalOpen(true); }}
                                 className="text-xs bg-emerald-600 text-white px-2 py-1 rounded hover:bg-emerald-700 shadow-sm animate-pulse"
                               >
                                 💰 Terima Bayar
                               </button>
                             )}
                          </div>
                        ) : <span className="text-xs text-slate-400">Paid ({r.account})</span>}
                      </td>
                      <td className="px-4 py-3 text-center align-top">
                        <button onClick={() => handleDelete(r.id)} className="text-red-400 hover:text-red-600 p-1 hover:bg-red-50 rounded"><Trash2 size={16}/></button>
                      </td>
                    </tr>
                   );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const BulananView = () => {
    const monthlyStats = useMemo(() => {
      const groups = {};
      
      filteredRecords.forEach(rec => {
        const dateObj = new Date(rec.date);
        const monthKey = rec.date.substring(0, 7); 
        const yearKey = rec.date.substring(0, 4); 

        if (!groups[monthKey]) {
          groups[monthKey] = {
            key: monthKey,
            year: yearKey,
            monthLabel: dateObj.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }),
            eggs: 0,
            income: 0,
            expense: 0,
            sick: 0,
            dead: 0,
            totalFeedKg: 0,
            totalEggKg: 0,
            avgGramPerBird: [],
            avgHD: [],
            avgGramPerEgg: [],
            avgKgPer1000: []
          };
        }

        const recExpense = (rec.feedCost || 0) + (rec.medicineCost || 0) + (rec.laborCost || 0) + (rec.operationalCost || 0);
        const recTotalEggs = (parseInt(rec.eggs) || 0) + (parseInt(rec.whiteEggs) || 0);
        const recTotalWeight = (parseFloat(rec.soldWeight) || 0) + (parseFloat(rec.whiteEggsWeight) || 0);

        groups[monthKey].eggs += recTotalEggs;
        groups[monthKey].income += (parseInt(rec.eggSales) || 0);
        groups[monthKey].expense += recExpense;
        groups[monthKey].sick += (parseInt(rec.sick) || 0);
        groups[monthKey].dead += (parseInt(rec.dead) || 0);
        
        groups[monthKey].totalFeedKg += (parseFloat(rec.feedWeight) || 0);
        groups[monthKey].totalEggKg += recTotalWeight;
        
        if (rec.type === 'production' && rec.population > 0) {
           if (rec.feedWeight > 0) groups[monthKey].avgGramPerBird.push((rec.feedWeight * 1000) / rec.population);
           if (recTotalEggs > 0) groups[monthKey].avgHD.push((recTotalEggs / rec.population) * 100);
           if (recTotalWeight > 0 && recTotalEggs > 0) groups[monthKey].avgGramPerEgg.push((recTotalWeight * 1000) / recTotalEggs);
           if (recTotalWeight > 0) groups[monthKey].avgKgPer1000.push((recTotalWeight / rec.population) * 1000);
        }
      });

      return Object.values(groups).sort((a, b) => b.key.localeCompare(a.key));
    }, [filteredRecords]);

    const yearlyStats = useMemo(() => {
      const years = {};
      monthlyStats.forEach(m => {
        if (!years[m.year]) {
          years[m.year] = { year: m.year, income: 0, expense: 0, profit: 0 };
        }
        years[m.year].income += m.income;
        years[m.year].expense += m.expense;
        years[m.year].profit += (m.income - m.expense);
      });
      return Object.values(years).sort((a, b) => b.year - a.year);
    }, [monthlyStats]);

    const handleExportMonthly = () => {
      if (monthlyStats.length === 0) return showNotification("Tidak ada data untuk didownload", "error");
      const headers = ["Bulan", "Tahun", "Total Telur (Btr)", "Pemasukan (Rp)", "Pengeluaran (Rp)", "Profit (Rp)", "FCR", "HD (%)", "Gr/Ekor", "Gr/Butir", "Kg/1000", "Mortalitas"];
      const rows = monthlyStats.map(m => {
        const fcr = m.totalEggKg > 0 ? (m.totalFeedKg / m.totalEggKg).toFixed(2) : '-';
        const hd = m.avgHD.length > 0 ? (m.avgHD.reduce((a,b)=>a+b,0)/m.avgHD.length).toFixed(1) : '-';
        const gpBird = m.avgGramPerBird.length > 0 ? (m.avgGramPerBird.reduce((a,b)=>a+b,0)/m.avgGramPerBird.length).toFixed(1) : '-';
        const gpEgg = m.avgGramPerEgg.length > 0 ? (m.avgGramPerEgg.reduce((a,b)=>a+b,0)/m.avgGramPerEgg.length).toFixed(1) : '-';
        const kp1000 = m.avgKgPer1000.length > 0 ? (m.avgKgPer1000.reduce((a,b)=>a+b,0)/m.avgKgPer1000.length).toFixed(1) : '-';

        return [`"${m.monthLabel}"`, m.year, m.eggs, m.income, m.expense, m.income - m.expense, fcr, hd, gpBird, gpEgg, kp1000, m.dead];
      });
      downloadCSV([headers, ...rows], `Rekap_Bulanan_AyamBarokah_${new Date().toISOString().split('T')[0]}.csv`);
    };

    return (
      <div className="space-y-6 animate-fade-in">
        {selectedCoopId !== 'all' && (
           <div className="bg-blue-50 text-blue-800 p-4 rounded-xl border border-blue-200 text-sm flex items-start gap-2">
              <AlertCircle size={18} className="mt-0.5 shrink-0"/>
              <div>
                  <strong>Info Filter:</strong> Menampilkan data khusus <strong>{getCoopName(parseInt(selectedCoopId))}</strong>.
              </div>
           </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
           {yearlyStats.map(y => (
             <div key={y.year} className="bg-gradient-to-br from-amber-600 to-amber-700 text-white p-6 rounded-xl shadow-lg relative overflow-hidden transform hover:scale-[1.02] transition-transform">
                <div className="absolute top-0 right-0 p-4 opacity-10"><Coins size={80}/></div>
                <div className="relative z-10">
                  <h3 className="text-lg font-bold opacity-90 flex items-center gap-2"><Calendar size={18}/> Performa Tahun {y.year}</h3>
                  <div className="mt-5 space-y-2">
                      <div className="flex justify-between text-sm opacity-90"><span>Total Pemasukan</span><span>{formatIDR(y.income)}</span></div>
                      <div className="flex justify-between text-sm opacity-90"><span>Total Pengeluaran</span><span>-{formatIDR(y.expense)}</span></div>
                      <div className="mt-4 pt-4 border-t border-white/20 flex justify-between font-bold text-2xl"><span>Profit</span><span>{formatIDR(y.profit)}</span></div>
                  </div>
                </div>
             </div>
           ))}
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2"><BarChart3 size={20} className="text-amber-600"/> Rincian Per Bulan</h3>
            <button onClick={handleExportMonthly} className="text-sm bg-green-600 text-white px-3 py-1.5 rounded-lg hover:bg-green-700 font-medium flex items-center gap-2 transition-colors shadow-sm">
              <Download size={16}/> Excel
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600 font-semibold uppercase">
                <tr>
                  <th className="px-6 py-3">Bulan</th>
                  <th className="px-6 py-3 text-center">% HD</th>
                  <th className="px-6 py-3 text-center">FCR</th>
                  <th className="px-6 py-3 text-center">Gr/Butir</th>
                  <th className="px-6 py-3 text-right">Pemasukan</th>
                  <th className="px-6 py-3 text-right">Pengeluaran</th>
                  <th className="px-6 py-3 text-right">Profit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {monthlyStats.map((m) => {
                  const profit = m.income - m.expense;
                  const fcr = m.totalEggKg > 0 ? (m.totalFeedKg / m.totalEggKg).toFixed(2) : '-';
                  const hd = m.avgHD.length > 0 ? (m.avgHD.reduce((a,b)=>a+b,0)/m.avgHD.length).toFixed(1) : '-';
                  const gpEgg = m.avgGramPerEgg.length > 0 ? (m.avgGramPerEgg.reduce((a,b)=>a+b,0)/m.avgGramPerEgg.length).toFixed(1) : '-';
                  
                  return (
                    <tr key={m.key} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-800 capitalize">{m.monthLabel}</td>
                      <td className="px-6 py-4 text-center">
                        <span className={`px-2 py-1 rounded text-xs font-bold ${hd !== '-' && parseFloat(hd) >= 90 ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-600'}`}>{hd}%</span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`px-2 py-1 rounded text-xs font-bold ${fcr !== '-' && fcr <= 2.2 ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-600'}`}>{fcr}</span>
                      </td>
                      <td className="px-6 py-4 text-center text-slate-700">{gpEgg}</td>
                      <td className="px-6 py-4 text-right text-emerald-600 font-medium">{formatIDR(m.income)}</td>
                      <td className="px-6 py-4 text-right text-red-500 font-medium">{formatIDR(m.expense)}</td>
                      <td className={`px-6 py-4 text-right font-bold text-base ${profit >= 0 ? 'text-blue-600' : 'text-red-600'}`}>{formatIDR(profit)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      <Notification message={notification.message} type={notification.type} onClose={() => setNotification({...notification, message: null})} />
      <ConfirmModal isOpen={confirmConfig.isOpen} message={confirmConfig.message} onConfirm={confirmConfig.onConfirm} onCancel={() => setConfirmConfig({...confirmConfig, isOpen: false})} />
      <PayConsignmentModal isOpen={payModalOpen} record={selectedConsignment} onClose={() => setPayModalOpen(false)} onPay={handlePayConsignment} />

      <header className="bg-amber-600 text-white shadow-lg sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-white p-1.5 rounded-lg"><Feather className="text-amber-600" size={24} /></div>
            <div className="hidden sm:block">
              <h1 className="text-xl font-bold tracking-tight">Ayam Petelur Barokah</h1>
              <p className="text-xs text-amber-100 -mt-1">Sistem Manajemen Terpadu</p>
            </div>
          </div>
          <div className="flex-1 max-w-xs mx-4">
             {/* Filter Dropdown (Sama) */}
             <select value={selectedCoopId} onChange={(e) => setSelectedCoopId(e.target.value)} className="w-full bg-amber-700 border-amber-500 text-white py-2 px-4 rounded-lg text-sm"><option value="all">🏢 Semua Data (Global)</option>{coops.map(c => <option key={c.id} value={c.id}>🏠 {c.name}</option>)}</select>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => openModal('production')} className="bg-white text-amber-600 px-3 py-2 rounded-lg font-bold text-sm flex items-center gap-1 shadow-sm"><PlusCircle size={18} /><span className="hidden sm:inline">Produksi</span></button>
            <button onClick={() => openModal('expense')} className="bg-blue-600 text-white px-3 py-2 rounded-lg font-bold text-sm flex items-center gap-1 shadow-sm"><ShoppingBag size={18} /><span className="hidden sm:inline">Pengeluaran</span></button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex justify-between gap-4 mb-8">
           <div className="flex space-x-1 bg-white p-1 rounded-xl shadow-sm border border-slate-200">
             <button onClick={() => setActiveTab('dashboard')} className={`px-4 py-2 rounded-lg text-sm font-medium ${activeTab==='dashboard'?'bg-amber-100 text-amber-800':'text-slate-500'}`}>Dashboard</button>
             <button onClick={() => setActiveTab('laporan')} className={`px-4 py-2 rounded-lg text-sm font-medium ${activeTab==='laporan'?'bg-amber-100 text-amber-800':'text-slate-500'}`}>Riwayat</button>
             <button onClick={() => setActiveTab('bulanan')} className={`px-4 py-2 rounded-lg text-sm font-medium ${activeTab==='bulanan'?'bg-amber-100 text-amber-800':'text-slate-500'}`}>Bulanan</button>
           </div>
           <button onClick={() => setShowCoopModal(true)} className="text-sm text-slate-500 font-medium flex items-center gap-2 bg-white px-4 py-2 rounded-xl border border-slate-200">🏠 Kelola Kandang</button>
        </div>
        {activeTab === 'dashboard' ? <DashboardView /> : activeTab === 'laporan' ? <LaporanView /> : <BulananView />}
      </main>

      {/* Modal Input Form */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] p-4 overflow-y-auto backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden my-8">
            <div className={`px-6 py-4 flex justify-between text-white ${inputMode==='expense'?'bg-blue-600':'bg-amber-600'}`}>
               <h2 className="font-bold flex gap-2 items-center">{inputMode==='expense'?<ShoppingBag/>:<Egg/>} Input {inputMode==='expense'?'Pengeluaran':'Produksi'}</h2>
               <button onClick={()=>setShowModal(false)}><X/></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
               {/* --- INPUT PRODUKSI --- */}
               {inputMode === 'production' && (
                 <>
                   <div className="grid grid-cols-2 gap-4">
                      <div><label className="text-sm font-bold block mb-1">Kandang</label><select required value={formData.coopId} onChange={(e)=>setFormData({...formData, coopId:e.target.value})} className="w-full p-2 border rounded"><option value="">Pilih...</option>{coops.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                      <div><label className="text-sm font-bold block mb-1">Tanggal</label><input type="date" required value={formData.date} onChange={(e)=>setFormData({...formData, date:e.target.value})} className="w-full p-2 border rounded"/></div>
                   </div>
                   
                   {/* Pilihan Metode Bayar & Akun */}
                   <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100">
                      <h3 className="font-bold text-emerald-800 mb-3 flex gap-2 items-center"><Banknote size={18}/> Detail Pembayaran Penjualan</h3>
                      <div className="grid grid-cols-3 gap-2 mb-4">
                         {['cash', 'transfer', 'consignment'].map(m => (
                           <button type="button" key={m} onClick={()=>setFormData({...formData, paymentMethod:m})} className={`p-2 rounded border text-sm font-bold capitalize ${formData.paymentMethod===m ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-500'}`}>
                             {m === 'consignment' ? 'Konsinyasi (Tempo)' : m === 'cash' ? 'Tunai' : 'Transfer'}
                           </button>
                         ))}
                      </div>
                      
                      {/* Jika BUKAN Konsinyasi, Pilih Akun Masuk */}
                      {formData.paymentMethod !== 'consignment' && (
                        <div>
                           <label className="text-xs font-bold text-emerald-800 block mb-1">Uang Masuk ke Akun:</label>
                           <select value={formData.account} onChange={(e)=>setFormData({...formData, account:e.target.value})} className="w-full p-2 border border-emerald-300 rounded bg-white">
                              {ACCOUNTS.map(acc => <option key={acc} value={acc}>{acc}</option>)}
                           </select>
                        </div>
                      )}
                      
                      {/* Jika Konsinyasi, Info */}
                      {formData.paymentMethod === 'consignment' && (
                        <div className="text-xs text-amber-700 bg-amber-100 p-2 rounded">
                           ⚠️ Uang akan dicatat sebagai <strong>Piutang</strong>. Anda bisa mencatat pelunasan nanti di menu Riwayat.
                        </div>
                      )}
                   </div>

                   {/* Field Input Telur */}
                   <div className="grid grid-cols-2 gap-4">
                      <div><label className="text-xs font-bold block">Telur Normal (Btr)</label><input type="number" value={formData.eggs} onChange={handleInputChange} name="eggs" className="w-full p-2 border rounded"/></div>
                      <div><label className="text-xs font-bold block">Telur Putih (Btr)</label><input type="number" value={formData.whiteEggs} onChange={handleInputChange} name="whiteEggs" className="w-full p-2 border rounded"/></div>
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <div><label className="text-xs font-bold block">Berat Jual Total (Kg)</label><input type="number" step="0.1" value={formData.soldWeight} onChange={handleInputChange} name="soldWeight" className="w-full p-2 border rounded"/></div>
                      <div><label className="text-xs font-bold block">Total Penjualan (Rp)</label><input type="number" value={formData.eggSales} onChange={(e)=>setFormData({...formData, eggSales:e.target.value})} className="w-full p-2 border rounded font-bold text-emerald-600"/></div>
                   </div>
                   <div><label className="text-xs font-bold block">Nama Pembeli</label><input type="text" value={formData.buyerName} onChange={(e)=>setFormData({...formData, buyerName:e.target.value})} className="w-full p-2 border rounded"/></div>
                   
                   {/* Data Tambahan (Pakan, Pop) - Optional tapi berguna utk FCR */}
                   <div className="bg-slate-50 p-3 rounded border border-slate-200 mt-2">
                      <div className="grid grid-cols-2 gap-4">
                         <div><label className="text-xs font-bold block text-slate-500">Pakan (Kg)</label><input type="number" step="0.1" value={formData.feedWeight} onChange={handleInputChange} name="feedWeight" className="w-full p-1 border rounded text-sm"/></div>
                         <div><label className="text-xs font-bold block text-slate-500">Populasi (Ekor)</label><input type="number" value={formData.population} onChange={handleInputChange} name="population" className="w-full p-1 border rounded text-sm"/></div>
                      </div>
                   </div>
                 </>
               )}

               {/* --- INPUT PENGELUARAN --- */}
               {inputMode === 'expense' && (
                 <>
                   <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-bold block mb-1">Lingkup</label>
                        <div className="flex gap-1 bg-slate-100 p-1 rounded">
                           <button type="button" onClick={()=>setFormData({...formData, coopId:'global'})} className={`flex-1 text-xs py-1.5 rounded ${formData.coopId==='global'?'bg-white shadow text-blue-700 font-bold':'text-slate-500'}`}>Global</button>
                           <button type="button" onClick={()=>setFormData({...formData, coopId:''})} className={`flex-1 text-xs py-1.5 rounded ${formData.coopId!=='global'?'bg-white shadow text-blue-700 font-bold':'text-slate-500'}`}>Per Kandang</button>
                        </div>
                      </div>
                      <div><label className="text-sm font-bold block mb-1">Tanggal</label><input type="date" required value={formData.date} onChange={(e)=>setFormData({...formData, date:e.target.value})} className="w-full p-2 border rounded"/></div>
                   </div>
                   
                   {formData.coopId !== 'global' && (
                      <div><label className="text-sm font-bold block mb-1">Pilih Kandang</label><select value={formData.coopId} onChange={(e)=>setFormData({...formData, coopId:e.target.value})} className="w-full p-2 border rounded"><option value="">Pilih...</option>{coops.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                   )}

                   <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                      <h3 className="font-bold text-blue-800 mb-3">Sumber Dana Pembayaran</h3>
                      <select value={formData.account} onChange={(e)=>setFormData({...formData, account:e.target.value})} className="w-full p-2 border border-blue-300 rounded bg-white mb-2">
                          {ACCOUNTS.map(acc => <option key={acc} value={acc}>{acc}</option>)}
                      </select>
                      <p className="text-xs text-blue-600">* Saldo akun ini akan berkurang.</p>
                   </div>

                   <div className="grid grid-cols-2 gap-4">
                      <div><label className="text-xs font-bold block">Biaya Pakan</label><input type="number" value={formData.feedCost} onChange={handleInputChange} name="feedCost" className="w-full p-2 border rounded"/></div>
                      <div><label className="text-xs font-bold block">Biaya Obat</label><input type="number" value={formData.medicineCost} onChange={handleInputChange} name="medicineCost" className="w-full p-2 border rounded"/></div>
                      <div><label className="text-xs font-bold block">Gaji</label><input type="number" value={formData.laborCost} onChange={handleInputChange} name="laborCost" className="w-full p-2 border rounded"/></div>
                      <div><label className="text-xs font-bold block">Operasional Lain</label><input type="number" value={formData.operationalCost} onChange={handleInputChange} name="operationalCost" className="w-full p-2 border rounded"/></div>
                   </div>
                   <div><label className="text-xs font-bold block">Keterangan</label><input type="text" value={formData.notes} onChange={handleInputChange} name="notes" className="w-full p-2 border rounded" placeholder="Contoh: Beli pakan 5 sak"/></div>
                 </>
               )}

               <div className="flex gap-2 pt-4 border-t">
                  <button type="button" onClick={()=>setShowModal(false)} className="flex-1 py-2 bg-gray-100 font-bold rounded text-slate-600">Batal</button>
                  <button type="submit" className={`flex-1 py-2 text-white font-bold rounded ${inputMode==='expense'?'bg-blue-600':'bg-amber-600'}`}>Simpan</button>
               </div>
            </form>
          </div>
        </div>
      )}

      {showCoopModal && (
         <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] p-4 backdrop-blur-sm">
            <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-6">
              <h2 className="text-lg font-bold text-slate-800 mb-4">Kelola Kandang</h2>
              <div className="space-y-2 mb-4">
                {coops.map(c => (
                  <div key={c.id} className="flex justify-between p-2 bg-slate-50 rounded border">
                    <span>{c.name}</span>
                    <button onClick={() => handleDeleteCoop(c.id)} className="text-red-500 hover:underline text-xs">Hapus</button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2"><input type="text" value={newCoopName} onChange={(e) => setNewCoopName(e.target.value)} placeholder="Nama Kandang Baru" className="flex-1 p-2 border rounded"/><button onClick={handleAddCoop} className="bg-amber-600 text-white px-4 py-2 rounded font-bold">Tambah</button></div>
              <div className="mt-4 text-right"><button onClick={() => setShowCoopModal(false)} className="text-slate-500">Tutup</button></div>
            </div>
         </div>
      )}

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes scaleIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
        .animate-fade-in { animation: fadeIn 0.4s ease-out forwards; }
        .animate-fade-in-down { animation: fadeIn 0.3s ease-out forwards; }
        .animate-scale-in { animation: scaleIn 0.2s ease-out forwards; }
      `}</style>
    </div>
  );
}
