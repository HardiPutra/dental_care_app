import { useEffect, useState } from "react";
import { getPatients } from "../api";

function Dashboard() {
  // const user = JSON.parse(localStorage.getItem("user"));
  const [patients, setPatients] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      const res = await getPatients();
      if (res.status === "success") {
        setPatients(res.data);
      }
    };

    fetchData();
  }, []);

  const totalPasien = patients.length;

  const today = new Date().toISOString().split("T")[0];

  const pasienHariIni = patients.filter((p) => p.created_at.startsWith(today)).length;

  const bulanIni = new Date().getMonth();
  const tahunIni = new Date().getFullYear();

  const pasienBulanIni = patients.filter((p) => {
    const date = new Date(p.created_at);
    return date.getMonth() === bulanIni && date.getFullYear() === tahunIni;
  }).length;
  return (
    <>
      <div className="w-full min-h-screen bg-[#fafafa] p-5">
        <div>
          <h1 className="text-center text-[clamp(1.5rem,5vw,3rem)] font-bold text-shadow-sm text-[#0172db] leading-none">Selamat Datang</h1>
          <p className="text-center text-gray-700 font-semibold mb-10">Drg. Rahmatika Sari</p>
        </div>

        <div className="flex flex-col md:flex-row justify-evenly gap-3">
          <div className="w-full md:w-[clamp(200px,30%,400px)] bg-white p-5 shadow rounded-lg">
            <h3 className="text-[18px] mb-3 text-center font-semibold">Total Pasien</h3>
            <p className="text-center text-[18px]">{totalPasien}</p>
          </div>

          <div className="w-full md:w-[clamp(200px,30%,400px)] bg-white p-5 shadow rounded-lg">
            <h3 className="text-[18px] mb-3 text-center font-semibold">Pasien Hari Ini</h3>
            <p className="text-center text-[18px]">{pasienHariIni}</p>
          </div>

          <div className="w-full md:w-[clamp(200px,30%,400px)] bg-white p-5 shadow rounded-lg">
            <h3 className="text-[18px] mb-3 text-center font-semibold">Pasien Bulan Ini</h3>
            <p className="text-center text-[18px]">{pasienBulanIni}</p>
          </div>
        </div>
      </div>
    </>
  );
}

export default Dashboard;
