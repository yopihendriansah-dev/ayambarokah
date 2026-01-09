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
  LogOut 
} from 'lucide-react';

// Komponen Kartu Statistik Sederhana
const StatCard = ({ title, value, subtext, icon: Icon, color }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-start justify-between hover:shadow-md transition-shadow">
    <div>
      <p className="text-slate-500 text-sm font-medium mb-1">{title}</p>
      <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
      {subtext && <p className={`text-xs mt-1 ${color}`}>{subtext}</p>}
    </div>
    <div className={`p-3 rounded-lg ${color.replace('text-', 'bg-').replace('600', '100')}`}>
      <Icon size={24} className={color} />
    </div>
  </div>
);

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showModal, setShowModal] = useState(false);
  const [inputMode, setInputMode] = useState('production'); 
  const [showCoopModal, setShowCoopModal] = useState(false);
  const [syncStatus, setSyncStatus] = useState({ type: 'idle', message: '' });
  
  // State untuk Data Kandang
  const [coops, setCoops] = useState([]);
  const [selectedCoopId, setSelectedCoopId] = useState('all'); 
  const [newCoopName, setNewCoopName] = useState('');

  const [records, setRecords] = useState([]);
  const [loadError, setLoadError] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    coopId: '', 
    date: new Date().toISOString().split('T')[0],
    eggs: '',
    damaged: '',
    soldWeight: '', 
    pricePerKg: '', 
    eggSales: '', 
    buyerName: '',
    feedWeight: '', 
    population: '', 
    feedCost: '',
    medicineCost: '',
    laborCost: '', 
    operationalCost: '', 
    sick: '',
    dead: '',
    notes: ''
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        setSyncStatus({ type: 'loading', message: 'Sinkronisasi data...' });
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
          return { ...data, id: data.id ?? Number(docSnap.id) };
        });
        setRecords(loadedRecords);
        setSyncStatus({ type: 'success', message: 'Data tersinkron' });
      } catch (err) {
        console.error(err);
        setLoadError('Gagal memuat data dari Firebase. Cek konfigurasi dan izin Firestore.');
        setSyncStatus({ type: 'error', message: 'Sinkronisasi gagal' });
      }
    };

    loadData();
  }, []);

  // Filter Records
  const filteredRecords = useMemo(() => {
    if (selectedCoopId === 'all') {
      return records; 
    }
    return records.filter(r => r.coopId === parseInt(selectedCoopId));
  }, [records, selectedCoopId]);

  // Kalkulasi Total Global
  const totalEggs = filteredRecords.reduce((acc, curr) => acc + (parseInt(curr.eggs) || 0), 0);
  const totalIncome = filteredRecords.reduce((acc, curr) => acc + (parseInt(curr.eggSales) || 0), 0);
  const totalExpense = filteredRecords.reduce((acc, curr) => 
    acc + (parseInt(curr.feedCost) || 0) + (parseInt(curr.medicineCost) || 0) + (parseInt(curr.laborCost) || 0) + (parseInt(curr.operationalCost) || 0), 0);
  const totalProfit = totalIncome - totalExpense;
  const totalDead = filteredRecords.reduce((acc, curr) => acc + (parseInt(curr.dead) || 0), 0);
  const totalSick = filteredRecords.reduce((acc, curr) => acc + (parseInt(curr.sick) || 0), 0);

  const formatIDR = (num) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(num);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    let updatedFormData = { ...formData, [name]: value };

    // Auto Calculate Sales
    if (name === 'soldWeight' || name === 'pricePerKg') {
      const weight = name === 'soldWeight' ? (parseFloat(value) || 0) : (parseFloat(formData.soldWeight) || 0);
      const price = name === 'pricePerKg' ? (parseInt(value) || 0) : (parseInt(formData.pricePerKg) || 0);
      updatedFormData.eggSales = weight * price;
    }

    setFormData(updatedFormData);
  };

  const handleAddCoop = async (e) => {
    e.preventDefault();
    if (!newCoopName.trim()) return;
    const newCoop = { id: Date.now(), name: newCoopName.trim() };
    try {
      setSyncStatus({ type: 'loading', message: 'Menyimpan kandang...' });
      await setDoc(doc(db, 'coops', String(newCoop.id)), newCoop);
      setCoops((prev) => [newCoop, ...prev]);
      setNewCoopName('');
      setShowCoopModal(false);
      setSyncStatus({ type: 'success', message: 'Kandang tersimpan' });
    } catch (err) {
      console.error(err);
      alert('Gagal menambah kandang. Coba lagi.');
      setSyncStatus({ type: 'error', message: 'Simpan kandang gagal' });
    }
  };

  const handleDeleteCoop = async (id) => {
    // Cek apakah ada data yang terkait dengan kandang ini
    const hasData = records.some(r => r.coopId === id);
    
    let message = "Yakin ingin menghapus kandang ini?";
    if (hasData) {
      message = "Kandang ini memiliki data riwayat produksi. Menghapusnya TIDAK akan menghapus data riwayat (tetap ada di laporan), tetapi Anda tidak bisa lagi memilih kandang ini untuk input baru. Lanjutkan?";
    }

    // Menggunakan window.confirm untuk memastikan kompatibilitas
    if(window.confirm(message)) {
      try {
        setSyncStatus({ type: 'loading', message: 'Menghapus kandang...' });
        await deleteDoc(doc(db, 'coops', String(id)));
        setCoops((prev) => prev.filter(c => c.id !== id));
        // Jika kandang yang dihapus sedang dipilih di filter, kembalikan ke 'all'
        if (parseInt(selectedCoopId) === id) {
          setSelectedCoopId('all');
        }
        setSyncStatus({ type: 'success', message: 'Kandang terhapus' });
      } catch (err) {
        console.error(err);
        alert('Gagal menghapus kandang. Coba lagi.');
        setSyncStatus({ type: 'error', message: 'Hapus kandang gagal' });
      }
    }
  };

  const openModal = (mode) => {
    setInputMode(mode); 
    setFormData({
      coopId: '', 
      date: new Date().toISOString().split('T')[0],
      eggs: '', damaged: '', soldWeight: '', feedWeight: '', population: '', pricePerKg: '', eggSales: '', buyerName: '',
      feedCost: '', medicineCost: '', laborCost: '', operationalCost: '', sick: '', dead: '', notes: ''
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const isExpenseMode = inputMode === 'expense';
    
    const newRecord = {
      id: Date.now(),
      type: isExpenseMode ? 'expense' : 'production',
      coopId: isExpenseMode ? 'global' : parseInt(formData.coopId),
      date: formData.date,
      
      eggs: isExpenseMode ? 0 : (parseInt(formData.eggs) || 0),
      damaged: isExpenseMode ? 0 : (parseInt(formData.damaged) || 0),
      
      soldWeight: isExpenseMode ? 0 : (parseFloat(formData.soldWeight) || 0),
      feedWeight: isExpenseMode ? 0 : (parseFloat(formData.feedWeight) || 0), 
      population: isExpenseMode ? 0 : (parseInt(formData.population) || 0), 
      
      pricePerKg: isExpenseMode ? 0 : (parseInt(formData.pricePerKg) || 0),
      eggSales: isExpenseMode ? 0 : (parseInt(formData.eggSales) || 0), 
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
      setSyncStatus({ type: 'loading', message: 'Menyimpan data...' });
      await setDoc(doc(db, 'records', String(newRecord.id)), newRecord);
      setRecords((prev) => [newRecord, ...prev]);
      setShowModal(false);
      setSyncStatus({ type: 'success', message: 'Data tersimpan' });
    } catch (err) {
      console.error(err);
      alert('Gagal menyimpan data. Coba lagi.');
      setSyncStatus({ type: 'error', message: 'Simpan data gagal' });
    }
  };

  const handleDelete = async (id) => {
    // Menggunakan window.confirm
    if(window.confirm('Yakin ingin menghapus data ini?')) {
      try {
        setSyncStatus({ type: 'loading', message: 'Menghapus data...' });
        await deleteDoc(doc(db, 'records', String(id)));
        setRecords((prev) => prev.filter(r => r.id !== id));
        setSyncStatus({ type: 'success', message: 'Data terhapus' });
      } catch (err) {
        console.error(err);
        alert('Gagal menghapus data. Coba lagi.');
        setSyncStatus({ type: 'error', message: 'Hapus data gagal' });
      }
    }
  };

  const getCoopName = (id) => {
    if (id === 'global') return 'Global / Umum';
    const coop = coops.find(c => c.id === id);
    return coop ? coop.name : 'Tidak Diketahui';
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

  const calculateGramPerBird = () => {
    const feed = parseFloat(formData.feedWeight) || 0;
    const pop = parseInt(formData.population) || 0;
    if (feed > 0 && pop > 0) {
      return ((feed * 1000) / pop).toFixed(1);
    }
    return 0;
  };

  // --- VIEW: REKAP BULANAN ---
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
        
        groups[monthKey].eggs += (parseInt(rec.eggs) || 0);
        groups[monthKey].income += (parseInt(rec.eggSales) || 0);
        groups[monthKey].expense += recExpense;
        groups[monthKey].sick += (parseInt(rec.sick) || 0);
        groups[monthKey].dead += (parseInt(rec.dead) || 0);
        
        groups[monthKey].totalFeedKg += (parseFloat(rec.feedWeight) || 0);
        groups[monthKey].totalEggKg += (parseFloat(rec.soldWeight) || 0);
        
        if (rec.type === 'production' && rec.population > 0) {
           if (rec.feedWeight > 0) groups[monthKey].avgGramPerBird.push((rec.feedWeight * 1000) / rec.population);
           if (rec.eggs > 0) groups[monthKey].avgHD.push((rec.eggs / rec.population) * 100);
           if (rec.soldWeight > 0 && rec.eggs > 0) groups[monthKey].avgGramPerEgg.push((rec.soldWeight * 1000) / rec.eggs);
           if (rec.soldWeight > 0) groups[monthKey].avgKgPer1000.push((rec.soldWeight / rec.population) * 1000);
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
      if (monthlyStats.length === 0) return alert("Tidak ada data untuk didownload");
      const headers = ["Bulan", "Tahun", "Total Telur (Btr)", "Pemasukan (Rp)", "Pengeluaran (Rp)", "Profit (Rp)", "FCR", "HD (%)", "Gr/Ekor", "Gr/Butir", "Kg/1000", "Mortalitas"];
      const rows = monthlyStats.map(m => {
        const fcr = m.totalEggKg > 0 ? (m.totalFeedKg / m.totalEggKg).toFixed(2) : '-';
        const hd = m.avgHD.length > 0 ? (m.avgHD.reduce((a,b)=>a+b,0)/m.avgHD.length).toFixed(1) : '-';
        const gpBird = m.avgGramPerBird.length > 0 ? (m.avgGramPerBird.reduce((a,b)=>a+b,0)/m.avgGramPerBird.length).toFixed(1) : '-';
        const gpEgg = m.avgGramPerEgg.length > 0 ? (m.avgGramPerEgg.reduce((a,b)=>a+b,0)/m.avgGramPerEgg.length).toFixed(1) : '-';
        const kp1000 = m.avgKgPer1000.length > 0 ? (m.avgKgPer1000.reduce((a,b)=>a+b,0)/m.avgKgPer1000.length).toFixed(1) : '-';

        return [`"${m.monthLabel}"`, m.year, m.eggs, m.income, m.expense, m.income - m.expense, fcr, hd, gpBird, gpEgg, kp1000, m.dead];
      });
      downloadCSV([headers, ...rows], `Rekap_Bulanan_AyamBarokah_RofiAT_${new Date().toISOString().split('T')[0]}.csv`);
    };

    return (
      <div className="space-y-6">
        {selectedCoopId !== 'all' && (
           <div className="bg-blue-50 text-blue-800 p-4 rounded-xl border border-blue-200 text-sm flex items-start gap-2">
              <AlertCircle size={18} className="mt-0.5 shrink-0"/>
              <div><strong>Info:</strong> Menampilkan data khusus <strong>{getCoopName(parseInt(selectedCoopId))}</strong>. Biaya global tidak termasuk.</div>
           </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
           {yearlyStats.map(y => (
             <div key={y.year} className="bg-gradient-to-br from-amber-600 to-amber-700 text-white p-6 rounded-xl shadow-lg relative overflow-hidden">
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
                    <tr key={m.key} className="hover:bg-slate-50">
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

  const DashboardView = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title={selectedCoopId === 'all' ? "Net Profit" : "Pemasukan Telur"} value={formatIDR(totalProfit)} subtext={selectedCoopId === 'all' ? "Pemasukan - Pengeluaran Global" : "Belum dikurangi biaya Global"} icon={Coins} color="text-emerald-600" />
        <StatCard title="Total Telur" value={`${totalEggs} Butir`} subtext="Akumulasi produksi" icon={Egg} color="text-amber-500" />
        <StatCard title="Kesehatan Ayam" value={`${totalSick} Sakit / ${totalDead} Mati`} subtext="Pantau terus kandang" icon={Activity} color="text-rose-500" />
        <StatCard title="Total Pengeluaran" value={formatIDR(totalExpense)} subtext={selectedCoopId === 'all' ? "Biaya Operasional Global" : "Lihat di menu Global"} icon={TrendingUp} color="text-blue-500" />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <div>
            <h3 className="font-bold text-slate-800 text-lg">Riwayat Aktivitas Terakhir</h3>
            <p className="text-slate-500 text-sm">Filter: <span className="font-semibold text-amber-600">{selectedCoopId === 'all' ? 'Semua' : getCoopName(parseInt(selectedCoopId))}</span></p>
          </div>
          <button onClick={() => setActiveTab('laporan')} className="text-sm text-blue-600 hover:text-blue-700 font-medium">Lihat Laporan Lengkap</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 font-semibold uppercase">
              <tr>
                <th className="px-6 py-3">Tanggal</th>
                <th className="px-6 py-3">Tipe</th>
                <th className="px-6 py-3">Detail</th>
                <th className="px-6 py-3 text-right">Nominal</th>
                <th className="px-6 py-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRecords.slice(0, 5).map((record) => {
                const isExpense = record.type === 'expense';
                const totalRecordExpense = (record.feedCost || 0) + (record.medicineCost || 0) + (record.laborCost || 0) + (record.operationalCost || 0);
                return (
                  <tr key={record.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium text-slate-900">{record.date}</td>
                    <td className="px-6 py-4">
                      {isExpense ? (
                        <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-bold uppercase tracking-wide">Pengeluaran Global</span>
                      ) : (
                        <div className="flex flex-col"><span className="text-xs font-bold text-amber-700 uppercase">Produksi</span><span className="text-xs text-slate-500">{getCoopName(record.coopId)}</span></div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {isExpense ? <span className="text-slate-600 truncate max-w-[150px] block">{record.notes}</span> : (
                        <div>
                          <div className="flex items-center gap-2"><span className="font-bold text-amber-600">{record.eggs} btr</span></div>
                          {record.soldWeight > 0 && <div className="text-xs text-emerald-600 mt-0.5">Jual: {record.soldWeight} Kg</div>}
                        </div>
                      )}
                    </td>
                    <td className={`px-6 py-4 text-right font-bold ${isExpense ? 'text-red-500' : 'text-emerald-600'}`}>{isExpense ? `-${formatIDR(totalRecordExpense)}` : `+${formatIDR(record.eggSales)}`}</td>
                    <td className="px-6 py-4 text-center">{!isExpense && (record.sick > 0 || record.dead > 0) ? <span className="text-xs font-medium bg-red-100 text-red-800 px-2 py-0.5 rounded-full">Waspada</span> : <span className="text-slate-300">-</span>}</td>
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
      if (dateFilteredRecords.length === 0) return alert("Tidak ada data");
      const headers = ["Tanggal", "Tipe", "Kandang", "Produksi (Btr)", "Rusak (Btr)", "Berat Jual (Kg)", "Pakan (Kg)", "Populasi", "% HD", "Gr/Butir", "Kg/1000", "Gr/Ekor", "FCR", "Harga/Kg (Rp)", "Total Penjualan (Rp)", "Nama Pembeli", "Biaya Pakan (Rp)", "Biaya Obat (Rp)", "Gaji (Rp)", "Operasional (Rp)", "Sakit", "Mati", "Catatan"];
      
      const rows = dateFilteredRecords.map(r => {
        const isExpense = r.type === 'expense';
        const coopName = r.coopId === 'global' ? 'Global' : getCoopName(r.coopId);
        
        // Kalkulasi Indikator
        const fcr = (!isExpense && r.soldWeight > 0 && r.feedWeight > 0) ? (r.feedWeight / r.soldWeight).toFixed(2) : '';
        const gramPerBird = (!isExpense && r.population > 0 && r.feedWeight > 0) ? ((r.feedWeight * 1000) / r.population).toFixed(0) : '';
        const hd = (!isExpense && r.population > 0 && r.eggs > 0) ? ((r.eggs / r.population) * 100).toFixed(1) : '';
        const gramPerEgg = (!isExpense && r.eggs > 0 && r.soldWeight > 0) ? ((r.soldWeight * 1000) / r.eggs).toFixed(1) : '';
        const kgPer1000 = (!isExpense && r.population > 0 && r.soldWeight > 0) ? ((r.soldWeight / r.population) * 1000).toFixed(1) : '';

        return [
          r.date, isExpense ? 'Pengeluaran' : 'Produksi', `"${coopName}"`,
          r.eggs, r.damaged, r.soldWeight, r.feedWeight || '', r.population || '', hd, gramPerEgg, kgPer1000, gramPerBird, fcr,
          r.pricePerKg, r.eggSales, `"${r.buyerName || ''}"`,
          r.feedCost, r.medicineCost, r.laborCost, r.operationalCost,
          r.sick, r.dead, `"${r.notes || ''}"`
        ];
      });
      downloadCSV([headers, ...rows], `Laporan_Harian_AyamBarokah_RofiAT_${startDate || 'All'}.csv`);
    };

    return (
      <div className="space-y-4">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col md:flex-row gap-4 items-end md:items-center">
             <div className="flex items-center gap-2 text-sm text-slate-600 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200">
                <Filter size={16} /><span className="font-semibold">{selectedCoopId === 'all' ? 'Semua Data' : getCoopName(parseInt(selectedCoopId))}</span>
             </div>
             <div className="flex items-center gap-2">
               <div className="flex flex-col"><label className="text-[10px] uppercase font-bold text-slate-500 ml-1">Dari</label><input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="p-2 border border-slate-300 rounded-lg text-sm outline-none"/></div>
               <ArrowRight size={16} className="text-slate-400 mt-4"/>
               <div className="flex flex-col"><label className="text-[10px] uppercase font-bold text-slate-500 ml-1">Sampai</label><input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="p-2 border border-slate-300 rounded-lg text-sm outline-none"/></div>
               {(startDate || endDate) && <button onClick={() => {setStartDate(''); setEndDate('')}} className="mt-4 p-2 text-slate-400 hover:text-slate-600 bg-slate-100 rounded-lg"><RotateCcw size={16}/></button>}
             </div>
          </div>
          <button onClick={handleExportDaily} className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 font-bold text-sm flex items-center gap-2 shadow-sm"><Download size={18}/> Excel</button>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600 font-semibold uppercase">
                <tr>
                  <th className="px-4 py-3 w-[100px]">Tgl/Kandang</th>
                  <th className="px-4 py-3">Produksi & Pakan</th>
                  <th className="px-4 py-3 bg-blue-50 text-blue-800 border-l border-blue-100">Analisa Produksi</th>
                  <th className="px-4 py-3 bg-red-50 text-red-800 border-l border-red-100">Pengeluaran</th> 
                  <th className="px-4 py-3 text-right bg-emerald-50 border-l border-emerald-100">Pemasukan</th>
                  <th className="px-4 py-3 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {dateFilteredRecords.map((record) => {
                   const totalRecordExpense = (record.feedCost || 0) + (record.medicineCost || 0) + (record.laborCost || 0) + (record.operationalCost || 0);
                   const isExpense = record.type === 'expense';
                   
                   // Kalkulasi Indikator
                   const fcr = (!isExpense && record.soldWeight > 0 && record.feedWeight > 0) ? (record.feedWeight / record.soldWeight).toFixed(2) : '-';
                   const gramPerBird = (!isExpense && record.population > 0 && record.feedWeight > 0) ? ((record.feedWeight * 1000) / record.population).toFixed(0) : '-';
                   const hd = (!isExpense && record.population > 0 && record.eggs > 0) ? ((record.eggs / record.population) * 100).toFixed(1) : '-';
                   const gramPerEgg = (!isExpense && record.eggs > 0 && record.soldWeight > 0) ? ((record.soldWeight * 1000) / record.eggs).toFixed(1) : '-';
                   const kgPer1000 = (!isExpense && record.population > 0 && record.soldWeight > 0) ? ((record.soldWeight / record.population) * 1000).toFixed(1) : '-';

                   return (
                    <tr key={record.id} className="hover:bg-slate-50 align-top">
                      <td className="px-4 py-4">
                        <div className="font-medium text-slate-900">{record.date}</div>
                        <span className={`inline-block mt-1 px-2 py-0.5 rounded text-[10px] uppercase font-bold ${isExpense ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'}`}>{getCoopName(record.coopId)}</span>
                      </td>
                      <td className="px-4 py-4">
                        {!isExpense ? (
                          <>
                            <div className="font-bold text-amber-600">{record.eggs} btr</div>
                            {record.feedWeight > 0 && <div className="text-xs text-slate-500 mt-1">Pakan: {record.feedWeight} kg</div>}
                            {record.population > 0 && <div className="text-xs text-slate-400">Pop: {record.population} ekor</div>}
                          </>
                        ) : <span className="text-slate-300">-</span>}
                      </td>
                      
                      {/* Kolom Analisa (Baru) */}
                      <td className="px-4 py-4 bg-blue-50/30 border-l border-blue-50">
                        {!isExpense ? (
                          <div className="space-y-1 text-xs text-slate-600">
                             <div className="flex justify-between"><span>HD:</span> <span className="font-bold text-blue-700">{hd}%</span></div>
                             <div className="flex justify-between"><span>FCR:</span> <span className="font-bold">{fcr}</span></div>
                             <div className="flex justify-between"><span>Gr/Butir:</span> <span>{gramPerEgg}</span></div>
                             <div className="flex justify-between"><span>Gr/Ekor:</span> <span>{gramPerBird}</span></div>
                             <div className="flex justify-between border-t border-blue-100 pt-1 mt-1"><span>Kg/1000:</span> <span className="font-bold">{kgPer1000}</span></div>
                          </div>
                        ) : <span className="text-slate-300">-</span>}
                      </td>

                      <td className="px-4 py-4 bg-red-50/30 border-l border-red-50">
                        {isExpense ? (
                          <div className="text-xs text-slate-600">
                            <div className="font-bold text-red-600 mb-1">{formatIDR(totalRecordExpense)}</div>
                            <div>{record.feedCost > 0 ? 'Belanja Pakan' : record.laborCost > 0 ? 'Gaji' : 'Lainnya'}</div>
                          </div>
                        ) : <span className="text-slate-300 text-xs italic">-</span>}
                      </td>
                      <td className="px-4 py-4 text-right bg-emerald-50/30 border-l border-emerald-50">
                        {!isExpense ? (
                           <div>
                             <div className="font-bold text-emerald-600">{formatIDR(record.eggSales)}</div>
                             <div className="text-xs text-slate-500 mt-1">{record.soldWeight} kg</div>
                           </div>
                        ) : <span className="text-slate-300">-</span>}
                      </td>
                      <td className="px-4 py-4 text-center"><button type="button" onClick={() => handleDelete(record.id)} className="text-red-400 hover:text-red-600 p-2 hover:bg-red-50 rounded-full"><Trash2 size={16} /></button></td>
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

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      {loadError && (
        <div className="bg-red-50 text-red-700 border-b border-red-200 text-sm px-4 py-2">
          {loadError}
        </div>
      )}
      <header className="bg-amber-600 text-white shadow-lg sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2"><div className="bg-white p-1.5 rounded-lg"><Feather className="text-amber-600" size={24} /></div><div className="hidden sm:block"><h1 className="text-xl font-bold tracking-tight">Ayam Petelur Barokah by Rofi_AT</h1><p className="text-xs text-amber-100 -mt-1">Sistem Terpusat</p></div></div>
          <div className="flex-1 max-w-xs mx-4 space-y-1">
            <div className="relative"><select value={selectedCoopId} onChange={(e) => setSelectedCoopId(e.target.value)} className="w-full appearance-none bg-amber-700 border border-amber-500 text-white py-2 px-4 pr-8 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-400"><option value="all">🏢 Semua Data (Global)</option>{coops.map(coop => (<option key={coop.id} value={coop.id}>🏠 {coop.name}</option>))}</select><div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-amber-200"><svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg></div></div>
            {syncStatus.message && (
              <div className={`text-[11px] font-medium ${syncStatus.type === 'error' ? 'text-rose-200' : syncStatus.type === 'loading' ? 'text-amber-200' : 'text-emerald-100'}`}>
                {syncStatus.message}
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => openModal('production')} className="bg-white text-amber-600 px-3 py-2 rounded-lg font-bold text-sm flex items-center gap-1 hover:bg-amber-50 shadow-sm"><PlusCircle size={18} /><span className="hidden sm:inline">Produksi</span></button>
            <button onClick={() => openModal('expense')} className="bg-blue-600 text-white px-3 py-2 rounded-lg font-bold text-sm flex items-center gap-1 hover:bg-blue-700 shadow-sm"><ShoppingBag size={18} /><span className="hidden sm:inline">Pengeluaran</span></button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex space-x-1 bg-white p-1 rounded-xl shadow-sm border border-slate-200 w-fit">
            <button onClick={() => setActiveTab('dashboard')} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'dashboard' ? 'bg-amber-100 text-amber-800' : 'text-slate-500 hover:text-slate-700'}`}><Grid size={16}/> Dashboard</button>
            <button onClick={() => setActiveTab('laporan')} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'laporan' ? 'bg-amber-100 text-amber-800' : 'text-slate-500 hover:text-slate-700'}`}><Calendar size={16}/> Harian & Laporan</button>
            <button onClick={() => setActiveTab('bulanan')} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'bulanan' ? 'bg-amber-100 text-amber-800' : 'text-slate-500 hover:text-slate-700'}`}><BarChart3 size={16}/> Rekap Bulanan</button>
          </div>
          <button onClick={() => setShowCoopModal(true)} className="text-sm text-slate-500 hover:text-amber-600 font-medium flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-slate-200 hover:border-amber-300 transition-all shadow-sm"><Home size={16}/> Kelola Kandang ({coops.length})</button>
        </div>
        {activeTab === 'dashboard' ? <DashboardView /> : activeTab === 'laporan' ? <LaporanView /> : <BulananView />}
      </main>

      {/* Modal Input */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden my-8">
            <div className={`px-6 py-4 flex justify-between items-center text-white ${inputMode === 'expense' ? 'bg-blue-600' : 'bg-amber-600'}`}>
              <h2 className="text-lg font-bold flex items-center gap-2">{inputMode === 'expense' ? <ShoppingBag size={20}/> : <Egg size={20} />}{inputMode === 'expense' ? 'Catat Pengeluaran Global' : 'Catat Produksi Harian'}</h2>
              <button onClick={() => setShowModal(false)} className="hover:bg-white/20 p-1 rounded-full"><X size={20}/></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6">
              {inputMode === 'production' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div><label className="block text-sm font-bold text-slate-700 mb-1">Pilih Kandang <span className="text-red-500">*</span></label><select required name="coopId" value={formData.coopId} onChange={handleInputChange} className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 bg-white"><option value="">-- Pilih Kandang --</option>{coops.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Tanggal</label><input required type="date" name="date" value={formData.date} onChange={handleInputChange} className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500" /></div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                     <div className="space-y-4 border p-4 rounded-xl border-amber-100 bg-amber-50/50">
                        <h3 className="font-bold text-amber-800 text-sm flex items-center gap-2"><Egg size={16}/> Produksi Telur</h3>
                        <div><label className="block text-xs font-medium text-slate-600 mb-1">Jumlah Telur (Butir)</label><input type="number" placeholder="0" name="eggs" value={formData.eggs} onChange={handleInputChange} className="w-full p-2 border border-slate-300 rounded-lg" /></div>
                        <div><label className="block text-xs font-medium text-slate-600 mb-1">Rusak/Pecah</label><input type="number" placeholder="0" name="damaged" value={formData.damaged} onChange={handleInputChange} className="w-full p-2 border border-slate-300 rounded-lg" /></div>
                        <div className="pt-2 mt-2 border-t border-amber-200 space-y-2">
                          <div>
                            <label className="block text-xs font-bold text-amber-900 mb-1 flex items-center gap-1"><Calculator size={12}/> Konsumsi Pakan (Kg)</label>
                            <input type="number" step="0.1" placeholder="Pakan dihabiskan hari ini" name="feedWeight" value={formData.feedWeight} onChange={handleInputChange} className="w-full p-2 border border-amber-300 rounded-lg bg-white" />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-amber-900 mb-1">Total Populasi Ayam (Ekor)</label>
                            <input type="number" placeholder="Jumlah ayam saat ini" name="population" value={formData.population} onChange={handleInputChange} className="w-full p-2 border border-amber-300 rounded-lg bg-white" />
                          </div>
                          {calculateGramPerBird() > 0 && (
                            <div className="text-xs bg-white p-2 rounded border border-amber-200 text-amber-800 font-medium">
                               Estimasi: <span className="font-bold text-lg">{calculateGramPerBird()}</span> gram/ekor
                            </div>
                          )}
                        </div>
                     </div>
                     <div className="space-y-4 border p-4 rounded-xl border-emerald-100 bg-emerald-50/50">
                        <h3 className="font-bold text-emerald-800 text-sm flex items-center gap-2"><Scale size={16}/> Penjualan (Timbangan)</h3>
                        <div className="grid grid-cols-2 gap-3">
                           <div><label className="block text-xs font-medium text-slate-600 mb-1">Berat Terjual (Kg)</label><input type="number" step="0.1" placeholder="0.0" name="soldWeight" value={formData.soldWeight} onChange={handleInputChange} className="w-full p-2 border border-slate-300 rounded-lg" /></div>
                           <div><label className="block text-xs font-medium text-slate-600 mb-1">Harga per Kg</label><input type="number" placeholder="0" name="pricePerKg" value={formData.pricePerKg} onChange={handleInputChange} className="w-full p-2 border border-slate-300 rounded-lg" /></div>
                        </div>
                        <div><label className="block text-xs font-medium text-slate-600 mb-1">Nama Pembeli / Pelanggan</label><input type="text" placeholder="Contoh: Pak Budi / Warung A" name="buyerName" value={formData.buyerName} onChange={handleInputChange} className="w-full p-2 border border-slate-300 rounded-lg" /></div>
                        <div><label className="block text-xs font-medium text-emerald-700 mb-1 font-bold">Total Penjualan (Otomatis)</label><div className="relative"><span className="absolute left-3 top-2 text-slate-400 text-sm">Rp</span><input disabled type="text" value={formatIDR(formData.eggSales).replace('Rp', '').trim()} className="w-full pl-9 p-2 border border-emerald-300 bg-emerald-50 text-emerald-800 font-bold rounded-lg" /></div></div>
                     </div>
                  </div>
                   <div className="border p-4 rounded-xl border-red-100 bg-red-50/50">
                      <h3 className="font-bold text-red-800 text-sm flex items-center gap-2 mb-3"><Activity size={16}/> Kesehatan Ayam</h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div><label className="block text-xs font-medium text-slate-600 mb-1">Ayam Sakit</label><input type="number" placeholder="0" name="sick" value={formData.sick} onChange={handleInputChange} className="w-full p-2 border border-slate-300 rounded-lg" /></div>
                        <div><label className="block text-xs font-medium text-slate-600 mb-1">Ayam Mati</label><input type="number" placeholder="0" name="dead" value={formData.dead} onChange={handleInputChange} className="w-full p-2 border border-slate-300 rounded-lg" /></div>
                      </div>
                   </div>
                </div>
              )}
              {inputMode === 'expense' && (
                <div className="space-y-6">
                  <div><label className="block text-sm font-medium text-slate-700 mb-1">Tanggal Transaksi</label><input required type="date" name="date" value={formData.date} onChange={handleInputChange} className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500" /></div>
                  <div className="border p-4 rounded-xl border-blue-100 bg-blue-50/30">
                     <h3 className="font-bold text-blue-800 text-sm flex items-center gap-2 mb-4"><ShoppingBag size={16}/> Rincian Belanja / Pengeluaran</h3>
                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div><label className="block text-xs font-medium text-slate-600 mb-1">Pembelian Pakan</label><div className="relative"><span className="absolute left-3 top-2 text-slate-400 text-sm">Rp</span><input type="number" placeholder="0" name="feedCost" value={formData.feedCost} onChange={handleInputChange} className="w-full pl-9 p-2 border border-slate-300 rounded-lg" /></div></div>
                        <div><label className="block text-xs font-medium text-slate-600 mb-1">Obat & Vitamin</label><div className="relative"><span className="absolute left-3 top-2 text-slate-400 text-sm">Rp</span><input type="number" placeholder="0" name="medicineCost" value={formData.medicineCost} onChange={handleInputChange} className="w-full pl-9 p-2 border border-slate-300 rounded-lg" /></div></div>
                        <div><label className="block text-xs font-medium text-slate-600 mb-1 flex items-center gap-1"><Users size={12}/> Gaji Karyawan</label><div className="relative"><span className="absolute left-3 top-2 text-slate-400 text-sm">Rp</span><input type="number" placeholder="0" name="laborCost" value={formData.laborCost} onChange={handleInputChange} className="w-full pl-9 p-2 border border-slate-300 rounded-lg" /></div></div>
                        <div><label className="block text-xs font-medium text-slate-600 mb-1 flex items-center gap-1"><Zap size={12}/> Operasional (Listrik/Air/Sekam)</label><div className="relative"><span className="absolute left-3 top-2 text-slate-400 text-sm">Rp</span><input type="number" placeholder="0" name="operationalCost" value={formData.operationalCost} onChange={handleInputChange} className="w-full pl-9 p-2 border border-slate-300 rounded-lg" /></div></div>
                     </div>
                  </div>
                </div>
              )}
              <div className="mt-4"><label className="block text-sm font-medium text-slate-700 mb-1">Catatan / Keterangan</label><textarea rows="2" name="notes" placeholder={inputMode === 'expense' ? "Contoh: Beli pakan 50 sak merek A..." : "Catatan produksi..."} value={formData.notes} onChange={handleInputChange} className="w-full p-2 border border-slate-300 rounded-lg text-sm"></textarea></div>
              <div className="flex justify-end gap-3 pt-6 border-t border-slate-100 mt-6">
                <button type="button" onClick={() => setShowModal(false)} className="px-5 py-2.5 text-rose-600 bg-rose-50 hover:bg-rose-100 font-bold rounded-lg transition-colors flex items-center gap-2"><LogOut size={18}/> Keluar</button>
                <button type="submit" className={`px-5 py-2.5 text-white font-bold rounded-lg shadow-md hover:shadow-lg transition-all flex items-center gap-2 ${inputMode === 'expense' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-amber-600 hover:bg-amber-700'}`}><Save size={18} /> {inputMode === 'expense' ? 'Simpan Pengeluaran' : 'Simpan Data Produksi'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showCoopModal && (
         <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-6">
              <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2"><Home className="text-amber-600"/> Tambah Kandang Baru</h2>
              <div className="space-y-4">
                {coops.map(c => (
                  <div key={c.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                    <span className="font-medium text-slate-700">{c.name}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs bg-slate-200 px-2 py-1 rounded text-slate-500">ID: {c.id}</span>
                      <button type="button" onClick={() => handleDeleteCoop(c.id)} className="text-red-400 hover:text-red-600 p-1 hover:bg-red-50 rounded"><Trash2 size={16}/></button>
                    </div>
                  </div>
                ))}
                <div className="pt-4 border-t border-slate-100"><label className="block text-sm font-medium text-slate-700 mb-2">Nama Kandang Baru</label><div className="flex gap-2"><input type="text" value={newCoopName} onChange={(e) => setNewCoopName(e.target.value)} placeholder="Contoh: Kandang C" className="flex-1 p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"/><button onClick={handleAddCoop} className="bg-amber-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-amber-700">Tambah</button></div></div>
              </div>
              <div className="mt-6 flex justify-end"><button onClick={() => setShowCoopModal(false)} className="text-slate-500 hover:text-slate-700 font-medium">Tutup</button></div>
            </div>
         </div>
      )}
    </div>
  );
}
