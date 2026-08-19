import { forwardRef } from "react";
import logo from "../assets/Lgo.png";
import odon from "../assets/odon.jpg";

const PrintTemplate = forwardRef(({ patient }, ref) => {
  return (
    <div ref={ref}>
      {patient && (
        <div className="p-8 px-10 pt-5 bg-white text-black font-sans">
          {/* KOP SURAT */}
          <div className="text-center border-b-4 border-gray-800 pb-2 mb-3">
            <img src={logo} alt="" className="w-25 lg:w-24 mx-auto" />
            <h1 className="text-center text-2xl md:text-4xl font-bold leading-none">
              <span style={{ color: "#00b481" }}>RS dental</span> <span style={{ color: "#0172db" }}>care</span>
            </h1>
            <p className="text-center text-[12px] md:text-[14px] text-gray-600">by drg. Rahmalita Sari</p>
            <p className="text-sm text-gray-800">Jl. Lintas Sumatera, Kec. Sungai Rumbai, Dhamasraya</p>
          </div>

          {/* <h2 className="text-xl font-bold text-center mb-3 underline">REKAM MEDIS PASIEN</h2> */}

          {/* DATA PASIEN */}
          <div className="flex gap-4 mb-4 text-sm">
            <div className="flex-1 bg-blue-50 p-5 rounded-md space-y-4">
              <div className="flex items-end">
                <span className="font-semibold text-gray-900 w-24 shrink-0">Nama Pasien</span>
                <span className="flex-1 border-b border-black pb-0.5">: {patient.nama}</span>
              </div>
              <div className="flex items-end">
                <span className="font-semibold text-gray-900 w-24 shrink-0">Tgl Lahir</span>
                <span className="flex-1 border-b border-black pb-0.5">
                  : {patient.tempat_lahir}, {patient.tanggal_lahir}
                </span>
              </div>
              <div className="flex items-end">
                <span className="font-semibold text-gray-900 w-24 shrink-0">Alamat</span>
                <span className="flex-1 border-b border-black pb-0.5">: {patient.alamat}</span>
              </div>
              <div className="flex items-end">
                <span className="font-semibold text-gray-900 w-24 shrink-0">No. HP</span>
                <span className="flex-1 border-b border-black pb-0.5">: {patient.no_hp}</span>
              </div>
            </div>

            <div className="flex-1 bg-blue-50 p-5 rounded-md space-y-4 h-fit">
              <div className="flex items-end">
                <span className="font-semibold text-gray-900 w-28 shrink-0">Tanggal</span>
                <span className="flex-1 border-b border-black pb-0.5">: {new Date().toLocaleDateString("id-ID")}</span>
              </div>
              <div className="flex items-end">
                <span className="font-semibold text-gray-900 w-28 shrink-0">Jenis Kelamin</span>
                <span className="flex-1 border-b border-black pb-0.5">: {patient.jenis_kelamin || "-"}</span>
              </div>
              <div className="flex items-end">
                <span className="font-semibold text-gray-900 w-28 shrink-0">Ortu/Pengantar</span>
                <span className="flex-1 border-b border-black pb-0.5">: </span>
              </div>
              <div className="flex items-end">
                <span className="font-semibold text-gray-900 w-28 shrink-0">Pekerjaan</span>
                <span className="flex-1 border-b border-black pb-0.5">: </span>
              </div>
            </div>
          </div>

          {/* RIWAYAT & DIAGNOSA */}
          <div className="border-2 border-gray-800 rounded-lg overflow-hidden mb-8 text-sm">
            <div className="border-b-2 border-gray-800 p-3">
              <span className="font-semibold inline-block w-32">Alergi :</span>
            </div>

            <div className="flex border-b-2 border-gray-800">
              <div className="flex-1 border-r-2 border-gray-800 p-3">
                <span className="font-semibold inline-block w-28">Tekanan Darah</span>
                <span>: {patient.tekanan_darah || "-"}</span>
              </div>
              <div className="flex-1 p-3">
                <span className="font-semibold inline-block w-22">Gula Darah</span>
                <span>: {patient.gula_darah || "-"}</span>
              </div>
            </div>

            <div className="border-b-2 border-gray-800 p-3">
              <span className="font-semibold inline-block w-50">Penyakit Sistematik Lainnya</span>
              <span>: {patient.riwayat_penyakit || "-"}</span>
            </div>

            <div className="border-b-2 border-gray-800 p-4">
              <h3 className="font-bold text-gray-800 mb-3 text-center">KEADAAN GIGI :</h3>
              <div className="w-full flex justify-center items-center bg-white">
                <img src={odon} alt="Odontogram Gigi" className="w-100 max-w-3xl h-auto object-contain" />
              </div>
            </div>

            <div className="flex border-b-2 border-gray-800 bg-gray-50">
              <div className="flex-1 border-r-2 border-gray-800 p-3">
                <span className="font-semibold inline-block w-37">Penanggung Jawab :</span>
              </div>
              <div className="flex-1 p-3">
                <span className="font-semibold inline-block w-16">No. HP :</span>
              </div>
            </div>

            <div className="flex bg-gray-50">
              <div className="flex-[2] p-4 flex items-center border-r-2 border-gray-800">
                <p className="text-justify text-xs text-gray-900 italic leading-relaxed">
                  "Dengan ini saya menyatakan setuju untuk dilakukan pemeriksaan dan tindakan yang diperlukan dalam upaya kesembuhan/keselamatan jiwa saya serta identitas diri saya telah saya berikan
                  dengan sebenar benarnya, tanpa ada kebohongan."
                </p>
              </div>

              <div className="flex-1 p-4 flex flex-col items-center justify-end ">
                <p className="text-xs mb-14 text-gray-800">Pasien / Wali</p>
                <p className="border-b border-gray-800 w-3/4 mb-1"></p>
                <p className="text-xs font-bold uppercase tracking-wide">..........................</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

export default PrintTemplate;
