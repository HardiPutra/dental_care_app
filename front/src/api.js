// src/api.js
const API_URL = import.meta.env.VITE_API_URL;

const getToken = () => localStorage.getItem("token");

const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${getToken()}`,
});

// ===== HANDLER RESPONSE TERPUSAT =====
// Kalau token expired/invalid (401), paksa logout & arahkan ke login
// dengan menandai sessionExpired supaya halaman login bisa memberi tahu.
const handleResponse = async (response) => {
  if (response.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.setItem("sessionExpired", "1");
    // Hindari redirect berulang kalau memang sudah di halaman login
    if (!window.location.pathname !== "/") {
      window.location.href = "/";
    }
    return { status: "error", message: "Sesi habis. Silakan login kembali." };
  }
  return response.json();
};

// ===== AUTH =====
export const login = async (username, password) => {
  const response = await fetch(`${API_URL}/auth.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  // Login TIDAK lewat handleResponse — 401 di sini berarti password salah,
  // bukan sesi habis. Biarkan Login.jsx yang menangani pesannya.
  return response.json();
};

export const changePassword = async (oldPassword, newPassword, confirmPassword) => {
  const response = await fetch(`${API_URL}/change_password.php`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({
      old_password: oldPassword,
      new_password: newPassword,
      confirm_password: confirmPassword,
    }),
  });
  return handleResponse(response);
};

// ===== PATIENTS =====
export const getPatients = async ({ page = 1, limit = 20, search = "" } = {}) => {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (search) params.append("search", search);

  const response = await fetch(`${API_URL}/patients.php?${params}`, {
    headers: authHeaders(),
  });
  return handleResponse(response);
};

export const getAllPatientsForExport = async (month = "") => {
  const params = new URLSearchParams({ export: "true" });
  if (month) params.append("month", month);
  const response = await fetch(`${API_URL}/patients.php?${params}`, {
    headers: authHeaders(),
  });
  return handleResponse(response);
};

export const addPatient = async (data) => {
  const response = await fetch(`${API_URL}/patients.php`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
  return handleResponse(response);
};

export const updatePatient = async (id, data) => {
  const response = await fetch(`${API_URL}/patients.php?id=${id}`, {
    method: "PUT",
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
  return handleResponse(response);
};

export const deletePatient = async (id) => {
  const response = await fetch(`${API_URL}/patients.php?id=${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  return handleResponse(response);
};

// ===== REVENUE / PENDAPATAN (admin only) =====
export const getRevenue = async (type = "summary") => {
  const response = await fetch(`${API_URL}/transactions.php?type=${type}`, {
    headers: authHeaders(),
  });
  return handleResponse(response);
};
export const getRevenueExport = async (month = "") => {
  const params = new URLSearchParams({ type: "export" });
  if (month) params.append("month", month);
  const response = await fetch(`${API_URL}/transactions.php?${params}`, {
    headers: authHeaders(),
  });
  return handleResponse(response);
};

// ===== USER / STAFF MANAGEMENT (admin only) =====
export const getUsers = async () => {
  const response = await fetch(`${API_URL}/users.php`, {
    headers: authHeaders(),
  });
  return handleResponse(response);
};

export const addUser = async (data) => {
  const response = await fetch(`${API_URL}/users.php`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
  return handleResponse(response);
};

export const updateUser = async (id, data) => {
  const response = await fetch(`${API_URL}/users.php?id=${id}`, {
    method: "PUT",
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
  return handleResponse(response);
};

export const deleteUser = async (id) => {
  const response = await fetch(`${API_URL}/users.php?id=${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  return handleResponse(response);
};

// ===== DASHBOARD STATS =====
export const getPatientStats = async () => {
  const response = await fetch(`${API_URL}/stats.php`, {
    headers: authHeaders(),
  });
  return handleResponse(response);
};

// ===== KUNJUNGAN (VISITS) =====
export const getVisits = async (patientId) => {
  const response = await fetch(`${API_URL}/visits.php?patient_id=${patientId}`, {
    headers: authHeaders(),
  });
  return handleResponse(response);
};

export const addVisit = async (data) => {
  const response = await fetch(`${API_URL}/visits.php`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
  return handleResponse(response);
};

export const updateVisit = async (id, data) => {
  const response = await fetch(`${API_URL}/visits.php?id=${id}`, {
    method: "PUT",
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
  return handleResponse(response);
};

export const deleteVisit = async (id) => {
  const response = await fetch(`${API_URL}/visits.php?id=${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  return handleResponse(response);
};
