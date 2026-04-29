import { useEffect, useState } from "react";
import { getPatients, addPatient, updatePatient, deletePatient } from "../api";
import * as XLSX from "xlsx-js-style";

function Patients() {
  const [showModal, setShowModal] = useState(false);
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({
    nama: "",
    tempat_lahir: "",
    tanggal_lahir: "",
    alamat: "",
    no_hp: "",
    diagnosa: "",
    therapi: "",
  });

  const fetchPatients = async () => {
    const res = await getPatients();
    setPatients(res.data);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getPatients();
        if (res.status === "success") {
          setPatients(res.data);
        }
      } catch (error) {
        console.error("Gagal mengambil data pasien:", error);
      }
    };

    fetchData();
  }, []);

  const [editingId, setEditingId] = useState(null);
  const handleEdit = (patient) => {
    setForm({
      nama: patient.nama,
      tempat_lahir: patient.tempat_lahir,
      tanggal_lahir: patient.tanggal_lahir,
      alamat: patient.alamat,
      no_hp: patient.no_hp,
      diagnosa: patient.diagnosa,
      therapi: patient.therapi,
    });
    setEditingId(patient.id);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (editingId) {
      const res = await updatePatient(editingId, form);
      alert(res.message);
      setEditingId(null);
    } else {
      const res = await addPatient(form);
      alert(res.message);
    }

    setForm({
      nama: "",
      tempat_lahir: "",
      tanggal_lahir: "",
      alamat: "",
      no_hp: "",
      diagnosa: "",
      therapi: "",
    });
    fetchPatients();
    setShowModal(false);
  };

  const handleDelete = async (id) => {
    if (confirm("Yakin ingin menghapus data?")) {
      await deletePatient(id);
      fetchPatients();
    }
  };

  const exportToExcel = () => {
    const data = patients.map((p) => ({
      Nama: p.nama,
      "Tempat Lahir": p.tempat_lahir,
      "Tanggal Lahir": p.tanggal_lahir,
      Alamat: p.alamat,
      "No HP": p.no_hp,
      Diagnosa: p.diagnosa,
      Therapi: p.therapi,
    }));

    // Worksheet mulai dari baris 3
    const worksheet = XLSX.utils.json_to_sheet(data, { origin: "A3" });

    // 🔹 Judul
    XLSX.utils.sheet_add_aoa(worksheet, [["DATA PASIEN RS DENTAL CARE"]], {
      origin: "A1",
    });

    // 🔹 Merge judul (biar center full)
    worksheet["!merges"] = [
      {
        s: { r: 0, c: 0 },
        e: { r: 0, c: 6 },
      },
    ];

    // Style Judul
    worksheet["A1"].s = {
      font: { bold: true, sz: 16 },
      alignment: { horizontal: "center", vertical: "center" },
    };

    // Lebar kolom
    worksheet["!cols"] = [{ wch: 20 }, { wch: 15 }, { wch: 15 }, { wch: 30 }, { wch: 18 }, { wch: 30 }, { wch: 30 }];

    // Styling header (baris ke-3)
    const range = XLSX.utils.decode_range(worksheet["!ref"]);

    for (let C = range.s.c; C <= range.e.c; ++C) {
      const cell = worksheet[XLSX.utils.encode_cell({ r: 2, c: C })];

      if (cell) {
        cell.s = {
          font: { bold: true },
          alignment: { horizontal: "center" },
          fill: {
            fgColor: { rgb: "D9E1F2" },
          },
          border: {
            top: { style: "thin" },
            bottom: { style: "thin" },
            left: { style: "thin" },
            right: { style: "thin" },
          },
        };
      }
    }

    // Border semua tabel
    for (let R = 2; R <= range.e.r; ++R) {
      for (let C = range.s.c; C <= range.e.c; ++C) {
        const cell = worksheet[XLSX.utils.encode_cell({ r: R, c: C })];
        if (cell) {
          cell.s = {
            ...cell.s,
            border: {
              top: { style: "thin" },
              bottom: { style: "thin" },
              left: { style: "thin" },
              right: { style: "thin" },
            },
          };
        }
      }
    }

    // Freeze header
    worksheet["!freeze"] = { xSplit: 0, ySplit: 3 };

    // Workbook
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Data Pasien");

    // Export
    XLSX.writeFile(workbook, `data_pasien_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  useEffect(() => {
    document.body.style.overflow = showModal ? "hidden" : "auto";
  }, [showModal]);

  return (
    <div className="p-5 ">
      <h2 className="text-xl font-medium text-gray-800 mb-5 tracking-tight">Data Pasien</h2>

      {/* Toolbar */}
      <div className="flex flex-col gap-3 mb-5 ">
        <div className="flex gap-2">
          <button
            onClick={() => {
              setEditingId(null);
              setForm({ nama: "", tempat_lahir: "", tanggal_lahir: "", alamat: "", no_hp: "", diagnosa: "", therapi: "" });
              setShowModal(true);
            }}
            className="inline-flex items-center gap-1.5 bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            + Tambah Pasien
          </button>
          <button onClick={exportToExcel} className="inline-flex items-center gap-1.5 bg-green-700 hover:bg-green-800 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
            ↓ Export Excel
          </button>
        </div>

        <input
          type="text"
          placeholder="Cari nama atau diagnosa..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-[268px] sm:max-w-md border border-gray-200 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 px-3 py-2 rounded-lg text-sm outline-none transition"
        />
      </div>

      {/* Tabel */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm border-collapse border border-gray-200">
            <thead className="bg-gray-5">
              <tr>
                {["Nama", "TTL", "No HP", "Diagnosa", "Therapi", "Tanggal Masuk", "Aksi"].map((h, i) => (
                  <th
                    key={i}
                    className={` px-4 py-3 bg-blue-50 border-r border-gray-200 last:border-r-0 text-left last:text-center text-xs font-medium text-gray-600 uppercase tracking-wide whitespace-nowrap ${i === 6 ? "text-center" : ""}`}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {patients
                .filter((p) => {
                  const keyword = search.toLowerCase();
                  return p.nama.toLowerCase().includes(keyword) || p.diagnosa.toLowerCase().includes(keyword);
                })
                .map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                    <td className="border border-gray-200 px-4 py-3 font-medium text-gray-500">{p.nama}</td>
                    <td className="border border-gray-200 px-4 py-3 text-gray-500 text-xs">
                      {p.tempat_lahir}, {p.tanggal_lahir}
                    </td>
                    <td className="border border-gray-200 px-4 py-3 text-gray-500">{p.no_hp}</td>
                    <td className="border border-gray-200 px-4 py-3">
                      <span className="inline-block bg-blue-50 text-blue-700 text-xs font-medium px-2 py-1 rounded">{p.diagnosa}</span>
                    </td>
                    <td className="border border-gray-200 px-4 py-3 text-gray-500">{p.therapi}</td>
                    <td className="border border-gray-200 px-4 py-3 text-gray-500 text-xs whitespace-nowrap">{new Date(p.created_at).toLocaleString("id-ID")}</td>
                    <td className="border border-gray-200 px-4 py-3">
                      <div className="flex gap-2 justify-center">
                        <button
                          onClick={() => {
                            handleEdit(p);
                            setShowModal(true);
                          }}
                          className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-medium px-3 py-1.5 rounded-md transition-colors"
                        >
                          Edit
                        </button>
                        <button onClick={() => handleDelete(p.id)} className="bg-red-600 hover:bg-red-700 text-white text-xs font-medium px-3 py-1.5 rounded-md transition-colors">
                          Hapus
                        </button>
                        {editingId && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(null);
                              setForm({ nama: "", tempat_lahir: "", tanggal_lahir: "", alamat: "", no_hp: "", diagnosa: "", therapi: "" });
                            }}
                            className="bg-gray-200 hover:bg-gray-300 text-gray-600 text-xs font-medium px-3 py-1.5 rounded-md transition-colors"
                          >
                            Batal
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div
          className="fixed top-0 left-0 w-screen h-[100dvh] z-[9999] bg-black/40 flex items-center justify-center sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowModal(false);
          }}
        >
          <div className="bg-white rounded-xl border border-gray-100 w-[95vw] sm:w-full sm:max-w-lg max-h-[90vh] overflow-y-auto overflow-x-hidden shadow-xl">
            {/* Header Modal */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-base font-medium text-gray-800">{editingId ? "Edit Data Pasien" : "Tambah Pasien Baru"}</h3>
              <button onClick={() => setShowModal(false)} className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 transition-colors text-sm">
                ✕
              </button>
            </div>

            {/* Form */}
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
                    placeholder="Kota lahir"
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

                <div className="sm:col-span-2 flex flex-col gap-1.5 w-full">
                  <label className="text-xs font-medium text-gray-400 uppercase tracking-wide">Alamat</label>
                  <textarea
                    placeholder="Alamat lengkap pasien"
                    value={form.alamat}
                    onChange={(e) => setForm({ ...form, alamat: e.target.value })}
                    required
                    rows={2}
                    className="w-full border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 rounded-lg px-3 py-2 text-sm outline-none transition resize-none"
                  />
                </div>

                <div className="sm:col-span-2 flex flex-col gap-1.5 w-full">
                  <label className="text-xs font-medium text-gray-400 uppercase tracking-wide">Diagnosa</label>
                  <textarea
                    placeholder="Diagnosa dokter"
                    value={form.diagnosa}
                    onChange={(e) => setForm({ ...form, diagnosa: e.target.value })}
                    required
                    rows={2}
                    className="w-full border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 rounded-lg px-3 py-2 text-sm outline-none transition resize-none"
                  />
                </div>

                <div className="sm:col-span-2 flex flex-col gap-1.5 w-full">
                  <label className="text-xs font-medium text-gray-400 uppercase tracking-wide">Therapi</label>
                  <textarea
                    placeholder="Terapi / pengobatan yang diberikan"
                    value={form.therapi}
                    onChange={(e) => setForm({ ...form, therapi: e.target.value })}
                    required
                    rows={2}
                    className="w-full border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 rounded-lg px-3 py-2 text-sm outline-none transition resize-none"
                  />
                </div>
              </div>

              {/* Footer Modal */}
              <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-gray-100">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-sm text-gray-500 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
                  Batal
                </button>
                <button type="submit" className="w-full sm:w-auto px-5 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors">
                  {editingId ? "Update" : "Simpan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Patients;
