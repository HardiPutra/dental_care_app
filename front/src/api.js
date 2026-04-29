// src/api.js
const API_URL = import.meta.env.VITE_API_URL;

// Login
export const login = async (username, password) => {
  const response = await fetch(`${API_URL}/auth.php`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ username, password }),
  });
  return response.json();
};

// Ambil semua pasien
export const getPatients = async () => {
  const response = await fetch(`${API_URL}/patients.php`);
  return response.json();
};

// Tambah pasien
export const addPatient = async (data) => {
  const response = await fetch(`${API_URL}/patients.php`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  return response.json();
};

// Update pasien
export const updatePatient = async (id, data) => {
  try {
    const response = await fetch(`${API_URL}/patients.php?id=${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    return await response.json();
  } catch (error) {
    console.error("Error updating patient:", error);
    throw error;
  }
};
// Hapus pasien
export const deletePatient = async (id) => {
  const response = await fetch(`${API_URL}/patients.php?id=${id}`, {
    method: "DELETE",
  });
  return response.json();
};
