import { useState } from "react";
import { changePassword } from "../api";

function Settings() {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null); // { type: "success"|"error", text: "..." }

  // Ambil info user dari localStorage
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);

    // Validasi sederhana di frontend
    if (newPassword.length < 8) {
      setMessage({ type: "error", text: "Password baru minimal 8 karakter" });
      return;
    }
    if (newPassword !== confirmPassword) {
      setMessage({ type: "error", text: "Konfirmasi password tidak cocok" });
      return;
    }

    setLoading(true);
    try {
      const res = await changePassword(oldPassword, newPassword, confirmPassword);

      if (res.status === "success") {
        setMessage({ type: "success", text: res.message });
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        setMessage({ type: "error", text: res.message });
      }
    } catch {
      setMessage({ type: "error", text: "Terjadi kesalahan koneksi" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-5">
      <h2 className="text-xl font-medium text-gray-800 mb-5 tracking-tight">Pengaturan Akun</h2>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm max-w-xl">
        {/* Info user */}
        <div className="px-6 py-4 border-b border-gray-100">
          <div className="text-sm text-gray-500">Username</div>
          <div className="font-medium text-gray-800">{user.username || "-"}</div>
          <div className="text-sm text-gray-500 mt-2">Role</div>
          <div className="font-medium text-gray-800 capitalize">{user.role || "-"}</div>
        </div>

        {/* Form ganti password */}
        <form onSubmit={handleSubmit} className="px-6 py-5">
          <h3 className="text-base font-medium text-gray-800 mb-4">Ganti Password</h3>

          {message && (
            <div className={`mb-4 px-4 py-2 rounded-md text-sm ${message.type === "success" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"}`}>
              {message.text}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium text-gray-400 uppercase tracking-wide">Password Lama</label>
              <input
                type="password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                required
                className="w-full mt-1 outline-0 px-4 py-2 rounded-md bg-gray-100 focus:bg-gray-200"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-gray-400 uppercase tracking-wide">Password Baru</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={8}
                className="w-full mt-1 outline-0 px-4 py-2 rounded-md bg-gray-100 focus:bg-gray-200"
              />
              <div className="text-xs text-gray-400 mt-1">Minimal 8 karakter</div>
            </div>

            <div>
              <label className="text-xs font-medium text-gray-400 uppercase tracking-wide">Konfirmasi Password Baru</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="w-full mt-1 outline-0 px-4 py-2 rounded-md bg-gray-100 focus:bg-gray-200"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-5 bg-[#0172db] hover:bg-[#0867bf] disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium px-5 py-2 rounded-md shadow-sm"
          >
            {loading ? "Menyimpan..." : "Simpan Password Baru"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Settings;
