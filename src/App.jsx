import { useState, useEffect } from 'react';
import { Home, BarChart2, Settings, Download, Trash2, FileText, Calendar, TrendingUp, Menu, LogOut, Package } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import * as XLSX from 'xlsx';

// Nhúng kết nối Firebase
import { db } from './firebase';
import { collection, addDoc, deleteDoc, doc, onSnapshot, query, orderBy } from 'firebase/firestore';

// Component Icon Bao Cám tự vẽ bằng SVG cho giống thiết kế
const SackIcon = ({ fillColor }) => (
  <svg width="48" height="48" viewBox="0 0 24 24" fill={fillColor} xmlns="http://www.w3.org/2000/svg">
    <path d="M6 4L5 18C4.5 21 7 22 12 22C17 22 19.5 21 19 18L18 4C18 2.5 16 2 12 2C8 2 6 2.5 6 4Z" fillOpacity="0.9"/>
    <path d="M4 8H20" stroke="white" strokeWidth="1.5" strokeLinecap="round" opacity="0.5"/>
    <path d="M9 14H15" stroke="white" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [historyData, setHistoryData] = useState([]);
  const [formData, setFormData] = useState({
    ngay: new Date().toISOString().split('T')[0],
    f902: '', f903: '', f904: '', ghiChu: ''
  });

  // Đồng bộ Firebase
  useEffect(() => {
    const q = query(collection(db, "camGrin"), orderBy("ngay", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        firebaseId: doc.id,
        ...doc.data()
      }));
      setHistoryData(data);
    });
    return () => unsubscribe();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const tongBaoForm = (parseInt(formData.f902) || 0) + (parseInt(formData.f903) || 0) + (parseInt(formData.f904) || 0);

  const luuDuLieu = async () => {
    if (tongBaoForm === 0) {
      alert("Bố/mẹ chưa nhập số lượng bao cám nào ạ!");
      return;
    }
    const newEntry = {
      id: Date.now(),
      ngay: formData.ngay,
      f902: parseInt(formData.f902) || 0,
      f903: parseInt(formData.f903) || 0,
      f904: parseInt(formData.f904) || 0,
      tong: tongBaoForm,
      ghiChu: formData.ghiChu
    };

    try {
      await addDoc(collection(db, "camGrin"), newEntry);
      setFormData(prev => ({ ...prev, f902: '', f903: '', f904: '', ghiChu: '' }));
    } catch (e) {
      alert("Lỗi kết nối mạng: " + e.message);
    }
  };

  const xoaDuLieu = async (firebaseId) => {
    if (window.confirm("Xóa bản ghi này khỏi sổ?")) {
      await deleteDoc(doc(db, "camGrin", firebaseId));
    }
  };

  const xuatExcel = () => {
    if (historyData.length === 0) return alert("Sổ đang trống!");
    const dataToExport = historyData.map(item => ({
      "Ngày nhận": new Date(item.ngay).toLocaleDateString('vi-VN'),
      "F902": item.f902, "F903": item.f903, "F904": item.f904,
      "Tổng": item.tong, "Ghi chú": item.ghiChu
    }));
    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "SoCam");
    XLSX.writeFile(workbook, "So_Nhap_Cam_GRIN.xlsx");
  };

  // --- HÀM TÍNH TOÁN THỐNG KÊ NHANH ---
  const getThongKeNhanh = () => {
    const today = new Date().toISOString().split('T')[0];
    const tongHomNay = historyData.filter(i => i.ngay === today).reduce((s, i) => s + i.tong, 0);
    const tongTatCa = historyData.reduce((s, i) => s + i.tong, 0);
    const soLanNhap = historyData.length;
    return { tongHomNay, tongTatCa, soLanNhap };
  };
  const stats = getThongKeNhanh();

  // ================= TÀI NGUYÊN UI GIAO DIỆN ================= //

  const renderDashboard = () => (
    <div className="animate-fade-in">
      {/* KHU VỰC CHÍNH: FORM & LỊCH SỬ DỌC NHAU TRÊN DESKTOP */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        
        {/* CỘT TRÁI: FORM NHẬP LIỆU */}
        <div className="lg:col-span-7 bg-white rounded-2xl shadow-sm border border-gray-100 p-5 md:p-6">
          <h2 className="font-bold text-gray-800 text-lg mb-5 flex items-center gap-2 uppercase tracking-wide">
            <span className="w-2 h-6 bg-emerald-600 rounded-full"></span> NHẬP THÔNG TIN
          </h2>
          
          <div className="space-y-6">
            <div>
              <label className="block text-gray-700 font-semibold mb-2">Ngày nhập</label>
              <input type="date" name="ngay" value={formData.ngay} onChange={handleChange}
                className="w-full md:w-1/2 p-3 border border-gray-200 rounded-xl bg-gray-50 focus:ring-2 focus:ring-emerald-500 outline-none transition-all" />
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-3">Số lượng từng loại (Bao)</label>
              <div className="grid grid-cols-3 gap-3 md:gap-4">
                {/* F902 */}
                <div className="border border-gray-200 bg-green-50/30 rounded-2xl p-4 flex flex-col items-center hover:shadow-md transition-shadow">
                  <span className="text-green-700 font-bold mb-2">F902</span>
                  <SackIcon fillColor="#16a34a" />
                  <div className="mt-4 flex items-center justify-center bg-white border border-gray-200 rounded-lg overflow-hidden w-full">
                    <input type="number" name="f902" value={formData.f902} onChange={handleChange} placeholder="0" 
                      className="w-full p-2 text-center text-lg font-bold outline-none" />
                    <span className="pr-3 text-gray-400 text-sm">Bao</span>
                  </div>
                </div>
                {/* F903 */}
                <div className="border border-gray-200 bg-blue-50/30 rounded-2xl p-4 flex flex-col items-center hover:shadow-md transition-shadow">
                  <span className="text-blue-700 font-bold mb-2">F903</span>
                  <SackIcon fillColor="#2563eb" />
                  <div className="mt-4 flex items-center justify-center bg-white border border-gray-200 rounded-lg overflow-hidden w-full">
                    <input type="number" name="f903" value={formData.f903} onChange={handleChange} placeholder="0" 
                      className="w-full p-2 text-center text-lg font-bold outline-none" />
                    <span className="pr-3 text-gray-400 text-sm">Bao</span>
                  </div>
                </div>
                {/* F904 */}
                <div className="border border-gray-200 bg-orange-50/30 rounded-2xl p-4 flex flex-col items-center hover:shadow-md transition-shadow">
                  <span className="text-orange-600 font-bold mb-2">F904</span>
                  <SackIcon fillColor="#ea580c" />
                  <div className="mt-4 flex items-center justify-center bg-white border border-gray-200 rounded-lg overflow-hidden w-full">
                    <input type="number" name="f904" value={formData.f904} onChange={handleChange} placeholder="0" 
                      className="w-full p-2 text-center text-lg font-bold outline-none" />
                    <span className="pr-3 text-gray-400 text-sm">Bao</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-emerald-50 text-emerald-800 text-center py-3 rounded-xl font-bold text-lg border border-emerald-100">
              Tổng cộng: <span className="text-2xl text-emerald-600 mx-2">{tongBaoForm}</span> Bao
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">Ghi chú (Tình trạng, sai sót...)</label>
              <input type="text" name="ghiChu" value={formData.ghiChu} onChange={handleChange} placeholder="VD: chở lộn cám, 15 chiều..."
                className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 focus:ring-2 focus:ring-emerald-500 outline-none" />
            </div>

            <button onClick={luuDuLieu} className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-lg p-4 rounded-xl shadow-lg shadow-emerald-700/30 flex items-center justify-center gap-2 transition-transform active:scale-95">
              <Package size={22} /> LƯU VÀO SỔ
            </button>
          </div>
        </div>

        {/* CỘT PHẢI: LỊCH SỬ GẦN ĐÂY */}
        <div className="lg:col-span-5 bg-white rounded-2xl shadow-sm border border-gray-100 p-5 md:p-6 flex flex-col h-full max-h-[800px]">
          <div className="flex justify-between items-center mb-5">
            <h2 className="font-bold text-gray-800 text-lg flex items-center gap-2 uppercase tracking-wide">
              <span className="w-2 h-6 bg-emerald-600 rounded-full"></span> LỊCH SỬ GẦN ĐÂY
            </h2>
            <button onClick={() => setActiveTab('manage')} className="text-emerald-600 text-sm font-semibold hover:underline bg-emerald-50 px-3 py-1 rounded-lg">
              Xem tất cả
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin">
            {historyData.slice(0, 5).map(item => (
              <div key={item.firebaseId} className="border border-gray-100 bg-white shadow-sm p-4 rounded-xl border-l-4 border-l-emerald-600 hover:bg-gray-50 transition-colors">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <div className="font-bold text-gray-800">{new Date(item.ngay).toLocaleDateString('vi-VN')}</div>
                  </div>
                  <div className="flex gap-2 text-xs font-bold">
                    {item.f902 > 0 && <span className="text-green-700 bg-green-50 px-2 py-1 rounded-md border border-green-100">F902: {item.f902}</span>}
                    {item.f903 > 0 && <span className="text-blue-700 bg-blue-50 px-2 py-1 rounded-md border border-blue-100">F903: {item.f903}</span>}
                    {item.f904 > 0 && <span className="text-orange-700 bg-orange-50 px-2 py-1 rounded-md border border-orange-100">F904: {item.f904}</span>}
                  </div>
                </div>
                <div className="flex justify-between items-center mt-2 pt-2 border-t border-gray-50">
                  <div className="text-red-600 font-bold">Tổng: {item.tong} Bao</div>
                  <button onClick={() => xoaDuLieu(item.firebaseId)} className="text-red-500 hover:bg-red-50 p-1.5 rounded-lg transition-colors">
                    <Trash2 size={18} />
                  </button>
                </div>
                {item.ghiChu && <div className="mt-2 text-sm text-gray-500 italic">📝 {item.ghiChu}</div>}
              </div>
            ))}
            {historyData.length === 0 && <p className="text-center text-gray-400 mt-10">Sổ đang trống</p>}
          </div>
        </div>
      </div>

      {/* THỐNG KÊ NHANH (NẰM NGANG) */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 md:p-6 mb-6">
        <h2 className="font-bold text-gray-800 text-lg mb-5 flex items-center gap-2 uppercase tracking-wide">
          <span className="w-2 h-6 bg-emerald-600 rounded-full"></span> THỐNG KÊ NHANH
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="border border-gray-100 bg-gray-50/50 rounded-xl p-4 relative overflow-hidden">
            <div className="text-gray-500 font-semibold mb-1 text-sm">Tổng bao hôm nay</div>
            <div className="text-3xl font-black text-emerald-600">{stats.tongHomNay} <span className="text-sm font-normal text-gray-500">Bao</span></div>
            <Calendar className="absolute right-4 bottom-4 text-emerald-100 opacity-50" size={40} />
          </div>
          <div className="border border-gray-100 bg-gray-50/50 rounded-xl p-4 relative overflow-hidden">
            <div className="text-gray-500 font-semibold mb-1 text-sm">Tổng tất cả trong sổ</div>
            <div className="text-3xl font-black text-blue-600">{stats.tongTatCa} <span className="text-sm font-normal text-gray-500">Bao</span></div>
            <TrendingUp className="absolute right-4 bottom-4 text-blue-100 opacity-50" size={40} />
          </div>
          <div className="border border-gray-100 bg-gray-50/50 rounded-xl p-4 relative overflow-hidden">
            <div className="text-gray-500 font-semibold mb-1 text-sm">Tổng F902</div>
            <div className="text-3xl font-black text-green-600">{historyData.reduce((s, i) => s + i.f902, 0)}</div>
          </div>
          <div className="border border-gray-100 bg-gray-50/50 rounded-xl p-4 relative overflow-hidden">
            <div className="text-gray-500 font-semibold mb-1 text-sm">Số lần nhập kho</div>
            <div className="text-3xl font-black text-orange-600">{stats.soLanNhap} <span className="text-sm font-normal text-gray-500">Lần</span></div>
            <FileText className="absolute right-4 bottom-4 text-orange-100 opacity-50" size={40} />
          </div>
        </div>
      </div>
    </div>
  );

  const renderManage = () => (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 md:p-6 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <h2 className="font-bold text-gray-800 text-lg flex items-center gap-2 uppercase tracking-wide">
          <span className="w-2 h-6 bg-emerald-600 rounded-full"></span> QUẢN LÝ TẤT CẢ DỮ LIỆU
        </h2>
        <button onClick={xuatExcel} className="w-full md:w-auto flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-3 rounded-xl shadow-md transition-all">
          <Download size={20} /> XUẤT FILE EXCEL
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-200">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-emerald-50 text-emerald-800 border-b border-emerald-100">
              <th className="p-4 font-bold whitespace-nowrap">Ngày nhập</th>
              <th className="p-4 font-bold text-center">F902</th>
              <th className="p-4 font-bold text-center">F903</th>
              <th className="p-4 font-bold text-center">F904</th>
              <th className="p-4 font-bold text-center text-red-600">Tổng</th>
              <th className="p-4 font-bold w-1/3">Ghi chú</th>
              <th className="p-4 font-bold text-center">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {historyData.map(item => (
              <tr key={item.firebaseId} className="hover:bg-gray-50 transition-colors">
                <td className="p-4 font-semibold text-gray-700 whitespace-nowrap">{new Date(item.ngay).toLocaleDateString('vi-VN')}</td>
                <td className="p-4 text-center text-green-700 font-medium">{item.f902 || '-'}</td>
                <td className="p-4 text-center text-blue-700 font-medium">{item.f903 || '-'}</td>
                <td className="p-4 text-center text-orange-600 font-medium">{item.f904 || '-'}</td>
                <td className="p-4 text-center font-bold text-red-600">{item.tong}</td>
                <td className="p-4 text-gray-600 text-sm max-w-xs truncate" title={item.ghiChu}>{item.ghiChu || '-'}</td>
                <td className="p-4 text-center">
                  <button onClick={() => xoaDuLieu(item.firebaseId)} className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition-colors">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f3f4f6] font-sans flex flex-col md:flex-row pb-20 md:pb-0">
      
      {/* SIDEBAR MÁY TÍNH (Chỉ hiện trên Desktop) */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-gray-200 h-screen sticky top-0 shadow-sm z-20">
        <div className="p-6 bg-emerald-800 text-white flex items-center gap-3">
          <Package size={28} />
          <h1 className="text-xl font-black tracking-wider uppercase">Sổ Cám GRIN</h1>
        </div>
        <div className="flex flex-col p-4 gap-2 mt-4 flex-1">
          <button onClick={() => setActiveTab('home')} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeTab === 'home' ? 'bg-emerald-50 text-emerald-700' : 'text-gray-500 hover:bg-gray-50'}`}>
            <Home size={20} /> Nhập Cám & Tổng Quan
          </button>
          <button onClick={() => setActiveTab('manage')} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeTab === 'manage' ? 'bg-emerald-50 text-emerald-700' : 'text-gray-500 hover:bg-gray-50'}`}>
            <FileText size={20} /> Quản Lý & Xuất Excel
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col min-h-screen w-full overflow-hidden">
        
        {/* HEADER ĐIỆN THOẠI & TABLET */}
        <header className="md:hidden bg-emerald-800 text-white p-4 sticky top-0 z-20 shadow-md flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Package size={24} />
            <h1 className="text-lg font-black tracking-wider uppercase">SỔ CÁM GRIN</h1>
          </div>
          <div className="text-sm font-medium bg-emerald-900/50 px-3 py-1 rounded-full">
            {new Date().toLocaleDateString('vi-VN')}
          </div>
        </header>

        {/* HEADER DESKTOP PHỤ (Hiển thị ngày giờ) */}
        <header className="hidden md:flex justify-end items-center bg-white border-b border-gray-200 px-8 py-4 sticky top-0 z-10">
          <div className="flex items-center gap-4 text-gray-600 font-semibold">
            <Calendar size={18} className="text-emerald-600"/> {new Date().toLocaleDateString('vi-VN')}
            <div className="w-px h-6 bg-gray-300"></div>
            <div className="flex items-center gap-2 bg-gray-100 px-3 py-1.5 rounded-full text-sm">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span> Online
            </div>
          </div>
        </header>

        {/* VÙNG CHỨA NỘI DUNG ĐỘNG */}
        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          {activeTab === 'home' ? renderDashboard() : renderManage()}
        </main>
      </div>

      {/* BOTTOM NAV ĐIỆN THOẠI (Chỉ hiện trên Mobile) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-[0_-5px_15px_-10px_rgba(0,0,0,0.1)] z-30 pb-safe">
        <div className="flex justify-around max-w-md mx-auto">
          <button onClick={() => setActiveTab('home')} className={`flex flex-col items-center py-3 w-1/2 transition-colors ${activeTab === 'home' ? 'text-emerald-700' : 'text-gray-400'}`}>
            <Home size={24} className={activeTab === 'home' ? 'fill-emerald-100' : ''} />
            <span className="text-[11px] font-bold mt-1">Tổng Quan</span>
          </button>
          <button onClick={() => setActiveTab('manage')} className={`flex flex-col items-center py-3 w-1/2 transition-colors ${activeTab === 'manage' ? 'text-emerald-700' : 'text-gray-400'}`}>
            <FileText size={24} />
            <span className="text-[11px] font-bold mt-1">Danh Sách</span>
          </button>
        </div>
      </div>

    </div>
  );
}