import { useEffect, useState } from "react";
import { getPatientStats, getRevenue, getRevenueExport } from "../api";
import * as XLSX from "xlsx-js-style";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

function Dashboard() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isAdmin = user.role === "admin";
  const [revenueMonth, setRevenueMonth] = useState("");
  const [stats, setStats] = useState({ total: 0, today: 0, this_month: 0 });
  const [revenue, setRevenue] = useState({ today: 0, this_month: 0, all_time: 0 });
  const [chartData, setChartData] = useState([]);
  const [chartMode, setChartMode] = useState("daily");
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      const res = await getPatientStats();
      if (res.status === "success") setStats(res.data);
    };
    fetchStats();
  }, []);

  useEffect(() => {
    if (!isAdmin) return;
    const fetchRevenue = async () => {
      const res = await getRevenue("summary");
      if (res.status === "success") setRevenue(res.data);
    };
    fetchRevenue();
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin) return;
    const fetchChart = async () => {
      const res = await getRevenue(chartMode);
      if (res.status === "success") setChartData(res.data);
    };
    fetchChart();
  }, [isAdmin, chartMode]);

  const formatRupiah = (n) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n);

  // Download data pendapatan ke Excel
  const handleDownloadRevenue = async (month = "") => {
    setDownloading(true);
    try {
      const res = await getRevenueExport(month);
      if (res.status !== "success") {
        alert(res.message || "Gagal mengambil data pendapatan");
        return;
      }

      const rows = res.data;
      const exportDate = new Date().toLocaleString("id-ID");

      // ===== Style reusable =====
      const titleStyle = {
        font: { bold: true, sz: 14, color: { rgb: "0172DB" } },
        alignment: { horizontal: "center", vertical: "center" },
      };
      const subtitleStyle = {
        font: { sz: 10, color: { rgb: "666666" } },
        alignment: { horizontal: "center" },
      };
      const headerStyle = {
        font: { bold: true, sz: 11, color: { rgb: "FFFFFF" } },
        fill: { fgColor: { rgb: "0172DB" } },
        alignment: { horizontal: "center", vertical: "center" },
        border: {
          top: { style: "thin", color: { rgb: "CCCCCC" } },
          bottom: { style: "thin", color: { rgb: "CCCCCC" } },
          left: { style: "thin", color: { rgb: "CCCCCC" } },
          right: { style: "thin", color: { rgb: "CCCCCC" } },
        },
      };
      const cellBorder = {
        top: { style: "thin", color: { rgb: "E0E0E0" } },
        bottom: { style: "thin", color: { rgb: "E0E0E0" } },
        left: { style: "thin", color: { rgb: "E0E0E0" } },
        right: { style: "thin", color: { rgb: "E0E0E0" } },
      };
      const dataStyle = { font: { sz: 10 }, border: cellBorder, alignment: { vertical: "center" } };
      const numStyle = {
        font: { sz: 10 },
        border: cellBorder,
        alignment: { horizontal: "left", vertical: "center" },
        numFmt: '"Rp "#,##0',
      };
      const totalLabelStyle = {
        font: { bold: true, sz: 11 },
        alignment: { horizontal: "right" },
        fill: { fgColor: { rgb: "F0F7FF" } },
        border: cellBorder,
      };
      const totalNumStyle = {
        font: { bold: true, sz: 11, color: { rgb: "0172DB" } },
        alignment: { horizontal: "left" },
        fill: { fgColor: { rgb: "F0F7FF" } },
        border: cellBorder,
        numFmt: '"Rp "#,##0',
      };

      // ===== Susun data =====
      const aoa = [["LAPORAN PENDAPATAN"], ["RS Dental Care — drg. Rahmalita Sari"], [`Tanggal export: ${exportDate}`], [], ["No", "Tanggal", "Nama Pasien", "Keterangan", "Jumlah", "Dicatat Oleh"]];

      let total = 0;
      rows.forEach((t, i) => {
        const amount = Number(t.amount) || 0;
        total += amount;
        aoa.push([i + 1, new Date(t.created_at).toLocaleString("id-ID"), t.nama_pasien || "-", t.description || "-", amount, t.dicatat_oleh || "-"]);
      });
      aoa.push(["", "", "", "TOTAL", total, ""]);

      const ws = XLSX.utils.aoa_to_sheet(aoa);

      // ===== Terapkan style per sel =====
      const headerRow = 4; // baris header (0-based)
      const firstData = 5; // baris data pertama
      const totalRow = firstData + rows.length;

      // Judul
      if (ws["A1"]) ws["A1"].s = titleStyle;
      if (ws["A2"]) ws["A2"].s = subtitleStyle;
      if (ws["A3"]) ws["A3"].s = subtitleStyle;

      // Header
      for (let c = 0; c < 6; c++) {
        const addr = XLSX.utils.encode_cell({ r: headerRow, c });
        if (ws[addr]) ws[addr].s = headerStyle;
      }

      // Baris data
      for (let r = firstData; r < totalRow; r++) {
        for (let c = 0; c < 6; c++) {
          const addr = XLSX.utils.encode_cell({ r, c });
          if (!ws[addr]) continue;
          if (c === 0) ws[addr].s = { ...dataStyle, alignment: { horizontal: "center", vertical: "center" } };
          else if (c === 4) ws[addr].s = numStyle;
          else ws[addr].s = dataStyle;
        }
      }

      // Baris TOTAL
      for (let c = 0; c < 6; c++) {
        const addr = XLSX.utils.encode_cell({ r: totalRow, c });
        if (!ws[addr]) continue;
        if (c === 4) ws[addr].s = totalNumStyle;
        else if (c === 3) ws[addr].s = totalLabelStyle;
        else ws[addr].s = { fill: { fgColor: { rgb: "F0F7FF" } }, border: cellBorder };
      }

      // Lebar kolom
      ws["!cols"] = [{ wch: 5 }, { wch: 20 }, { wch: 25 }, { wch: 28 }, { wch: 16 }, { wch: 18 }];

      // Merge judul (3 baris atas selebar 6 kolom)
      ws["!merges"] = [
        { s: { r: 0, c: 0 }, e: { r: 0, c: 5 } },
        { s: { r: 1, c: 0 }, e: { r: 1, c: 5 } },
        { s: { r: 2, c: 0 }, e: { r: 2, c: 5 } },
      ];

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Pendapatan");
      const suffix = month ? month : new Date().toISOString().slice(0, 10);
      XLSX.writeFile(wb, `pendapatan_${suffix}.xlsx`);
    } catch {
      alert("Terjadi kesalahan saat mengunduh data");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#fafafa] p-5">
      <div>
        <h1 className="text-center text-[clamp(1.5rem,5vw,3rem)] font-bold text-shadow-sm text-[#0172db] leading-none">Selamat Datang</h1>
        <p className="text-center text-gray-700 font-semibold mb-10">Drg. Rahmalita Sari</p>
      </div>

      {/* Kartu statistik pasien */}
      <div className="flex flex-col md:flex-row justify-evenly gap-3">
        <div className="w-full md:w-[clamp(200px,30%,400px)] bg-white p-5 shadow rounded-lg">
          <h3 className="text-[18px] mb-3 text-center font-semibold">Total Pasien</h3>
          <p className="text-center text-[18px]">{stats.total}</p>
        </div>
        <div className="w-full md:w-[clamp(200px,30%,400px)] bg-white p-5 shadow rounded-lg">
          <h3 className="text-[18px] mb-3 text-center font-semibold">Pasien Hari Ini</h3>
          <p className="text-center text-[18px]">{stats.today}</p>
        </div>
        <div className="w-full md:w-[clamp(200px,30%,400px)] bg-white p-5 shadow rounded-lg">
          <h3 className="text-[18px] mb-3 text-center font-semibold">Pasien Bulan Ini</h3>
          <p className="text-center text-[18px]">{stats.this_month}</p>
        </div>
      </div>

      {/* ===== BAGIAN PENDAPATAN — HANYA ADMIN ===== */}
      {isAdmin && (
        <>
          {/* Header + tombol download */}
          <div className="flex justify-start px-6 mt-10 mb-3 gap-2 ">
            <input type="month" value={revenueMonth} onChange={(e) => setRevenueMonth(e.target.value)} className="border border-gray-300 rounded-md px-3 py-1.5 text-sm" />
            <button
              onClick={() => {
                if (!revenueMonth) {
                  alert("Pilih bulan dulu");
                  return;
                }
                handleDownloadRevenue(revenueMonth);
              }}
              disabled={downloading}
              className="bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white text-sm font-medium px-4 py-2 rounded-md"
            >
              Export Bulan Ini
            </button>
          </div>
          {/* Kartu pendapatan */}
          <div className="flex flex-col md:flex-row justify-evenly gap-3">
            <div className="w-full md:w-[clamp(200px,30%,400px)] bg-green-50 border border-green-200 p-5 shadow rounded-lg">
              <h3 className="text-[16px] mb-2 text-center font-semibold text-green-800">Pendapatan Hari Ini</h3>
              <p className="text-center text-[18px] font-semibold text-green-700">{formatRupiah(revenue.today)}</p>
            </div>
            <div className="w-full md:w-[clamp(200px,30%,400px)] bg-green-50 border border-green-200 p-5 shadow rounded-lg">
              <h3 className="text-[16px] mb-2 text-center font-semibold text-green-800">Pendapatan Bulan Ini</h3>
              <p className="text-center text-[18px] font-semibold text-green-700">{formatRupiah(revenue.this_month)}</p>
            </div>
            <div className="w-full md:w-[clamp(200px,30%,400px)] bg-green-50 border border-green-200 p-5 shadow rounded-lg">
              <h3 className="text-[16px] mb-2 text-center font-semibold text-green-800">Total Keseluruhan</h3>
              <p className="text-center text-[18px] font-semibold text-green-700">{formatRupiah(revenue.all_time)}</p>
            </div>
          </div>
          {/* Grafik pendapatan + toggle */}
          <div className="bg-white p-5 shadow rounded-lg mt-8">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold text-gray-800">Grafik Pendapatan</h3>
              <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
                <button
                  onClick={() => setChartMode("daily")}
                  className={`px-3 py-1.5 text-sm rounded-md transition ${chartMode === "daily" ? "bg-white shadow text-[#0172db] font-medium" : "text-gray-500"}`}
                >
                  Harian
                </button>
                <button
                  onClick={() => setChartMode("monthly")}
                  className={`px-3 py-1.5 text-sm rounded-md transition ${chartMode === "monthly" ? "bg-white shadow text-[#0172db] font-medium" : "text-gray-500"}`}
                >
                  Bulanan
                </button>
              </div>
            </div>

            {chartData.length === 0 ? (
              <div className="text-center text-gray-400 py-16">Belum ada data pendapatan</div>
            ) : (
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => (v >= 1000000 ? `${v / 1000000}jt` : v >= 1000 ? `${v / 1000}rb` : v)} />
                  <Tooltip formatter={(v) => formatRupiah(v)} />
                  <Bar dataKey="total" fill="#0172db" radius={[4, 4, 0, 0]} name="Pendapatan" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default Dashboard;
