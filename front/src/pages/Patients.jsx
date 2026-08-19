import { useRef, useEffect, useState } from "react";
import { useReactToPrint } from "react-to-print";
import PrintTemplate from "../components/PrintTemplate";
import InvoiceTemplate from "../components/InvoiceTemplate";
import { getPatients, getAllPatientsForExport, addPatient, updatePatient, deletePatient, addVisit, getVisits } from "../api";
import * as XLSX from "xlsx-js-style";
import { Listbox, ListboxButton, ListboxOption, ListboxOptions } from "@headlessui/react";
import { CheckIcon, ChevronUpDownIcon } from "@heroicons/react/20/solid";

// Identitas pasien — jarang berubah
const EMPTY_FORM = {
  nama: "",
  tempat_lahir: "",
  tanggal_lahir: "",
  alamat: "",
  no_hp: "",
  riwayat_penyakit: "",
  jenis_kelamin: "",
};

// Data medis per kunjungan — beda tiap datang
const EMPTY_VISIT = {
  diagnosa: "",
  therapi: "",
  tekanan_darah: "",
  gula_darah: "",
};

// Rincian awal — General Checkup selalu ada & namanya dikunci
const RINCIAN_AWAL = [{ nama: "General Checkup", harga: 0, tetap: true }];

const formatRupiah = (n) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n || 0);

function Patients() {
  const [showModal, setShowModal] = useState(false);
  const [showVisitModal, setShowVisitModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalPatients, setTotalPatients] = useState(0);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const LIMIT = 20;

  const contentRef = useRef(null);
  const [printData, setPrintData] = useState(null);
  const [exportMonth, setExportMonth] = useState("");
  const invoiceRef = useRef(null);
  const [invoiceData, setInvoiceData] = useState(null);

  // Form pasien (identitas)
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);

  // Form kunjungan (data medis + biaya)
  const [visitForm, setVisitForm] = useState(EMPTY_VISIT);
  const [rincian, setRincian] = useState(RINCIAN_AWAL);
  const [visitPatient, setVisitPatient] = useState(null); // pasien yang sedang ditambah kunjungannya

  // Riwayat kunjungan
  const [historyPatient, setHistoryPatient] = useState(null);
  const [historyData, setHistoryData] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const [diskonPersen, setDiskonPersen] = useState(0);
  const subtotalBiaya = rincian.reduce((sum, item) => sum + (Number(item.harga) || 0), 0);
  const nominalDiskon = (subtotalBiaya * (Number(diskonPersen) || 0)) / 100;
  const totalBiaya = subtotalBiaya - nominalDiskon;

  // Reset semua form
  const resetForm = () => {
    setForm(EMPTY_FORM);
    setVisitForm(EMPTY_VISIT);
    setRincian(RINCIAN_AWAL);
    setDiskonPersen(0);
    setEditingId(null);
  };

  const resetVisitForm = () => {
    setVisitForm(EMPTY_VISIT);
    setRincian(RINCIAN_AWAL);
    setDiskonPersen(0);
    setVisitPatient(null);
  };

  const fetchPatients = async () => {
    setLoading(true);
    try {
      const res = await getPatients({ page, limit: LIMIT, search });
      if (res.status === "success") {
        setPatients(res.data);
        setTotalPages(res.pagination.totalPages);
        setTotalPatients(res.pagination.total);
      }
    } catch (error) {
      console.error("Gagal mengambil data pasien:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(
      () => {
        fetchPatients();
      },
      search ? 400 : 0,
    );
    return () => clearTimeout(timer);
  }, [page, search]);

  useEffect(() => {
    setPage(1);
  }, [search]);

  // ===== EDIT PASIEN: identitas saja =====
  const handleEdit = (patient) => {
    setForm({
      nama: patient.nama,
      tempat_lahir: patient.tempat_lahir,
      tanggal_lahir: patient.tanggal_lahir,
      alamat: patient.alamat,
      no_hp: patient.no_hp,
      riwayat_penyakit: patient.riwayat_penyakit,
      jenis_kelamin: patient.jenis_kelamin,
    });
    setEditingId(patient.id);
    setShowModal(true);
  };

  // ===== SUBMIT PASIEN =====
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);

    try {
      let res;
      if (editingId) {
        // Edit: identitas saja, kunjungan tidak disentuh
        res = await updatePatient(editingId, form);
      } else {
        // Tambah: identitas + kunjungan pertama
        const dataKirim = {
          ...form,
          ...visitForm,
          rincian: rincian.map((r) => ({ nama: r.nama, harga: Number(r.harga) || 0 })),
          diskon_persen: Number(diskonPersen) || 0,
        };
        res = await addPatient(dataKirim);
      }

      if (res.status === "success") {
        resetForm();
        setShowModal(false);
        fetchPatients();
      } else {
        alert(res.message || "Gagal menyimpan data");
      }
    } catch (error) {
      console.error("Gagal menyimpan:", error);
      alert("Terjadi kesalahan koneksi. Data mungkin belum tersimpan.");
    } finally {
      setSubmitting(false);
    }
  };

  // ===== TAMBAH KUNJUNGAN untuk pasien yang sudah ada =====
  const handleOpenVisit = (patient) => {
    setVisitPatient(patient);
    setVisitForm(EMPTY_VISIT);
    setRincian(RINCIAN_AWAL);
    setDiskonPersen(0);
    setShowVisitModal(true);
  };

  const handleSubmitVisit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);

    try {
      const dataKirim = {
        patient_id: visitPatient.id,
        ...visitForm,
        rincian: rincian.map((r) => ({ nama: r.nama, harga: Number(r.harga) || 0 })),
        diskon_persen: Number(diskonPersen) || 0,
      };
      const res = await addVisit(dataKirim);

      if (res.status === "success") {
        resetVisitForm();
        setShowVisitModal(false);
        fetchPatients();
      } else {
        alert(res.message || "Gagal menambahkan kunjungan");
      }
    } catch (error) {
      console.error("Gagal menambah kunjungan:", error);
      alert("Terjadi kesalahan koneksi. Data mungkin belum tersimpan.");
    } finally {
      setSubmitting(false);
    }
  };

  // ===== RINCIAN TINDAKAN =====
  const updateRincian = (index, field, value) => {
    setRincian((prev) => {
      const baru = [...prev];
      baru[index] = { ...baru[index], [field]: value };
      return baru;
    });
  };

  const tambahTindakan = () => {
    setRincian((prev) => [...prev, { nama: "", harga: 0 }]);
  };

  const hapusTindakan = (index) => {
    setRincian((prev) => prev.filter((_, i) => i !== index));
  };

  // ===== RIWAYAT KUNJUNGAN =====
  const handleOpenHistory = async (patient) => {
    setHistoryPatient(patient);
    setHistoryData([]);
    setShowHistoryModal(true);
    setHistoryLoading(true);
    try {
      const res = await getVisits(patient.id);
      if (res.status === "success") {
        setHistoryData(res.data);
      } else {
        alert(res.message || "Gagal mengambil riwayat kunjungan");
      }
    } catch (error) {
      console.error("Gagal mengambil riwayat:", error);
      alert("Terjadi kesalahan koneksi saat mengambil riwayat");
    } finally {
      setHistoryLoading(false);
    }
  };

  // Cetak invoice untuk satu kunjungan dari riwayat
  const handleInvoiceFromHistory = (visit) => {
    setInvoiceData({
      nama: historyPatient.nama,
      tx_id: visit.id,
      rincian: visit.rincian,
      diskon_persen: visit.diskon_persen || 0,
      tx_created: visit.created_at,
    });
  };

  const handleDelete = async (id) => {
    if (confirm("Yakin ingin menghapus data pasien ini beserta semua riwayat kunjungannya?")) {
      await deletePatient(id);
      fetchPatients();
    }
  };

  // ===== PRINT =====
  const handlePrintTrigger = useReactToPrint({
    contentRef: contentRef,
    documentTitle: printData ? `Rekam_Medis_${printData.nama}` : "Rekam_Medis",
  });

  const handlePrint = (patient) => {
    setPrintData(patient);
    setTimeout(() => {
      handlePrintTrigger();
    }, 200);
  };

  const handlePrintInvoice = useReactToPrint({
    contentRef: invoiceRef,
    documentTitle: invoiceData ? `Invoice_${invoiceData.nama}` : "Invoice",
    onAfterPrint: () => setInvoiceData(null),
  });

  const handleInvoice = (patient) => {
    setInvoiceData(patient);
  };

  useEffect(() => {
    if (invoiceData) {
      handlePrintInvoice();
    }
  }, [invoiceData]);

  // ===== EXPORT EXCEL =====
  const exportToExcel = async (month = "") => {
    try {
      const res = await getAllPatientsForExport(month);
      if (res.status !== "success") {
        alert(res.message || "Gagal mengambil data");
        return;
      }

      const rows = res.data;
      const exportDate = new Date().toLocaleString("id-ID");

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
      const dataStyle = {
        font: { sz: 10 },
        border: cellBorder,
        alignment: { vertical: "center", wrapText: true },
      };

      const headers = ["No", "Nama", "Jenis Kelamin", "Tempat Lahir", "Tanggal Lahir", "Alamat", "No HP", "Tekanan Darah", "Gula Darah", "Riwayat Penyakit", "Diagnosa", "Therapi"];

      const aoa = [["DATA PASIEN"], ["RS Dental Care — drg. Rahmalita Sari"], [`Tanggal export: ${exportDate}`], [], headers];

      rows.forEach((p, i) => {
        aoa.push([i + 1, p.nama, p.jenis_kelamin, p.tempat_lahir, p.tanggal_lahir, p.alamat, p.no_hp, p.tekanan_darah, p.gula_darah, p.riwayat_penyakit, p.diagnosa, p.therapi]);
      });

      const ws = XLSX.utils.aoa_to_sheet(aoa);

      const colCount = headers.length;
      const headerRow = 4;
      const firstData = 5;
      const lastData = firstData + rows.length;

      if (ws["A1"]) ws["A1"].s = titleStyle;
      if (ws["A2"]) ws["A2"].s = subtitleStyle;
      if (ws["A3"]) ws["A3"].s = subtitleStyle;

      for (let c = 0; c < colCount; c++) {
        const addr = XLSX.utils.encode_cell({ r: headerRow, c });
        if (ws[addr]) ws[addr].s = headerStyle;
      }

      for (let r = firstData; r < lastData; r++) {
        for (let c = 0; c < colCount; c++) {
          const addr = XLSX.utils.encode_cell({ r, c });
          if (!ws[addr]) continue;
          if (c === 0) {
            ws[addr].s = { ...dataStyle, alignment: { horizontal: "center", vertical: "center" } };
          } else {
            ws[addr].s = dataStyle;
          }
        }
      }

      ws["!cols"] = [{ wch: 5 }, { wch: 22 }, { wch: 14 }, { wch: 16 }, { wch: 14 }, { wch: 30 }, { wch: 16 }, { wch: 14 }, { wch: 12 }, { wch: 24 }, { wch: 24 }, { wch: 24 }];

      ws["!merges"] = [
        { s: { r: 0, c: 0 }, e: { r: 0, c: colCount - 1 } },
        { s: { r: 1, c: 0 }, e: { r: 1, c: colCount - 1 } },
        { s: { r: 2, c: 0 }, e: { r: 2, c: colCount - 1 } },
      ];

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Data Pasien");
      const suffix = month ? month : new Date().toISOString().slice(0, 10);
      XLSX.writeFile(wb, `data_pasien_${suffix}.xlsx`);
    } catch {
      alert("Terjadi kesalahan saat export");
    }
  };

  useEffect(() => {
    document.body.style.overflow = showModal || showVisitModal || showHistoryModal ? "hidden" : "auto";
  }, [showModal, showVisitModal, showHistoryModal]);

  // ===== JSX: bagian rincian biaya (dipakai di 2 modal) =====
  // PENTING: ini variabel JSX, BUKAN function component.
  // Kalau dibuat sebagai komponen di dalam Patients, input akan kehilangan
  // fokus tiap ketikan karena React me-remount komponennya setiap render.
  const rincianBiayaJSX = (
    <div className="px-6 pb-2 border-t border-gray-100 pt-4">
      <h4 className="text-sm font-semibold text-gray-700 mb-3">Rincian Biaya</h4>

      <div className="space-y-2">
        {rincian.map((item, index) => (
          <div key={index} className="flex items-center gap-2">
            <input
              type="text"
              value={item.nama}
              onChange={(e) => updateRincian(index, "nama", e.target.value)}
              readOnly={item.tetap}
              placeholder="Nama tindakan"
              className={`flex-1 min-w-0 outline-0 px-3 py-2 rounded-lg text-sm border transition ${
                item.tetap ? "bg-gray-100 border-gray-200 text-gray-600 font-medium" : "border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              }`}
            />
            <input
              type="number"
              min="0"
              step="1000"
              value={item.harga}
              onChange={(e) => updateRincian(index, "harga", e.target.value)}
              placeholder="Harga"
              className="w-32 shrink-0 outline-0 px-3 py-2 rounded-lg text-sm border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
            />
            {!item.tetap ? (
              <button
                type="button"
                onClick={() => hapusTindakan(index)}
                className="w-8 h-8 shrink-0 flex items-center justify-center text-red-500 hover:bg-red-50 rounded-md transition-colors"
                title="Hapus tindakan"
              >
                ✕
              </button>
            ) : (
              <span className="w-8 shrink-0" />
            )}
          </div>
        ))}
      </div>

      <button type="button" onClick={tambahTindakan} className="mt-3 text-sm text-[#0172db] hover:underline font-medium">
        + Tambah Tindakan
      </button>

      {/* Input diskon */}
      <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-gray-200">
        <label className="text-sm font-medium text-gray-600">Diskon (%)</label>
        <div className="flex items-center gap-1">
          <input
            type="number"
            min="0"
            max="100"
            step="0.5"
            value={diskonPersen}
            onChange={(e) => setDiskonPersen(e.target.value)}
            placeholder="0"
            className="w-24 text-right outline-0 px-3 py-2 rounded-lg text-sm border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
          />
          <span className="text-sm text-gray-500">%</span>
        </div>
      </div>

      {/* Ringkasan biaya */}
      <div className="mt-3 space-y-1.5">
        <div className="flex justify-between items-center text-sm text-gray-600">
          <span>Subtotal</span>
          <span>{formatRupiah(subtotalBiaya)}</span>
        </div>
        {Number(diskonPersen) > 0 && (
          <div className="flex justify-between items-center text-sm text-red-500">
            <span>Diskon {Number(diskonPersen)}%</span>
            <span>- {formatRupiah(nominalDiskon)}</span>
          </div>
        )}
        <div className="flex justify-between items-center pt-2 border-t border-gray-200">
          <span className="text-sm font-semibold text-gray-700">Total</span>
          <span className="text-base font-bold text-[#0172db]">{formatRupiah(totalBiaya)}</span>
        </div>
      </div>
    </div>
  );

  // ===== JSX: field data medis (dipakai di 2 modal) =====
  const fieldMedisJSX = (
    <>
      <div className="flex flex-col gap-1.5 w-full">
        <label className="text-xs font-medium text-gray-400 uppercase tracking-wide">Tekanan darah</label>
        <input
          placeholder="Tekanan darah pasien"
          value={visitForm.tekanan_darah}
          onChange={(e) => setVisitForm({ ...visitForm, tekanan_darah: e.target.value })}
          required
          className="w-full border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 rounded-lg px-3 py-2 text-sm outline-none transition"
        />
      </div>

      <div className="flex flex-col gap-1.5 w-full">
        <label className="text-xs font-medium text-gray-400 uppercase tracking-wide">Gula darah</label>
        <input
          placeholder="Gula darah pasien"
          value={visitForm.gula_darah}
          onChange={(e) => setVisitForm({ ...visitForm, gula_darah: e.target.value })}
          required
          className="w-full border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 rounded-lg px-3 py-2 text-sm outline-none transition"
        />
      </div>

      <div className="sm:col-span-2 flex flex-col gap-1.5 w-full">
        <label className="text-xs font-medium text-gray-400 uppercase tracking-wide">Diagnosa</label>
        <textarea
          placeholder="Diagnosa dokter"
          value={visitForm.diagnosa}
          onChange={(e) => setVisitForm({ ...visitForm, diagnosa: e.target.value })}
          required
          rows={2}
          className="w-full border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 rounded-lg px-3 py-2 text-sm outline-none transition resize-none"
        />
      </div>

      <div className="sm:col-span-2 flex flex-col gap-1.5 w-full">
        <label className="text-xs font-medium text-gray-400 uppercase tracking-wide">Therapi</label>
        <textarea
          placeholder="Terapi / pengobatan yang diberikan"
          value={visitForm.therapi}
          onChange={(e) => setVisitForm({ ...visitForm, therapi: e.target.value })}
          required
          rows={2}
          className="w-full border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 rounded-lg px-3 py-2 text-sm outline-none transition resize-none"
        />
      </div>
    </>
  );

  return (
    <div className="p-5">
      <div className="hidden">
        <PrintTemplate ref={contentRef} patient={printData} />
      </div>
      <div style={{ display: "none" }}>
        <InvoiceTemplate ref={invoiceRef} data={invoiceData} />
      </div>

      <h2 className="text-xl font-medium text-gray-800 mb-5 tracking-tight">Data Pasien</h2>

      {/* Toolbar */}
      <div className="flex flex-col gap-3 mb-5">
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => {
              resetForm();
              setShowModal(true);
            }}
            className="inline-flex items-center gap-1.5 bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            + Tambah Pasien
          </button>

          <div className="flex items-center gap-2">
            <input type="month" value={exportMonth} onChange={(e) => setExportMonth(e.target.value)} className="border border-gray-300 rounded-md px-3 py-2 text-sm" />
            <button
              onClick={() => {
                if (!exportMonth) {
                  alert("Pilih bulan dulu");
                  return;
                }
                exportToExcel(exportMonth);
              }}
              className="bg-green-600 hover:bg-green-700 text-white text-xs font-medium px-3 py-1.5 rounded-md"
            >
              Export Bulan
            </button>
            <button onClick={() => exportToExcel()} className="bg-green-600 hover:bg-green-700 text-white text-xs font-medium px-3 py-1.5 rounded-md">
              Export Semua
            </button>
          </div>
        </div>

        <input
          type="text"
          placeholder="Cari nama, no HP, atau alamat..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-[268px] sm:max-w-md border border-gray-200 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 px-3 py-2 rounded-lg text-sm outline-none transition"
        />
      </div>

      {/* Tabel */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm border-collapse border border-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {["No", "Nama", "TTL", "No HP", "Tekanan Darah", "Kunjungan", "Diagnosa", "Therapi", "Biaya", "Kunjungan Terakhir", "Aksi"].map((h, i) => (
                  <th
                    key={i}
                    className="px-4 py-3 bg-blue-50 border-r border-gray-200 last:border-r-0 text-left last:text-center text-xs font-medium text-gray-600 uppercase tracking-wide whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={11} className="text-center py-8 text-gray-400">
                    Memuat data...
                  </td>
                </tr>
              )}
              {!loading && patients.length === 0 && (
                <tr>
                  <td colSpan={11} className="text-center py-8 text-gray-400">
                    Tidak ada data pasien
                  </td>
                </tr>
              )}
              {!loading &&
                patients.map((p, index) => (
                  <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                    <td className="border border-gray-200 px-4 py-3 text-gray-500 text-center text-xs">{(page - 1) * LIMIT + index + 1}</td>
                    <td className="border border-gray-200 px-4 py-3 font-medium text-gray-500">{p.nama}</td>
                    <td className="border border-gray-200 px-4 py-3 text-gray-500 text-xs">
                      {p.tempat_lahir}, {p.tanggal_lahir}
                    </td>
                    <td className="border border-gray-200 px-4 py-3 text-gray-500">{p.no_hp}</td>
                    <td className="border border-gray-200 px-4 py-3 text-gray-500">{p.tekanan_darah}</td>
                    <td className="border border-gray-200 px-4 py-3 text-center">
                      <span className="inline-block bg-gray-100 text-gray-600 text-xs font-medium px-2 py-1 rounded">{p.jumlah_kunjungan}x</span>
                    </td>
                    <td className="border border-gray-200 px-4 py-3">
                      <span className="inline-block bg-blue-50 text-blue-700 text-xs font-medium px-2 py-1 rounded">{p.diagnosa}</span>
                    </td>
                    <td className="border border-gray-200 px-4 py-3 text-gray-500">{p.therapi}</td>
                    <td className="border border-gray-200 px-4 py-3 text-green-600 font-medium whitespace-nowrap">{formatRupiah(p.biaya)}</td>
                    <td className="border border-gray-200 px-4 py-3 text-gray-500 text-xs whitespace-nowrap">{p.tx_created ? new Date(p.tx_created).toLocaleString("id-ID") : "-"}</td>
                    <td className="border border-gray-200 px-4 py-3 whitespace-nowrap">
                      <div className="flex gap-2 justify-center">
                        <button onClick={() => handleOpenVisit(p)} className="bg-[#0172db] hover:bg-blue-700 text-white text-xs font-medium px-3 py-1.5 rounded-md transition-colors">
                          + Kunjungan
                        </button>
                        <button onClick={() => handlePrint(p)} className="bg-blue-500 hover:bg-blue-600 text-white text-xs font-medium px-3 py-1.5 rounded-md transition-colors">
                          Print
                        </button>
                        <button onClick={() => handleInvoice(p)} className="bg-green-600 hover:bg-green-700 text-white text-xs font-medium px-3 py-1.5 rounded-md transition-colors">
                          Invoice
                        </button>
                        <button onClick={() => handleOpenHistory(p)} className="bg-slate-600 hover:bg-slate-700 text-white text-xs font-medium px-3 py-1.5 rounded-md transition-colors">
                          Riwayat
                        </button>
                        <button onClick={() => handleEdit(p)} className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-medium px-3 py-1.5 rounded-md transition-colors">
                          Edit
                        </button>
                        <button onClick={() => handleDelete(p.id)} className="bg-red-600 hover:bg-red-700 text-white text-xs font-medium px-3 py-1.5 rounded-md transition-colors">
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 bg-gray-50">
          <div className="text-sm text-gray-600">
            Menampilkan {patients.length > 0 ? (page - 1) * LIMIT + 1 : 0}
            {" - "}
            {(page - 1) * LIMIT + patients.length} dari {totalPatients} pasien
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1 || loading}
              className="px-3 py-1.5 text-sm border border-gray-300 rounded-md bg-white hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              ← Sebelumnya
            </button>
            <span className="px-3 py-1.5 text-sm">
              Halaman {page} / {totalPages || 1}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages || loading}
              className="px-3 py-1.5 text-sm border border-gray-300 rounded-md bg-white hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Selanjutnya →
            </button>
          </div>
        </div>
      </div>

      {/* ===== MODAL PASIEN ===== */}
      {showModal && (
        <div
          className="fixed top-0 left-0 w-screen h-[100dvh] z-[9999] bg-black/40 flex items-center justify-center sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget && !submitting) setShowModal(false);
          }}
        >
          <div className="bg-white rounded-xl border border-gray-100 w-[95vw] sm:w-full sm:max-w-lg max-h-[90vh] overflow-y-auto overflow-x-hidden shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-base font-medium text-gray-800">{editingId ? "Edit Data Pasien" : "Tambah Pasien Baru"}</h3>
              <button
                disabled={submitting}
                onClick={() => {
                  setShowModal(false);
                  resetForm();
                }}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 disabled:opacity-50 text-gray-500 transition-colors text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="px-6 py-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5 w-full">
                  <label className="text-xs font-medium text-gray-400 uppercase tracking-wide">Nama Lengkap</label>
                  <input
                    placeholder="Nama pasien"
                    value={form.nama}
                    onChange={(e) => setForm({ ...form, nama: e.target.value })}
                    required
                    className="w-full border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 rounded-lg px-3 py-2 text-sm outline-none transition"
                  />
                </div>

                <div className="flex flex-col gap-1.5 w-full">
                  <label className="text-xs font-medium text-gray-400 uppercase tracking-wide">Jenis Kelamin</label>
                  <Listbox value={form.jenis_kelamin} onChange={(val) => setForm({ ...form, jenis_kelamin: val })}>
                    <div className="relative">
                      <ListboxButton className="relative w-full cursor-default rounded-lg bg-white py-2 pl-3 pr-10 text-left border border-gray-200 focus:outline-none focus:border-[#0172db] focus:ring-2 focus:ring-blue-100 sm:text-sm transition">
                        <span className="block truncate text-gray-700 !font-normal">{form.jenis_kelamin || "Pilih Jenis Kelamin"}</span>
                        <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
                          <ChevronUpDownIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
                        </span>
                      </ListboxButton>

                      <ListboxOptions className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-sm shadow-md ring-1 ring-gray-400 ring-opacity-5 focus:outline-none">
                        {["Laki-laki", "Perempuan"].map((gender) => (
                          <ListboxOption
                            key={gender}
                            value={gender}
                            className={({ focus }) => `relative cursor-default select-none py-2.5 pl-10 pr-4 transition-colors ${focus ? "bg-blue-50 text-[#0172db]" : "text-gray-700"}`}
                          >
                            {({ selected }) => (
                              <>
                                <span className="block truncate font-normal !font-normal">{gender}</span>
                                {selected ? (
                                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-[#0172db]">
                                    <CheckIcon className="h-4 w-4" aria-hidden="true" />
                                  </span>
                                ) : null}
                              </>
                            )}
                          </ListboxOption>
                        ))}
                      </ListboxOptions>
                    </div>
                  </Listbox>
                </div>

                <div className="flex flex-col gap-1.5 w-full">
                  <label className="text-xs font-medium text-gray-400 uppercase tracking-wide">No HP</label>
                  <input
                    placeholder="08xx-xxxx-xxxx"
                    value={form.no_hp}
                    onChange={(e) => setForm({ ...form, no_hp: e.target.value })}
                    required
                    className="w-full border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 rounded-lg px-3 py-2 text-sm outline-none transition"
                  />
                </div>

                <div className="flex flex-col gap-1.5 w-full">
                  <label className="text-xs font-medium text-gray-400 uppercase tracking-wide">Tempat Lahir</label>
                  <input
                    placeholder="Tempat lahir"
                    value={form.tempat_lahir}
                    onChange={(e) => setForm({ ...form, tempat_lahir: e.target.value })}
                    required
                    className="w-full border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 rounded-lg px-3 py-2 text-sm outline-none transition"
                  />
                </div>

                <div className="flex flex-col gap-1.5 w-full">
                  <label className="text-xs font-medium text-gray-400 uppercase tracking-wide">Tanggal Lahir</label>
                  <input
                    type="date"
                    value={form.tanggal_lahir}
                    onChange={(e) => setForm({ ...form, tanggal_lahir: e.target.value })}
                    required
                    className="w-full border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 rounded-lg px-3 py-2 text-sm outline-none transition"
                  />
                </div>

                <div className="flex flex-col gap-1.5 w-full">
                  <label className="text-xs font-medium text-gray-400 uppercase tracking-wide">Alamat</label>
                  <input
                    placeholder="Alamat Lengkap"
                    value={form.alamat}
                    onChange={(e) => setForm({ ...form, alamat: e.target.value })}
                    required
                    className="w-full border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 rounded-lg px-3 py-2 text-sm outline-none transition"
                  />
                </div>

                <div className="sm:col-span-2 flex flex-col gap-1.5 w-full">
                  <label className="text-xs font-medium text-gray-400 uppercase tracking-wide">Riwayat Penyakit</label>
                  <textarea
                    placeholder="Riwayat penyakit pasien"
                    value={form.riwayat_penyakit}
                    onChange={(e) => setForm({ ...form, riwayat_penyakit: e.target.value })}
                    required
                    rows={2}
                    className="w-full border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 rounded-lg px-3 py-2 text-sm outline-none transition resize-none"
                  />
                </div>

                {/* Data kunjungan pertama — hanya saat TAMBAH pasien baru */}
                {!editingId && fieldMedisJSX}
              </div>

              {/* Rincian biaya — hanya saat TAMBAH pasien baru */}
              {!editingId && rincianBiayaJSX}

              <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-gray-100">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="px-4 py-2 text-sm text-gray-500 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 rounded-lg transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto px-5 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
                >
                  {submitting ? "Menyimpan..." : editingId ? "Update" : "Simpan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===== MODAL TAMBAH KUNJUNGAN ===== */}
      {showVisitModal && visitPatient && (
        <div
          className="fixed top-0 left-0 w-screen h-[100dvh] z-[9999] bg-black/40 flex items-center justify-center sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget && !submitting) setShowVisitModal(false);
          }}
        >
          <div className="bg-white rounded-xl border border-gray-100 w-[95vw] sm:w-full sm:max-w-lg max-h-[90vh] overflow-y-auto overflow-x-hidden shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div>
                <h3 className="text-base font-medium text-gray-800">Kunjungan Baru</h3>
                <p className="text-xs text-gray-500 mt-0.5">{visitPatient.nama}</p>
              </div>
              <button
                disabled={submitting}
                onClick={() => {
                  setShowVisitModal(false);
                  resetVisitForm();
                }}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 disabled:opacity-50 text-gray-500 transition-colors text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitVisit}>
              <div className="px-6 py-5 grid grid-cols-1 sm:grid-cols-2 gap-3">{fieldMedisJSX}</div>

              {rincianBiayaJSX}

              <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-gray-100">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => {
                    setShowVisitModal(false);
                    resetVisitForm();
                  }}
                  className="px-4 py-2 text-sm text-gray-500 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 rounded-lg transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto px-5 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
                >
                  {submitting ? "Menyimpan..." : "Simpan Kunjungan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===== MODAL RIWAYAT KUNJUNGAN ===== */}
      {showHistoryModal && historyPatient && (
        <div
          className="fixed top-0 left-0 w-screen h-[100dvh] z-[9999] bg-black/40 flex items-center justify-center sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowHistoryModal(false);
          }}
        >
          <div className="bg-white rounded-xl border border-gray-100 w-[95vw] sm:w-full sm:max-w-2xl max-h-[90vh] overflow-y-auto overflow-x-hidden shadow-xl">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white z-10">
              <div>
                <h3 className="text-base font-medium text-gray-800">Riwayat Kunjungan</h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  {historyPatient.nama} &middot; {historyData.length} kunjungan
                </p>
              </div>
              <button
                onClick={() => setShowHistoryModal(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 transition-colors text-sm"
              >
                &#10005;
              </button>
            </div>

            {/* Isi */}
            <div className="px-6 py-5">
              {historyLoading && <div className="text-center py-8 text-gray-400 text-sm">Memuat riwayat...</div>}

              {!historyLoading && historyData.length === 0 && <div className="text-center py-8 text-gray-400 text-sm">Belum ada riwayat kunjungan</div>}

              {!historyLoading &&
                historyData.map((v, i) => {
                  const waktu = new Date(v.created_at);
                  const isTerbaru = i === 0;
                  return (
                    <div key={v.id} className={`border rounded-lg p-4 mb-3 ${isTerbaru ? "border-blue-200 bg-blue-50/40" : "border-gray-200"}`}>
                      {/* Header kartu */}
                      <div className="flex items-start justify-between gap-2 mb-3 pb-3 border-b border-gray-200">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-gray-800">{waktu.toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })}</span>
                            {isTerbaru && <span className="text-[10px] bg-[#0172db] text-white px-1.5 py-0.5 rounded font-medium">TERBARU</span>}
                          </div>
                          <div className="text-xs text-gray-500 mt-0.5">
                            Pukul {waktu.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })} WIB
                            {v.dicatat_oleh && <> &middot; oleh {v.dicatat_oleh}</>}
                          </div>
                        </div>
                        <button
                          onClick={() => handleInvoiceFromHistory(v)}
                          className="shrink-0 bg-green-600 hover:bg-green-700 text-white text-xs font-medium px-3 py-1.5 rounded-md transition-colors"
                        >
                          Invoice
                        </button>
                      </div>

                      {/* Data medis */}
                      <div className="grid grid-cols-2 gap-x-4 gap-y-2 mb-3">
                        <div>
                          <div className="text-[10px] font-medium text-gray-400 uppercase tracking-wide">Tekanan Darah</div>
                          <div className="text-sm text-gray-700">{v.tekanan_darah || "-"}</div>
                        </div>
                        <div>
                          <div className="text-[10px] font-medium text-gray-400 uppercase tracking-wide">Gula Darah</div>
                          <div className="text-sm text-gray-700">{v.gula_darah || "-"}</div>
                        </div>
                        <div className="col-span-2">
                          <div className="text-[10px] font-medium text-gray-400 uppercase tracking-wide">Diagnosa</div>
                          <div className="text-sm text-gray-700 whitespace-pre-line">{v.diagnosa || "-"}</div>
                        </div>
                        <div className="col-span-2">
                          <div className="text-[10px] font-medium text-gray-400 uppercase tracking-wide">Therapi</div>
                          <div className="text-sm text-gray-700 whitespace-pre-line">{v.therapi || "-"}</div>
                        </div>
                      </div>

                      {/* Rincian tindakan */}
                      <div className="border-t border-gray-200 pt-3">
                        <div className="text-[10px] font-medium text-gray-400 uppercase tracking-wide mb-2">Rincian Tindakan</div>
                        {v.rincian && v.rincian.length > 0 ? (
                          v.rincian.map((item, j) => (
                            <div key={j} className="flex justify-between text-sm text-gray-600 mb-1">
                              <span>{item.nama}</span>
                              <span className="whitespace-nowrap">{formatRupiah(item.harga)}</span>
                            </div>
                          ))
                        ) : (
                          <div className="text-xs text-gray-400 italic">Tidak ada rincian tindakan</div>
                        )}
                        {v.diskon_persen > 0 && (
                          <>
                            <div className="flex justify-between text-sm text-gray-500 mt-2 pt-2 border-t border-gray-200">
                              <span>Subtotal</span>
                              <span className="whitespace-nowrap">{formatRupiah(v.rincian.reduce((sum, it) => sum + (Number(it.harga) || 0), 0))}</span>
                            </div>
                            <div className="flex justify-between text-sm text-red-500">
                              <span>Diskon {v.diskon_persen}%</span>
                              <span className="whitespace-nowrap">- {formatRupiah((v.rincian.reduce((sum, it) => sum + (Number(it.harga) || 0), 0) * v.diskon_persen) / 100)}</span>
                            </div>
                          </>
                        )}
                        <div className={`flex justify-between text-sm font-bold text-[#0172db] mt-2 ${v.diskon_persen > 0 ? "" : "pt-2 border-t border-gray-200"}`}>
                          <span>Total</span>
                          <span className="whitespace-nowrap">{formatRupiah(v.amount)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end px-6 py-4 border-t border-gray-100 sticky bottom-0 bg-white">
              <button onClick={() => setShowHistoryModal(false)} className="px-4 py-2 text-sm text-gray-500 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Patients;
