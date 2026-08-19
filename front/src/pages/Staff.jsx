import { useEffect, useState } from "react";
import { getUsers, addUser, updateUser, deleteUser } from "../api";

const EMPTY_FORM = { username: "", password: "", role: "staff" };

function Staff() {
  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null); // null = tambah, angka = edit
  const [form, setForm] = useState(EMPTY_FORM);
  const [message, setMessage] = useState(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await getUsers();
      if (res.status === "success") setUsers(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const openAdd = () => {
    setEditId(null);
    setForm(EMPTY_FORM);
    setMessage(null);
    setShowModal(true);
  };

  const openEdit = (user) => {
    setEditId(user.id);
    setForm({ username: user.username, password: "", role: user.role });
    setMessage(null);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);

    let res;
    if (editId) {
      res = await updateUser(editId, form);
    } else {
      res = await addUser(form);
    }

    if (res.status === "success") {
      setShowModal(false);
      setForm(EMPTY_FORM);
      fetchUsers();
    } else {
      setMessage(res.message);
    }
  };

  const handleDelete = async (user) => {
    if (!confirm(`Hapus staff "${user.username}"?`)) return;
    const res = await deleteUser(user.id);
    if (res.status === "success") {
      fetchUsers();
    } else {
      alert(res.message);
    }
  };

  return (
    <div className="p-5">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-xl font-medium text-gray-800 tracking-tight">Kelola Staff</h2>
        <button onClick={openAdd} className="bg-[#0172db] hover:bg-[#0867bf] text-white font-medium px-4 py-2 rounded-md shadow-sm">
          + Tambah Staff
        </button>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500">
            <tr>
              <th className="text-left px-4 py-3 font-medium">Username</th>
              <th className="text-left px-4 py-3 font-medium">Role</th>
              <th className="text-left px-4 py-3 font-medium">Dibuat</th>
              <th className="text-right px-4 py-3 font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading && (
              <tr>
                <td colSpan={4} className="text-center py-8 text-gray-400">
                  Memuat...
                </td>
              </tr>
            )}
            {!loading && users.length === 0 && (
              <tr>
                <td colSpan={4} className="text-center py-8 text-gray-400">
                  Belum ada staff
                </td>
              </tr>
            )}
            {!loading &&
              users.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-800">
                    {u.username}
                    {u.id === currentUser.id && <span className="ml-2 text-xs text-gray-400">(Anda)</span>}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium px-2 py-1 rounded ${u.role === "admin" ? "bg-purple-50 text-purple-700" : "bg-blue-50 text-blue-700"}`}>{u.role}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{new Date(u.created_at).toLocaleDateString("id-ID")}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button onClick={() => openEdit(u)} className="text-blue-600 hover:underline">
                      Edit
                    </button>
                    {u.id !== currentUser.id && (
                      <button onClick={() => handleDelete(u)} className="text-red-600 hover:underline">
                        Hapus
                      </button>
                    )}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* Modal Tambah/Edit */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-6">
            <h3 className="text-lg font-medium text-gray-800 mb-4">{editId ? "Edit Staff" : "Tambah Staff"}</h3>

            {message && <div className="mb-4 px-4 py-2 rounded-md text-sm bg-red-50 text-red-700 border border-red-200">{message}</div>}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-gray-400 uppercase tracking-wide">Username</label>
                <input
                  type="text"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  required
                  minLength={3}
                  className="w-full mt-1 outline-0 px-4 py-2 rounded-md bg-gray-100 focus:bg-gray-200"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-gray-400 uppercase tracking-wide">
                  Password {editId && <span className="normal-case text-gray-400">(kosongkan jika tidak diubah)</span>}
                </label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required={!editId}
                  minLength={8}
                  className="w-full mt-1 outline-0 px-4 py-2 rounded-md bg-gray-100 focus:bg-gray-200"
                />
                <div className="text-xs text-gray-400 mt-1">Minimal 8 karakter</div>
              </div>

              <div>
                <label className="text-xs font-medium text-gray-400 uppercase tracking-wide">Role</label>
                <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full mt-1 outline-0 px-4 py-2 rounded-md bg-gray-100 focus:bg-gray-200">
                  <option value="staff">Staff</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 rounded-md border border-gray-300 text-gray-600 hover:bg-gray-50">
                  Batal
                </button>
                <button type="submit" className="px-4 py-2 rounded-md bg-[#0172db] hover:bg-[#0867bf] text-white font-medium">
                  {editId ? "Simpan" : "Tambah"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Staff;
